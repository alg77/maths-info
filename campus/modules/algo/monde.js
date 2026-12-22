// Le monde du robot : une grille, des règles, une trace. Aucun affichage. Le même fichier sert aux blocs (page) et à Python (tâche de fond).
// Carte : . sol   # buisson   A arrivée   o lanterne éteinte   c colis   d dépôt   0 à 9 borne avec un nombre   > v < ^ départ du robot
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], SENS = '>v<^';
export const LIMITE = 2000;
export class ErreurRobot extends Error {}
export class Monde {
  constructor(g) {
    this.g = g; this.carte = g.carte.map((l) => [...l]); this.h = this.carte.length; this.l = this.carte[0].length; this.x = 0; this.y = 0; this.d = 0;
    this.carte.forEach((l, y) => l.forEach((c, x) => { if (SENS.includes(c)) { this.x = x; this.y = y; this.d = SENS.indexOf(c); l[x] = '.'; } }));
    this.angle = this.d * 90; this.allumees = new Set(); this.colis = new Set(); this.deposes = new Set(); this.porte = false; this.annonces = []; this.pas = 0; this.n = 0; this.trace = [];
    this.carte.forEach((l, y) => l.forEach((c, x) => { if (c === 'c') this.colis.add(x + ',' + y); }));
    this.noter('depart');
  }
  case(x, y) { return x < 0 || y < 0 || x >= this.l || y >= this.h ? '#' : this.carte[y][x]; }
  get ici() { return this.case(this.x, this.y); }
  get cle() { return this.x + ',' + this.y; }
  noter(quoi, plus = {}) { this.trace.push({ quoi, x: this.x, y: this.y, angle: this.angle, porte: this.porte, ligne: this.ligne ?? null, bloc: this.bloc ?? null, ...plus }); }
  tic() { if (++this.n > LIMITE) throw new ErreurRobot('Le robot tourne en rond : ton programme ne s’arrête pas.'); }
  rater(t) { this.noter('erreur', { texte: t }); throw new ErreurRobot(t); }
  // ---- actions
  avancer() { this.tic(); const x = this.x + DX[this.d], y = this.y + DY[this.d]; if (this.case(x, y) === '#') this.rater(x < 0 || y < 0 || x >= this.l || y >= this.h ? 'Le robot sort du terrain.' : 'Le robot fonce dans un buisson.'); this.x = x; this.y = y; this.pas++; this.noter('avancer'); }
  tourner(s) { this.tic(); this.d = (this.d + s + 4) % 4; this.angle += s * 90; this.noter('tourner'); }
  pivoterDroite() { this.tourner(1); }
  pivoterGauche() { this.tourner(-1); }
  allumer() {
    this.tic(); const c = this.ici, r = this.g.bornes; if (this.allumees.has(this.cle)) this.rater('Cette lumière est déjà allumée.');
    if (/\d/.test(c) && r) { const n = Number(c); if (n < (r.min ?? 0) || n > (r.max ?? 9)) this.rater(`Il ne fallait pas allumer la borne ${n}.`); } else if (c !== 'o') this.rater('Il n’y a rien à allumer ici.');
    this.allumees.add(this.cle); this.noter('allumer', { cle: this.cle });
  }
  ramasser() { this.tic(); if (this.porte) this.rater('Le robot porte déjà un colis.'); if (!this.colis.has(this.cle)) this.rater('Il n’y a pas de colis ici.'); this.colis.delete(this.cle); this.porte = true; this.noter('ramasser', { cle: this.cle }); }
  deposer() { this.tic(); if (!this.porte) this.rater('Le robot ne porte rien.'); if (this.ici !== 'd' || this.deposes.has(this.cle)) this.rater('Ce n’est pas un dépôt libre.'); this.porte = false; this.deposes.add(this.cle); this.noter('deposer', { cle: this.cle }); }
  annoncer(n) { this.tic(); if (typeof n !== 'number' || !Number.isFinite(n)) this.rater('annoncer attend un nombre.'); this.annonces.push(n); this.noter('annoncer', { texte: String(n) }); }
  // ---- capteurs
  bloque(s) { this.tic(); const d = (this.d + s + 4) % 4; return this.case(this.x + DX[d], this.y + DY[d]) === '#'; }
  obstacleDevant() { return this.bloque(0); }
  obstacleDroite() { return this.bloque(1); }
  obstacleGauche() { return this.bloque(-1); }
  surLanterne() { this.tic(); return this.ici === 'o'; }
  surColis() { this.tic(); return this.colis.has(this.cle); }
  surDepot() { this.tic(); return this.ici === 'd'; }
  surArrivee() { this.tic(); return this.ici === 'A'; }
  surNombre() { this.tic(); return /\d/.test(this.ici); }
  lireNombre() { this.tic(); if (!/\d/.test(this.ici)) this.rater('Il n’y a pas de nombre à lire ici.'); return Number(this.ici); }
  lirePlan() { this.tic(); return [...(this.g.plan || [])]; }
  lireCarte() { this.tic(); return this.carte.map((l, y) => l.map((c, x) => (x === this.x && y === this.y ? 'R' : c)).join('')); }
  // ---- verdict
  verdict() {
    const plat = this.carte.flatMap((l, y) => l.map((c, x) => [c, x + ',' + y])), r = this.g.bornes, manque = (l, s) => l.filter(([, k]) => !s.has(k)).length, m = [];
    const o = manque(plat.filter(([c]) => c === 'o'), this.allumees), b = r ? manque(plat.filter(([c]) => /\d/.test(c) && Number(c) >= (r.min ?? 0) && Number(c) <= (r.max ?? 9)), this.allumees) : 0, d = manque(plat.filter(([c]) => c === 'd'), this.deposes);
    if (o) m.push(o > 1 ? `Il reste ${o} lanternes éteintes.` : 'Il reste une lanterne éteinte.'); if (b) m.push(b > 1 ? `Il reste ${b} bornes à allumer.` : 'Il reste une borne à allumer.'); if (d) m.push(d > 1 ? `Il reste ${d} colis à livrer.` : 'Il reste un colis à livrer.');
    if (plat.some(([c]) => c === 'A') && this.ici !== 'A') m.push('Le robot n’est pas sur le drapeau.');
    if (this.g.annonces) { const a = this.g.annonces; if (!this.annonces.length) m.push('Le robot n’a rien annoncé.'); else if (this.annonces.length !== a.length) m.push(`Le robot doit annoncer ${a.length} nombre${a.length > 1 ? 's' : ''}, il en a annoncé ${this.annonces.length}.`); else if (a.some((n, i) => n !== this.annonces[i])) m.push('Le robot n’a pas annoncé ce qu’il fallait.'); }
    if (!m.length && this.g.pasMax && this.pas > this.g.pasMax) m.push(`Le robot arrive, mais en ${this.pas} pas. Un chemin en ${this.g.pasMax} pas existe.`);
    return { ok: !m.length, messages: m };
  }
}
export const ACTIONS = ['avancer', 'pivoterDroite', 'pivoterGauche', 'allumer', 'ramasser', 'deposer', 'annoncer'];
export const CAPTEURS = ['obstacleDevant', 'obstacleDroite', 'obstacleGauche', 'surLanterne', 'surColis', 'surDepot', 'surArrivee', 'surNombre'];
export const LECTURES = ['lireNombre', 'lirePlan', 'lireCarte'];
/** Joue un programme sur une grille. executer(monde) lance le programme. */
export function jouer(g, executer) { const m = new Monde(g); let erreur = null; try { executer(m); } catch (e) { if (!(e instanceof ErreurRobot)) throw e; erreur = e.message; } const v = erreur ? { ok: false, messages: [erreur] } : m.verdict(); return { ...v, erreur, trace: m.trace, pas: m.pas }; }
