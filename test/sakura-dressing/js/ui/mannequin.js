// Mannequin original, inspiré du dessin animé japonais (silhouette fine, grands yeux),
// dessiné en SVG. Repère 600 × 900, identique à la planche des tenues.

export const SKINS = [
  { key: 'porcelaine', label: 'Porcelaine', hex: '#F6E2D4' },
  { key: 'clair', label: 'Clair', hex: '#EFCDB5' },
  { key: 'dore', label: 'Doré', hex: '#DDAF89' },
  { key: 'mat', label: 'Mat', hex: '#C08860' },
  { key: 'ebene', label: 'Ébène', hex: '#87583B' },
];
export const HAIR_COLORS = [
  { key: 'chatain', label: 'Châtain', hex: '#5C3B2C' },
  { key: 'brun', label: 'Brun', hex: '#2F221D' },
  { key: 'noir', label: 'Noir', hex: '#1D1817' },
  { key: 'blond', label: 'Blond', hex: '#C6A06A' },
  { key: 'roux', label: 'Roux', hex: '#9B4A2B' },
  { key: 'sakura', label: 'Rose sakura', hex: '#D49AA6' },
];
export const HAIR_STYLES = [
  { key: 'long', label: 'Longs' },
  { key: 'carre', label: 'Carré' },
  { key: 'chignon', label: 'Chignon' },
  { key: 'queue', label: 'Queue-de-cheval' },
];
export const DEFAULT_MANNEQUIN = { skin: 'clair', hair: 'long', hairColor: 'chatain', face: true };

const pick = (list, key) => (list.find((x) => x.key === key) || list[0]).hex;
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${600 - Number(x)},${y}`);

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}

const LEG = 'M246,440 L298,440 L297,470 C295,560 293,640 291,700 C290,760 289,790 289,806 L270,806 C268,760 263,700 259,640 C253,560 245,500 246,440 Z';
const ARM = 'M240,226 C222,234 213,258 211,300 C207,350 200,402 195,456 L212,459 C218,406 228,356 236,312 C240,286 245,260 248,240 Z';
const TORSO = 'M287,204 L313,204 C331,214 361,212 369,228 C373,280 346,320 341,360 C346,390 359,410 357,442 L243,442 C241,410 254,390 259,360 C254,320 227,280 231,228 C239,212 269,214 287,204 Z';
const FACE = 'M248,104 C248,58 352,58 352,104 C352,140 330,175 300,186 C270,175 248,140 248,104 Z';

function hairBack(style, c) {
  switch (style) {
    case 'carre': return `<path d="M236,102 C232,36 368,36 364,102 L368,192 C342,204 258,204 232,192 Z" fill="${c}"/>`;
    case 'chignon': return `<circle cx="300" cy="46" r="30" fill="${c}"/><path d="M290,20 q10,-8 20,0" stroke="${shade(c, 1.35)}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'queue': return `<path d="M346,70 C392,90 398,170 384,250 C378,282 362,300 350,296 C366,250 368,170 334,104 Z" fill="${c}"/>`;
    default: return `<path d="M238,100 C232,34 368,34 362,100 L376,300 C350,322 250,322 224,300 Z" fill="${c}"/>`;
  }
}

function hairFront(style, c) {
  const hl = shade(c, 1.3);
  const cap = style === 'chignon' || style === 'queue'
    ? `<path d="M246,112 C238,46 362,46 354,112 C344,86 326,74 300,74 C274,74 256,86 246,112 Z" fill="${c}"/>`
    : `<path d="M246,114 C244,52 356,52 354,114 C340,94 322,84 306,98 C294,82 270,88 258,104 C254,108 250,110 246,114 Z" fill="${c}"/>`;
  const side = style === 'long' || style === 'carre'
    ? `<path d="M248,100 C240,130 240,160 246,190 L256,186 C252,160 252,130 256,108 Z" fill="${c}"/>${`<path d="M248,100 C240,130 240,160 246,190 L256,186 C252,160 252,130 256,108 Z" fill="${c}"/>`.replace(/d="([^"]+)"/, (m, d) => `d="${mirror(d)}"`)}`
    : '';
  return `${cap}${side}<path d="M274,70 q22,-10 44,0" stroke="${hl}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>`;
}

function face(skin) {
  const line = '#4A332B';
  const eye = (cx, flip) => {
    const lash = flip ? `M${cx + 16},122 Q${cx},110 ${cx - 16},121` : `M${cx - 16},122 Q${cx},110 ${cx + 16},121`;
    return `<ellipse cx="${cx}" cy="131" rx="8.5" ry="10.5" fill="#5A3B30"/><ellipse cx="${cx}" cy="134" rx="5" ry="6" fill="#3A2620"/>`
      + `<circle cx="${cx + 3}" cy="126" r="2.8" fill="#fff"/><circle cx="${cx - 3}" cy="137" r="1.2" fill="#fff" opacity=".8"/>`
      + `<path d="${lash}" stroke="${line}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  };
  return eye(278) + eye(322, true)
    + `<path d="M264,108 Q277,102 290,106" stroke="${line}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`
    + `<path d="M336,108 Q323,102 310,106" stroke="${line}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`
    + `<path d="M300,143 l-2,6 l3,0" stroke="${shade(skin, 0.78)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    + `<path d="M292,160 Q300,165 308,160" stroke="#B76E79" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="266" cy="150" rx="10" ry="5" fill="#E79AA4" opacity=".4"/><ellipse cx="334" cy="150" rx="10" ry="5" fill="#E79AA4" opacity=".4"/>`;
}

/** @param opts { skin, hair, hairColor, face } */
export function mannequinSvg(opts = {}) {
  const o = { ...DEFAULT_MANNEQUIN, ...opts };
  const skin = pick(SKINS, o.skin);
  const hair = pick(HAIR_COLORS, o.hairColor);
  const skinLine = shade(skin, 0.8);
  const base = '#ECE4DB', baseLine = '#C9BBAE';
  const body = (d) => `<path d="${d}" fill="${skin}" stroke="${skinLine}" stroke-width="1.6" stroke-linejoin="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900" width="600" height="900">`
    + `<ellipse cx="300" cy="842" rx="120" ry="14" fill="#000" opacity=".07"/>`
    + hairBack(o.hair, hair)
    + body(ARM) + body(mirror(ARM))
    + `<ellipse cx="203" cy="470" rx="10" ry="16" fill="${skin}" stroke="${skinLine}" stroke-width="1.6"/>`
    + `<ellipse cx="397" cy="470" rx="10" ry="16" fill="${skin}" stroke="${skinLine}" stroke-width="1.6"/>`
    + body(LEG) + body(mirror(LEG))
    + `<ellipse cx="278" cy="816" rx="17" ry="9" fill="${skin}" stroke="${skinLine}" stroke-width="1.6"/>`
    + `<ellipse cx="322" cy="816" rx="17" ry="9" fill="${skin}" stroke="${skinLine}" stroke-width="1.6"/>`
    + `<rect x="288" y="176" width="24" height="36" rx="8" fill="${skin}" stroke="${skinLine}" stroke-width="1.6"/>`
    + body(TORSO)
    // Tenue de base neutre (maillot et short) pour un mannequin sobre.
    + `<path d="M262,252 C282,264 318,264 338,252 L344,332 C342,362 350,402 356,444 L328,474 L300,462 L272,474 L244,444 C250,402 258,362 256,332 Z" fill="${base}" stroke="${baseLine}" stroke-width="1.6" stroke-linejoin="round"/>`
    + `<path d="M266,254 L262,222 M334,254 L338,222" stroke="${baseLine}" stroke-width="3" stroke-linecap="round"/>`
    + `<path d="${FACE}" fill="${skin}" stroke="${skinLine}" stroke-width="1.6"/>`
    + (o.face ? face(skin) : '')
    + hairFront(o.hair, hair)
    + `</svg>`;
}

export const svgDataUrl = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
