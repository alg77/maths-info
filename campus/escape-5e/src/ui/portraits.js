// Portraits illustrés (SVG) des personnages : générés à partir de la même « apparence » que les modèles 3D.
import { svg } from './dom.js';
import { AVATAR_OPTIONS, SPECIES } from '../player/avatar.js';

const pick = (look, k) => { const L = AVATAR_OPTIONS[k]; const i = look[k] ?? 0; return L[((i % L.length) + L.length) % L.length]; };

export function lookPortrait(look, size = 96) {
  const s = svg('svg', { viewBox: '0 0 100 100', width: size, height: size, 'aria-hidden': 'true' });
  const spKey = pick(look, 'species'); const sp = SPECIES[spKey]; const animal = !!sp.fur;
  const head = animal ? sp.fur : pick(look, 'skin');
  s.append(svg('rect', { width: 100, height: 100, fill: '#FDEEF1' }));
  s.append(svg('path', { d: 'M22 104 Q24 76 50 74 Q76 76 78 104 Z', fill: pick(look, 'outfit') }));
  if (pick(look, 'scarf') !== 'aucune') s.append(svg('rect', { x: 30, y: 72, width: 40, height: 9, rx: 4.5, fill: pick(look, 'scarf') }));
  // oreilles
  if (animal) {
    if (sp.ear === 'pointy' || sp.ear === 'round-tri') [-1, 1].forEach(k => s.append(svg('path', { d: `M${50 + k * 14} 26 L${50 + k * 30} 8 L${50 + k * 33} 34 Z`, fill: sp.fur }), svg('path', { d: `M${50 + k * 20} 26 L${50 + k * 29} 15 L${50 + k * 30} 30 Z`, fill: sp.inner || sp.light })));
    if (sp.ear === 'long') [-1, 1].forEach(k => s.append(svg('ellipse', { cx: 50 + k * 14, cy: 8, rx: 7, ry: 20, fill: sp.fur }), svg('ellipse', { cx: 50 + k * 14, cy: 9, rx: 3.5, ry: 15, fill: sp.inner })));
    if (sp.ear === 'round' || sp.ear === 'round-dark') [-1, 1].forEach(k => s.append(svg('circle', { cx: 50 + k * 24, cy: 24, r: 9, fill: sp.ear === 'round-dark' ? sp.dark : sp.fur })));
  } else [-1, 1].forEach(k => s.append(svg('path', { d: `M${50 + k * 24} 44 L${50 + k * 38} 34 L${50 + k * 26} 52 Z`, fill: head })));
  s.append(svg('ellipse', { cx: 50, cy: 47, rx: 27, ry: 25, fill: head }));
  // marques et museau
  if (spKey === 'shiba' || spKey === 'pandaroux' || spKey === 'lapin' || spKey === 'ours' || spKey === 'chat') s.append(svg('ellipse', { cx: 50, cy: 58, rx: spKey === 'shiba' ? 20 : 14, ry: 11, fill: sp.light }));
  if (spKey === 'panda') [-1, 1].forEach(k => s.append(svg('ellipse', { cx: 50 + k * 11, cy: 46, rx: 8, ry: 6.5, fill: sp.dark, transform: `rotate(${k * -25} ${50 + k * 11} 46)` })));
  if (spKey === 'pandaroux') [-1, 1].forEach(k => s.append(svg('path', { d: `M${50 + k * 12} 51 q${k * 2} 8 ${-k * 2} 14`, stroke: sp.dark, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' })));
  // cheveux (lutins)
  if (!animal) { const hc = pick(look, 'hairColor'), hs = pick(look, 'hair'); s.append(svg('path', { d: 'M23 46 Q24 20 50 20 Q76 20 77 46 Q66 34 50 35 Q34 34 23 46 Z', fill: hc })); if (hs === 'couettes') [-1, 1].forEach(k => s.append(svg('ellipse', { cx: 50 + k * 30, cy: 56, rx: 7, ry: 11, fill: hc }))); if (hs === 'chignon') s.append(svg('circle', { cx: 50, cy: 17, r: 8, fill: hc })); if (hs === 'longs' || hs === 'carré') [-1, 1].forEach(k => s.append(svg('rect', { x: k < 0 ? 20 : 72, y: 40, width: 8, height: hs === 'longs' ? 36 : 22, rx: 4, fill: hc }))); if (hs === 'bouclé') for (let i = 0; i < 7; i++) s.append(svg('circle', { cx: 26 + i * 8, cy: 27 + Math.abs(3 - i) * 2.4, r: 6, fill: hc })); }
  // yeux
  const face = pick(look, 'face'), ec = pick(look, 'eyes');
  [-1, 1].forEach(k => { const x = 50 + k * 11; if (face === 'joyeux') s.append(svg('path', { d: `M${x - 5} 49 Q${x} 43 ${x + 5} 49`, stroke: '#2b2433', 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' })); else s.append(svg('ellipse', { cx: x, cy: 47, rx: 4.6, ry: 5.6, fill: '#2b2433' }), svg('ellipse', { cx: x, cy: 48.5, rx: 3, ry: 3.6, fill: ec }), svg('circle', { cx: x - 1.6, cy: 45, r: 1.5, fill: '#fff' })); });
  s.append(svg('ellipse', { cx: 31, cy: 56, rx: 4.5, ry: 2.6, fill: 'rgba(232,130,150,.55)' }), svg('ellipse', { cx: 69, cy: 56, rx: 4.5, ry: 2.6, fill: 'rgba(232,130,150,.55)' }));
  if (animal) s.append(svg('ellipse', { cx: 50, cy: 55, rx: 3, ry: 2.2, fill: spKey === 'lapin' ? '#E58FA6' : '#2b2433' }), svg('path', { d: 'M45 59 q2.5 3 5 0 q2.5 3 5 0', stroke: '#2b2433', 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round' }));
  else s.append(svg('path', { d: 'M45 58 Q50 63 55 58', stroke: '#8a3b46', 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }));
  // lunettes
  const gl = pick(look, 'glasses'); if (gl !== 'aucune') [-1, 1].forEach(k => s.append(svg('circle', { cx: 50 + k * 11, cy: 47, r: 7, fill: 'none', stroke: gl === 'étoiles' ? '#D5AC68' : '#2b2433', 'stroke-width': 1.8 })));
  // chapeau
  const hat = pick(look, 'hat'), hc = pick(look, 'hatColor');
  if (hat === 'bonnet de Noël') s.append(svg('path', { d: 'M27 30 Q36 4 62 8 Q78 12 84 26 Q70 18 66 20 Q72 26 73 30 Z', fill: hc }), svg('rect', { x: 24, y: 27, width: 52, height: 8, rx: 4, fill: '#FBF7F2' }), svg('circle', { cx: 85, cy: 27, r: 5, fill: '#FBF7F2' }));
  if (hat === 'chapeau de lutin') s.append(svg('path', { d: 'M26 30 Q46 -6 70 4 Q60 14 74 30 Z', fill: hc }), svg('rect', { x: 24, y: 27, width: 52, height: 6, rx: 3, fill: '#F6D77B' }));
  if (hat === 'couronne de houx') for (let i = 0; i < 7; i++) s.append(svg('ellipse', { cx: 28 + i * 7.3, cy: 25 + Math.abs(3 - i) * 1.4, rx: 4.5, ry: 2.4, fill: i % 3 === 1 ? '#D3343B' : '#2F7A4F' }));
  if (hat === 'cache-oreilles' && !animal) [-1, 1].forEach(k => s.append(svg('circle', { cx: 50 + k * 27, cy: 47, r: 7, fill: hc })));
  return s;
}

export function portrait(id, def = {}) {
  if (def.look) return lookPortrait(def.look);
  const s = svg('svg', { viewBox: '0 0 100 100', width: 96, height: 96, 'aria-hidden': 'true' });
  const comp = { flocon: '#A9744F', neige: '#F5F8FC', frisson: '#243653', givrou: '#FFFFFF' };
  s.append(svg('rect', { width: 100, height: 100, fill: '#FDEEF1' }));
  if (comp[id]) {
    s.append(svg('circle', { cx: 50, cy: 58, r: 30, fill: comp[id], stroke: '#2b2433', 'stroke-width': 1.5 }));
    if (id === 'flocon') s.append(svg('path', { d: 'M35 32 L28 12 M65 32 L72 12', stroke: '#F4D6AD', 'stroke-width': 4 }), svg('circle', { cx: 50, cy: 68, r: 5, fill: '#E05454' }));
    if (id === 'neige') s.append(svg('path', { d: 'M30 38 L26 16 L42 30 Z M70 38 L74 16 L58 30 Z', fill: '#F5F8FC', stroke: '#2b2433' }));
    if (id === 'frisson') s.append(svg('ellipse', { cx: 50, cy: 66, rx: 18, ry: 16, fill: '#F7F4EE' }), svg('path', { d: 'M46 60 L54 60 L50 68 Z', fill: '#F0A04B' }));
    if (id === 'givrou') s.append(svg('path', { d: 'M50 60 L68 63 L50 65 Z', fill: '#F0A04B' }), svg('rect', { x: 34, y: 18, width: 32, height: 14, fill: '#2b2433' }));
    s.append(svg('circle', { cx: 41, cy: 54, r: 4, fill: '#2b2433' }), svg('circle', { cx: 59, cy: 54, r: 4, fill: '#2b2433' }));
    return s;
  }
  if (id === 'perenoel') return lookPortrait({ species: 0, skin: 1, hairColor: 3, hair: 0, eyes: 2, face: 1, outfit: 0, hat: 0, hatColor: 0, scarf: 5 }).appendChild(svg('path', { d: 'M24 56 Q50 102 76 56 Q64 70 50 70 Q36 70 24 56 Z', fill: '#fff' })).ownerSVGElement;
  if (id === 'etincelle') {
    s.append(svg('circle', { cx: 50, cy: 54, r: 28, fill: '#C5A3ED' }), svg('path', { d: 'M50 6 L55 20 L70 20 L58 29 L62 43 L50 35 L38 43 L42 29 L30 20 L45 20 Z', fill: '#F6D77B' }));
    [-1, 1].forEach(k => s.append(svg('ellipse', { cx: 50 + k * 11, cy: 54, rx: 5, ry: 6.5, fill: '#2b2433' }), svg('circle', { cx: 48.5 + k * 11, cy: 51, r: 1.8, fill: '#fff' })));
    s.append(svg('path', { d: 'M45 65 Q50 69 55 65', stroke: '#40335C', 'stroke-width': 2.2, fill: 'none' }));
    return s;
  }
  return lookPortrait({ species: 0, outfit: 0, hat: 0 });
}
