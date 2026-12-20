// sw.js - service worker: makes PortalPath 3D installable and usable offline.
// Local files are saved on install. Libraries from the web (Three.js, Tailwind, icons, images) are saved the first time
// they load, so after ONE online visit the app also opens without internet.
const CACHE = 'portalpath-v1';   // change this number (v2, v3 ...) whenever you publish new code
const CORE = ['./', './index.html', './Style.css', './mobile.css', './manifest.json',
  './admin-auto.js', './auth-storage.js', './block-c-style.js', './building-layout.js', './campus-ambient.js', './campus-background.js',
  './campus-decor.js', './campus-life.js', './classroom.js', './human-avatar.js', './main.js', './mobile.js', './path-finder.js',
  './student-auto.js', './walk-camera.js', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  e.respondWith(caches.match(r).then((hit) => {
    const net = fetch(r).then((res) => {
      if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)).catch(() => {}); }
      return res;
    }).catch(() => hit || (r.mode === 'navigate' ? caches.match('./index.html') : undefined));
    return hit || net;                       // show the saved copy at once, refresh it in the background
  }));
});