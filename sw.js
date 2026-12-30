/* 1월 양양 여행 보드 — service worker
   Precache the whole note (HTML, manifest, icons, 25 photos) so it opens offline.
   Navigation: network-first with cache fallback. Same-origin assets: cache-first. */
const CACHE_NAME = 'yangyang-trip-v1';
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './images/aliveheart.jpg',
  './images/arte-museum.jpg',
  './images/bauzium.jpg',
  './images/birch-forest.jpg',
  './images/chamsori.jpg',
  './images/cheongok-cave.jpg',
  './images/gyeongpo-aqua.jpg',
  './images/haslla.jpg',
  './images/jadegarden.jpg',
  './images/jeongam-beach.jpg',
  './images/mountain-museum.jpg',
  './images/mulchi-crab.jpg',
  './images/mulchi-hoe.jpg',
  './images/mulchi-port.jpg',
  './images/museumx.jpg',
  './images/naerincheon.jpg',
  './images/naksan-mulhoe.jpg',
  './images/naksansa.jpg',
  './images/oceanplay.jpg',
  './images/oceanworld.jpg',
  './images/samaksan.jpg',
  './images/seorak-cablecar.jpg',
  './images/seorak-sauna.jpg',
  './images/waterpia.jpg',
  './images/yangyang-jjaebok.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Google Fonts, Pretendard CDN and the Google Maps iframe stay on the network.
  if (url.origin !== self.location.origin) return;

  // Pages: try the network first so edits show up, fall back to the cached note offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((cached) => cached || caches.match('./')))
    );
    return;
  }

  // Static assets: cache-first, then fill the cache on miss.
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
