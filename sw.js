/*
 * Chur Lacrosse Trainer – Service Worker
 * Macht die App offline nutzbar. Strategie "stale-while-revalidate":
 * Dateien kommen sofort aus dem Cache und werden im Hintergrund aktualisiert.
 * Nach einem Update auf GitHub zeigt die App beim nächsten Start „Neue Version verfügbar“.
 */
const CACHE = 'cl-trainer-v18';
const ASSETS = [
  './',
  './index.html',
  './css/app.css',
  './js/drills.js',
  './js/drills-women.js',
  './js/generator.js',
  './js/board.js',
  './js/plays.js',
  './js/plays-women.js',
  './js/firebase-config.js',
  './js/cloud.js',
  './js/app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const versionOf = (res) => (res && (res.headers.get('etag') || res.headers.get('last-modified'))) || '';

async function notifyUpdate() {
  const clients = await self.clients.matchAll({ type: 'window' });
  clients.forEach((c) => c.postMessage({ type: 'UPDATED' }));
}

async function staleWhileRevalidate(event) {
  const req = event.request;
  const cache = await caches.open(CACHE);
  const isNav = req.mode === 'navigate';
  let cached = await cache.match(req, { ignoreSearch: true });
  if (!cached && isNav) cached = (await cache.match('./index.html')) || (await cache.match('./'));

  const network = fetch(req)
    .then(async (res) => {
      if (res && res.ok && res.type === 'basic' && !res.redirected) {
        const changed = cached && versionOf(cached) && versionOf(res) && versionOf(cached) !== versionOf(res);
        await cache.put(req, res.clone());
        if (changed) notifyUpdate();
      }
      return res;
    })
    .catch(() => null);

  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  const res = await network;
  if (res) return res;
  if (isNav) return (await cache.match('./index.html')) || Response.error();
  return Response.error();
}

// Firebase-Bibliothek (feste Version) einmal laden und danach aus dem Cache – damit Login & Team auch offline starten
const FIREBASE_LIB = 'https://www.gstatic.com/firebasejs/';
async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok) await cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.url.indexOf(FIREBASE_LIB) === 0) { event.respondWith(cacheFirst(req)); return; }
  if (new URL(req.url).origin !== self.location.origin) return; // YouTube, Firebase-Daten & Co. nicht anfassen
  event.respondWith(staleWhileRevalidate(event));
});
