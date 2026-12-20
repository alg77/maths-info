// Les 46 hiragana de base, par famille, avec la transcription Hepburn. Règles de révision espacée.
export const FAMILLES = [['Voyelles', 'あa いi うu えe おo'], ['Famille K', 'かka きki くku けke こko'], ['Famille S', 'さsa しshi すsu せse そso'], ['Famille T', 'たta ちchi つtsu てte とto'], ['Famille N', 'なna にni ぬnu ねne のno'], ['Famille H', 'はha ひhi ふfu へhe ほho'], ['Famille M', 'まma みmi むmu めme もmo'], ['Famille Y', 'やya ゆyu よyo'], ['Famille R', 'らra りri るru れre ろro'], ['Famille W et N final', 'わwa をwo んn']]
  .map(([nom, l]) => ({ nom, kana: l.split(' ').map((x) => ({ k: x[0], r: x.slice(1) })) }));
export const KANA = FAMILLES.flatMap((f, i) => f.kana.map((x) => ({ ...x, f: i })));
const AUTRES = { shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], wo: ['o'], n: ['nn'] };
export const estBonneTranscription = (k, saisie) => { const x = KANA.find((y) => y.k === k), s = String(saisie).trim().toLowerCase(); return s === x.r || (AUTRES[x.r] || []).includes(s); };
// Prononciations à signaler : elles ne se lisent pas comme en français.
export const NOTES = { う: 'un « ou » aux lèvres détendues', し: 'se dit « chi »', ち: 'se dit « tchi »', つ: 'se dit « tsou »', ふ: 'entre « fou » et « hou »', を: 'se prononce aujourd’hui « o »', ん: 'un n final, jamais en début de mot', ら: 'un r très léger, proche du l', は: 'se lit « wa » quand il marque le sujet de la phrase', へ: 'se lit « é » quand il indique une direction' };
// Boîtes : 0 jamais vu, 1 vu, 2 reconnu ; au-delà, seules les révisions dues font monter (1, 3, 7, 16 jours).
export const DELAIS = [0, 0, 1, 3, 7, 16], JOUR = 864e5;
export const estDue = (e, t) => !!e && e.b >= 2 && t >= e.d;
export function noterReponse(e, juste, t) {
  const b = e?.b || 0; if (!juste) return { b: b >= 2 ? Math.max(1, b - 1) : b, d: t }; // une erreur fait redescendre d'un cran seulement
  if (b < 2) return { b: b + 1, d: t + DELAIS[b + 1] * JOUR }; if (t < e.d) return e; const n = Math.min(5, b + 1); return { b: n, d: t + DELAIS[n] * JOUR };
}
export const reconnus = (m) => KANA.filter((x) => m[x.k]?.b >= 2).length, retenus = (m) => KANA.filter((x) => m[x.k]?.b >= 4).length;
/** Leurres : d'abord les kana qui se ressemblent, puis ceux de la même famille. */
const PROCHES = ['あおめぬ', 'いりこに', 'うつらろ', 'さきちら', 'るろそ', 'はほまよ', 'わねれ', 'しつもく', 'けはに', 'たなに', 'すむみ', 'えんふ', 'せさや', 'のめぬ', 'てとへ', 'ゆやか', 'ひくへ', 'をちと'];
export function leurres(x, h, n = 3, dans = KANA) { const p = PROCHES.filter((g) => g.includes(x.k)).join(''), l = [...h.melange(KANA.filter((y) => p.includes(y.k))), ...h.melange(dans), ...h.melange(KANA)], r = []; for (const y of l) if (y.k !== x.k && !r.some((z) => z.k === y.k)) { r.push(y); if (r.length === n) break; } return r; }
