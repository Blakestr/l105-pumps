// Offline cache for the L105 Pumps web app. Bump VERSION on every deploy so phones pick up new numbers.
var VERSION = 'l105-2026-12-19-4';
var FILES = ['./', 'index.html', 'app.css', 'app.js', 'data.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  // cache: 'reload' skips the browser's HTTP cache so a new version never installs old files.
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Cache first (instant, works with no signal); refresh the cached copy in the background when online.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // The Android APK and its latest.json always come straight from the network.
  if (new URL(e.request.url).pathname.indexOf('/android/') !== -1) return;
  e.respondWith(caches.open(VERSION).then(function (cache) {
    return cache.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(e.request).then(function (res) {
        if (res && res.ok) cache.put(e.request, res.clone());
        return res;
      }).catch(function () { return hit || cache.match('index.html'); });
      return hit || net;
    });
  }));
});
