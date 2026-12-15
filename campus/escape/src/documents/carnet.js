// Carnet de mission (élève) et corrigé (professeur), dans la direction artistique du site « Maths & informatique ».
// Objectif : 4 pages A4 maximum, rapide à remplir (cases à compléter, cases à cocher, tableaux courts).
// Construit à partir de la MÊME instance pédagogique que le jeu.
import { Q } from '../math/rational.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fr = (s) => esc(s).replace(/(\d+)\/(\d+)/g, '<span class="fr"><span>$1</span><span>$2</span></span>');


// Illustration de couverture « Mission Noël » (SVG original, imprimable, reconnaissable de loin) :
// village de nuit, sapin et étoile brisée en six cristaux, lutins shiba et panda roux en bonnet de Noël.
function animalElf(x, y, k, fur, light, kind, flip) {
  const sx = flip ? -1 : 1;
  const ears = kind === 'shiba'
    ? `<path d="M-30 -22 L-24 -52 L-6 -34 Z M30 -22 L24 -52 L6 -34 Z" fill="${fur}"/><path d="M-24 -28 L-21 -44 L-12 -34 Z M24 -28 L21 -44 L12 -34 Z" fill="${light}"/>`
    : `<path d="M-32 -20 Q-34 -50 -10 -36 Z M32 -20 Q34 -50 10 -36 Z" fill="${fur}"/><path d="M-27 -26 Q-28 -42 -14 -34 Z M27 -26 Q28 -42 14 -34 Z" fill="${light}"/>`;
  const marks = kind === 'shiba'
    ? `<ellipse cx="0" cy="10" rx="24" ry="15" fill="${light}"/><ellipse cx="-14" cy="-14" rx="4" ry="2.6" fill="${light}"/><ellipse cx="14" cy="-14" rx="4" ry="2.6" fill="${light}"/>`
    : `<ellipse cx="0" cy="11" rx="19" ry="12" fill="${light}"/><ellipse cx="-15" cy="-14" rx="6" ry="4" fill="${light}"/><ellipse cx="15" cy="-14" rx="6" ry="4" fill="${light}"/><path d="M-12 0 q2 9 -2 16 M12 0 q-2 9 2 16" stroke="#5A2A18" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${k * sx} ${k})">
    <path d="M-22 34 Q-24 74 0 76 Q24 74 22 34 Z" fill="#A94043"/><rect x="-24" y="56" width="48" height="6" rx="3" fill="#3B2A33"/><rect x="-5" y="55" width="10" height="8" rx="2" fill="#F6D77B"/>
    <path d="M-20 36 L-12 44 L-4 36 L4 44 L12 36 L20 44" fill="none" stroke="#FBF7F2" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="-27" cy="52" rx="7" ry="9" fill="${fur}"/><ellipse cx="27" cy="46" rx="7" ry="9" fill="${fur}" transform="rotate(-30 27 46)"/>
    ${ears}<ellipse cx="0" cy="0" rx="36" ry="33" fill="${fur}"/>${marks}
    <ellipse cx="-12" cy="-2" rx="6" ry="7.5" fill="#2b2433"/><ellipse cx="12" cy="-2" rx="6" ry="7.5" fill="#2b2433"/><circle cx="-14" cy="-5" r="2.2" fill="#fff"/><circle cx="10" cy="-5" r="2.2" fill="#fff"/>
    <ellipse cx="0" cy="8" rx="4" ry="3" fill="#2b2433"/><path d="M-6 13 q3 4 6 0 q3 4 6 0" stroke="#2b2433" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="-24" cy="9" rx="6" ry="3.6" fill="rgba(232,130,150,.6)"/><ellipse cx="24" cy="9" rx="6" ry="3.6" fill="rgba(232,130,150,.6)"/>
    <path d="M-30 -20 Q-20 -64 10 -60 Q34 -56 44 -30 Q30 -40 24 -38 Q30 -30 30 -22 Z" fill="#C8343B"/><rect x="-33" y="-26" width="66" height="11" rx="5.5" fill="#FBF7F2"/><circle cx="46" cy="-28" r="7" fill="#FBF7F2"/>
  </g>`;
}
function starPts(cx, cy, R, r) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r : R; d += `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)} `; } return d; }
export function noelBanner({ teacher = false, title = 'Mission Noël', subtitle = 'Le mystère de l’étoile brisée', tag = '' } = {}) {
  const W = 760, H = 230;
  const crystals = ['#E05454', '#5AA9E6', '#9B6BD1', '#F0A04B', '#E58AA6', '#6CC28A'];
  // fragments de l'étoile, éclatés autour du sommet du sapin
  const shards = crystals.map((c, i) => { const a = -Math.PI / 2 + i * Math.PI / 3 + 0.3; const x = 150 + Math.cos(a) * 46, y = 50 + Math.sin(a) * 34; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 57})"><path d="M0 -11 L7 0 L0 11 L-7 0 Z" fill="${c}" stroke="#fff" stroke-width="1.5"/><circle cx="2" cy="-4" r="1.6" fill="#fff" opacity=".8"/></g>`; }).join('');
  let snow = ''; const seedPts = [[40, 30], [90, 95], [230, 28], [300, 70], [380, 22], [470, 60], [520, 18], [600, 46], [690, 26], [720, 88], [250, 120], [430, 110], [60, 150], [560, 120], [650, 140], [340, 150]];
  seedPts.forEach(([x, y], i) => { snow += i % 3 ? `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3)}" fill="#fff" opacity=".85"/>` : `<g transform="translate(${x} ${y})" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"><path d="M-6 0 H6 M0 -6 V6 M-4 -4 L4 4 M4 -4 L-4 4"/></g>`; });
  const bulbs = Array.from({ length: 22 }, (_, i) => { const x = 14 + i * 34.5; const y = 12 + Math.sin((i / 21) * Math.PI) * 14 + (i % 2) * 3; return `<circle cx="${x.toFixed(1)}" cy="${(y + 6).toFixed(1)}" r="5.2" fill="${crystals[i % 6]}"/><circle cx="${(x - 1.5).toFixed(1)}" cy="${(y + 4.5).toFixed(1)}" r="1.6" fill="#fff" opacity=".8"/>`; }).join('');
  const house = (x, y, w, h, wall, roof) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${wall}"/><path d="M${x - 8} ${y + 4} L${x + w / 2} ${y - h * 0.62} L${x + w + 8} ${y + 4} Z" fill="${roof}"/><path d="M${x - 6} ${y + 2} L${x + w / 2} ${y - h * 0.56} L${x + w + 6} ${y + 2}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="${x + w * 0.18}" y="${y + h * 0.28}" width="${w * 0.22}" height="${h * 0.26}" rx="2" fill="#F6D77B"/><rect x="${x + w * 0.6}" y="${y + h * 0.28}" width="${w * 0.22}" height="${h * 0.26}" rx="2" fill="#F6D77B"/><rect x="${x + w * 0.4}" y="${y + h * 0.58}" width="${w * 0.2}" height="${h * 0.42}" rx="3" fill="#80513C"/></g>`;
  return `<svg class="banner" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title} — ${subtitle}">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#40335C"/><stop offset=".7" stop-color="#6B4E8C"/><stop offset="1" stop-color="#C88AA8"/></linearGradient>
  <linearGradient id="aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#70D8C8" stop-opacity="0"/><stop offset=".35" stop-color="#70D8C8" stop-opacity=".55"/><stop offset=".7" stop-color="#F2A6C2" stop-opacity=".5"/><stop offset="1" stop-color="#F2A6C2" stop-opacity="0"/></linearGradient>
  <clipPath id="clipB"><rect width="${W}" height="${H}" rx="22"/></clipPath></defs>
  <g clip-path="url(#clipB)">
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <path d="M0 70 Q190 20 380 62 T760 40 L760 96 Q560 74 380 104 T0 112 Z" fill="url(#aur)"/>
  ${snow}
  <path d="M0 0 Q 380 30 760 0" fill="none" stroke="#2F7A4F" stroke-width="3"/>${bulbs}
  <path d="M0 178 Q120 150 250 172 T520 166 T760 160 L760 ${H} L0 ${H} Z" fill="#DCEBF5"/>
  ${house(26, 150, 46, 34, '#F4D6AD', '#A94043')}${house(640, 136, 56, 42, '#F7EAD4', '#8059AB')}
  <path d="M0 196 Q200 176 400 196 T760 188 L760 ${H} L0 ${H} Z" fill="#FFFFFF"/>
  <!-- sapin et étoile brisée -->
  <rect x="142" y="178" width="16" height="22" fill="#80513C"/>
  <path d="M150 64 L196 128 H176 L210 176 H90 L124 128 H104 Z" fill="#355D48"/>
  <path d="M150 64 L172 96 H162 L184 128" fill="none" stroke="#2F5A43" stroke-width="3"/>
  <circle cx="132" cy="140" r="6" fill="#E05454"/><circle cx="170" cy="116" r="5.5" fill="#F6D77B"/><circle cx="160" cy="160" r="6" fill="#5AA9E6"/><circle cx="118" cy="168" r="5" fill="#E58AA6"/><circle cx="186" cy="164" r="5" fill="#9B6BD1"/>
  <polygon points="${starPts(150, 50, 24, 10)}" fill="none" stroke="#F6D77B" stroke-width="2.2" stroke-dasharray="5 4"/>
  ${shards}
  <path d="M150 50 l-3 -6 M150 50 l5 -4 M150 50 l1 7" stroke="#fff" stroke-width="1.6" opacity=".9"/>
  <!-- titre -->
  <text x="${W / 2 + 40}" y="112" text-anchor="middle" font-family="'Style Script', Georgia, cursive" font-size="74" fill="#FFFFFF" stroke="#40335C" stroke-width="1.2" paint-order="stroke">${title}</text>
  <text x="${W / 2 + 40}" y="146" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="22" fill="#FDEEF1">${subtitle}</text>
  ${tag ? `<g transform="translate(${W / 2 + 40} 172)"><rect x="-92" y="-15" width="184" height="26" rx="13" fill="${teacher ? '#94516f' : '#FDEEF1'}"/><text x="0" y="4" text-anchor="middle" font-family="'Concert One', sans-serif" font-size="15" fill="${teacher ? '#fff' : '#94516f'}" letter-spacing="1">${tag}</text></g>` : ''}
  <!-- lutins : shiba et panda roux -->
  ${animalElf(575, 170, 0.78, '#E39A55', '#FBEBD6', 'shiba', false)}
  ${animalElf(700, 178, 0.68, '#C45A2A', '#FFF6EA', 'pandaroux', true)}
  <g transform="translate(636 194)"><rect x="-13" y="-13" width="26" height="22" rx="3" fill="#5AA9E6"/><rect x="-2" y="-13" width="4" height="22" fill="#F6D77B"/><path d="M0 -13 q-9 -9 -12 -2 q4 4 12 2 q9 -9 12 -2 q-4 4 -12 2" fill="#F6D77B"/></g>
  </g></svg>`;
}

export function buildCarnetHtml({ manifest, instance, config, team, teacher, fonts = {} }) {
  const T = !!teacher;
  const bx = (w = 3, val = '') => T ? `<span class="ans" style="min-width:${w}em">${fr(val)}</span>` : `<span class="bx" style="width:${w}em"></span>`;
  const ck = (label, on) => `<span class="ck">${T && on ? '☑' : '☐'} ${esc(label)}</span>`;
  const P = (id) => { for (const m of instance.missions) { const p = m.puzzles.find(x => x.id === id); if (p) return p; } return null; };
  const has = (id) => !!instance.missions.find(m => m.id === id);
  const cards = [];
  const card = (id, title, body, wide) => { const d = manifest.missions.find(x => x.id === id); cards.push(`<section class="card${wide ? ' wide' : ''}"><div class="head"><span class="badge" style="background:${d?.crystal?.color || '#faedf2'}22;color:#94516f">${esc(id)}</span><b>${esc(title)}</b><span class="done">☐ terminé</span></div>${body}</section>`); };

  // ---------------------------------------------------------------- N1
  if (has('N1')) {
    const p1 = P('N1-1'), p2 = P('N1-2'), p3 = P('N1-3');
    const it = p1.data.items[p1.data.items.length - 1];
    let b = `<p class="q">⚙️ Calcule pas à pas (un calcul par ligne) :</p><p class="m">A = ${esc(it.start)}</p>${it.steps.map(s => `<p class="m">A = ${T ? `<span class="ans">${esc(s.after)}</span>` : bx(13)}</p>`).join('')}`;
    b += `<p class="q">🧰 Traduis chaque fragment puis calcule :</p>` + p2.data.items.map((x, i) => `<p class="m small">${i + 1}. « ${esc(x.phrase)} »<br>→ ${bx(10, x.expr)} = ${bx(3, x.value)}</p>`).join('');
    b += `<p class="m">🔒 Code : ${T ? `<span class="ans">${esc(p2.data.code)}</span>` : p2.data.code.split('').map(() => '<span class="digit"></span>').join('')}</p>`;
    b += `<p class="q">⚡ Distributivité (sans calculatrice) :</p>` + p3.data.items.map(x => { const [k] = x.start.split(' × '); const L1 = x.cards.find(c => c.id === 'L1').text.match(/\((.+) ([+−]) (.+)\)/); const sg = x.kind === 'add' ? '+' : '−'; return `<p class="m">${esc(x.start)} = ${k} × (${bx(3, L1?.[1])} ${sg} ${bx(2, L1?.[3])}) = ${bx(3.5, x.cards.find(c => c.id === 'L3').text.split(` ${sg} `)[0])} ${sg} ${bx(2.5, x.cards.find(c => c.id === 'L3').text.split(` ${sg} `)[1])} = ${bx(3.5, x.valueFr)}</p>`; }).join('');
    card('N1', 'Fabrique de jouets — nombres décimaux', b);
  }
  // ---------------------------------------------------------------- N2
  if (has('N2')) {
    const g = P('N2-1').data, s = P('N2-2').data, e = P('N2-3').data;
    let b = `<p class="q">🎄 ${g.kind === 'garland' ? 'x = nombre de sections' : 'x = longueur du tapis (m)'}</p><p class="m">Expression : ${bx(6, g.expected)} &nbsp; Pour x = ${g.xValue} : ${bx(3, g.value)}</p>`;
    b += `<p class="q">🔌 Simplifie :</p><div class="cols">${s.items.map(x => `<p class="m">${esc(x.src)} = ${bx(4, x.exp)}</p>`).join('')}</div>`;
    b += `<p class="q">⚖️ ${esc(e.left)} = ${esc(e.right)}</p><table class="t"><tr><th>x</th><th>membre de gauche</th><th>membre de droite</th><th>égalité</th></tr>${e.tests.map(t => `<tr><td>${t.x}</td><td>${bx(3, t.L)}</td><td>${bx(3, t.R)}</td><td>${ck('vraie', t.ok)} ${ck('fausse', !t.ok)}</td></tr>`).join('')}</table>`;
    card('N2', 'Laboratoire — expressions littérales', b);
  }
  // ---------------------------------------------------------------- G1
  if (has('G1')) {
    const r = P('G1-1').data, v = P('G1-2').data.items[0], sl = P('G1-3').data.items[0];
    let b = `<p class="q">🪞 Portails :</p>` + r.items.map((x, i) => `<p class="m">${i + 1}. ${ck('symétrie axiale', x.answer.kind === 'axial')} ${ck('symétrie centrale', x.answer.kind === 'central')}</p>`).join('');
    b += `<div class="figs"><div><p class="q">🪟 Vitrail (axe rouge)</p>${vitrail(v, T)}</div><div><p class="q">🔮 Sceau : image par la symétrie de centre O</p>${seal(sl, T)}</div></div>`;
    card('G1', 'Palais des glaces — symétries', b, true);
  }
  // ---------------------------------------------------------------- G2
  if (has('G2')) {
    const sol = P('G2-1').data.items, nets = P('G2-2').data.items, w = P('G2-3').data;
    let b = `<p class="q">🎁 Fiches des solides :</p><table class="t"><tr><th>n°</th><th>nom du solide</th><th>faces · sommets · arêtes<br>(cylindre : rayon · hauteur)</th></tr>${sol.map((x, i) => `<tr><td>${i + 1}</td><td>${bx(8, x.name)}</td><td>${x.type === 'cylinder' ? `r = ${bx(2, x.r)} h = ${bx(2, x.h)}` : `${bx(2, x.F)} ${bx(2, x.S)} ${bx(2, x.A)}`}</td></tr>`).join('')}</table>`;
    b += `<p class="m">📐 Bon patron : prisme n° ${bx(1.6, nets[0].nets.findIndex(n => n.ok) + 1)} &nbsp; cylindre n° ${bx(1.6, nets[1].nets.findIndex(n => n.ok) + 1)}</p>`;
    b += `<p class="m">✂️ Cylindre (r = ${w.cyl.r} cm, h = ${w.cyl.h} cm) : rectangle de ${bx(2.5, w.cyl.h)} cm sur ${bx(3.5, w.cyl.len)} cm ≈ ${bx(3, String(w.cyl.approx).replace('.', ','))} cm</p>`;
    b += `<p class="m">✂️ Prisme (h = ${w.prism.h} cm) : 3 rectangles ${w.prism.tri.map(s => bx(3.2, w.prism.h + ' × ' + s)).join(' ')} et 2 triangles</p>`;
    card('G2', 'Atelier d’emballage — prisme et cylindre', b);
  }
  // ---------------------------------------------------------------- N3
  if (has('N3')) {
    const a = P('N3-1').data, o = P('N3-2').data, c = P('N3-3').data;
    let b = `<p class="q">🍫 Fractions égales :</p><p class="m">${a.extra.map(e => `${fr(`${e.given.n}/${e.given.d}`)} = <span class="fr"><span>${T ? e.given.n * e.den / e.given.d : '<span class="bx" style="width:1.6em"></span>'}</span><span>${e.den}</span></span>`).join(' &nbsp;&nbsp; ')}</p>`;
    b += `<p class="q">📦 Ordre croissant :</p>` + o.items.map(x => `<p class="m">${x.sorted.map(f => bx(2.4, `${f.n}/${f.d}`)).join(' &lt; ')}</p>`).join('');
    b += `<p class="q">🧮 Calculs :</p>` + c.items.map(x => `<p class="m">${fr(`${x.a.n}/${x.a.d}`)} ${x.op} ${fr(`${x.b.n}/${x.b.d}`)} = ${bx(2.6, `${x.ea.n}/${x.den}`)} ${x.op} ${bx(2.6, `${x.eb.n}/${x.den}`)} = ${bx(2.8, x.result)}</p>`).join('');
    card('N3', 'Chocolaterie — fractions', b);
  }
  // ---------------------------------------------------------------- D1
  if (has('D1')) {
    const d = P('D1-1').data;
    const b = `<p class="q">🍪 Complète le tableau (toutes les méthodes sont acceptées) :</p><table class="t"><tr><th>biscuits</th><td>12</td>${d.items.map(i => `<td><b>${i.n}</b></td>`).join('')}</tr>${['farine', 'beurre', 'sucre'].map(k => `<tr><th>${k} (g)</th><td>${d.base[k]}</td>${d.items.map(i => `<td>${bx(3, i[k])}</td>`).join('')}</tr>`).join('')}</table><p class="m small">Ma méthode : ${ck('double / moitié')} ${ck('addition')} ${ck('passage à l’unité')} ${ck('autre')}</p>`;
    card('D1', 'Cuisine des lutins — proportionnalité', b);
  }
  // ---------------------------------------------------------------- G3 (si activée)
  if (has('G3')) {
    const t = P('G3-1');
    let b = t ? `<table class="t"><tr><th>poutres</th><th>la plus grande</th><th>somme des 2 autres</th><th>triangle</th></tr>${t.data.items.map(x => `<tr><td>${x.beams.join(' ; ')}</td><td>${bx(2, x.max)}</td><td>${bx(2, x.sum)}</td><td>${ck('oui', x.status === 'constructible')} ${ck('aplati', x.status === 'aplati')} ${ck('non', x.status === 'impossible')}</td></tr>`).join('')}</table>` : '';
    const others = instance.missions.find(m => m.id === 'G3').puzzles.filter(p => p.id !== 'G3-1');
    if (others.length) b += `<p class="m">Constructions réalisées dans le jeu : ${others.map(p => ck(p.title)).join(' ')}</p>`;
    card('G3', 'Étable des rennes — triangles (facultatif)', b, true);
  }
  // ---------------------------------------------------------------- finale + bilan
  const F = instance.final;
  const finale = `<section class="card wide final"><div class="head"><span class="badge">⭐</span><b>L’étoile magique</b></div><p class="m">Nombres des cristaux : ${F.runes.map(r => `${r.mission} = <b>${fr(r.value)}</b>`).join(' · ')}</p><p class="m">Ordre croissant : ${F.solutionOrder.map(id => bx(1.8, id)).join(' &lt; ')}</p><p class="m">Qui a provoqué l’explosion ? ${bx(18, 'Étincelle, sans le vouloir (réaction avec l’invention de Pistache)')}</p></section>`;
  const bilan = T ? '' : `<section class="card wide"><div class="head"><span class="badge">🌸</span><b>Mon bilan</b><span class="muted">(coche une case par mission)</span></div><table class="t bil"><tr><th></th><th>réussi seul(e)</th><th>avec des indices</th><th>à retravailler</th></tr>${instance.missions.map(m => `<tr><th>${m.id}</th><td>☐</td><td>☐</td><td>☐</td></tr>`).join('')}</table></section>`;

  const prof = manifest.durationProfiles[config.profile];
  const ff = (name, src, w = 400, st = 'normal') => src ? `@font-face{font-family:'${name}';src:url(${src}) format('woff2');font-weight:${w};font-style:${st}}` : '';
  const css = `${ff('Style Script', fonts.script)}${ff('Concert One', fonts.concert)}${ff('Open Sans', fonts.sans)}${ff('Open Sans', fonts.sansBold, 700)}
@page{size:A4;margin:9mm 9mm 10mm}*{box-sizing:border-box}
body{font-family:'Open Sans',system-ui,sans-serif;font-size:10.2pt;color:#47384c;margin:0;line-height:1.5}
.hero{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 14px;border:1px solid #edd8df;border-radius:18px;background:linear-gradient(120deg,#fdeef1 0%,#fff6f0 60%,#fffaf8 100%);margin-bottom:7px}
.eyebrow{font-size:7.5pt;text-transform:uppercase;letter-spacing:1.4px;color:#844360;font-weight:700}
h1{font-family:'Style Script',Georgia,cursive;font-weight:400;font-size:28pt;color:#94516f;margin:0;line-height:1}
h1 em{font-family:Georgia,serif;font-size:12pt;color:#47384c;font-style:italic;margin-left:6px}
.meta{text-align:right;font-size:7.5pt;color:#6d5d68}.meta b{color:#94516f}
.team{display:flex;gap:12px;align-items:center;margin:4px 0 7px;font-size:9.5pt}.team .line{flex:1;border-bottom:1.5px dotted #c9a9b6;height:16px}
.strip{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:7px}.strip span{border:1px solid #eadfe5;border-radius:999px;padding:1px 9px;background:#fffefd;font-size:8pt}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.card{border:1px solid #eadfe5;border-radius:14px;background:#fffefd;padding:9px 12px;break-inside:avoid}.card.wide{grid-column:1/-1}
.head{display:flex;align-items:center;gap:7px;margin-bottom:3px;border-bottom:1px solid #f3e7ec;padding-bottom:3px}.head b{font-family:'Concert One',sans-serif;font-weight:400;font-size:10.5pt;color:#47384c}.head .done{margin-left:auto;font-size:7.5pt;color:#6d5d68}
.badge{display:inline-block;font-size:7.5pt;text-transform:uppercase;letter-spacing:1px;padding:2px 7px;border-radius:6px;background:#faedf2;color:#94516f;font-weight:700}
.q{margin:7px 0 2px;font-weight:700;font-size:9.4pt;color:#844360}.m{margin:4px 0;font-family:'Cambria Math','Cambria',Georgia,serif;font-size:10.8pt}.small{font-size:9.6pt}
.bx{display:inline-block;height:23px;border:1.5px dashed #d8b2c2;border-radius:7px;vertical-align:-7px;background:#fffafc}
.digit{display:inline-block;width:21px;height:25px;border:1.3px solid #d8b2c2;border-radius:5px;margin-right:2px;vertical-align:-4px}
.ans{display:inline-block;color:#94516f;font-weight:700;border-bottom:1.5px solid #e3c3d0;padding:0 3px;text-align:center}
.ck{white-space:nowrap;margin-right:6px;font-family:'Open Sans',sans-serif;font-size:8.6pt}
.cols{display:grid;grid-template-columns:1fr 1fr;column-gap:8px}
.t{border-collapse:collapse;width:100%;margin:4px 0;font-size:9.4pt}.t td,.t th{border:1px solid #eadfe5;padding:4px 5px;text-align:center}.t th{background:#fdf3f6;color:#844360;font-weight:700}
.bil td{width:22%}
.figs{display:flex;gap:28px;align-items:flex-start;flex-wrap:wrap}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.86em;line-height:1.05;margin:0 1px}.fr>span:first-child{border-bottom:1px solid currentColor}
.final{background:linear-gradient(120deg,#fdeef1,#fffefd)}.muted{color:#6d5d68;font-size:7.5pt}
svg{display:block}
.cover{margin-bottom:6px}.banner{width:100%;height:auto;display:block}
.cover .meta{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px;text-align:left}
.ribbon{position:fixed;top:-9mm;left:-9mm;right:-9mm;height:4mm;background:repeating-linear-gradient(-45deg,#C8343B 0 9px,#fff 9px 18px,#355D48 18px 27px,#fff 27px 36px);-webkit-print-color-adjust:exact;print-color-adjust:exact}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}`;
  const head = `<header class="cover">${noelBanner({ teacher: T, tag: T ? 'CORRIGÉ PROFESSEUR' : 'CARNET DE MISSION' })}<div class="meta"><span class="eyebrow">${esc(manifest.discipline)} ${esc(manifest.level)} · escape game</span><span>Configuration <b>${esc(instance.configId)}</b> · graine <b>${esc(instance.seed)}</b> · ${esc(prof.label)} · v${esc(manifest.version)}</span></div></header><div class="ribbon"></div>`;
  const teamLine = `<div class="team">🎀 Équipe / pseudonymes : ${team ? `<b>${esc(team)}</b>` : '<span class="line"></span>'}<span>Date :</span><span class="line" style="max-width:90px"></span></div>`;
  const strip = `<div class="strip">${instance.missions.map(m => { const d = manifest.missions.find(x => x.id === m.id); return `<span>☐ ${esc(m.id)} · ${esc(d.building)}${m.mandatory ? '' : ' (facultatif)'}</span>`; }).join('')}<span>☐ ⭐ Finale</span></div>`;
  const intro = T ? '' : `<p class="muted" style="margin:0 0 6px">Note seulement l’essentiel : le jeu vérifie tes réponses, ton professeur vérifie ce carnet. Les cases en pointillés attendent un nombre ou une expression.</p>`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${T ? 'Corrigé' : 'Carnet'} — ${esc(instance.configId)}</title><style>${css}</style></head><body>${head}${teamLine}${strip}${intro}<div class="grid">${cards.join('')}${finale}${bilan}</div></body></html>`;
}

function grid(W, H, s, inner) {
  let g = '';
  for (let x = 0; x <= W; x++) g += `<line x1="${x * s}" y1="0" x2="${x * s}" y2="${H * s}" stroke="#ead7df" stroke-width="0.6"/>`;
  for (let y = 0; y <= H; y++) g += `<line x1="0" y1="${y * s}" x2="${W * s}" y2="${y * s}" stroke="#ead7df" stroke-width="0.6"/>`;
  return `<svg viewBox="-3 -3 ${W * s + 6} ${H * s + 6}" width="${W * s + 6}" height="${H * s + 6}">${g}${inner}</svg>`;
}
const SYM = ['●', '▲', '■', '◆', '★'];
function vitrail(v, withSol) {
  const s = 18; let inner = '';
  const cells = { ...v.given, ...(withSol ? v.expected : {}) };
  for (const k in cells) { const [i, j] = k.split(',').map(Number); inner += `<rect x="${i * s}" y="${j * s}" width="${s}" height="${s}" fill="${cells[k]}" opacity="${v.given[k] ? 1 : 0.6}"/><text x="${i * s + s / 2}" y="${j * s + s / 2 + 3.5}" font-size="10" text-anchor="middle" fill="#fff">${SYM[v.palette.indexOf(cells[k])] || ''}</text>`; }
  inner += v.kind === 'axial' ? (v.axisType === 'v' ? `<line x1="${v.N / 2 * s}" y1="-3" x2="${v.N / 2 * s}" y2="${v.N * s + 3}" stroke="#A94043" stroke-width="2"/>` : `<line x1="-3" y1="${v.N / 2 * s}" x2="${v.N * s + 3}" y2="${v.N / 2 * s}" stroke="#A94043" stroke-width="2"/>`) : `<circle cx="${v.N / 2 * s}" cy="${v.N / 2 * s}" r="3" fill="#D5AC68" stroke="#47384c"/>`;
  return grid(v.N, v.N, s, inner);
}
function seal(sl, withSol) {
  const s = 16; let inner = `<polygon points="${sl.P.map(p => `${p.x * s},${p.y * s}`).join(' ')}" fill="rgba(197,163,237,.35)" stroke="#8059AB" stroke-width="1.3"/>`;
  sl.P.forEach(p => { inner += `<text x="${p.x * s + 2}" y="${p.y * s - 2}" font-size="8" fill="#47384c">${p.label}</text>`; });
  inner += `<circle cx="${sl.O.x * s}" cy="${sl.O.y * s}" r="2" fill="#94516f"/><text x="${sl.O.x * s + 3}" y="${sl.O.y * s + 9}" font-size="8" fill="#94516f">O</text>`;
  if (withSol) { inner += `<polygon points="${sl.images.map(p => `${p.x * s},${p.y * s}`).join(' ')}" fill="rgba(148,81,111,.15)" stroke="#94516f" stroke-width="1.3"/>`; sl.images.forEach(p => { inner += `<text x="${p.x * s + 2}" y="${p.y * s - 2}" font-size="8" fill="#94516f">${p.label}</text>`; }); }
  return grid(sl.W, sl.H, s, inner);
}

export function printHtml(html) {
  const ifr = document.createElement('iframe');
  Object.assign(ifr.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  document.body.append(ifr);
  ifr.contentDocument.open(); ifr.contentDocument.write(html); ifr.contentDocument.close();
  setTimeout(() => { ifr.contentWindow.focus(); ifr.contentWindow.print(); setTimeout(() => ifr.remove(), 2000); }, 600);
}
