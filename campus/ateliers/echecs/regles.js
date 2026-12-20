// Moteur de règles des échecs. Cases 0 (a8) à 63 (h1). Pièces : 'PNBRQK' blanches, 'pnbrqk' noires.
// Vérifié par comptage exhaustif des positions (perft) dans tests/echecs.test.mjs.
export const DEPART = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const nomCase = (i) => 'abcdefgh'[i % 8] + (8 - (i >> 3)), numCase = (n) => (/^[a-h][1-8]$/.test(n) ? n.charCodeAt(0) - 97 + (8 - Number(n[1])) * 8 : -1);
const camp = (p) => (p ? (p < 'a' ? 'w' : 'b') : null), autre = (c) => (c === 'w' ? 'b' : 'w');
const CAVALIER = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], DROIT = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], TOUT = [...DROIT, ...DIAG];
const vers = (i, dx, dy) => { const x = (i & 7) + dx, y = (i >> 3) + dy; return x >= 0 && x < 8 && y >= 0 && y < 8 ? y * 8 + x : -1; };

export function lire(fen = DEPART) {
  const [pl, trait = 'w', roques = '-', ep = '-', demi = '0', coup = '1'] = fen.trim().split(/\s+/), c = [];
  for (const r of pl.split('/')) for (const q of r) if (/\d/.test(q)) for (let i = 0; i < Number(q); i++) c.push(null); else if (/[prnbqk]/i.test(q)) c.push(q); else throw new Error('Position invalide');
  if (c.length !== 64) throw new Error('Position invalide');
  return { c, trait, roques: roques === '-' ? '' : roques, ep: numCase(ep), demi: Number(demi), coup: Number(coup), vues: {} };
}
export function ecrire(p) {
  let s = ''; for (let y = 0; y < 8; y++) { let v = 0; for (let x = 0; x < 8; x++) { const q = p.c[y * 8 + x]; if (q) { s += (v || '') + q; v = 0; } else v++; } s += (v || '') + (y < 7 ? '/' : ''); }
  return `${s} ${p.trait} ${p.roques || '-'} ${p.ep < 0 ? '-' : nomCase(p.ep)} ${p.demi} ${p.coup}`;
}
/** La case i est-elle attaquée par le camp donné ? */
export function estAttaquee(p, i, par) {
  const est = (j, t) => j >= 0 && p.c[j] === (par === 'w' ? t.toUpperCase() : t), s = par === 'w' ? 1 : -1;
  if (est(vers(i, -1, s), 'p') || est(vers(i, 1, s), 'p')) return true;
  for (const [a, b] of CAVALIER) if (est(vers(i, a, b), 'n')) return true;
  for (const [a, b] of TOUT) if (est(vers(i, a, b), 'k')) return true;
  for (const [dirs, t] of [[DROIT, 'r'], [DIAG, 'b']]) for (const [a, b] of dirs) for (let j = vers(i, a, b); j >= 0; j = vers(j, a, b)) if (p.c[j]) { if (est(j, t) || est(j, 'q')) return true; break; }
  return false;
}
export const roi = (p, c) => p.c.indexOf(c === 'w' ? 'K' : 'k');
export const estEchec = (p, c = p.trait) => { const r = roi(p, c); return r >= 0 && estAttaquee(p, r, autre(c)); };

function pseudo(p) {
  const l = [], moi = p.trait, sens = moi === 'w' ? -1 : 1, depart = moi === 'w' ? 6 : 1, fin = moi === 'w' ? 0 : 7;
  for (let i = 0; i < 64; i++) {
    const q = p.c[i]; if (camp(q) !== moi) continue; const t = q.toLowerCase(), add = (j, extra) => l.push({ de: i, a: j, ...extra });
    if (t === 'p') {
      const poser = (j, extra) => { if (j >> 3 === fin) for (const pr of 'qrbn') add(j, { ...extra, promotion: pr }); else add(j, extra); }, u = vers(i, 0, sens);
      if (u >= 0 && !p.c[u]) { poser(u); const d = vers(i, 0, 2 * sens); if (i >> 3 === depart && !p.c[d]) add(d, { double: true }); }
      for (const dx of [-1, 1]) { const j = vers(i, dx, sens); if (j < 0) continue; if (p.c[j] && camp(p.c[j]) !== moi) poser(j, { prise: p.c[j] }); else if (j === p.ep && !p.c[j]) add(j, { prise: moi === 'w' ? 'p' : 'P', passant: true }); }
    } else if (t === 'n' || t === 'k') {
      for (const [a, b] of t === 'n' ? CAVALIER : TOUT) { const j = vers(i, a, b); if (j >= 0 && camp(p.c[j]) !== moi) add(j, p.c[j] ? { prise: p.c[j] } : {}); }
      if (t === 'k' && i === (moi === 'w' ? 60 : 4) && !estAttaquee(p, i, autre(moi))) {
        const K = moi === 'w' ? 'K' : 'k', Q = moi === 'w' ? 'Q' : 'q', R = moi === 'w' ? 'R' : 'r';
        if (p.roques.includes(K) && p.c[i + 3] === R && !p.c[i + 1] && !p.c[i + 2] && !estAttaquee(p, i + 1, autre(moi))) add(i + 2, { roque: 'petit' });
        if (p.roques.includes(Q) && p.c[i - 4] === R && !p.c[i - 1] && !p.c[i - 2] && !p.c[i - 3] && !estAttaquee(p, i - 1, autre(moi))) add(i - 2, { roque: 'grand' });
      }
    } else for (const [a, b] of t === 'r' ? DROIT : t === 'b' ? DIAG : TOUT) for (let j = vers(i, a, b); j >= 0; j = vers(j, a, b)) { if (!p.c[j]) add(j); else { if (camp(p.c[j]) !== moi) add(j, { prise: p.c[j] }); break; } }
  }
  return l;
}
/** Position après un coup (la position de départ n'est pas modifiée). */
export function jouer(p, m) {
  const c = [...p.c], q = c[m.de], blanc = p.trait === 'w'; c[m.de] = null; c[m.a] = m.promotion ? (blanc ? m.promotion.toUpperCase() : m.promotion) : q;
  if (m.passant) c[m.a + (blanc ? 8 : -8)] = null; if (m.roque) { const [x, y] = m.roque === 'petit' ? [m.a + 1, m.a - 1] : [m.a - 2, m.a + 1]; c[y] = c[x]; c[x] = null; }
  let r = p.roques; for (const [i, t] of [[60, 'KQ'], [4, 'kq'], [63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.de === i || m.a === i) for (const x of t) r = r.replace(x, '');
  const n = { c, trait: autre(p.trait), roques: r, ep: m.double ? (m.de + m.a) / 2 : -1, demi: m.prise || q.toLowerCase() === 'p' ? 0 : p.demi + 1, coup: p.coup + (blanc ? 0 : 1) };
  const cle = clePosition(n); n.vues = { ...p.vues, [cle]: (p.vues[cle] || 0) + 1 }; return n;
}
// La case en passant ne compte que si un pion peut vraiment prendre.
const clePosition = (p) => { const s = p.trait === 'w' ? 1 : -1, pion = p.trait === 'w' ? 'P' : 'p', v = p.ep >= 0 && [-1, 1].some((d) => p.c[vers(p.ep, d, s)] === pion); return ecrire(v ? p : { ...p, ep: -1 }).split(' ').slice(0, 4).join(' '); };
/** Coups légaux, éventuellement depuis une seule case. Sans roi sur l'échiquier (exercices), seule la marche des pièces compte. */
export function coups(p, de) { return pseudo(p).filter((m) => (de == null || m.de === de) && (roi(p, p.trait) < 0 || !estEchec(jouer(p, m), p.trait))); }
export function estMaterielInsuffisant(p) {
  const l = p.c.map((q, i) => [q, i]).filter(([q]) => q && !/k/i.test(q)); if (l.length === 0) return true; if (l.length === 1) return /[bn]/i.test(l[0][0]);
  return l.every(([q]) => /b/i.test(q)) && new Set(l.map(([, i]) => ((i & 7) + (i >> 3)) % 2)).size === 1;
}
/** 'en-cours', 'mat', 'pat', 'materiel', 'cinquante' ou 'repetition'. */
export function etat(p) { if (!coups(p).length) return estEchec(p) ? 'mat' : 'pat'; if (estMaterielInsuffisant(p)) return 'materiel'; if (p.demi >= 100) return 'cinquante'; if (p.vues[clePosition(p)] >= 3) return 'repetition'; return 'en-cours'; }
/** Notation française : C, F, T, D, R. */
export function notation(p, m) {
  const F = { p: '', n: 'C', b: 'F', r: 'T', q: 'D', k: 'R' }, t = p.c[m.de].toLowerCase(), s = jouer(p, m), suffixe = estEchec(s) ? (coups(s).length ? '+' : '#') : ''; if (m.roque) return (m.roque === 'petit' ? 'O-O' : 'O-O-O') + suffixe;
  let d = ''; if (t === 'p') d = m.prise ? nomCase(m.de)[0] : ''; else { const l = coups(p).filter((x) => x.a === m.a && x.de !== m.de && p.c[x.de] === p.c[m.de]); if (l.length) d = l.every((x) => (x.de & 7) !== (m.de & 7)) ? nomCase(m.de)[0] : l.every((x) => x.de >> 3 !== m.de >> 3) ? nomCase(m.de)[1] : nomCase(m.de); }
  return F[t] + d + (m.prise ? 'x' : '') + nomCase(m.a) + (m.promotion ? '=' + F[m.promotion] : '') + suffixe;
}
export const matsEnUn = (p) => coups(p).filter((m) => { const s = jouer(p, m); return estEchec(s) && !coups(s).length; });
export function perft(p, n) { if (!n) return 1; const l = coups(p); if (n === 1) return l.length; return l.reduce((s, m) => s + perft(jouer(p, m), n - 1), 0); }
