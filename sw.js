// Built by tools/build_pages.py. Pages: network first, then the saved copy. Files: saved copy first.
var CACHE = 'cks-202612131525';
var SHELL = ["/", "/works/", "/manifest.webmanifest", "/img/logo.png", "/img/ico/android-chrome-192x192.png", "/fonts/noto-sans-kannada-kannada.woff2", "/fonts/noto-sans-kannada-latin.woff2", "/css/fonts.css?v=202612131525", "/css/portal.css?v=202612131525", "/css/site.css?v=202612131525", "/css/page.css?v=202612131525", "/js/search.js?v=202612131525", "/js/data.js?v=202612131525", "/js/app.js?v=202612131525", "/js/pwa.js?v=202612131525"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(function (res) {
      var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); return res;
    }).catch(function () {
      return caches.match(r).then(function (m) { return m || caches.match('/'); });
    }));
    return;
  }
  e.respondWith(caches.match(r).then(function (m) {
    return m || fetch(r).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
      return res;
    });
  }));
});
