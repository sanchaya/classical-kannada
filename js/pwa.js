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
