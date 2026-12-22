// Petits éléments d'interface communs : création de balises, fenêtre de dialogue, bulle.
// Tout texte passe par des nœuds texte : aucune donnée d'élève n'est interprétée comme du HTML.
export function el(balise, attributs = {}, ...enfants) {
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(attributs || {})) {
    if (v == null || v === false) continue;
    if (k === 'style') Object.assign(e.style, v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of enfants.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}

let stylePose = false;
export function poserStyle() {
  if (stylePose) return; stylePose = true;
  document.head.append(el('link', { rel: 'stylesheet', href: new URL('./modules.css', import.meta.url).href }));
}

/** Fenêtre modale. Retourne { racine, corps, fermer }. Échap et clic à côté la ferment ; le focus revient où il était. */
export function dialogue({ titre, sousTitre, couleur = '#7e2f3c', largeur = 560, surFermeture, id } = {}, ...contenu) {
  poserStyle();
  const avant = document.activeElement; let appuiDehors = false; // au toucher, le doigt qui ouvre la fenêtre ne doit pas la refermer en se levant
  const corps = el('div', { class: 'imc-corps' }, ...contenu);
  const fermer = () => { if (!racine.isConnected) return; racine.remove(); removeEventListener('keydown', touches, true); surFermeture?.(); avant?.focus?.(); };
  const touches = (e) => {
    e.stopPropagation(); // le personnage ne doit pas marcher pendant qu'on écrit
    if (e.key === 'Escape') { e.preventDefault(); fermer(); }
    if (e.key === 'Tab') {
      const f = [...racine.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select,textarea')].filter((x) => x.offsetParent);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  };
  const racine = el('div', { class: 'imc-fond', id, role: 'dialog', 'aria-modal': 'true', 'aria-label': titre, onpointerdown: (e) => { appuiDehors = e.target === racine; }, onclick: (e) => { if (e.target === racine && appuiDehors) fermer(); } },
    el('div', { class: 'imc-boite', style: { maxWidth: largeur + 'px', borderTopColor: couleur } },
      el('button', { class: 'imc-x', 'aria-label': 'Fermer', onclick: fermer }, '×'),
      el('h2', {}, titre), sousTitre ? el('div', { class: 'imc-sous' }, sousTitre) : null, corps));
  document.body.append(racine); addEventListener('keydown', touches, true);
  (corps.querySelector('input,button,a[href]') || racine.querySelector('.imc-x')).focus();
  return { racine, corps, fermer };
}
