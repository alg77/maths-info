// Frissou, mascotte du Cyber Lab : un manchot pygmée (bleu, comme le vrai), sweat à capuche turquoise et lunettes rondes.
// Dessin original, assemblé avec les formes du campus.
export function creerKori(monde) {
  const { T } = monde, g = new T.Group(), corps = new T.Group(), M = (c, l) => monde.matiere(c, l ? { lueur: l, force: 0.35 } : {}), bleu = M('#5688bf'), blanc = M('#ffffff'), sweat = M('#25b5a8'), sweatF = M('#1a938a'), encre = M('#22304a'), rose = M('#ffb9c6'), bec = M('#f2a33c'), patte = M('#f29a86');
  const boule = (r, m, p, e = [1, 1, 1], parent = corps) => { const s = monde.forme('Sphere', [r, 18, 14], m, p); s.scale.set(...e); parent.add(s); return s; };
  for (const x of [-0.15, 0.15]) boule(0.14, patte, [x, 0.05, 0.08], [1, 0.4, 1.35], g);
  boule(0.38, sweat, [0, 0.42, 0], [1, 0.95, 0.92]); boule(0.2, sweatF, [0, 0.33, 0.24], [1.15, 0.62, 0.62]);
  const capuche = monde.forme('Torus', [0.25, 0.1, 10, 24], sweatF, [0, 0.72, -0.03], [Math.PI / 2 - 0.18, 0, 0]); if (capuche) corps.add(capuche);
  for (const x of [-0.07, 0.07]) { const c = monde.forme('Cylinder', [0.012, 0.012, 0.17, 6], blanc, [x, 0.59, 0.34], [-0.25, 0, 0]); if (c) corps.add(c); }
  const tete = new T.Group(); tete.position.set(0, 0.98, 0); corps.add(tete); boule(0.35, bleu, [0, 0, 0], [1.08, 1, 1], tete);
  for (const x of [-0.13, 0.13]) { // visage, yeux, lunettes, joues
    boule(0.2, blanc, [x, -0.03, 0.2], [1, 1.1, 0.72], tete); boule(0.05, encre, [x * 1.08, 0.02, 0.345], [1, 1.2, 0.5], tete); boule(0.017, blanc, [x * 1.08 + 0.018, 0.045, 0.372], [1, 1, 0.6], tete); boule(0.045, rose, [x * 1.75, -0.12, 0.29], [1, 0.6, 0.45], tete);
    const l = monde.forme('Torus', [0.105, 0.015, 8, 26], encre, [x * 1.08, 0.02, 0.37]); if (l) tete.add(l);
  }
  const pont = monde.forme('Box', [0.07, 0.016, 0.016], encre, [0, 0.03, 0.38]); tete.add(pont); const b = monde.forme('Cone', [0.06, 0.13, 10], bec, [0, -0.09, 0.39], [Math.PI / 2, 0, 0]); if (b) tete.add(b);
  for (const [x, z, r] of [[-0.03, 0, 0.35], [0.03, 0.02, -0.25]]) { const h = monde.forme('Cone', [0.028, 0.14, 7], bleu, [x, 0.37, z], [0, 0, r]); if (h) tete.add(h); }
  const ailes = [-1, 1].map((s) => { const a = new T.Group(); a.position.set(s * 0.34, 0.58, 0); boule(0.14, sweat, [s * 0.03, -0.1, 0], [0.6, 1, 0.75], a); boule(0.12, bleu, [s * 0.06, -0.24, 0], [0.42, 1.1, 0.75], a); a.rotation.z = s * 0.25; corps.add(a); return a; });
  g.add(corps); let salut = 0;
  return { racine: g, saluer() { salut = 2.4; }, update(dt, t) { corps.position.y = Math.abs(Math.sin(t * 1.7)) * 0.025; corps.rotation.z = Math.sin(t * 1.7) * 0.045; tete.rotation.y = Math.sin(t * 0.6) * 0.22; if (salut > 0) salut -= dt; ailes[0].rotation.z = -0.25 - Math.sin(t * 1.7) * 0.06; ailes[1].rotation.z = salut > 0 ? 2.3 + Math.sin(t * 12) * 0.35 : 0.25 + Math.sin(t * 1.7) * 0.06; } };
}
