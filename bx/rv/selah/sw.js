/* Offline-first service worker. Bible books are cached as they are opened. */
const CACHE = 'selah-v1.0.1-rv1';
const CORE = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'js/core.js', 'js/data.js', 'js/views.js', 'js/views2.js', 'js/views3.js', 'js/views4.js', 'js/firebase-config.js', 'js/sync.js', 'js/main.js', 'js/review.js', 'bible/meta.json', 'vendor/firebase/firebase-app.js', 'vendor/firebase/firebase-auth.js', 'vendor/firebase/firebase-firestore.js', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'selah-bible').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && /\/bible\/\d+\.json$/.test(url.pathname)) { // Bible text never changes: cache first
    e.respondWith(caches.open('selah-bible').then(c => c.match(req).then(r => r || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
  } else if (url.origin === location.origin && !url.pathname.startsWith('/__/')) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  } else if (/fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return res; })));
  }
});
