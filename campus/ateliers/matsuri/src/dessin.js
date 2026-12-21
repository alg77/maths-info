// Généré depuis create/src/studio.js
const additions = [
  [
    'Soleil levant',
    'Jardin japonais',
    'Cadre le soleil avec une porte et laisse respirer le ciel.',
  ],
  [
    'Luciole',
    'Forêt enchantée',
    'Fais varier la hauteur des arbres et ajoute une lumière.',
  ],
  ['Okami', 'Shiba', 'Deux oreilles pointues équilibrent le museau.'],
  ['Momiji', 'Panda roux', 'Découpe un masque clair dans un pelage roux.'],
  ['Baleine', 'Océan', 'Mets en valeur la silhouette avec un jet clair.'],
  ['Élixir', 'Potions', 'Fais briller le verre avec une ligne blanche.'],
  [
    'Prisme de nuit',
    'Cristaux',
    'Choisis une direction de lumière pour les facettes.',
  ],
  ['Le trésor', 'Coffres', 'Place une serrure dorée au centre.'],
  ['Hana', 'Personnages chibi', 'Agrandis la tête par rapport au corps.'],
  ['Pocket', 'Consoles', 'Équilibre la croix et les boutons.'],
]
const themes31=()=>[...window.themes.slice(0,12),...additions]
let layout = 0,
  idea = 0
function motif(t, n, b = 0, arr = layout) {
  if (arr === 1) {
    let s = Math.floor(n / 2),
      a = motif(t, s, b, 0)
    return Array.from(
      { length: n * n },
      (_, i) => a[(Math.floor(i / n) % s) * s + ((i % n) % s)],
    )
  }
  if (arr === 2) {
    let s = Math.ceil(n * 0.7),
      a = motif(t, s, b, 0),
      d = motif(t, n - s, b, 0)
    return Array.from({ length: n * n }, (_, i) => {
      let x = i % n,
        y = Math.floor(i / n)
      return x < s && y < s
        ? a[y * s + x]
        : x >= s && y >= s
          ? d[(y - s) * (n - s) + x - s]
          : ''
    })
  }
  if (t < 12) return sprite(t, n, b)
  let P = palettes[b]
  return Array.from({ length: n * n }, (_, i) => {
    let x = Math.floor((((i % n) + 0.5) * 16) / n),
      y = Math.floor(((Math.floor(i / n) + 0.5) * 16) / n),
      u = Math.min(x, 15 - x),
      d = 7.5 - u,
      k = -1
    let box = (a, c, w, h, col) => {
        if (x >= a && x < a + w && y >= c && y < c + h) k = col
      },
      disc = (a, c, r, col) => {
        if (Math.hypot(x - a, y - c) < r) k = col
      }
    switch (t) {
      case 12:
        disc(8, 7, 4, 3)
        box(0, 2, 16, 2, 0)
        box(2, 4, 12, 1, 1)
        if (u === 3 || u === 4) box(0, 4, 16, 10, 1)
        box(1, 6, 14, 1, 1)
        box(0, 14, 16, 1, 5)
        break
      case 13:
        for (let [a, c] of [
          [4, 3],
          [11, 1],
        ]) {
          box(a, 10, 1, 5, 0)
          if (
            y >= c &&
            y <= 11 &&
            Math.abs(a - x) <= ((y - c) % 4) / 2 + Math.floor((y - c) / 4) + 0.5
          )
            k = 5
        }
        disc(6, 9, 1.5, 3)
        disc(1, 4, 1, 3)
        break
      case 14:
      case 15:
        disc(u, 7, 0, 1)
        if (y > 1 && y < 8 && Math.abs(u - 3) <= Math.floor(y / 2) - 1)
          k = t === 14 ? 2 : 0
        if (t === 15) disc(3, 4, 2.7, 4)
        if (Math.hypot(d, (y - 9) * 1.12) < 6.2) k = t === 14 ? 2 : 1
        if (k >= 0 && y >= 10 && y >= 13 - u) k = 4
        if (
          (y === 7 && u === 5) ||
          (t === 15 && u >= 2 && u <= 4 && y === 12 - u)
        )
          k = 4
        if ((u === 5 && y === 9) || (u === 7 && y === 11)) k = 0
        break
      case 16:
        disc(6, 9, 5, 6)
        box(7, 9, 7, 3, 6)
        box(13, 7, 2, 4, 6)
        box(3, 12, 6, 2, 4)
        box(3, 8, 1, 1, 0)
        box(6, 1, 1, 3, 5)
        box(4, 1, 1, 1, 5)
        box(8, 1, 1, 1, 5)
        break
      case 17:
        disc(7.5, 10, 5, 6)
        disc(7.5, 10, 4, 4)
        box(6, 3, 4, 5, 4)
        box(5, 2, 6, 2, 2)
        if (k >= 0 && y >= 9 && u >= 4 && y < 14) k = 1
        box(5, 9, 1, 2, 4)
        break
      case 18:
        if (d + Math.abs(y - 6) * 0.65 < 6 && y > 1)
          k = y < 6 ? 4 : x < 6 ? 6 : x < 10 ? 5 : 7
        break
      case 19:
        box(1, 4, 14, 10, 0)
        box(2, 5, 12, 3, 2)
        box(2, 9, 12, 4, 1)
        box(6, 7, 4, 4, 3)
        box(7, 8, 2, 2, 0)
        break
      case 20:
        disc(7.5, 6, 5.6, 0)
        box(4, 5, 8, 5, 4)
        if (u === 5) box(0, 6, 16, 2, 0)
        box(5, 10, 6, 4, 1)
        box(4, 13, 8, 1, 1)
        box(4, 3, 3, 2, 2)
        box(5, 4, 1, 1, 3)
        break
      case 21:
        box(1, 3, 14, 10, 0)
        box(2, 4, 12, 8, 7)
        box(5, 5, 6, 4, 0)
        box(6, 6, 4, 2, 5)
        box(2, 9, 3, 1, 0)
        box(3, 8, 1, 3, 0)
        box(12, 9, 1, 1, 3)
        box(11, 10, 1, 1, 1)
    }
    return P[k] || ''
  })
}
async function studio(o) {
  let
    h = true,
    n = h ? 192 : Math.max(o.n, o.lines || 0),
    blank = () => Array(n * n).fill(''),
    base = h
      ? o.art
      : bitmap(
          blank().map((_, i) =>
            i % n < o.n ? o.cells[Math.floor(i / n) * o.n + (i % n)] || '' : '',
          ),
          n,
        )
  let restore = o.layers?.base === base && o.layers.n === n
  let layers = restore ? o.layers.images : [base],
    a = [],
    active = 0,
    past = [],
    future = [],
    pen = ink
  for (let url of layers) {
    let im = new Image()
    im.src = url
    await im.decode()
    let c = document.createElement('canvas')
    c.width = c.height = n
    let g = c.getContext('2d')
    g.imageSmoothingEnabled = false
    g.drawImage(im, 0, 0, n, n)
    let data = g.getImageData(0, 0, n, n).data
    a.push(
      blank().map((_, i) =>
        data[4 * i + 3] < 100
          ? ''
          : '#' +
            Array.from(data.slice(4 * i, 4 * i + 3), (x) =>
              x.toString(16).padStart(2, '0'),
            ).join(''),
      ),
    )
  }
  if (!restore) a.push(blank())
  
  dialog.innerHTML = `<div class="between"><h2>Dessiner · ${h ? 'Papier' : 'Pixels'}</h2><button id="leave">Annuler et fermer</button></div><div class="split"><div><canvas id="studio" width="576" height="576"></canvas><small>${!h && o.lines && o.lines !== o.n ? 'Seule la zone claire en haut à gauche sera conservée. ' : ''}Travaille sur le calque sélectionné. Les zones transparentes laissent voir les calques inférieurs. La translation coupe ce qui sort du cadre.</small></div>
 <div><div class="tools"><select id="layer"></select><button id="addLayer">+ Calque</button><button id="empty">Vider</button></div>
 <div class="row"><label>Outil<select id="pen">${options(['Crayon', 'Pinceau', 'Gomme', 'Pot', 'Segment', 'Rectangle', 'Ellipse', 'Motif', 'Pipette'], 0)}</select></label><label>Épaisseur<input id="thick" type="range" min="1" max="${h ? 25 : 5}" value="${h ? 8 : 2}"></label></div>
 <div id="swatches" class="tools"></div><input type="color" value="${pen}" id="paintColor"> <button id="keep">Ajouter à ma palette</button>
 <div class="row"><label>Symétrie<select id="mirror">${options(['Aucune', 'Axe vertical', 'Axe horizontal', 'Centrale', 'Deux axes'], 0)}</select></label><label>Tampon<select id="stamp">${options(
   themes31().map((x) => x[0]),
   0,
 )}</select></label></div>
 <div class="tools"><button id="turn">Tourner 90°</button><button id="repeat">Répéter × 4</button><button id="flip">Miroir</button></div>
 <div class="tools"><label>Δx<input type="number" value="1" id="tx"></label><label>Δy<input type="number" value="0" id="ty"></label><button id="shift">Translater</button></div>
 <p></p><div class="tools"><button id="back">↶ Annuler</button><button id="forward">↷ Rétablir</button><button class="primary" id="commit">Appliquer</button></div>
 <small>Jusqu’à 5 calques. Les retouches dans l’éditeur rapide aplatissent la composition.</small></div></div>`
  dialog.showModal()
  const c = $('studio'),
    ctx = c.getContext('2d'),
    size = 576 / n
  const copy = () => [a.map((l) => l.slice()), active],
    snap = () => {
      past.push(copy())
      if (past.length > 18) past.shift()
      future = []
    }
  function merge() {
    return a.reduce((s, l) => s.map((v, i) => l[i] || v), blank())
  }
  function show() {
    $('layer').innerHTML = options(
      a.map((_, i) => (i ? 'Calque ' + (i + 1) : 'Fond')),
      active,
    )
    $('back').disabled = !past.length
    $('forward').disabled = !future.length
    ctx.clearRect(0, 0, 576, 576)
    merge().forEach((v, i) => {
      if (v) {
        ctx.fillStyle = v
        ctx.fillRect((i % n) * size, Math.floor(i / n) * size, size, size)
      }
    })
    if (!h) {
      ctx.fillStyle = '#3d364c88'
      ctx.fillRect(o.n * size, 0, 576, 576)
      ctx.fillRect(0, (o.lines || o.n) * size, 576, 576)
      ctx.strokeStyle = '#57465e44'
      ctx.beginPath()
      for (let j = 0; j <= n; j++) {
        ctx.moveTo(j * size, 0)
        ctx.lineTo(j * size, 576)
        ctx.moveTo(0, j * size)
        ctx.lineTo(576, j * size)
      }
      ctx.stroke()
    }
  }
  function paletteUI() {
    $('swatches').innerHTML = ''
    for (let color of [...new Set([...palettes[pal], ...(o.palette || [])])]) {
      let b = document.createElement('button')
      b.style.background = color
      b.className = 'swatch'
      b.title = color
      b.onclick = () => (pen = $('paintColor').value = color)
      $('swatches').append(b)
    }
  }
  paletteUI()
  show()
  $('paintColor').oninput = (e) => (pen = e.target.value)
  $('keep').onclick = () => {
    o.palette = [...new Set([...(o.palette || []), pen])].slice(-16)
    paletteUI()
  }
  $('layer').onchange = (e) => (active = +e.target.value)
  $('addLayer').onclick = () => {
    if (a.length === 5) return
    snap()
    a.push(blank())
    active = a.length - 1
    show()
  }
  $('empty').onclick = () => {
    snap()
    a[active] = blank()
    show()
  }
  function undoLayer(from, to) {
    if (!from.length) return
    to.push(copy())
    ;[a, active] = from.pop()
    show()
  }
  $('back').onclick = () => undoLayer(past, future)
  $('forward').onclick = () => undoLayer(future, past)
  function transform(fn) {
    snap()
    let l = a[active]
    a[active] = l.map((_, i) => {
      let [x, y] = fn(i % n, Math.floor(i / n))
      return x >= 0 && y >= 0 && x < n && y < n ? l[y * n + x] : ''
    })
    show()
  }
  $('turn').onclick = () => transform((x, y) => [y, n - 1 - x])
  $('flip').onclick = () => transform((x, y) => [n - 1 - x, y])
  $('shift').onclick = () =>
    transform((x, y) => [
      x - Math.trunc(+$('tx').value),
      y - Math.trunc(+$('ty').value),
    ])
  $('repeat').onclick = () => transform((x, y) => [(2 * x) % n, (2 * y) % n])
  let startPt, last, orig
  function draw(e) {
    let r = c.getBoundingClientRect(),
      at = (u) => Math.max(0, Math.min(n - 1, Math.floor((u * n) / r.width))),
      x = at(e.clientX - r.left),
      y = at(e.clientY - r.top),
      t = +$('pen').value,
      m = +$('mirror').value
    if (e.type === 'pointerdown') {
      if (t === 8) {
        pen = $('paintColor').value = merge()[y * n + x] || pen
        $('pen').value = 0
        return
      }
      c.setPointerCapture(e.pointerId)
      snap()
      orig = a[active].slice()
      startPt = last = [x, y]
    } else if (!c.hasPointerCapture(e.pointerId) || t === 3 || t === 7) return
    if (t >= 4) a[active] = orig.slice()
    let l = a[active],
      R = t === 1 || t === 2 ? Math.floor(+$('thick').value / 2) : 0
    function dot(X, Y, col = pen) {
      X = Math.round(X)
      Y = Math.round(Y)
      if (X < 0 || Y < 0 || X >= n || Y >= n) return
      let k = Y * n + X
      for (let j of [
        k,
        ...(m === 1 || m === 4 ? [Y * n + n - 1 - X] : []),
        ...(m === 2 || m === 4 ? [(n - 1 - Y) * n + X] : []),
        ...(m >= 3 ? [n * n - 1 - k] : []),
      ]) {
        if (t === 3) flood(l, n, j, col)
        else l[j] = t === 2 ? '' : col
      }
    }
    function line(u, v, w, z) {
      let steps = Math.max(1, Math.abs(w - u), Math.abs(z - v))
      for (let i = 0; i <= steps; i++)
        for (let dx = -R; dx <= R; dx++)
          for (let dy = -R; dy <= R; dy++)
            if (dx * dx + dy * dy <= R * R)
              dot(
                u + ((w - u) * i) / steps + dx,
                v + ((z - v) * i) / steps + dy,
              )
    }
    let [u, v] = startPt
    if (t < 3) line(...last, x, y)
    if (t === 3) dot(x, y)
    if (t === 4) line(u, v, x, y)
    if (t === 5) {
      line(u, v, x, v)
      line(x, v, x, y)
      line(x, y, u, y)
      line(u, y, u, v)
    }
    if (t === 6)
      for (let k = 0; k < 8 * n; k++)
        dot(
          (u + x + (x - u) * Math.cos((k * Math.PI) / 4 / n)) / 2,
          (v + y + (y - v) * Math.sin((k * Math.PI) / 4 / n)) / 2,
        )
    if (t === 7) {
      let z = Math.max(8, n / 2)
      motif(+$('stamp').value, z, pal, 0).forEach((v, i) => {
        if (v) dot(x + (i % z) - z / 2, y + Math.floor(i / z) - z / 2, v)
      })
    }
    last = [x, y]
    show()
  }
  c.onpointerdown = c.onpointermove = draw
  $('leave').onclick = () => dialog.close()
  $('commit').onclick = () => {
    
    let merged = merge(),
      base = bitmap(merged, n)
    if (h) o.art = base
    else {
      o.cells = o.cells.map(
        (_, i) => merged[Math.floor(i / o.n) * n + (i % o.n)],
      )
      invalidate()
    }
    o.layers = { base, n, images: a.map((l) => bitmap(l, n)) }
    dialog.close()
    choixZones(o)
  }
}
