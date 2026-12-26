const CACHE = 'via-shell-v5.3.0';
const CORE = [
  './', './index.html', './styles.css', './config.js', './data.js', './puzzles.js', './app.js', './enigmes.js', './map.js',
  './google.js', './routing.js', './restaurants.js', './translate.js', './guide.js',
  './vendor/leaflet/leaflet.css', './vendor/leaflet/leaflet.js', './vendor/leaflet/LICENSE',
  './vendor/leaflet/images/layers.png', './vendor/leaflet/images/layers-2x.png',
  './vendor/leaflet/images/marker-icon.png', './vendor/leaflet/images/marker-icon-2x.png', './vendor/leaflet/images/marker-shadow.png',
  './manifest.webmanifest', './data/ztl.geojson', './data/SOURCES.md',
  './assets/icons/apple-touch-icon.png', './assets/icons/icon-192.png', './assets/icons/icon-512.png',
  './assets/images/rumilly.jpg', './assets/images/asti.jpg', './assets/images/bologna.jpg',
  './assets/images/florence.jpg', './assets/images/pisa.jpg', './assets/images/lucca.jpg',
  './assets/images/genoa.jpg', './assets/images/meylan.jpg',
  './assets/puzzles/photo-jour-2.jpg', './assets/puzzles/puzzle-jour-5.jpg',
  './assets/tickets/brunelleschi-gustave.png', './assets/tickets/brunelleschi-chloe.png',
  './assets/tickets/cappelle-gustave.png', './assets/tickets/cappelle-chloe.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(url => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE && (key.startsWith('via-') || key.startsWith('italy-'))).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.headers.has('range')) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) caches.open(CACHE).then(cache => cache.put('./index.html', response.clone()));
      return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }

  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok) caches.open(CACHE).then(cache => cache.put(request, response.clone()));
    return response;
  })));
});
