const $ = (id) => document.getElementById(id),
  dialog = document.querySelector('dialog'),
  esc = (x) =>
    String(x)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('"', '&quot;')
      .replaceAll('>', '&gt;')
const btn = (t, js, cl = '') =>
  `<button class="${cl}" onclick="${esc(js)}">${esc(t)}</button>`
const num = (t, v, min, max, js) =>
  `<label>${t}<input required type="number" value="${v}" min="${min}" max="${max}" onchange="${esc(js)}"></label>`
const options = (a, v) =>
  a
    .map(
      (x, i) =>
        `<option value="${i}" ${v === i ? 'selected' : ''}>${esc(x)}</option>`,
    )
    .join('')
const next = (t) => btn(t + ' →', 'go(' + (step + 1) + ')', 'primary')
const palSelect = () =>
  `<label>Palette<select onchange="pal=+this.value;render()">${options(['Été indien', 'Cerisiers', 'Rivage'], pal)}</select></label>`
const registry = {
  hoshi: [
    'Hoshi Matsuri',
    'Explore les médianes et trouve le point d’équilibre de ta lanterne.',
    ['Équilibre', 'Médianes', 'Décoration', 'Fabrication'],
  ],
  pixel: [
    'Pixel Matsuri',
    'Transforme une grille miniature en fresque collective grâce à la proportionnalité.',
    ['Dessin', 'Agrandissement', 'Équipes', 'Fabrication'],
  ],
  book: [
    'Carnet d’inspiration',
    'Douze motifs originaux à transformer, du papier translucide au pixel géant.',
  ],
  museum: [
    'Imagine Museum',
    'Le jardin des lanternes et le mur des pixels, avec les créations validées.',
  ],
}
let tab = 'hoshi',
  step = 0,
  S,
  timer,
  room = 'hoshi',
  pos = 0,
  portee = 'classe',
  expo = {},
  // Relie l'atelier au campus ; remplacé par liaison.js. Seul, l'atelier fonctionne sans rien envoyer.
  liaison = { eleve: null, progres() {}, sauver() {}, galerie: async () => ({ oeuvres: [], suite: false }) }
function toast(t) {
  clearTimeout(timer)
  $('toast').textContent = t
  timer = setTimeout(() => ($('toast').textContent = ''), 3800)
}
function current() {
  return tab === 'hoshi' ? S.h : S.p
}
/** Réglages de départ. params (facultatif) : shape, height, grid, mm, rows, cols, dans les limites de verify(). */
function initial(params = {}) {
  const shape = inRange(params.shape, 0, 3) ? params.shape : 3,
    n = [8, 12, 16, 24, 32].includes(params.grid) ? params.grid : 16
  return {
    h: {
      uid:uid31(),rev:0,phase:0,started:false,found:false,order:[],lines:[],best:null,attempts:0,prior:null,tiles:[],free:false,archives:[],note: '', tries: 0, title: 'Lumière du soir', shape,
      v: guideShape(shape), pin: depart(guideShape(shape)),
      height: inRange(params.height, 40, 160) ? params.height : 50,
      card: 250, top: 90, rod: 0.1, paper: 70, weight: 0, corner: 0, faces: false, calque: true,
      pieces: [0, 1, 1, 2, 0, 0], dessous: false,
      done: 0, first: null, assisted: false, help: false, yaw: -43, tint: '#ffdb94', art: bitmap(sprite(1), 16),
    },
    p: {
      phase:0,note: '', tries: 0, title: 'Renard du festival', n, cells: sprite(0, n),
      mm: inRange(params.mm, 5, 100) ? params.mm : 30,
      rows: inRange(params.rows, 1, 8) ? params.rows : 2, cols: inRange(params.cols, 1, 8) ? params.cols : 2,
      names: {}, pass: false, errors: [], answers: [],
    },
  }
}
function inRange(v, a, b) {
  return Number.isInteger(v) && v >= a && v <= b
}
const color = (x) => typeof x === 'string' && /^#[a-f0-9]{6}$/i.test(x)
const nombre = (x, a, b) => Number.isFinite(x) && x >= a && x <= b
const image = (x) => typeof x === 'string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(x)
const texte = (x) => typeof x === 'string' && x.length < 500
/** Contrôle une création enregistrée ou importée ; complète ce qui manque aux fichiers d'Astra (version 1.0.0). */
function verify(o, h) {
  const ok = (x) => { if (!x) throw Error('Document incompatible') }
  const modele = initial()[h ? 'h' : 'p'], d = {}
  ok(o && typeof o === 'object')
  if (h && o.top === undefined) o = { ...o, top: o.card }
  for (let k of Object.keys(modele)) d[k] = o[k] === undefined ? modele[k] : structuredClone(o[k]) // rien d'inconnu ne passe
  ok(inRange(d.phase,0,3));ok(texte(d.title) && texte(d.note) && inRange(d.tries, 0, 1e8))
  if (h) {
    ok(Array.isArray(d.v) && Array.isArray(d.pin) && [...d.v, d.pin].every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) && valid(d.v) && image(d.art) && color(d.tint))
    let signs = d.v.map(([x, y], i) => { let [a, b] = d.v[(i + 1) % 3]; return (a - x) * (d.pin[1] - y) - (b - y) * (d.pin[0] - x) })
    ok(Math.min(...signs) >= -1e-5 || Math.max(...signs) <= 1e-5)
    ok([['height', 40, 160], ['weight', 0, 50], ['card', 1, 600], ['top', 1, 600], ['rod', 0.1, 50], ['paper', 1, 250], ['yaw', -180, 180]].every(([k, a, b]) => nombre(d[k], a, b)))
    ok([['corner', 0, 2], ['done', 0, 7], ['shape', 0, 4]].every(([k, a, b]) => inRange(d[k], a, b)))
    d.found=d.done===7||d.done>=5&&d.found===true;if(o.started===undefined)d.started=true
    if(!o.order)d.order=ids.slice(0,d.done)
    if(!o.lines)d.lines=ids.slice(0,Math.max(0,d.done-3))
    ok([d.lines,d.order].every(a=>Array.isArray(a)&&a.every(i=>ids.includes(i))&&new Set(a).size===a.length))
    ok(/^[a-z0-9-]{1,60}$/.test(d.uid)&&inRange(d.rev,0,1e8)&&inRange(d.attempts,0,1e8))
    ok(!d.best||Array.isArray(d.best)&&d.best.length===2&&d.best.every(Number.isFinite))
    ok(Array.isArray(d.archives)&&Array.isArray(d.tiles)&&d.tiles.length<=24&&d.tiles.every(t=>image(t.art)&&(!t.layers||t.layers.base===t.art&&Array.isArray(t.layers.images)&&t.layers.images.length<=5&&t.layers.images.every(image))&&(!t.palette||Array.isArray(t.palette)&&t.palette.every(color))))
    ok(Array.isArray(d.pieces) && d.pieces.length === 6 && d.pieces.every((k) => inRange(k, 0, 2+d.tiles.length)))
    for (let k of ['faces', 'calque', 'dessous', 'assisted', 'help']) d[k] = !!d[k]
    d.first = null
  } else {
    ok([8, 12, 16, 24, 32].includes(d.n) && Array.isArray(d.cells) && d.cells.length === d.n ** 2 && d.cells.every((c) => c === '' || color(c)) && inRange(d.mm, 5, 100) && inRange(d.rows, 1, 8) && inRange(d.cols, 1, 8))
    ok(Array.isArray(d.answers) && d.answers.every((x) => x == null || texte(x)) && Array.isArray(d.errors) && d.names && typeof d.names === 'object' && Object.entries(d.names).every(([k, v]) => /^[A-H][1-8]$/.test(k) && texte(v)))
    d.pass = !!d.pass; d.errors = d.errors.map(Boolean)
  }
  return d
}
/** liaison.js fournit l'élève et ses sauvegardes ; une sauvegarde illisible n'est jamais effacée sans prévenir. */
function start({ module, niveau, params, hoshi, pixel, liens } = {}) {
  if (liens) liaison = liens
  S = { niveau: String(niveau || liaison.eleve?.niveau || ''), ...initial(params) }
  let souci = false
  for (let [k, o] of [['h', hoshi], ['p', pixel]]) if (o) try { S[k] = verify(o, k === 'h') } catch { souci = true;protege31.add(k==='h'?'hoshi':'pixel') }
  openTab(Object.hasOwn(registry, module) ? module : 'hoshi')
  if (souci) toast('Une ancienne sauvegarde n’a pas pu être relue.')
}
const protege31=new Set()
function save() {
  if(protege31.has(tab)){toast('Ancien travail illisible, sauvegarde automatique suspendue.');return}
  if (tab === 'hoshi') liaison.sauver('hoshi', S.h)
  else if (tab === 'pixel') liaison.sauver('pixel', S.p)
}
/** Export JSON versionné : les deux créations et leurs résultats. Sans nom d'élève. */
function report() {
  let f = physics(S.h)
  return {
    schema: 'imagine.matsuri', version: '2.0.0', niveau: S.niveau, h: structuredClone(S.h), p: structuredClone(S.p),
    results: {
      hoshi: { completed: S.h.done === 7, assisted: S.h.assisted, attempts: S.h.tries, centroid: geometry(S.h.v).g, center: [...f.c, f.z], grams: f.total, degrees: f.angle },
      pixel: { completed: S.p.pass, attempts: S.p.tries, values: metrics(S.p), counts: counts(S.p.cells) },
    },
  }
}
function emit(event, id) {
  window.dispatchEvent(
    new CustomEvent('matsuri:' + event, { detail: { id, data: report() } }),
  )
}
function exportJSON() {
  let a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(report(), null, 2)], { type: 'application/json' }),
  )
  a.download = 'Mes-creations-Matsuri.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
function fileButton(t, k) {
  return `<label>${t}<input type="file" accept="${k === 'json' ? '.json' : 'image/png,image/jpeg,image/webp'}" onchange="readFile(this.files[0],'${k}')"></label>`
}
async function readFile(file, k) {
  if (!file) return
  try {
    if (file.size > 16000000) throw Error()
    if (k === 'json') {
      let d = JSON.parse(await file.text())
      if (d.schema !== 'imagine.matsuri' || !['1.0.0', '2.0.0'].includes(d.version)) throw Error()
      let h = verify(d.h, true), p = verify(d.p, false)
      if (confirm('Remplacer la lanterne et le pixel art en cours ?')) {
        S.h = h
        S.p = p
        liaison.sauver('hoshi', h)
        liaison.sauver('pixel', p)
        dialog.close()
        openTab(tab)
      }
      return
    }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
      throw Error()
    let owner = current(),
      img = await createImageBitmap(file),
      c = document.createElement('canvas'),
      ctx = c.getContext('2d'),
      n = k === 'cells' ? S.p.n : k === 'photo' ? 1024 : 384
    c.width = c.height = n
    if (k === 'photo') {
      let ratio = n / Math.max(img.width, img.height)
      c.width = Math.max(1, Math.round(img.width * ratio))
      c.height = Math.max(1, Math.round(img.height * ratio))
    }
    ctx.drawImage(img, 0, 0, c.width, c.height)
    img.close()
    if (owner !== current()) return
    if (k === 'photo') return proposerPhoto(c)
    else if (k === 'art') {
      remember()
      owner.art = alleger(c, owner.tint)
    } else {
      remember()
      let a = ctx.getImageData(0, 0, n, n).data
      let delta = (col, i) =>
        col
          .slice(1)
          .match(/../g)
          .reduce((s, v, j) => s + (parseInt(v, 16) - a[4 * i + j]) ** 2, 0)
      owner.cells = owner.cells.map((_, i) =>
        a[4 * i + 3] < 100
          ? ''
          : palettes[pal].reduce((x, y) => (delta(x, i) < delta(y, i) ? x : y)),
      )
      invalidate()
    }
    render()
  } catch {
    toast('Import refusé. Vérifie le format et la taille (16 Mo maximum).')
  }
}
/** Un dessin au pinceau tient en PNG ; une photo passe en JPEG, sinon la sauvegarde serait trop lourde. */
function alleger(c, fond) {
  let png = c.toDataURL()
  if (png.length < 55000) return png
  let d = document.createElement('canvas'), x = d.getContext('2d')
  for (let n of [384, 288, 224]) {
    d.width = d.height = n
    x.fillStyle = fond
    x.fillRect(0, 0, n, n)
    x.drawImage(c, 0, 0, n, n)
    let j = d.toDataURL('image/jpeg', 0.75)
    if (j.length < 55000) return j
  }
  return d.toDataURL('image/jpeg', 0.5)
}
function profile() {
  dialog.innerHTML = `<div class="between"><h2>Mon travail</h2>${btn('Fermer', 'dialog.close()')}</div><p>${liaison.eleve ? 'Ton travail est enregistré dans ton espace, à ton nom.' : 'Sur un poste partagé, les autres utilisateurs du navigateur peuvent voir les travaux locaux.'}</p>
 <div class="tools">${window.hoteMatsuri?'':btn('Enregistrer mon projet', 'exportJSON()')}</div>${fileButton('Reprendre un fichier exporté', 'json')}
 <hr>${archives31()}`
  dialog.showModal()
}
const charger = (src) => new Promise((ok, non) => { let i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src })
const svgImage = (s) => charger('data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')))
/** Image déposée. Lanterne : vue 3D en haut, motif et dessous en bas ; l'exposition 3D réutilise ces deux parties,
    donc le professeur valide exactement ce qui sera montré. */
async function composer() {
  let c = document.createElement('canvas'), x = c.getContext('2d')
  if (tab === 'pixel') {
    let p = S.p, w = Math.max(1, Math.floor(768 / p.n))
    c.width = c.height = w * p.n
    x.fillStyle = '#ffffff'
    x.fillRect(0, 0, c.width, c.width)
    p.cells.forEach((v, i) => { if (v) { x.fillStyle = v; x.fillRect((i % p.n) * w, Math.floor(i / p.n) * w, w, w) } })
    return { image: c, modele: [2, p.n, p.mm] }
  }
  let h = S.h
  c.width = 768
  c.height = 1024
  x.fillStyle = '#fbf6ec'
  x.fillRect(0, 0, 768, 1024)
  x.drawImage(await svgImage(lantern(h, 'dep', h.yaw, h.calque).replace('viewBox', 'width="768" height="640" viewBox')), 0, 0, 768, 640)
  if (!h.calque) { x.fillStyle = h.tint; x.fillRect(0, 640, 384, 384); x.imageSmoothingEnabled = false; x.drawImage(await charger(h.art), 46, 686, 292, 292) }
  if (h.calque) x.drawImage(await svgImage(`<svg width="384" height="336" viewBox="0 0 160 140">${decorDessous(h, 'dep2')}</svg>`), 384, 640, 384, 336)
  return { image: c, modele: encoder(h) }
}
async function deposer(b) {
  if (!current().title.trim()) return toast('Ajoute un titre.')
  b.disabled = true
  $('depot').textContent = 'Envoi…'
  try {
    await liaison.deposer(tab, { titre: current().title, description: current().note, contexte: registry[tab][1], ...(await composer()) })
    if (tab === 'pixel') liaison.progres('pixel', { fait: 3, total: 3 })
    emit('submission', tab)
    $('depot').textContent = 'Déposée ! Tu peux suivre sa validation dans « Mon espace ».'
  } catch (e) { $('depot').textContent = e.message; b.disabled = false }
}
let photoEnAttente = null
function proposerPhoto(c) {
  photoEnAttente = c
  dialog.innerHTML = `<h2>Déposer cette photo ?</h2><img alt="Photo choisie" style="width:100%;max-height:50vh;object-fit:contain" src="${c.toDataURL('image/jpeg', 0.7)}"><p>On doit voir seulement ta création : ni visage, ni nom.</p><div class="tools">${btn('Annuler', 'dialog.close()')}${btn('Déposer', 'envoyerPhoto(this)', 'primary')}</div>`
  dialog.showModal()
}
async function envoyerPhoto(b) {
  b.disabled = true
  try { await liaison.deposer(tab, { titre: (current().title.trim() || 'Ma création') + ' (photo)', description: current().note, image: photoEnAttente }); dialog.close(); toast('Photo déposée. Elle attend la validation.') } catch (e) { toast(e.message); b.disabled = false }
}
async function telechargerImage() {
  let a = document.createElement('a')
  a.href = (await composer()).image.toDataURL()
  a.download = tab === 'hoshi' ? 'Ma-lanterne.png' : 'Mon-pixel-art.png'
  a.click()
}
function book() {
  return `<div class="between"><h2>Choisis un point de départ</h2>${palSelect()}</div><div class="cards">${themes.map(([name, t, desc], i) => `<section class="tile"><img class="pixelated" src="${bitmap(sprite(i, 16, pal), 16, [4, 5, 10].includes(i) ? '#665179' : '#f4e3cd')}"><h3>${name} <small> · ${t}</small></h3><p>${desc}</p><div class="row">${btn('Lanterne', 'applyArt(' + i + ',true)')}${btn('Pixel art', 'applyArt(' + i + ',false)')}</div></section>`).join('')}</div>`
}
function applyArt(i, h) {
  if (!confirm('Remplacer le motif actuel de cet atelier ?')) return
  if (h) {
    S.h.art = bitmap(sprite(i, 16, pal), 16)
    if(S.h.calque){openTab('hoshi',2);return choixZones({art:S.h.art})}
  } else {
    S.p.cells = sprite(i, S.p.n, pal)
    invalidate()
  }
  openTab(h ? 'hoshi' : 'pixel', h ? 2 : 0)
}
// ------------------------------------------------------------------ exposition
/** Découpe une partie de l'image validée (proportions fixes, voir composer). */
function decouper(img, x, y, w, h, W, H) {
  let c = document.createElement('canvas')
  c.width = W
  c.height = H
  c.getContext('2d').drawImage(img, x * img.width, y * img.height, w * img.width, h * img.height, 0, 0, W, H)
  return c.toDataURL('image/jpeg', 0.9)
}
async function preparer(type, o) {
  let r = { titre: o.titre, auteur: o.auteur, classe: o.classe, image: o.contenu }
  if (type === 'hoshi' && o.modele) {
    let h = decoder(o.modele)
    if (h) {
      let img = await charger(o.contenu)
      h.art = decouper(img, 46 / 768, 686 / 1024, 292 / 768, 292 / 1024, 292, 292)
      h.dessousImage = h.calque ? decouper(img, 0.5, 0.625, 0.5, 336 / 1024, 384, 336) : null
      r.h = { ...h, dessous: h.calque }
    }
  }
  return r
}
const cleExpo = () => room + ':' + portee
async function chargerExpo() {
  let k = cleExpo(), type = room
  if (expo[k] || !liaison.eleve) return
  expo[k] = { etat: 'Chargement…', liste: [] }
  try {
    let liste = []
    for (let page = 0; page < 3; page++) {
      let r = await liaison.galerie(type, { portee, page })
      for (let o of r.oeuvres) if (image(o.contenu) || /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(o.contenu)) liste.push(await preparer(type, o))
      if (!r.suite) break
    }
    expo[k] = { etat: '', liste }
  } catch (e) { expo[k] = null; toast(e.message) }
  if (tab === 'museum') render()
}
function exemples(h) {
  let base = initial()
  return (h ? [['Fleur d’équilibre', 1, 0, '#ffdb94'], ['Nuit au mont Fuji', 2, 1, '#f3d3d0'], ['Jardin suspendu', -1, 0, '#fff8ea']] : [['Renard du festival', 0, 0], ['Tama le robot', 3, 1], ['Petit dragon', 8, 2]]).map(([titre, t, forme, fond]) =>
    h ? { titre, exemple: true, h: t < 0 ? { ...base.h, v: [[35, 105], [125, 105], [80, 27]], pin: [80, 79], height: 50, top: 90, rod: 0.1, faces: false, calque: true, dessous: true, tint: fond } : { ...base.h, v: structuredClone(shapes[forme]), pin: mean(shapes[forme]), art: bitmap(sprite(t), 16), tint: fond } }
      : { titre, exemple: true, image: bitmap(sprite(t, 16, forme), 16, '#ffffff') })
}
function museum() {
  let h = room === 'hoshi', e = expo[cleExpo()], liste = e?.liste || []
  chargerExpo()
  let reelle = liste.length > 0
  if (!reelle) liste = exemples(h)
  pos = (pos + liste.length) % liste.length
  let o = liste[pos], px = (src) => `<img class="${o.exemple ? 'pixelated' : ''}" alt="" style="width:72%;border:12px solid #fff9ee;box-shadow:0 12px 25px #372b4055" src="${src}">`
  return `<div class="between"><div class="tools">${btn('Jardin des lanternes', "room='hoshi';pos=0;render()", h ? 'on' : '')}${btn('Mur des pixels', "room='pixel';pos=0;render()", h ? '' : 'on')}</div>${liaison.eleve ? `<div class="tools">${btn('Ma classe', "portee='classe';pos=0;render()", portee === 'classe' ? 'on' : '')}${btn('Toutes les classes', "portee='campus';pos=0;render()", portee === 'campus' ? 'on' : '')}</div>` : ''}</div>
 <div class="rail">${liste.map((w, i) => `<button class="${pos === i ? 'on' : ''}" aria-label="${esc(w.titre)}" onclick="pos=${i};render()">${w.h ? lantern(w.h, 'mini' + i) : `<img class="${w.exemple ? 'pixelated' : ''}" alt="" width="100" src="${w.image}">`}</button>`).join('')}</div>
 <div class="split"><section class="box">${o.h ? `<div class="scene" id="exhibit">${lantern(o.h, 'expo')}</div><small>Glisse sur la lanterne pour tourner autour.</small>` : `<div style="background:linear-gradient(#bdcfc5 75%,#9a735e 75%);padding:36px;text-align:center;border-radius:16px">${px(o.image).replace('<img ', '<img align="center" ')}</div>`}<div class="between">${btn('← Précédente', 'pos--;render()')}<span>${pos + 1} / ${liste.length}</span>${btn('Suivante →', 'pos++;render()')}</div></section>
 <section class="box"><h2>${esc(o.titre)}</h2>${reelle ? `<p>${esc([o.auteur, o.classe].filter(Boolean).join(' · '))}</p>` : ''}${o.h ? `<p>Hauteur ${fmt(o.h.height)} mm, inclinaison ${fmt(physics(o.h).angle)}°</p>` : ''}
 ${reelle ? '' : `<div class="note">${!liaison.eleve ? 'Voici des exemples. Entre avec ta carte élève depuis le campus pour voir les créations de ta classe.' : e?.etat || 'Aucune création validée pour l’instant. Voici des exemples en attendant.'}</div>`}
 <div class="tools">${btn(h ? 'Créer ma lanterne' : 'Créer mon pixel art', `openTab('${h ? 'hoshi' : 'pixel'}')`, 'primary')}</div></section></div>`
}
function openTab(t, s = t==='hoshi'?S.h.phase:t==='pixel'?S.p.phase:0) {
  tab = t
  tool = 0
  undo = []
  redo = []
  go(s)
}
function go(i) {
  if (
    tab === 'pixel' &&
    i >= 2 &&
    (!S.p.pass || !S.p.cells.some(Boolean))
  ) {
    toast('Colorie au moins une case et valide les calculs.')
    i = S.p.cells.some(Boolean) ? 1 : 0
  }
  step = i
  if(['hoshi','pixel'].includes(tab)) current().phase=i
  render()
  scrollTo(0, 0)
}
function render() {
  document.querySelector('article').replaceChildren()
  let [title, desc, steps] = registry[tab]
  document.querySelector('header').innerHTML =
    `<div class="brand"><svg width="37" height="37" viewBox="0 0 40 40">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} 20 20)" fill="#a34653" d="M20 20Q7 7 17 2L20 6 23 2Q33 7 20 20"/>`).join('')}<circle cx="20" cy="20" r="4" fill="#ffce78"/></svg>Imagine Matsuri</div>
 <nav>${Object.keys(registry)
   .map((k, i) =>
     btn(
       ['Lanterne', 'Pixel art', 'Motifs', 'Exposition'][i],
       "openTab('" + k + "')",
       tab === k ? 'on' : '',
     ),
   )
   .join(
     '',
   )}</nav><div class="row"><small id="etat" role="status">${esc(liaison.etat?.() || '')}</small>${btn(liaison.eleve ? liaison.eleve.prenom : 'Mes créations', 'profile()')}${liaison.quitter ? btn('← Campus', 'retour31()') : ''}</div>`
  document.querySelector('main').innerHTML =
    `<div class="hero"><svg viewBox="0 0 1220 170" preserveAspectRatio="xMaxYMid slice">${sky('hero')}</svg><span class="tag">${tab === 'museum' ? 'Exposition' : 'Atelier'}${S.niveau ? '　 /　 ' + esc(S.niveau) : ''}</span><h1>${title}</h1><p>${desc}</p></div>
 ${steps ? '<div class="steps">' + steps.map((t, i) => btn(i + 1 + '　' + t, 'go(' + i + ')', step === i ? 'on' : '')).join('') + '</div><div class="split">' + (tab === 'hoshi' ? hoshi() : pixel()) + '</div>' : tab === 'book' ? book() : museum()}`
  enrich31()
  if ($('board')) bindGeo()
  if ($('draw') || ($('grid') && !step)) bindPaint()
  else if ($('grid')) drawGrid()
  if ($('view') && !$('board')) tournerAuDoigt($('view'), () => S.h.yaw, (a) => { S.h.yaw = a; $('view').innerHTML = lantern(S.h, 'live', a, S.h.calque) }, save)
  if ($('exhibit')) {
    let o = (expo[cleExpo()]?.liste.length ? expo[cleExpo()].liste : exemples(true))[pos].h
    tournerAuDoigt($('exhibit'), () => o.yaw, (a) => { o.yaw = a; $('exhibit').innerHTML = lantern(o, 'expo') })
  }
  for (let m of document.querySelectorAll('#morceaux [data-m]')) {
    m.setAttribute('tabindex', 0)
    m.setAttribute('role', 'button')
    m.setAttribute('aria-label', 'Morceau ' + (+m.dataset.m + 1) + ', ' + (motifs[S.h.pieces[m.dataset.m]]?.nom||'Mon dessin'))
    m.onclick = () => changerMorceau(+m.dataset.m)
    m.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); changerMorceau(+m.dataset.m) } }
  }
  save()
}
window.Matsuri = { retour:retour31,actualiser:()=>S&&render(),start, report, registry, version: '2.0.0' }
