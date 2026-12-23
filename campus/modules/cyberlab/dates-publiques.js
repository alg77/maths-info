// Dates vérifiées des concours. Lit data/concours-public.json, un fichier préparé puis relu à la main.
// Fichier absent, abîmé ou d'essai : les dates écrites dans concours.js sont gardées.
const DATE = /^\d{4}-\d{2}-\d{2}$/, HEURE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/, MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], N = '\u00a0';
const jour = (d) => d.slice(0, 10), clair = (d, an = true) => { const [a, m, j] = jour(d).split('-').map(Number); return `${j === 1 ? '1er' : j}${N}${MOIS[m - 1]}${an ? ' ' + a : ''}`; };
const heure = (d) => { if (d.length < 16) return ''; const p = new Date(d).toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }); return `, ${+p.slice(0, 2)}${N}h${p.slice(3) === '00' ? '' : N + p.slice(3)}`; };
export function periode(a, b) { if (!b || jour(a) === jour(b)) return clair(a); const memeAn = a.slice(0, 4) === b.slice(0, 4), memeMois = memeAn && a.slice(0, 7) === b.slice(0, 7); return memeMois ? `du ${jour(a).slice(8) === '01' ? '1er' : +jour(a).slice(8)} au ${clair(b)}` : `du ${clair(a, !memeAn)} au ${clair(b)}`; }
/** Transforme le fichier en { concours: { 'etape/champ': fait } }. null si le fichier ne convient pas. */
export function relire(p) {
  if (!p || p.schema !== 'concours-public/v1' || p.demo !== false || !Array.isArray(p.contests)) return null; const r = {};
  for (const c of p.contests) { const f = (r[String(c?.contest_id)] = {}); for (const s of Array.isArray(c?.stages) ? c.stages : []) for (const x of Array.isArray(s?.facts) ? s.facts : []) if (typeof x?.value === 'string' && (DATE.test(x.value) || HEURE.test(x.value)) && !isNaN(Date.parse(x.value)) && ['official', 'estimated'].includes(x.certainty)) f[`${s.stage_id}/${x.field}`] = { valeur: x.value, certitude: x.certainty, lu: DATE.test(x.checked_at) ? x.checked_at : '' }; }
  return r;
}
/** Applique les dates vérifiées à une fiche de concours.js. Une date absente du fichier garde sa valeur d'origine. */
export function appliquer(c, faits) {
  const f = faits?.[c.id]; if (!f) return c; const vus = [], prendre = (cle, defaut) => { const x = cle && f[cle]; if (!x) return defaut; vus.push(x); return x.valeur; };
  if (c.tours) for (const t of c.tours) if (t[4]) { const a = prendre(t[4] + '/debut', t[1]), b = prendre(t[4] + '/fin', f[t[4] + '/debut'] && !f[t[4] + '/fin'] && t[1] === t[2] ? a : t[2]); t[1] = jour(a); t[2] = jour(b); t[3] = periode(a, b); }
  if (c.officiel) { const a = prendre(c.officiel.debut, c.debut), b = prendre(c.officiel.fin, c.fin); if (a) c.debut = jour(a); if (b) c.fin = jour(b); if (c.modele) c.dates = c.modele.replace('{periode}', a && b ? periode(a, b) : '').replace('{fin}', b ? clair(b) + heure(b) : ''); }
  if (vus.length) c.verifie = { le: vus.map((x) => x.lu).filter(Boolean).sort()[0] || '', estime: vus.some((x) => x.certitude === 'estimated'), fin: !(c.officiel && !f[c.officiel.fin]) }; return c;
}
export const enClair = clair;
export async function charger(fiches) { try { const r = await fetch(new URL('../../data/concours-public.json', import.meta.url)); if (!r.ok) return false; const f = relire(await r.json()); if (!f) return false; fiches.forEach((c) => appliquer(c, f)); return true; } catch { return false; } }
