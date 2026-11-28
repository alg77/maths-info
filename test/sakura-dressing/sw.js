// Service worker : fonctionnement hors ligne de l'application (pas des données,
// qui sont dans IndexedDB). Stratégie « réseau d'abord, cache en secours » :
// en ligne, on obtient toujours la dernière version ; hors ligne, la copie en cache.
const CACHE = 'sakura-dressing-v0.1.0';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './css/tokens.css', './css/app.css',
  './assets/icons/icon.svg', './assets/icons/icon-192.png', './assets/icons/icon-180.png',
  './js/main.js', './js/version.js',
  './js/core/dom.js', './js/core/icons.js', './js/core/router.js', './js/core/events.js',
  './js/data/db.js', './js/data/migrations.js', './js/data/repo.js', './js/data/backup-store.js',
  './js/domain/schema.js', './js/domain/item.js', './js/domain/wish.js', './js/domain/search.js', './js/domain/stats.js',
  './js/services/csv.js', './js/services/zip.js', './js/services/backup.js', './js/services/images.js', './js/services/weather.js',
  './js/seed/demo-data.js', './js/seed/seed-service.js',
  './js/ui/theme.js', './js/ui/actions.js', './js/ui/components/ui.js',
  './js/ui/views/dashboard.js', './js/ui/views/wardrobe.js', './js/ui/views/item-detail.js',
  './js/ui/views/item-form.js', './js/ui/views/wishlist.js', './js/ui/views/settings.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sakura-dressing-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // météo : jamais mise en cache ici
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))),
  );
});
