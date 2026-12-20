// Built by tools/build_pages.py. Pages and the text index: network first, then the saved copy. Other files: saved copy first.
var CACHE = 'cks-202612210140';
var SHELL = ["/", "/abhijata-kannada/", "/en/abhijata-kannada/", "/works/", "/en/works/", "/listen/", "/en/listen/", "/sanchaya/", "/en/sanchaya/", "/manifest.webmanifest", "/img/logo.png", "/img/ico/android-chrome-192x192.png", "/fonts/noto-sans-kannada-kannada.woff2", "/fonts/noto-sans-kannada-latin.woff2", "/css/fonts.css?v=202612210140", "/css/portal.css?v=202612210140", "/css/site.css?v=202612210140", "/css/page.css?v=202612210140", "/js/i18n.js?v=202612210140", "/js/search.js?v=202612210140", "/js/data.js?v=202612210140", "/js/texts.js?v=202612210140", "/js/app.js?v=202612210140", "/js/hscroll.js?v=202612210140", "/js/pwa.js?v=202612210140", "/js/fulltext.js?v=202612210140", "/js/reader.js?v=202612210140", "/css/reader.css?v=202612210140", "/js/listen.js?v=202612210140", "/css/listen.css?v=202612210140", "/js/lines.js?v=202612210140", "/js/chandas.js?v=202612210140", "/js/lex.js?v=202612210140", "/texts/lex/keys.json?v=202612210140"];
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
  // Navigation and the full-text search files (texts/idx/*.json, texts/c/*.json): network first, saved copy when offline.
  if (r.mode === 'navigate' || /^\/texts\/(idx|c)\//.test(new URL(r.url).pathname)) {
    e.respondWith(fetch(r).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(r).then(function (m) { return m || (r.mode === 'navigate' ? caches.match('/') : Response.error()); });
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
