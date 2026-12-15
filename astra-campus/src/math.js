function assert(x) {
  if (!x) throw Error("Écriture non reconnue");
}
export function rational(s) {
  let m = /^([+-]?\d{1,15})(?:[,.](\d{1,12})|\s*\/\s*(\d{1,15}))?$/.exec(
    String(s).trim().replace("−", "-"),
  );
  assert(m);
  let a = BigInt(m[1] + (m[2] || "")),
    b = m[3] ? BigInt(m[3]) : 10n ** BigInt(m[2]?.length || 0);
  assert(b > 0n);
  return [a, b];
}
export function equal(a, b) {
  try {
    let [x, y] = rational(a),
      [u, v] = rational(b);
    return x * v === u * y;
  } catch {
    return false;
  }
}
// Polynomials in individual letters. Each key is the sorted list of factors.
export function poly(s) {
  let src = s
    .replace(/\s/g, "")
    .replace(/×/g, "*")
    .replace(/−/g, "-")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3");
  assert(src.length <= 72 && /^[a-z0-9+*()^\-]+$/.test(src));
  let t = src.match(/\d+|./g),
    i = 0;
  function merge(a, b, op) {
    let z = op == "*" ? {} : { ...a };
    function inc(k, v) {
      assert(k.length <= 12);
      z[k] = (z[k] || 0n) + v;
      if (!z[k]) delete z[k];
    }
    for (let k in b) {
      if (op == "*") {
        for (let j in a) inc([...(k + j)].sort().join(""), a[j] * b[k]);
      } else inc(k, op == "+" ? b[k] : -b[k]);
      assert(Object.keys(z).length < 160);
    }
    return z;
  }
  function atom() {
    let x = t[i++],
      v;
    if (x == "(") {
      v = sum();
      assert(t[i++] == ")");
    } else if (/^\d+$/.test(x)) v = BigInt(x) ? { "": BigInt(x) } : {};
    else {
      assert(/^[a-z]$/.test(x));
      v = { [x]: 1n };
    }
    if (t[i] == "^") {
      i++;
      let n = t[i++];
      assert(n == "2" || n == "3");
      let sq = merge(v, v, "*");
      v = n == "2" ? sq : merge(sq, v, "*");
    }
    return v;
  }
  function product() {
    let v = atom();
    while (i < t.length && !["+", "-", ")"].includes(t[i])) {
      if (t[i] == "*") i++;
      else assert(/^[a-z(]$/.test(t[i]));
      v = merge(v, atom(), "*");
    }
    return v;
  }
  function sum() {
    let v = product();
    while (["+", "-"].includes(t[i])) {
      let op = t[i++];
      v = merge(v, product(), op);
    }
    return v;
  }
  let v = sum();
  assert(i == t.length);
  return Object.keys(v)
    .sort()
    .map((k) => k + ":" + v[k])
    .join("|");
}
export function equivalent(a, b) {
  try {
    return poly(a) === poly(b);
  } catch {
    return false;
  }
}
