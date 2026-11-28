// Point d'entrée : ouverture de la base, navigation, routage, PWA.

import { h, clear } from './core/dom.js';
import { icon } from './core/icons.js';
import { route, otherwise, start, onBeforeEach, refresh, currentPath } from './core/router.js';
import { on } from './core/events.js';
import { openDb, requestPersistence } from './data/db.js';
import { revokeAll, toastError } from './ui/components/ui.js';
import { applyTheme } from './ui/theme.js';
import { dashboardView } from './ui/views/dashboard.js';
import { wardrobeView } from './ui/views/wardrobe.js';
import { itemDetailView } from './ui/views/item-detail.js';
import { itemFormView } from './ui/views/item-form.js';
import { wishlistView, wishFormView } from './ui/views/wishlist.js';
import { settingsView } from './ui/views/settings.js';

const main = document.getElementById('main');
const NAV = [
  { href: '/', label: 'Accueil', icon: 'home', match: (p) => p === '/' },
  { href: '/dressing', label: 'Dressing', icon: 'hanger', match: (p) => p.startsWith('/dressing') || p.startsWith('/vetement') },
  { href: '/ajouter', label: 'Ajouter', icon: 'plus', add: true, match: (p) => p === '/ajouter' },
  { href: '/envies', label: 'Envies', icon: 'bag', match: (p) => p.startsWith('/envies') },
  { href: '/reglages', label: 'Réglages', icon: 'settings', match: (p) => p.startsWith('/reglages') },
];

function buildNav() {
  const nav = h('nav.nav', { 'aria-label': 'Navigation principale' }, h('div.nav-brand', 'Sakura Dressing'));
  for (const n of NAV) {
    const a = h('a', { href: '#' + n.href, class: n.add ? 'add' : '', dataset: { path: n.href } });
    a.innerHTML = n.add ? `<span class="add-circle">${icon(n.icon)}</span>` : icon(n.icon);
    a.append(h('span', n.label));
    nav.append(a);
  }
  document.getElementById('app').append(nav);
  return nav;
}

let nav;
function highlight(path) {
  nav?.querySelectorAll('a').forEach((a) => {
    const n = NAV.find((x) => x.href === a.dataset.path);
    const active = n.match(path);
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

let renderSeq = 0;
const show = (factory) => async (params) => {
  const seq = ++renderSeq;
  try {
    const view = await factory(params);
    if (seq !== renderSeq) return; // une navigation plus récente a eu lieu
    revokeAll();
    clear(main).append(view);
  } catch (e) {
    toastError(e);
    clear(main).append(h('div.view.empty', h('h2', 'Une erreur est survenue'), h('p', e.message)));
  }
};

async function boot() {
  try {
    await openDb();
  } catch (e) {
    main.replaceChildren(h('div.empty', h('h2', 'Stockage indisponible'), h('p', e.message)));
    return;
  }
  await applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  nav = buildNav();

  route('/', show(dashboardView));
  route('/dressing', show(wardrobeView));
  route('/ajouter', show(() => itemFormView()));
  route('/vetement/:id', show(itemDetailView));
  route('/vetement/:id/modifier', show(itemFormView));
  route('/envies', show(wishlistView));
  route('/envies/ajouter', show(() => wishFormView()));
  route('/envies/:id', show(wishFormView));
  route('/reglages', show(settingsView));
  otherwise(show(async () => h('div.view.empty', h('h2', 'Page introuvable'), h('a', { href: '#/' }, "Retour à l'accueil"))));
  onBeforeEach((p) => { highlight(p); window.scrollTo(0, 0); });

  // Les listes se mettent à jour quand les données changent (ex. chargement de la démo).
  on('data:changed', () => {
    const p = currentPath();
    if (p === '/' || p === '/dressing' || p === '/envies') refresh();
  });

  await start();
  // Après une première interaction réussie, on demande le stockage persistant (silencieux si refusé).
  requestPersistence().catch(() => {});

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch((e) => console.warn('Service worker non enregistré :', e));
  }
}

boot();
