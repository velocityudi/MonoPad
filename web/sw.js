const CACHE_NAME = 'smarterphone-ipad-v2';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/fonts.css',
  './assets/SmarterLCD-Regular.ttf',
  './assets/SmarterLCD-Bold.ttf',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './js/data.js',
  './js/audio.js',
  './js/state.js',
  './js/wallpapers.js',
  './js/apps.js',
  './js/games.js',
  './js/app.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then((cached) =>
      cached || fetch(e.request).then((resp) => {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        return resp;
      }).catch(() => caches.match('./index.html'))
    )
  );
});
