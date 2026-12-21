let ink = '#bb455a',
  tool = 0,
  sym = 0,
  pal = 0,
  undo = [],
  redo = [],
  brush = 12
function colors() {
  return `<div class="tools">${palettes[pal].map((c) => `<button aria-label="${nomCouleur(c)}" title="${nomCouleur(c)}" class="swatch ${ink === c ? 'on' : ''}" style="background:${c}" onclick="ink='${c}';tool=0;render()"></button>`).join('')}<input type="color" aria-label="Autre couleur" value="${ink}" onchange="ink=this.value;tool=0;render()"></div>`
}
function decorate() {
  let h = S.h
  if (h.calque) return `<section class="box"><h2>Six zones • plan vu du dessus</h2><p>Les médianes partagent le triangle en six morceaux de même aire. Touche un morceau pour changer son motif : deux voisins doivent être différents.</p>
 <svg id="morceaux" viewBox="${[0, 1].map((q) => Math.min(...h.v.map((p) => p[q])) - 3).join(" ")} ${[0, 1].map((q) => Math.max(...h.v.map((p) => p[q])) - Math.min(...h.v.map((p) => p[q])) + 6).join(" ")}" style="width:100%;max-height:380px;margin:auto">${decorDessous(h, 'ed')}</svg>${h.free?'Mode libre':voisinsPareils(h.pieces) ? '<div class="err">Deux morceaux voisins ont encore le même motif.</div>' : '<div class="good">Les motifs voisins sont tous différents.</div>'}
 <div class="tools">${btn('Créer mon motif','dessiner31()','primary')}${btn('Mes motifs','motifs31()')}${btn(h.free?'Défi':'Mode libre','S.h.free=!S.h.free;render()')}</div><div class="motifs">${motifs.map((m, k) => `<div><svg viewBox="0 0 40 24"><defs>${motifSvg(k, 'leg' + k, 8)}</defs><rect width="40" height="24" rx="3" fill="url(#leg${k})"/></svg><b>${m.nom}</b><small>${m.texte}</small></div>`).join('')}</div></section>
 <section class="box"><h2>Vue du sol · le dessin est retourné</h2><div class="scene" id="view">${lantern(h, 'live', h.yaw, true)}</div><p>Une fois accrochée, c’est le carton décoré que l’on verra. Le calque du dessus laisse passer la lumière.</p><div class="tools">${btn('Passer aux parois en papier', 'modeleLanterne(false)')}${next('Fabriquer')}</div></section>`
  return `<section class="box"><h2>Mon motif de papier</h2><canvas width="384" height="384" id="draw" style="background:${h.tint}"></canvas><small>Ce carré s’adapte aux proportions de chaque face.</small><div class="tools">${motifs.map((m, k) => btn(m.nom, 'papierJaponais(' + k + ')')).join('')}</div>${colors()}
 <div class="tools">${tools(['Pinceau', 'Gomme', 'Coloriage'])}${btn('Annuler', 'historyMove(undo,redo)')}${btn('Effacer', 'blank()')}</div>
 <div class="row"><label>Épaisseur<input type="range" min="2" max="40" value="${brush}" oninput="brush=+this.value"></label><label>Fond papier<input type="color" value="${h.tint}" onchange="S.h.tint=this.value;render()"></label></div>${fileButton('Importer un de mes dessins', 'art')}</section>
 <section class="box"><h2>Aperçu des trois faces</h2><div class="scene" id="view">${lantern(h)}</div><p>Le coloriage remplit la zone de même couleur. Le motif se répète sur les trois côtés.</p><div class="tools">${btn('Carnet de motifs', "openTab('book')")}${next('Fabriquer')}</div></section>`
}
function papierJaponais(k) {
  remember()
  let img = new Image()
  img.onload = () => {
    let c = document.createElement('canvas')
    c.width = c.height = 384
    c.getContext('2d').drawImage(img, 0, 0, 384, 384)
    S.h.art = c.toDataURL()
    render()
  }
  img.src = 'data:image/svg+xml,' + encodeURIComponent(papier(k, S.h.tint))
}
function tools(names) {
  return names
    .map((t, i) => btn(t, 'tool=' + i + ';render()', i === tool ? 'on' : ''))
    .join('')
}
function remember() {
  undo.push(tab === 'hoshi' ? S.h.art : S.p.cells.slice())
  if (undo.length > 24) undo.shift()
  redo = []
}
function historyMove(from, to) {
  if (!from.length) return
  if (tab === 'hoshi') {
    to.push(S.h.art)
    S.h.art = from.pop()
  } else {
    to.push(S.p.cells)
    S.p.cells = from.pop()
    invalidate()
  }
  render()
}
function blank() {
  remember()
  if (tab === 'hoshi') S.h.art = bitmap([''], 1)
  else {
    S.p.cells.fill('')
    invalidate()
  }
  render()
}
function invalidate() {
  S.p.manual = false
  S.p.pass = false
  S.p.answers = []
  S.p.errors = []
}
function flood(a, n, k, c) {
  let old = a[k],
    todo = [k]
  if (old === c) return
  while (todo.length) {
    let i = todo.pop()
    if (i < 0 || i >= a.length || a[i] !== old) continue
    a[i] = c
    if (i % n) todo.push(i - 1)
    if (i % n < n - 1) todo.push(i + 1)
    todo.push(i + n, i - n)
  }
}
function drawGrid() {
  let c = $('grid'),
    ctx = c.getContext('2d'),
    p = S.p,
    w = c.width / p.n
  p.cells.forEach((v, i) => {
    ctx.fillStyle = v || '#f3efe6'
    ctx.fillRect((i % p.n) * w, Math.floor(i / p.n) * w, w, w)
  })
  ctx.strokeStyle = '#7d72885c'
  ctx.lineWidth = 1
  for (let i = 0; i <= p.n; i++) {
    ctx.beginPath()
    ctx.moveTo(i * w, 0)
    ctx.lineTo(i * w, c.height)
    ctx.moveTo(0, i * w)
    ctx.lineTo(c.width, i * w)
    ctx.stroke()
  }
  if (step === 2)
    zones(p).forEach((z) => {
      let x = z.x * w,
        y = z.y * w
      ctx.strokeStyle = '#2e2740'
      ctx.lineWidth = 3
      ctx.strokeRect(x, y, z.w * w, z.h * w)
      ctx.fillStyle = '#2e2740'
      ctx.fillRect(x, y, 36, 24)
      ctx.fillStyle = 'white'
      ctx.font = 'bold 17px sans-serif'
      ctx.fillText(z.id, x + 4, y + 18)
    })
}
function bindPaint() {
  let h = tab === 'hoshi',
    c = $(h ? 'draw' : 'grid'),
    ctx = c.getContext('2d'),
    p = S.p,
    n = h ? 384 : p.n,
    prev = null
  if (h) {
    let img = new Image()
    img.onload = () => {
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(img, 0, 0, n, n)
    }
    img.src = S.h.art
  } else drawGrid()
  function paint(e) {
    let r = c.getBoundingClientRect(),
      at = (x, w) => Math.min(n - 1, Math.max(0, Math.floor((x / w) * n))),
      x = at(e.clientX - r.left, r.width),
      y = at(e.clientY - r.top, r.height)
    if (h) {
      if (tool === 2) {
        let im = ctx.getImageData(0, 0, n, n),
          a = new Uint32Array(im.data.buffer)
        let col = new Uint8Array(4)
        col.set(
          ink
            .slice(1)
            .match(/../g)
            .map((v) => parseInt(v, 16)),
        )
        col[3] = 255
        flood(a, n, y * n + x, new Uint32Array(col.buffer)[0])
        ctx.putImageData(im, 0, 0)
      } else {
        ctx.globalCompositeOperation =
          tool === 1 ? 'destination-out' : 'source-over'
        ctx.strokeStyle = ink
        ctx.lineWidth = brush
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(...(prev || [x, y]))
        ctx.lineTo(x + 0.01, y)
        ctx.stroke()
      }
    } else {
      if (tool === 3) {
        ink = p.cells[y * n + x] || ink
        tool = 0
        render()
        return
      }
      let [u, v] = prev || [x, y],
        l = Math.max(1, Math.abs(x - u), Math.abs(y - v))
      for (let i = 1; i <= l; i++) {
        let X = Math.round(u + ((x - u) * i) / l),
          Y = Math.round(v + ((y - v) * i) / l)
        for (let a of sym & 1 ? [X, n - 1 - X] : [X])
          for (let b of sym & 2 ? [Y, n - 1 - Y] : [Y]) {
            if (tool === 2) flood(p.cells, n, b * n + a, ink)
            else p.cells[b * n + a] = tool === 1 ? '' : ink
          }
      }
      invalidate()
      drawGrid()
    }
    prev = [x, y]
  }
  c.onpointerdown = (e) => {
    if (!e.isPrimary) return
    c.setPointerCapture(e.pointerId)
    if (tool !== 3) remember()
    paint(e)
  }
  c.onpointermove = (e) => {
    if (c.hasPointerCapture(e.pointerId) && tool < 2) paint(e)
  }
  c.onlostpointercapture = () => {
    prev = null
    if (h) {
      S.h.art = alleger(c, S.h.tint)
      $('view').innerHTML = lantern(S.h)
    }
    save()
  }
}
const prompts = [
  'Coefficient d’agrandissement',
  'Côté final (cm)',
  'Carrés colorés à découper',
  'Aire colorée (cm²)',
  'Aire du support carré (cm²)',
]
function pixel() {
  let p = S.p
  if (step === 3) return fabrication(p)
  let left = `<section class="box"><div class="between"><h2>${step === 2 ? 'Plan d’assemblage' : 'Grille de création'}</h2>${step ? '<b>' + p.n + ' × ' + p.n + '</b>' : `<select aria-label="Taille" onchange="resizeGrid(+this.value)">${[8, 12, 16, 24, 32].map((n) => `<option value="${n}" ${n === p.n ? 'selected' : ''}>${n} × ${n}</option>`).join('')}</select>`}</div><canvas id="grid" width="576" height="576"></canvas><small>Case vide = support nu · Blanc peint = carré à découper.</small></section>`
  if (!step)
    return (
      left +
      `<section class="box"><h2>Ma boîte à outils</h2><div class="tools">${tools(['Crayon', 'Gomme', 'Pot', 'Pipette'])}</div>${colors()}${palSelect()} <label>Symétrie<select onchange="sym=+this.value">${options(['Aucune', 'Axe vertical', 'Axe horizontal', 'Deux axes'], sym)}</select></label><div class="tools">${btn('↶ Annuler', 'historyMove(undo,redo)')}${btn('↷ Rétablir', 'historyMove(redo,undo)')}${btn('Effacer', 'blank()')}</div><hr>${fileButton('Transformer une image en pixels', 'cells')}<p class="sub">Image ajustée au carré et ramenée aux 8 couleurs de la palette.</p><div class="row">${btn('Carnet de motifs', "openTab('book')")}${next('Agrandir')}</div></section>`
    )
  if (step === 1)
    return (
      left +
      `<section class="box"><h2>Du carnet au mur</h2><p>Un pixel du modèle mesure 5 mm de côté. Le support doit contenir toute la grille, même les cases vides.</p>${num('Côté réel d’un pixel (mm)', p.mm, 5, 100, 'if(this.value&&this.checkValidity()){S.p.mm=+this.value;invalidate()}render()')}
 <form onsubmit="checkPixel(event)">${prompts.map((q, i) => `<div class="between"><label for="q${i}">${q}</label><input id="q${i}" style="width:108px" maxlength="60" inputmode="decimal" required value="${esc(p.answers[i] || '')}" oninput="S.p.answers[${i}]=this.value;S.p.pass=false;save()"></div>${p.errors[i] ? '<small style="color:#912938">' + ['Divise les deux longueurs en mm.', 'Multiplie par le nombre de colonnes puis convertis.', 'Compte ligne par ligne sans les vides.', 'Multiplie le nombre de carrés par le carré du côté en cm.', 'Élève la longueur du support en cm au carré.'][i] + '</small>' : ''}`).join('')}<p></p><button class="primary">Vérifier mes calculs</button></form>
 <details><summary>Indice</summary>10 mm = 1 cm. Quand une longueur est multipliée par k, l’aire est multipliée par k². Tu peux saisir une fraction.</details>${p.pass ? '<div class="good">Les cinq calculs sont justes !</div>' + next('Répartir le travail') : ''}</section>`
    )
  return (
    left +
    `<section class="box"><h2>${fmt(metrics(p)[1])} × ${fmt(metrics(p)[1])} cm</h2><p>${metrics(p)[2]} carrés de ${p.mm} mm · échelle × ${fmt(metrics(p)[0])}</p><div class="row">${['cols', 'rows'].map((k, i) => num(['Zones en largeur', 'Zones en hauteur'][i], p[k], 1, 8, "divide('" + k + "',this)")).join('')}</div>
 <details open><summary>Attribution des zones</summary><div style="max-height:230px;overflow:auto">${zones(
   p,
 )
   .map(
     (z) =>
       `<div class="between">${z.id} · L${z.y + 1}–${z.y + z.h} / C${z.x + 1}–${z.x + z.w}<input style="width:115px" placeholder="Groupe" maxlength="24" value="${esc(p.names[z.id] || '')}" onchange="S.p.names['${z.id}']=this.value;save()"></div>`,
   )
   .join(
     '',
   )}</div></details>${materials(p)}<p></p>${next('Imprimer les fiches')}</section>`
  )
}
function divide(k, e) {
  if (e.value && e.checkValidity() && +e.value !== S.p[k]) {
    S.p[k] = +e.value
    S.p.names = {}
  }
  render()
}
function resizeGrid(n) {
  let p = S.p
  if (
    n !== p.n &&
    confirm('Rééchantillonner le dessin et réinitialiser les groupes ?')
  ) {
    p.cells = Array.from(
      { length: n * n },
      (_, i) =>
        p.cells[
          Math.floor((Math.floor(i / n) * p.n) / n) * p.n +
            Math.floor(((i % n) * p.n) / n)
        ],
    )
    p.n = n
    p.names = {}
    undo = []
    redo = []
    invalidate()
  }
  render()
}
function checkPixel(e) {
  e.preventDefault()
  let p = S.p
  p.errors = metrics(p).map((v, i) => {
    let a = p.answers[i].replace(/\s/g, '').replaceAll(',', '.').split('/')
    return (
      a.length > 2 ||
      a.some((s) => !/^\d*\.?\d+$/.test(s)) ||
      !(Math.abs(+a[0] / (a[1] ?? 1) - v) < 1e-7)
    )
  })
  p.tries++
  p.pass = !p.errors.some(Boolean)
  if (p.pass) {
    emit('validation', 'pixel')
    liaison.progres('pixel', { fait: 2, total: 3 })
  }
  render()
}
