const abc = 'ABC',
  point = (p) => p.map((x) => +x.toFixed(3)).join(','),
  fmt = (x) => Number(x.toFixed(2)).toLocaleString('fr-FR')
// Dessin de la lanterne en projection orthographique. dessous : on la regarde par en dessous, comme en vrai.
function lantern(h, key = 'live', yaw = h.yaw, dessous = !!h.dessous) {
  const cache=key==='live'&&step===0&&h.done!==7&&!h.help;const { rotate } = physics(h),
    a = (yaw * Math.PI) / 180,
    pente = dessous ? -0.55 : 0.42
  function project(p) {
    let [x, y, z] = rotate(p),
      d = y * Math.cos(a) + x * Math.sin(a)
    return [
      x * Math.cos(a) - y * Math.sin(a),
      z * Math.sqrt(1 - pente ** 2) + d * pente,
      d * Math.sqrt(1 - pente ** 2) - z * pente,
    ]
  }
  const pts = [0, h.height].flatMap((z) => h.v.map((p) => project([...p, z])))
  let min = (i) => Math.min(...pts.map((p) => p[i]), 0),
    max = (i) => Math.max(...pts.map((p) => p[i]), 0)
  let s = Math.min(325 / (max(1) - min(1)), 385 / (max(0) - min(0))),
    x = 240 - ((min(0) + max(0)) * s) / 2,
    y = 38 - min(1) * s
  // matrice qui pose un dessin fait dans le plan (en mm) sur une des deux bases
  const plan = (z) => {
    const o = project([0, 0, z]),
      u = sub(project([1, 0, z]), o),
      w = sub(project([0, 1, z]), o)
    return `matrix(${[...u.slice(0, 2), ...w.slice(0, 2), ...o.slice(0, 2)].map((n) => n.toFixed(5)).join(' ')})`
  }
  let faces = [
    [0, 1, 2],
    [5, 4, 3],
    [0, 1, 4, 3],
    [1, 2, 5, 4],
    [2, 0, 3, 5],
  ]
  let [A, B, C] = h.v,
    positive = (B[0] - A[0]) * (C[1] - A[1]) > (B[1] - A[1]) * (C[0] - A[0])
  if (positive)
    faces = faces.map((f, i) =>
      i < 2 ? f.reverse() : [f[1], f[0], f[3], f[2]],
    )
  let body = faces
    .map((f, i) => {
      let q = f.map((j) => pts[j]),
        [A, B, C] = q,
        U = sub(B, A),
        V = sub(C, B)
      let visible = (U[0] * V[1] - U[1] * V[0]) * (i < 2 ? -1 : 1) > 0
      let m = `matrix(${U[0]} ${U[1]} ${V[0]} ${V[1]} ${A[0]} ${A[1]})`
      return {
        depth: (visible ? 1000 : 0) + mean(q)[2],
        html: `<polygon points="${q.map((p) => point(p.slice(0, 2))).join(' ')}" fill="${i === 0 && h.calque ? '#fff8ea' : i < 2 ? '#b97351' : h.faces ? h.tint : 'none'}" fill-opacity="${i === 0 && h.calque ? 0.55 : i < 2 ? 1 : 0.93}" stroke="#693e37" stroke-width="2.7" stroke-linejoin="round"/>${i >= 2 && h.faces && visible ? `<g transform="${m}"><rect width="1" height="1" fill="#632942" opacity="${(i - 2) * 0.08}"/><image href="${h.art}" x=".12" y=".12" width=".76" height=".76" style="image-rendering:pixelated" preserveAspectRatio="none"/></g>` : ''}${i === 0 && h.calque ? `<g transform="${plan(0)}">${cache?"":medianes(h.v)}</g>` : ''}${i === 1 && h.calque ? `<g transform="${plan(h.height)}" opacity="${visible ? 1 : 0.45}">${cache?'':decorDessous(h, key)}</g>` : ''}`,
      }
    })
    .sort((a, b) => a.depth - b.depth)
    .map((o) => o.html)
    .join('')
  let c = pts[h.corner],
    e = pts[h.corner + 3]
  return `<svg viewBox="0 0 480 400" aria-label="Lanterne en équilibre"><svg width="480" height="400" viewBox="760 0 215 170" preserveAspectRatio="xMidYMid slice">${sky(key)}</svg><circle cx="240" cy="210" r="205" fill="url(#l${key})"/><path d="M12 204H468" stroke="#fff" stroke-dasharray="6 6" opacity=".65"/><g transform="translate(${x} ${y}) scale(${s})">${body}${h.weight ? `<circle cx="${(c[0] + e[0]) / 2}" cy="${(c[1] + e[1]) / 2}" r="6" fill="#ae2543" stroke="white"/>` : ''}<path d="M0 -450V0" stroke="#fff4cc" stroke-width="1.5"/><circle r="3" fill="#ffef93" stroke="#743747"/></g></svg>`
}
const medianes = (v, t = 1) => geometry(v).mids.map((m, i) => `<path d="M${point(v[i])}L${point(m)}" stroke="#c2303d" stroke-width="${t}" fill="none"/>`).join('')
/** Décor du carton : six morceaux, chacun avec son motif. En exposition, c'est l'image validée qui est posée. */
function decorDessous(h, key, t = 9) {
  if (h.dessousImage) return `<clipPath id="tri${key}"><polygon points="${h.v.map(point).join(' ')}"/></clipPath><image clip-path="url(#tri${key})" href="${h.dessousImage}" x="0" y="0" width="160" height="140" preserveAspectRatio="none"/>`
  return `<defs>${(h.tiles||[]).map((a,i)=>'<pattern id="mo'+(i+3)+key+'" width="18" height="18" patternUnits="userSpaceOnUse"><image width="18" height="18" href="'+a.art+'"/></pattern>').join('')}${[0, 1, 2].map((k) => motifSvg(k, 'mo' + k + key, t)).join('')}</defs>${morceaux(h.v).map((m, i) => `<polygon data-m="${i}" points="${m.map(point).join(' ')}" fill="url(#mo${h.pieces[i]}${key})" stroke="#4a3a36" stroke-width=".7"/>`).join('')}`
}
function changerMorceau(i) {
  S.h.pieces[i] = (S.h.pieces[i] + 1) % (3+S.h.tiles.length)
  render()
  document.querySelector(`#morceaux [data-m="${i}"]`)?.focus()
}
const voisinsPareils = (p) => p.some((k, i) => k === p[(i + 1) % 6])
/** Faire tourner une vue en glissant le doigt ou la souris dessus. */
function tournerAuDoigt(vue, lire, ecrire, fin) {
  let x0 = null, y0
  vue.style.touchAction = 'pan-y'
  vue.style.cursor = 'grab'
  vue.onpointerdown = (e) => { x0 = e.clientX; y0 = lire(); vue.setPointerCapture(e.pointerId) }
  vue.onpointermove = (e) => { if (x0 !== null) { let a = y0 + (x0 - e.clientX) * 0.6; ecrire(Math.round(((a + 540) % 360) - 180)) } }
  vue.onpointerup = vue.onpointercancel = () => { x0 = null; fin?.() }
}
function diagram(h, mode) {
  const { g, mids } = geometry(h.v),
    { c } = physics(h)
  function dot(p, t, color = '#7e2f3c', dx = 0, dy = -5) {
    return `<circle cx="${p[0]}" cy="${p[1]}" r="2.1" fill="${color}"/><text x="${p[0] + dx}" y="${p[1] + dy}" text-anchor="middle" fill="${color}" font-weight="bold" font-size="5.6">${t}</text>`
  }
  return `<svg id="geo" viewBox="-5 -8 170 158"><defs><pattern id="quad" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" stroke="#dfd5c7" fill="none" stroke-width=".34"/></pattern></defs><rect width="160" height="140" fill="url(#quad)"/><polygon points="${h.v.map(point).join(' ')}" stroke="#65424b" stroke-width=".85" fill="#efb2a338"/>${h.v.map((p, i) => dot(p, abc[i], '#563544', 0, p[1] > 75 ? 8 : -4)).join('')}
 ${mids.map((p, i) => (!mode && h.done < 7 ? '' : mode && h.done < 7 && !h.help && !h.order.includes(i) ? '' : `${mode && !h.help && !h.lines.includes(i) ? '' : `<path d="M${point(h.v[i])}L${point(p)}" stroke="#58857b" stroke-dasharray="2 1" stroke-width=".75"/>`}${dot(p, 'IJK'[i], '#32685d')}`)).join('')}
 ${h.found || h.done === 7 || h.help ? dot(g, 'G', '#7e2f3c', mode ? 0 : 5, mode ? -5 : 6) : ''}${mode ? '' : (h.done===7?dot(c, 'M', '#375b96', -6, 6):'') + dot(h.pin, 'S', '#c74536', 6, -3)}
 </svg>`
}
function hoshi() {
  const h = S.h,
    d = h.done,
    i = ids.find(k=>!(d<3?h.order:h.lines).includes(k))??0,
    f = physics(h),
    geo = geometry(h.v)
  let target =
    d < 3
      ? 'Place le milieu ' +
        'IJK'[i] +
        ' de [' +
        abc[(i + 1) % 3] +
        abc[(i + 2) % 3] +
        '].'
      : d < 6
        ? 'Trace la médiane issue de ' +
          abc[i] +
          ' en touchant ses deux extrémités.'
        : d === 6
          ? 'Place G à l’intersection des médianes.'
          : 'Bravo, tu as construit le centre de gravité !'
  resetModel31(h);if (step === 2) return decorate()
  if (step === 3) return fabrication(h)
  if(d===5)target=h.found?'G est bien placé. Vérifie-le avec la troisième médiane.':'Tu peux déjà placer G au croisement ou tracer la troisième médiane.';if(d<5)target='Par exemple • '+target+' Tu peux choisir un autre '+(d<3?'côté.':'sommet.')
  const setup = `<label>Triangle<select onchange="changeShape(+this.value)">${options(['Équilatéral', 'Isocèle', 'Rectangle', 'Quelconque', 'Personnel'], h.shape)}</select></label>
 ${h.shape === 4 ? `<p>Coordonnées en mm depuis le coin haut gauche. Le bas correspond aux y croissants.</p>` + h.v.map(([x, y], j) => `<div class="row"><b>${abc[j]}</b>${num('x', x, 5, 155, 'vertex(' + j + ',0,this)')}${num('y', y, 5, 135, 'vertex(' + j + ',1,this)')}</div>`).join('') : ''}`
  const taille = step ? '' : tailleTriangle(h)
  const drawing = `<section class="box"><div class="between"><h2>${step ? 'Plan de construction' : 'Point de suspension'}</h2>${setup}</div>${taille}<div id="board">${diagram(h, step)}</div><small>1 carreau = 5 mm · ${step ? 'Sélectionne les points sur la figure.' : 'Déplace S dans le triangle. Observe le fil et le bord du carton.'}</small><details><summary>Saisir un point au clavier</summary><form id="coords" class="row"><label>x (mm)<input type="number" step="any" min="0" max="160" required></label><label>y (mm)<input type="number" step="any" min="0" max="140" required></label><button>Placer</button></form><small>${h.v.map((p, i) => abc[i] + ' (' + p.map(fmt).join(' ; ') + ')').join(' · ')}</small></details></section>`
  if (step)
    return (
      drawing +
      `<section class="box"><small>CONSTRUCTION · ${d} / 7</small><h2>${target}</h2><progress max="7" value="${d}"></progress><p id="feedback" aria-live="polite"></p>
 <details><summary>Indice 1</summary>Une médiane relie un sommet au milieu du côté opposé.</details><details><summary>Indice 2</summary>Pour un milieu, fais la moyenne des abscisses puis celle des ordonnées. G est aux deux tiers de chaque médiane en partant du sommet.</details>
 <div class="row">${btn(h.help ? 'Masquer la correction' : 'Voir la correction', 'S.h.help=!S.h.help;S.h.assisted=true;render()')}${btn('Recommencer', 'resetGeo();render()')}</div>
 ${d === 7 || h.help ? `<div class="good">G (${geo.g.map(fmt).join(' ; ')}) mm · Les trois médianes se coupent en ce point. Pour une plaque triangulaire homogène, G est le centre de masse.</div>${btn('Essayer le fil en G', 'pinG()', 'primary')}` : ''}
 <hr>${preuve31(h)}${next('Décorer la lanterne')}</section>`
    )
  return (
    drawing +
    `<section class="box"><div class="between"><h2>Ma lanterne 3D</h2><b id="angle"></b></div><div class="scene" id="view"></div><div class="between"><label>Tourner la vue<input type="range" min="-180" max="180" value="${h.yaw}" oninput="S.h.yaw=+this.value;live();parole31(S.h,true)" onchange="save()"></label>${next('Construire mon point d’attache')}</div>
 <div id="akari" aria-live="polite" class="akari"></div><div id="measure" class="note"></div>
 <p>Tourne la vue pour observer. Seul un déplacement de S ou un changement du montage peut modifier la pente.</p>${conseil31(h)}<p></p>
 <div class="tools">${btn('Cure-dents et calque', 'modeleLanterne(true)', h.calque ? 'on' : '')}${btn('Parois en papier', 'modeleLanterne(false)', h.calque ? '' : 'on')}${btn(h.dessous ? 'Vue de dessus' : 'Vue de dessous', 'S.h.dessous=!S.h.dessous;render()')}</div>
 <div class="row">${num('Hauteur (mm)', h.height, 40, 160, "mass('height',this)")}${num('Perle (g)', h.weight, 0, 50, "mass('weight',this)")}<label>À mi-hauteur de<select onchange="S.h.corner=+this.value;render()">${options(['A', 'B', 'C'], h.corner)}</select></label></div>
 <details><summary>Matériaux et modèle</summary><div class="row">${['card', 'top', 'rod', 'paper'].map((k, j) => num(['Dessous (g/m²)', 'Dessus (g/m²)', 'Une tige (g)', 'Parois (g/m²)'][j], h[k], k === 'rod' ? 0.1 : 1, [600, 600, 50, 250][j], "mass('" + k + "',this)")).join('')}</div><p>Trois tiges identiques, aux trois sommets. Le fil est fixé en S, sur le dessus. Le calcul donne l’inclinaison au repos. Il ne compte ni la colle, ni le vent, ni les frottements.</p></details>
 ${btn('Enlever la perle', 'S.h.weight=0;render()')} ${d === 7 ? btn('Essayer le fil en G', 'pinG()') : ''}</section>`
  )
}
function live() {
  let h = S.h,
    f = physics(h)
  $('view').innerHTML = lantern(h)
  $('angle').textContent = fmt(f.angle) + '°'
  $('measure').textContent =
    'Masse ' +
    fmt(f.total) +
    ' g · Écart horizontal au point idéal ' +
    fmt(dist(f.c, h.pin)) +
    ' mm'
  $('board').innerHTML = diagram(h, false);parole31(h)
}
function mass(k, el) {
  if (el.checkValidity() && el.value) S.h[k] = +el.value
  render()
}
/** Deux façons de fabriquer : la lanterne « Un jardin suspendu » (légère, sans parois) ou le prisme à parois d'Astra. */
function modeleLanterne(calque) {
  const v = S.h.v, { area, g } = geometry(v), k = Math.sqrt((calque ? 4050 : 9200) / area)
  const w = v.map(([x, y]) => [80 + (x - g[0]) * k, 80 + (y - g[1]) * k]), p = [80 + (S.h.pin[0] - g[0]) * k, 80 + (S.h.pin[1] - g[1]) * k]
  const xs = w.map((q) => q[0]), ys = w.map((q) => q[1]), dx = 80 - (Math.min(...xs) + Math.max(...xs)) / 2, dy = 70 - (Math.min(...ys) + Math.max(...ys)) / 2
  const n = w.map(([x, y]) => [x + dx, y + dy])
  Object.assign(S.h, calque ? { calque: true, faces: false, height: 50, card: 250, top: 90, rod: 0.1, dessous: false } : { calque: false, faces: true, height: 120, card: 250, top: 250, rod: 2, paper: 70, dessous: false })
  if (valid(n)) { S.h.v = n; S.h.pin = [p[0] + dx, p[1] + dy]; resetGeo() }
  render()
}
function resetGeo() {
  Object.assign(S.h, {
    manual: false,found:false,order:[],lines:[],
    done: 0,
    help: false,
    first: null,
    assisted: false,
  })
}
// Une homothétie conserve les angles et la position relative du fil.
function triangleDimension(h, longueur) {
  const ratio = longueur / Math.max(...geometry(h.v).lengths)
  const centre = [0,1].map(i => {
    const valeurs = h.v.map(p => p[i])
    return (Math.min(...valeurs) + Math.max(...valeurs)) / 2
  })
  const image = p => add([80,70], mul(sub(p, centre), ratio))
  return { v: h.v.map(image), pin: image(h.pin) }
}
function tailleTriangle(h) {
  const actuel = Math.max(...geometry(h.v).lengths)
  const choix = [90,110,140].filter(n => valid(triangleDimension(h,n).v))
  if (!choix.length) return ''
  return `<label>Plus grand côté du triangle<select id="tailleTriangle" onchange="redimensionnerTriangle(+this.value)">
    <option value="" selected disabled>${fmt(actuel)} mm · taille actuelle</option>
    ${choix.map(n=>`<option value="${n}">${n} mm · ${n/10} cm</option>`).join('')}</select></label>
    <small>Choisis la taille avant de tracer. Les motifs sont conservés.</small>`
}
function redimensionnerTriangle(n) {
  const h=S.h, taille=triangleDimension(h,n)
  if (!valid(taille.v) || Math.abs(Math.max(...geometry(h.v).lengths)-n)<1e-6) return
  if (h.done && !confirm('Changer la taille efface les tracés de construction. Garder les motifs et continuer ?')) return render()
  Object.assign(h,taille,{best:null})
  resetGeo()
  render()
  save()
}

function changeShape(i) {
  let h = S.h
  h.shape = i
  if (i < 4) h.v = structuredClone(shapes[i])
  if(i<4)h.best=null; if (i < 4 && h.calque) { h.pin = depart(h.v); resetGeo(); return modeleLanterne(true) }
  h.pin = depart(h.v)
  resetGeo()
  render()
}
function vertex(j, k, el) {
  let v = structuredClone(S.h.v)
  v[j][k] = +el.value
  if (valid(v)) S.h.v = v
  else toast('Triangle refusé. Aire > 1 300 mm² et côtés de 35 à 175 mm.')
  changeShape(4)
}
function pinG() {
  S.h.pin = mean(S.h.v)
  go(0)
}
function bindGeo() {
  let b = $('board'),
    h = S.h
  function locate(e) {
    let svg = $('geo'),
      { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        svg.getScreenCTM().inverse(),
      ),
      p = [x, y]
    let { mids, g } = geometry(h.v)
    place(p)
  }
  function place(p) {
    if(step&&outil31(p))return
    let [x, y] = p
    let { mids, g } = geometry(h.v)
    if (!step) {
      let sign = h.v.map(([a, b], i) => {
        let [u, v] = h.v[(i + 1) % 3]
        return (x - a) * (v - b) - (y - b) * (u - a)
      })
      if (Math.min(...sign) >= -1e-6 || Math.max(...sign) <= 1e-6) {
        h.pin = p
        live()
      } else if (!b.matches(':active'))
        toast('Choisis un point dans le triangle.')
      return
    }
    let d = h.done,
      i = ids.find(k=>!(d<3?h.order:h.lines).includes(k))??0,
      ok = false,
      msg = ''
    if (d === 7) return
    if(d===5&&!h.first&&!h.found&&dist(p,g)<=4){
      h.found=true;h.tries++;render();return
    }
    if(d<3){
      const k=ids.find(i=>!h.order.includes(i)&&dist(p,mids[i])<=3.5)
      if(k!==undefined){h.order.push(k);ok=true}
    }else if(d<6){
      const k=ids.find(i=>!h.lines.includes(i)&&(dist(p,h.v[i])<=4||dist(p,mids[i])<=4))
      const pick=k===undefined?null:[k,dist(p,h.v[k])<=4]
      if(pick&&!h.first){h.first=pick;$('feedback').textContent='Touche l’autre extrémité de cette médiane.';return}
      ok=pick&&h.first&&pick[0]===h.first[0]&&pick[1]!==h.first[1]
      if(ok)h.lines.push(k)
      h.first=null
    }else ok=dist(p,g)<=4
    if (h.help) h.assisted = true
    h.tries++
    if (ok) {
      h.done++;if(h.done===6&&h.found)h.done=7;if(h.done===7)h.found=true
      liaison.progres('hoshi', { fait: h.assisted ? Math.min(h.done, 6) : h.done, total: 7 })
      if (h.done === 7) emit('validation', 'hoshi')
      render()
    } else {
      $('feedback').className = 'err'
      $('feedback').textContent =
        d < 3
          ? 'Vérifie que les deux segments ont la même longueur.'
          : d < 6
            ? 'Repars du sommet et cherche le milieu opposé.'
            : 'Observe le croisement des traits verts.'
      save()
    }
  }
  $('coords').onsubmit = (e) => {
    e.preventDefault()
    let f = e.target
    place([+f[0].value, +f[1].value]);if(!step)essai31()
    save()
    if ($('coords') !== f && $('coords')) $('coords').parentNode.open = true
  }
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId)
    locate(e)
  }
  b.onpointermove = (e) => {
    if (!step && b.hasPointerCapture(e.pointerId)) locate(e)
  }
  b.onpointerup = ()=>{if(!step)essai31();save()}
  if (!step) {
    live()
    tournerAuDoigt($('view'), () => h.yaw, (a) => { h.yaw = a; live();parole31(h,true) }, () => { save(); let r = document.querySelector('.scene + .between input'); if (r) r.value = h.yaw })
  }
}
