const themes = [
  [
    'Kitsune',
    'Animaux kawaii',
    'Place les oreilles en miroir autour du museau.',
  ],
  ['Hanami', 'Sakura', 'Répète cinq pétales autour d’un cœur doré.'],
  [
    'Fuji au soir',
    'Paysages',
    'Superpose trois plans du plus clair au plus sombre.',
  ],
  ['Tama', 'Robotique', 'Crée une expression avec deux yeux lumineux.'],
  [
    'Lame de lune',
    'RPG et fantasy',
    'Suis la diagonale avec un reflet contrasté.',
  ],
  [
    'Orbites',
    'Spatial',
    'Fais passer un anneau devant et derrière la planète.',
  ],
  ['Terminal', 'Informatique', 'Détache le curseur clair sur un écran sombre.'],
  [
    'Fantôme melon',
    'Arcade rétro',
    'Alterne les hauteurs pour donner du mouvement.',
  ],
  [
    'Petit dragon',
    'Créatures imaginaires',
    'Ajoute deux cornes et des ailes en escalier.',
  ],
  ['Asanoha libre', 'Géométrie', 'Répète un losange par translations.'],
  [
    'Les sept feux',
    'Constellations',
    'Relie les points puis accentue deux étoiles.',
  ],
  ['Vagues', 'Motifs japonais', 'Décale chaque rangée d’un demi-motif.'],
]
const palettes = [
  [
    '#312b46',
    '#bb455a',
    '#ed8653',
    '#ffcc74',
    '#fff3d4',
    '#6caa91',
    '#487191',
    '#a684bb',
  ],
  [
    '#332144',
    '#a63c69',
    '#e77595',
    '#ffbbbc',
    '#fff5e0',
    '#8aafa3',
    '#5a7194',
    '#b78ccc',
  ],
  [
    '#172f4a',
    '#32788c',
    '#64bcb6',
    '#eacf87',
    '#fff9ec',
    '#95ba75',
    '#5176ba',
    '#927dc7',
  ],
]
function sprite(t, n = 16, b = 0) {
  let a = Array(n * n).fill(''),
    P = palettes[b]
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let x = Math.floor(((i + 0.5) * 16) / n),
        y = Math.floor(((j + 0.5) * 16) / n),
        u = Math.min(x, 15 - x),
        d = 7.5 - u,
        v = y - 7.5,
        r = Math.hypot(d, v),
        k = -1
      const set = (ok, c) => {
        if (ok) k = c
      }
      switch (t) {
        case 0:
        case 8:
          set(y >= 2 && y <= 13 && u >= 1 && u <= y - 1 && y + u <= 12, 0)
          set(y >= 3 && u >= 2 && u <= y - 2 && y + u <= 10, t ? 3 : 1)
          set(y >= 5 && y <= 14 && u >= Math.max(1, 6 - y, 2 * y - 23), 0)
          set(
            y >= 6 && y <= 13 && u >= Math.max(2, 8 - y, 2 * y - 21),
            t ? 5 : 2,
          )
          set(
            y >= 10 && y <= 13 && u >= Math.max(2, 2 * y - 21) && y >= u + 6,
            4,
          )
          set((u === 5 && (y === 8 || y === 9)) || (u === 7 && y === 11), 0)
          set(y === 10 && u === 3, 1)
          if (t) set(u < 3 && y >= 7 && y <= 11 - u, 7)
          break
        case 1:
          set(
            r < 5.6 + 1.6 * Math.cos(5 * Math.atan2(x - 7.5, -v)),
            r > 5 ? 1 : r > 2 ? 2 : 3,
          )
          set(r < 1, 4)
          break
        case 2:
          set(Math.hypot(x - 11, y - 4) < 3, 3)
          set(y >= d + 3, 6)
          set(y >= d + 3 && y < 7 + (x % 2), 4)
          set(y >= 10 + Math.round(Math.sin(x * 0.5) * 2), 5)
          set(y >= 14, 0)
          break
        case 3:
        case 6:
          set(t === 3 && u === 7 && y >= 1 && y < 5, y < 3 ? 1 : 0)
          set(u >= 1 && y >= 4 && y <= 12, 0)
          set(u >= 2 && y >= 5 && y <= 11, 6)
          set(u >= 3 && y >= 6 && y <= 10, 0)
          set(
            t === 3
              ? u === 5 && y >= 7 && y <= 9
              : (x === 4 + Math.abs(y - 8) && y >= 7 && y <= 9) ||
                  (x >= 8 && x <= 10 && y === 9),
            3,
          )
          set((y === 13 && u >= 6) || (y === 14 && u >= 3), 0)
          break
        case 4:
          set(
            Math.abs(x + y - 15) <= 2 && x >= 4 && x <= 14 && y >= 1 && y <= 11,
            x + y === 15 ? 4 : 6,
          )
          set(Math.abs(x + y - 15) <= 1 && x < 6 && x > 0, 0)
          set(Math.abs(y - x - 5) <= 1 && x >= 2 && x <= 8, 3)
          break
        case 5:
          set(r <= 5, y < 6 ? 3 : y < 10 ? 2 : 1)
          set(Math.abs(x + 3 * y - 30) < 4 && (r > 5 || y >= 8), 4)
          set((x === 2 && y === 3) || (x === 13 && y === 12), 3)
          break
        case 7:
          set(y >= 2 && u >= Math.max(1, 6 - y) && y <= 12 + (u % 3), 5)
          set(y >= 6 && y <= 8 && u >= 4 && u <= 5, 4)
          set(y >= 7 && y <= 8 && u === 5, 0)
          break
        case 9:
          set(Math.abs((x % 8) - 3.5) + Math.abs((y % 8) - 3.5) === 4, 6)
          set(x % 8 === 4 && y % 8 === 4, 2)
          break
        case 10:
          for (let [X, Y] of [
            [1, 3],
            [4, 4],
            [6, 7],
            [9, 8],
            [13, 7],
            [12, 11],
            [8, 12],
          ]) {
            set(x === X && y === Y, 3)
            set(
              (X === 4 || X === 12) && Math.abs(x - X) + Math.abs(y - Y) === 1,
              4,
            )
          }
          if (
            k < 0 &&
            ((x >= 1 &&
              x <= 13 &&
              y === Math.round(3 + Math.min(5, (x - 1) * 0.65))) ||
              (x >= 8 && x <= 12 && y === 12) ||
              (x === 12 && y >= 8 && y <= 11))
          )
            k = 6
          break
        case 11:
          let m = Math.hypot(
            ((x + 4 * Math.floor(y / 4)) % 8) - 3.5,
            3 - (y % 4),
          )
          set(m < 4, Math.floor(m) % 2 ? 6 : 5)
      }
      if (k >= 0) a[j * n + i] = P[k]
    }
  return a
}
function bitmap(a, n, bg = '') {
  let c = document.createElement('canvas')
  c.width = c.height = n
  let ctx = c.getContext('2d')
  a.forEach((v, i) => {
    if (v || bg) {
      ctx.fillStyle = v || bg
      ctx.fillRect(i % n, Math.floor(i / n), 1, 1)
    }
  })
  return c.toDataURL()
}
function sky(key) {
  let stars = Array.from(
    { length: 85 },
    (_, i) =>
      '<circle cx="' +
      ((i * 137) % 1220) +
      '" cy="' +
      ((i * i * 31) % 153) +
      '" r="' +
      (0.55 + (i % 3) * 0.38) +
      '" fill="#ffefc2"/>',
  ).join('')
  let lamp = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -200V0M0 64v17" stroke="#351f38" stroke-width="2"/><circle cy="32" r="63" fill="url(#l${key})"/><rect x="-23" width="46" height="63" rx="18" fill="#fc9162"/><rect x="-16" width="32" height="63" rx="14" fill="#ffcd75"/><rect x="-7" width="14" height="63" rx="6" fill="#fff1ae"/><path d="M-14 1h28M-14 62h28" stroke="#542f40" stroke-width="7"/><path d="M-22 14h44M-23 23h46M-23 32h46M-23 41h46M-22 50h44" stroke="#c55042" opacity=".55"/><path d="M0 75l-5 17h10Z" fill="#ec6851"/></g>`
  return `<defs><linearGradient id="s${key}" x2="0" y2="1"><stop stop-color="#232544"/><stop offset=".52" stop-color="#65517a"/><stop offset="1" stop-color="#fc9a79"/></linearGradient><radialGradient id="l${key}"><stop stop-color="#ffcd76" stop-opacity=".85"/><stop offset="1" stop-color="#ffc16a" stop-opacity="0"/></radialGradient><linearGradient id="f${key}"><stop stop-color="#272843"/><stop offset=".65" stop-color="#302849" stop-opacity="0"/></linearGradient></defs>
 <rect width="1220" height="170" fill="url(#s${key})"/>${stars}<circle cx="832" cy="58" r="50" fill="url(#l${key})"/><circle cx="832" cy="58" r="27" fill="#fff0bc"/>
 <path fill="#644668" d="M0 164L720 112 817 144 948 69 1130 152 1220 99V170H0"/><path fill="#eba39a" d="M900 96L948 69 1000 93 959 84 966 91 943 82 928 94 930 86Z"/>
 <path fill="#413453" d="M0 169L707 113Q820 182 964 130T1220 137V170H0"/>
 ${[0, 1, 2].map((i) => `<g transform="translate(1040 ${66 + i * 29}) scale(${0.8 + i * 0.18})"><path fill="#322741" d="M0 -40L3 -9Q35 13 54 4L43 14H29V40H-29V14H-43L-54 4Q-35 13 -3 -9Z"/><path stroke="#ffba72" stroke-width="10" stroke-dasharray="6 4" d="M-23 22h48"/></g>`).join('')}
 <path fill="#28273f" d="M0 140Q550 110 766 164Q907 136 1010 154L1219 105V170H0"/><rect width="1220" height="170" fill="url(#f${key})"/>
 ${lamp(660, 5, 0.82) + lamp(735, 27, 1.25) + lamp(905, -8, 0.66) + lamp(1132, 16, 1.48) + lamp(1194, -10, 0.8)}
 ${Array.from({ length: 26 }, (_, i) => `<ellipse cx="${550 + ((i * 193) % 680)}" cy="${(i * i * 21) % 170}" rx="4" ry="1.8" transform="rotate(${i * 31} ${550 + ((i * 193) % 680)} ${(i * i * 21) % 170})" fill="#ffbdbe"/>`).join('')}`
}

// Nom de chaque couleur des palettes : plus parlant qu'un code sur une fiche de découpe.
const nomsCouleurs = [
  ['violet nuit', 'rouge cerise', 'orange', 'jaune miel', 'crème', 'vert sauge', 'bleu', 'lilas'],
  ['prune', 'framboise', 'rose', 'rose pâle', 'ivoire', 'vert d’eau', 'bleu gris', 'mauve'],
  ['bleu nuit', 'bleu canard', 'turquoise', 'jaune sable', 'blanc cassé', 'vert feuille', 'bleu', 'violet'],
]
const nomCouleur = (c) => { for (let i = 0; i < 3; i++) { const j = palettes[i].indexOf(c); if (j >= 0) return nomsCouleurs[i][j] } return c }

// Motifs traditionnels, tracés exactement (repris de la fiche « Un jardin suspendu »). Unité : le millimètre.
const motifs = [
  { id: 'uroko', nom: 'Uroko', texte: 'Les écailles : des triangles équilatéraux, un sur deux colorié.', couleur: '#e59aa6' },
  { id: 'seigaiha', nom: 'Seigaiha', texte: 'Les vagues : des arcs de cercle de même centre, au compas.', couleur: '#7f9a78' },
  { id: 'asanoha', nom: 'Asanoha', texte: 'La feuille de chanvre : chaque triangle équilatéral est relié à son centre de gravité.', couleur: '#7e2f3c' },
]
const R3 = Math.sqrt(3), n3 = (x) => +x.toFixed(3)
/** Balise <pattern> répétable ; t = côté du triangle ou rayon, en unités du dessin. */
function motifSvg(k, id, t = 10, fond = '#fffaf2') {
  const c = motifs[k].couleur
  if (k === 0) { const H = t * R3; return `<pattern id="${id}" width="${t}" height="${n3(H)}" patternUnits="userSpaceOnUse"><rect width="${t}" height="${n3(H)}" fill="${fond}"/><path fill="${c}" d="M0 ${n3(H / 2)}H${t}L${t / 2} 0ZM${-t / 2} ${n3(H)}H${t / 2}L0 ${n3(H / 2)}ZM${t / 2} ${n3(H)}H${t * 1.5}L${t} ${n3(H / 2)}Z"/></pattern>` }
  if (k === 1) {
    const r = t * 0.75, rond = (x, y) => [1, 0.72, 0.44].map((q) => `<circle cx="${n3(x)}" cy="${n3(y)}" r="${n3(r * q)}"/>`).join('')
    let s = ''; for (let j = -1; j <= 3; j++) for (let i = -1; i <= 2; i++) s += rond(i * 2 * r + (j % 2 ? r : 0), (j + 1) * r / 2)
    return `<pattern id="${id}" width="${n3(2 * r)}" height="${n3(r)}" patternUnits="userSpaceOnUse"><g fill="${fond}" stroke="${c}" stroke-width="${n3(t * 0.075)}">${s}</g></pattern>`
  }
  const a = t * 1.5, H = a * R3 / 2, P = []
  for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) {
    const x = i * a + (j % 2 ? a / 2 : 0), y = j * H
    for (const tri of [[[x, y], [x + a, y], [x + a / 2, y + H]], [[x + a, y], [x + 1.5 * a, y + H], [x + a / 2, y + H]]]) {
      const g = [0, 1].map((q) => (tri[0][q] + tri[1][q] + tri[2][q]) / 3)
      P.push('M' + tri.map((p) => p.map(n3).join(' ')).join('L') + 'Z', ...tri.map((p) => `M${g.map(n3).join(' ')}L${p.map(n3).join(' ')}`))
    }
  }
  return `<pattern id="${id}" width="${n3(a)}" height="${n3(2 * H)}" patternUnits="userSpaceOnUse"><rect width="${n3(a)}" height="${n3(2 * H)}" fill="${fond}"/><path d="${P.join('')}" fill="none" stroke="${c}" stroke-width="${n3(t * 0.07)}" stroke-linejoin="round"/></pattern>`
}
const papier = (k, fond) => `<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 80 80"><defs>${motifSvg(k, 'm', 10, fond)}</defs><rect width="80" height="80" fill="url(#m)"/></svg>`
export { themes, palettes, sprite, bitmap, sky, nomCouleur, motifs, motifSvg, papier }
