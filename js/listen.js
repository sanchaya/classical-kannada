// The Listen page: plays a work's recordings from the Internet Archive, stanza after stanza,
// without the text. Data comes from the page (#listen-data) and audio/<work>/index.json.
(function () {
  var el = document.getElementById('listen-data'); if (!el) return;
  var D = JSON.parse(el.textContent), W = D.w, T = D.l;
  var bar = document.querySelector('.lbar'), nt = bar.querySelector('.lnt'), np = bar.querySelector('.lnp');
  var ppBtn = bar.querySelector('.lpp'), rateBtn = bar.querySelector('.lrate');
  var KD = '೦೧೨೩೪೫೬೭೮೯';
  function num(n) { return T.kn ? String(n).replace(/\d/g, function (c) { return KD[c]; }) : String(n); }
  function get(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var RATES = [0.75, 1, 1.25, 1.5], rate = +get('ck-tts-rate', 1); if (RATES.indexOf(rate) < 0) rate = 1;
  var a = new Audio(); a.preload = 'auto';
  var cur = { w: -1, q: [], i: 0 }, recs = {}, errs = 0;

  function recsOf(w) {
    var id = W[w].id;
    if (recs[id]) return Promise.resolve(recs[id]);
    return fetch('/audio/' + id + '/index.json').then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (j) {
      var ns = Object.keys(j.r || {}).map(function (k) { return +k.split('/')[1]; }).sort(function (x, y) { return x - y; });
      recs[id] = { u: j.u || W[w].u, n: ns, r: j.r || {} }; return recs[id];
    });
  }
  function partOf(w, t) { var ps = W[w].p; for (var j = ps.length - 1; j >= 0; j--) if (t >= ps[j][1]) return j; return 0; }
  function file(u, t) { var s = String(t); return u + ('0000' + s).slice(-Math.max(4, s.length)) + '.mp3'; }
  // A stanza is its own file (0001.mp3), or a stretch of a part's file: f, from o seconds, d long.
  function where(w, t) {
    var R = recs[W[w].id], e = R.r[W[w].id + '/' + t] || {};
    return e.f ? { u: R.u + e.f, o: e.o, end: e.o + e.d } : { u: file(R.u, t), o: 0, end: 0 };
  }
  function label() {
    var w = W[cur.w], t = cur.q[cur.i], j = partOf(cur.w, t), p = w.p[j];
    var inPart = cur.q.filter(function (x) { return x >= p[1] && x <= p[2]; }), k = inPart.indexOf(t) + 1;
    nt.textContent = w.t;
    np.textContent = (w.p.length > 1 ? p[0] + ' · ' : '') + T.st + ' ' + num(k) + ' / ' + num(inPart.length);
    document.querySelectorAll('.lw').forEach(function (li) { li.classList.toggle('on', +li.dataset.w === cur.w); });
    document.querySelectorAll('.lpart').forEach(function (b) { b.classList.toggle('on', +b.dataset.w === cur.w && +b.dataset.p === j); });
    if ('mediaSession' in navigator && window.MediaMetadata) {
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: w.t, artist: w.by, album: w.p.length > 1 ? p[0] : '', artwork: [{ src: '/img/ico/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }] }); } catch (e) {}
    }
  }
  function icons() {
    var on = !a.paused;
    ppBtn.textContent = on ? '⏸' : '▶';
    document.querySelectorAll('.lplay').forEach(function (b) { b.firstChild.textContent = on && +b.dataset.w === cur.w ? '⏸' : '▶'; });
  }
  function load(i) {
    if (i < 0 || i >= cur.q.length) { a.pause(); icons(); return; }
    cur.i = i;
    var x = where(cur.w, cur.q[i]);
    a.endAt = x.end;
    if (a.cur !== x.u || !x.end) { a.cur = x.u; a.seekTo = x.o; a.src = x.u; }
    else if (Math.abs(a.currentTime - x.o) > 0.5) a.currentTime = x.o;   // the next stanza of the same file just plays on
    a.defaultPlaybackRate = a.playbackRate = rate;
    set('ck-listen-' + W[cur.w].id, cur.q[i]);
    label();
    var pr = a.play(); if (pr && pr.catch) pr.catch(function () { icons(); });
  }
  function start(w, p, resume) {
    bar.hidden = false; errs = 0;
    var old = bar.querySelector('.lerr'); if (old) old.remove();
    recsOf(w).then(function (r) {
      cur.w = w; cur.q = r.n;
      var from = W[w].p[p][1], saved = +get('ck-listen-' + W[w].id, 0);
      if (resume && saved && r.n.indexOf(saved) >= 0) from = saved;
      var i = 0; while (i < r.n.length && r.n[i] < from) i++;
      load(i);
    }, function () { fail(); });
  }
  function fail() {
    a.pause(); icons();
    if (!bar.querySelector('.lerr')) { var m = document.createElement('p'); m.className = 'lerr'; m.textContent = T.err; bar.querySelector('.lnow').appendChild(m); }
  }
  a.addEventListener('ended', function () { errs = 0; a.endAt = 0; load(cur.i + 1); });
  a.addEventListener('timeupdate', function () { if (a.endAt && a.currentTime >= a.endAt - 0.05) { a.endAt = 0; load(cur.i + 1); } });
  a.addEventListener('loadedmetadata', function () { if (a.seekTo) { a.currentTime = a.seekTo; a.seekTo = 0; } });
  a.addEventListener('error', function () { a.cur = ''; if (++errs > 2) return fail(); load(cur.i + 1); });
  a.addEventListener('play', icons); a.addEventListener('pause', icons);
  a.addEventListener('playing', function () { errs = 0; var m = bar.querySelector('.lerr'); if (m) m.remove(); });
  function toggle() { if (cur.w < 0) return start(0, 0, true); if (a.paused) { var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } else a.pause(); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.lplay, .lpart'); if (!b) return;
    var w = +b.dataset.w, p = +b.dataset.p;
    if (b.classList.contains('lplay') && w === cur.w) return toggle();
    start(w, p, b.classList.contains('lplay'));
  });
  ppBtn.addEventListener('click', toggle);
  bar.querySelector('.lprev').addEventListener('click', function () { if (cur.w >= 0) load(Math.max(0, cur.i - 1)); });
  bar.querySelector('.lnext').addEventListener('click', function () { if (cur.w >= 0) load(cur.i + 1); });
  function showRate() { rateBtn.textContent = (T.kn ? num(rate) : String(rate)) + '×'; }
  rateBtn.addEventListener('click', function () { rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; set('ck-tts-rate', rate); a.playbackRate = rate; showRate(); });
  showRate();
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', toggle);
      navigator.mediaSession.setActionHandler('pause', function () { a.pause(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { if (cur.w >= 0) load(Math.max(0, cur.i - 1)); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { if (cur.w >= 0) load(cur.i + 1); });
    } catch (e) {}
  }
  // The support bar's height, so the player sits just above it.
  var sb = document.querySelector('.supportbar');
  function sbh() { if (sb) document.documentElement.style.setProperty('--sbh', sb.offsetHeight + 'px'); }
  sbh(); window.addEventListener('resize', sbh);
})();
