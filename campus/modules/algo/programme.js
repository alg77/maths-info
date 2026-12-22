// Programmes en blocs : exécution, traduction en Python, comptage, relecture prudente. Aucun affichage.
// Programme : { principal: [blocs], fonction: [blocs] }. Bloc : { t, id, ... }
//   avancer droite gauche allumer ramasser deposer | annoncer {v} | repeter {v, corps} | jusqua {c, corps} | si {c, corps} | sisinon {c, corps, sinon} | mettre {nom, v} | ajouter {nom, v} | appeler {v}
// Valeur : { t:'n', n } | { t:'var', nom } | { t:'lire' }.  Condition : { a, non, lien:''|'et'|'ou', b } avec a, b = { t:'capteur', nom } ou { t:'cmp', g, op, d }
import { ErreurRobot, CAPTEURS } from './monde.js';
export const SIMPLES = { avancer: 'avancer', droite: 'pivoterDroite', gauche: 'pivoterGauche', allumer: 'allumer', ramasser: 'ramasser', deposer: 'deposer' };
export const OPS = ['>', '<', '=', '>=', '<='];
const CORPS = { repeter: ['corps'], jusqua: ['corps'], si: ['corps'], sisinon: ['corps', 'sinon'] };
export const listes = (b) => CORPS[b.t] || [];
let suivant = 1; export const nouvelId = () => 'b' + suivant++;
export const vide = () => ({ principal: [], fonction: [] });

export function executer(p, m, niveau) {
  const vars = {}, nomParam = niveau.fonction?.param; let fond = 0;
  const valeur = (v, loc) => { if (v.t === 'n') return v.n; if (v.t === 'lire') return m.lireNombre(); if (v.nom in loc) return loc[v.nom]; if (!(v.nom in vars)) m.rater(`La variable ${v.nom} n’a pas encore de valeur.`); return vars[v.nom]; };
  const simple = (c, loc) => { if (c.t === 'capteur') return m[c.nom](); const g = valeur(c.g, loc), d = valeur(c.d, loc); return { '>': g > d, '<': g < d, '=': g === d, '>=': g >= d, '<=': g <= d }[c.op]; };
  const cond = (c, loc) => { const a = c.non ? !simple(c.a, loc) : simple(c.a, loc); return c.lien === 'et' ? a && simple(c.b, loc) : c.lien === 'ou' ? a || simple(c.b, loc) : a; };
  const suite = (l, loc) => { for (const b of l) {
    m.bloc = b.id; if (SIMPLES[b.t]) { m[SIMPLES[b.t]](); continue; }
    if (b.t === 'annoncer') m.annoncer(valeur(b.v, loc)); else if (b.t === 'repeter') { const n = valeur(b.v, loc); for (let i = 0; i < n; i++) { m.tic(); suite(b.corps, loc); } }
    else if (b.t === 'jusqua') { while (!cond(b.c, loc)) { m.tic(); suite(b.corps, loc); m.bloc = b.id; } } else if (b.t === 'si') { if (cond(b.c, loc)) suite(b.corps, loc); } else if (b.t === 'sisinon') suite(cond(b.c, loc) ? b.corps : b.sinon, loc);
    else if (b.t === 'mettre') vars[b.nom] = valeur(b.v, loc); else if (b.t === 'ajouter') vars[b.nom] = valeur({ t: 'var', nom: b.nom }, {}) + valeur(b.v, loc);
    else if (b.t === 'appeler') { if (++fond > 40) throw new ErreurRobot('Ta fonction s’appelle elle-même sans s’arrêter.'); suite(p.fonction, nomParam ? { [nomParam]: valeur(b.v, loc) } : {}); fond--; }
  } };
  suite(p.principal, {}); m.bloc = null;
}

const pyV = (v) => (v.t === 'n' ? String(v.n) : v.t === 'lire' ? 'lireNombre()' : v.nom), pyS = (c) => (c.t === 'capteur' ? `${c.nom}()` : `${pyV(c.g)} ${c.op === '=' ? '==' : c.op} ${pyV(c.d)}`);
const pyC = (c) => (c.non ? 'not ' : '') + pyS(c.a) + (c.lien ? ` ${c.lien === 'et' ? 'and' : 'or'} ${pyS(c.b)}` : ''), nie = (c) => (c.non && !c.lien ? pyS(c.a) : c.lien ? `not (${pyC(c)})` : `not ${c.a.t === 'cmp' ? `(${pyS(c.a)})` : pyS(c.a)}`);
export function enPython(p, niveau) {
  const F = niveau.fonction, lignes = ['from robot import *', ''], ecrire = (l, r) => { const e = '    '.repeat(r); if (!l.length) lignes.push(e + 'pass'); for (const b of l) {
    if (SIMPLES[b.t]) lignes.push(`${e}${SIMPLES[b.t]}()`); else if (b.t === 'annoncer') lignes.push(`${e}annoncer(${pyV(b.v)})`); else if (b.t === 'mettre') lignes.push(`${e}${b.nom} = ${pyV(b.v)}`); else if (b.t === 'ajouter') lignes.push(`${e}${b.nom} = ${b.nom} + ${pyV(b.v)}`); else if (b.t === 'appeler') lignes.push(`${e}${F.nom}(${F.param ? pyV(b.v) : ''})`);
    else { lignes.push(e + (b.t === 'repeter' ? `for loop in range(${pyV(b.v)}):` : b.t === 'jusqua' ? `while ${nie(b.c)}:` : `if ${pyC(b.c)}:`)); ecrire(b.corps, r + 1); if (b.t === 'sisinon') { lignes.push(e + 'else:'); ecrire(b.sinon, r + 1); } }
  } };
  if (F && p.fonction.length) { lignes.push(`def ${F.nom}(${F.param || ''}):`); ecrire(p.fonction, 1); lignes.push(''); } if (p.principal.length) ecrire(p.principal, 0); return lignes.join('\n') + '\n';
}
export const compter = (p) => { const n = (l) => l.reduce((s, b) => s + 1 + listes(b).reduce((t, k) => t + n(b[k]), 0), 0); return n(p.principal) + n(p.fonction); };

/** Remet au propre un programme lu dans une sauvegarde ou un passeport. */
export function relire(x, niveau) {
  const vars = [...(niveau.variables || []), ...(niveau.fonction?.param ? [niveau.fonction.param] : [])], entier = (n) => Math.max(0, Math.min(99, Math.floor(Number(n) || 0)));
  const V = (v) => (v?.t === 'var' && vars.includes(v.nom) ? { t: 'var', nom: v.nom } : v?.t === 'lire' ? { t: 'lire' } : { t: 'n', n: entier(v?.n) }), S = (c) => (c?.t === 'cmp' ? { t: 'cmp', g: V(c.g), op: OPS.includes(c.op) ? c.op : '>', d: V(c.d) } : { t: 'capteur', nom: CAPTEURS.includes(c?.nom) ? c.nom : niveau.capteurs?.[0] || 'obstacleDevant' });
  const C = (c) => ({ a: S(c?.a), non: c?.non === true, lien: ['et', 'ou'].includes(c?.lien) ? c.lien : '', b: S(c?.b) }); let n = 0;
  const L = (l, fond) => (Array.isArray(l) && fond < 8 ? l : []).filter((b) => b && niveau.blocs.includes(b.t) && ++n < 200).map((b) => { const r = { t: b.t, id: nouvelId() }; if ('v' in b || ['repeter', 'annoncer', 'mettre', 'ajouter', 'appeler'].includes(b.t)) r.v = V(b.v); if (['jusqua', 'si', 'sisinon'].includes(b.t)) r.c = C(b.c); if (['mettre', 'ajouter'].includes(b.t)) r.nom = niveau.variables?.includes(b.nom) ? b.nom : niveau.variables?.[0] || 'n'; for (const k of listes(b)) r[k] = L(b[k], fond + 1); return r; });
  return { principal: L(x?.principal, 0), fonction: niveau.fonction ? L(x?.fonction, 0) : [] };
}
