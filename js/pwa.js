// Installable app: register the service worker and show an install button where the browser offers one.
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  var ask, btn = document.querySelector('.sb-install');
  window.addEventListener('beforeinstallprompt', function (ev) {
    ev.preventDefault(); ask = ev; if (btn) btn.hidden = false;
  });
  if (btn) btn.addEventListener('click', function () {
    if (!ask) return; ask.prompt();
    ask.userChoice.then(function () { ask = null; btn.hidden = true; });
  });
  window.addEventListener('appinstalled', function () { if (btn) btn.hidden = true; });
})();

/* Keep the page clear of the support bar: pad the bottom by its real height. */
(function () {
  var bar = document.querySelector('.supportbar'); if (!bar) return;
  function fit() { document.body.style.paddingBottom = (bar.offsetHeight + 8) + 'px'; document.documentElement.style.setProperty('--sbh', bar.offsetHeight + 'px'); }
  fit(); window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(bar);
})();
