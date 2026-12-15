// Nombres rationnels exacts (numérateur / dénominateur entiers, dénominateur > 0).

export function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);

export class Q {
  constructor(n, d = 1) {
    if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error('Q: entiers requis');
    if (d === 0) throw new Error('Division par zéro');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g; this.d = d / g;
    // forme brute (non réduite) conservée pour vérifier les formes imposées
  }
  static of(x) {
    if (x instanceof Q) return x;
    if (typeof x === 'number') return Q.fromDecimalString(String(x));
    return Q.parse(String(x));
  }
  static fromDecimalString(s) {
    s = s.trim().replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(s)) throw new Error('Nombre invalide : ' + s);
    const neg = s.startsWith('-');
    if (neg) s = s.slice(1);
    const [ip, fp = ''] = s.split('.');
    const d = 10 ** fp.length;
    const n = parseInt(ip, 10) * d + (fp ? parseInt(fp, 10) : 0);
    return new Q(neg ? -n : n, d);
  }
  // "3/4", "-2/5", "0,75", "12"
  static parse(s) {
    s = String(s).trim().replace(/\s+/g, '').replace('−', '-');
    const m = s.match(/^(-?\d+(?:[.,]\d+)?)\/(-?\d+(?:[.,]\d+)?)$/);
    if (m) return Q.fromDecimalString(m[1]).div(Q.fromDecimalString(m[2]));
    return Q.fromDecimalString(s);
  }
  add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Q.of(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = Q.of(o); if (o.n === 0) throw new Error('Division par zéro'); return new Q(this.n * o.d, this.d * o.n); }
  pow(k) { let r = new Q(1); for (let i = 0; i < k; i++) r = r.mul(this); return r; }
  neg() { return new Q(-this.n, this.d); }
  eq(o) { o = Q.of(o); return this.n === o.n && this.d === o.d; }
  cmp(o) { o = Q.of(o); const x = this.n * o.d - o.n * this.d; return x < 0 ? -1 : x > 0 ? 1 : 0; }
  isZero() { return this.n === 0; }
  isInt() { return this.d === 1; }
  toNumber() { return this.n / this.d; }
  toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
  // Écriture décimale française si elle est finie, sinon null
  toDecimalFr() {
    let d = this.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
    if (d !== 1) return null;
    let k = 0; let den = this.d; while (10 ** k % den !== 0) k++;
    const v = (this.n * (10 ** k / den));
    const neg = v < 0; const s = String(Math.abs(v)).padStart(k + 1, '0');
    const out = k ? s.slice(0, s.length - k) + ',' + s.slice(s.length - k) : s;
    return (neg ? '-' : '') + out;
  }
}

// Format français d'un nombre (espace des milliers, virgule décimale)
export function fmt(x) {
  const q = Q.of(x);
  const s = q.toDecimalFr();
  if (s === null) return q.toString();
  const [ip, fp] = s.split(',');
  const neg = ip.startsWith('-');
  const digits = neg ? ip.slice(1) : ip;
  const grouped = digits.length > 4 ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : digits;
  return (neg ? '−' : '') + grouped + (fp ? ',' + fp : '');
}
