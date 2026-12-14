/* Lines from the classics: one stanza on the home page, a new one each day or on "Another".
   Built by tools/build_lines.py from tools/lines-src.json; the stanza text is copied from texts/. */
(function () {
  var L = __LINES__;
  var intro = document.getElementById('intro');
  if (!intro || !L.length) return;
  var CK = window.CK || { lang: 'kn' }, EN = CK.lang === 'en';
  var me = document.currentScript, V = (me && /[?&]v=([^&]+)/.exec(me.src) || [])[1] || '';
  function T(kn, en) { return EN ? en : kn; }
  var rows = (window.PORTAL_DATA && window.PORTAL_DATA.rows) || [];
  var byId = {}; rows.forEach(function (r) { byId[r.id] = r; });
  function clean(s) { return (s || '').replace(/\s*\(.*?\)\s*/g, ' ').trim(); }
  function poet(w) { return EN ? clean(w.author_or_attribution) : (w.author_kn || clean(w.author_or_attribution)); }
  function title(w) { return EN ? (w.title_roman || w.title_kannada) : (w.title_kannada || w.title_roman); }
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function bi(kn, en) { return EN ? el('span', { lang: 'en' }, en) : el('span', {}, kn); }

  var css = '.ckline .linecard{margin:8px 0 0;padding:16px 20px;border:1px solid var(--line,#e8e8e8);border-radius:16px;background:var(--soft,#f6f5f1);text-align:left}' +
    '.ckline blockquote{margin:0;font-size:1.08rem;line-height:1.75;white-space:pre-line;overflow-wrap:anywhere}' +
    '.ckline .gloss{margin:10px 0 0;font-size:.9rem;line-height:1.55;color:var(--ink,#1a1a1a)}' +
    '.ckline .gloss b{font-weight:600;font-size:.75rem;text-transform:uppercase;letter-spacing:.04em;color:var(--mute,#6b6b6b);margin-right:6px}' +
    '.ckline .from{margin:10px 0 0;font-size:.85rem;color:var(--mute,#6b6b6b)}' +
    '.ckline .from a{color:var(--ink,#1a1a1a)}' +
    '.ckline blockquote .ln{display:block;border-radius:6px;transition:background-color .2s}' +
    '.ckline blockquote .ln.on{background:color-mix(in srgb,var(--accent,#c0392b) 14%,transparent)}' +
    '.ckline .tools{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0}' +
    '.ckline .tools button{font:inherit;font-size:.82rem;line-height:1.2;padding:6px 12px;border:1px solid var(--line,#e8e8e8);border-radius:999px;background:var(--bg,#fff);color:var(--ink,#1a1a1a);cursor:pointer;min-height:34px}' +
    '.ckline .tools button[aria-pressed=true]{background:var(--ink,#1a1a1a);color:var(--bg,#fff);border-color:var(--ink,#1a1a1a)}' +
    '.ckline .tools button:focus-visible{outline:2px solid var(--accent,#c0392b);outline-offset:2px}' +
    '.ckline .tnote{margin:8px 0 0;font-size:.8rem;line-height:1.5;color:var(--mute,#6b6b6b)}' +
    '.ckline .mt{display:inline-block;margin:0 0 6px;padding:1px 10px;border:1px solid var(--line,#e8e8e8);border-radius:999px;font-size:.75rem;line-height:1.6;color:var(--mute,#6b6b6b)}' +
    '.ckline.metre blockquote{line-height:2.45}' +
    '.ckline ruby.sy{ruby-position:over}.ckline ruby.sy rt{font-size:.5em;line-height:1;color:var(--mute,#6b6b6b);font-family:system-ui,sans-serif;user-select:none;position:relative;top:-.45em}' +
    '.ckline ruby.sy.G rt{color:var(--accent,#c0392b)}' +
    '.ckline .words{display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px;margin:10px 0 0;scrollbar-width:thin}' +
    '.ckline .words button{flex:none;font:inherit;font-size:.92rem;padding:4px 10px;border:1px solid var(--line,#e8e8e8);border-radius:999px;background:var(--bg,#fff);color:var(--ink,#1a1a1a);cursor:pointer}' +
    '.ckline .words button.no{opacity:.55}.ckline .words button[aria-pressed=true]{background:var(--ink,#1a1a1a);color:var(--bg,#fff)}' +
    '.ckline .mean{margin:8px 0 0;font-size:.88rem;line-height:1.55}.ckline .mean h3{margin:0 0 4px;font-size:1rem}.ckline .mean p{margin:4px 0}' +
    '.ckline .mean .ent{margin:4px 0}.ckline .mean a{color:var(--ink,#1a1a1a)}' +
    '@media (max-width:520px){.ckline .linecard{padding:14px 15px}.ckline blockquote{font-size:1rem}.ckline .tools button{padding:6px 10px}}' +
    '@media (prefers-reduced-motion:no-preference){.ckline .linecard{animation:ckfade .35s ease}@keyframes ckfade{from{opacity:0}}}';
  document.head.appendChild(el('style', {}, css));

  var box = el('section', { 'class': 'surprise ckline', 'aria-labelledby': 'ckline-h' });
  var head = el('div', { 'class': 'shead' });
  var h = el('h2', { id: 'ckline-h' }); h.appendChild(bi('ಕಾವ್ಯದ ಸಾಲು', 'A line from the classics'));
  var btn = el('button', { type: 'button', 'class': 'btn' }, '🎲 '); btn.appendChild(bi('ಇನ್ನೊಂದು', 'Another'));
  head.appendChild(h); head.appendChild(btn); box.appendChild(head);
  var card = el('figure', { 'class': 'linecard' });
  box.appendChild(card);
  var after = intro.querySelector('.surprise');
  if (after && after.nextSibling) intro.insertBefore(box, after.nextSibling); else intro.appendChild(box);

  // ---------- listen, metre and word meanings ----------
  var st = { metre: false, mean: false };
  try { st.metre = localStorage.getItem('ck-line-metre') === '1'; } catch (e) {}
  var loading = {};
  function need(name, global) {
    if (window[global]) return Promise.resolve(window[global]);
    if (!loading[name]) loading[name] = new Promise(function (ok, no) {
      var sc = document.createElement('script');
      sc.src = '/js/' + name + '.js?v=' + V;
      sc.onload = function () { window[global] ? ok(window[global]) : no(); };
      sc.onerror = function () { delete loading[name]; no(); };
      document.head.appendChild(sc);
    });
    return loading[name];
  }
  // fresh (1): new recordings are added without a new site version, so ask for a new copy each day.
  function getJSON(u, fresh) { return fetch(u + '?v=' + V + (fresh ? '-' + new Date().toISOString().slice(0, 10) : '')).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  var audioIdx = null, audioReq = null;
  function loadAudioIdx() {
    if (!audioReq) audioReq = getJSON('/audio/index.json', 1).then(function (j) { audioIdx = j; return j; }, function () { audioIdx = {}; return {}; });
    return audioReq;
  }

  var cur = -1, q, tools, note, words, mean, lines = [];
  var play = { on: false, a: null, seq: 0, timer: 0 };
  function mark(i) { lines.forEach(function (n, k) { n.classList.toggle('on', k === i); }); }
  function stop() {
    play.seq++; play.on = false; clearInterval(play.timer);
    if (play.a) { try { play.a.pause(); } catch (e) {} play.a = null; }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    mark(-1); drawTools();
  }
  function knVoice() {
    var vs = []; try { vs = speechSynthesis.getVoices() || []; } catch (e) {}
    var kn = vs.filter(function (v) { return /^kn([-_]|$)/i.test(v.lang || ''); });
    return kn.filter(function (v) { return v['default']; })[0] || kn[0] || null;
  }
  function say(t) { note.textContent = t; note.hidden = !t; }
  function listen() {
    if (play.on) return stop();
    var x = L[cur], key = x.w + '/' + x.t, rec = audioIdx && audioIdx[key];
    say('');
    if (rec) {
      // A recording made for this stanza: plays on any phone or computer.
      var a = new Audio('/audio/' + key + '.mp3?v=' + V), my = ++play.seq;
      play.a = a; play.on = true; drawTools();
      a.addEventListener('timeupdate', function () {
        if (my !== play.seq) return;
        var t = a.currentTime, k = -1;
        rec.s.forEach(function (s, i) { if (t >= s - 0.05) k = i; });
        mark(k);
      });
      a.addEventListener('ended', function () { if (my === play.seq) stop(); });
      a.addEventListener('error', function () { if (my === play.seq) { stop(); say(T('ಧ್ವನಿಯನ್ನು ತರಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', 'The recording could not be loaded. Please try again.')); } });
      var p = a.play(); if (p && p.catch) p.catch(function () { if (my === play.seq) stop(); });
      return;
    }
    if (!audioIdx) { loadAudioIdx().then(function () { if (audioIdx[key]) listen(); else speak(); }); return; }
    speak();
  }
  // No recording yet: the device's own Kannada voice, where it has one.
  function speak() {
    var x = L[cur], v = window.speechSynthesis && window.SpeechSynthesisUtterance ? knVoice() : null;
    if (!v) { say(T('ಈ ಪದ್ಯಕ್ಕೆ ಇನ್ನೂ ಧ್ವನಿಮುದ್ರಣ ಇಲ್ಲ, ಮತ್ತು ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಇಲ್ಲ.', 'This stanza has no recording yet, and this device has no Kannada voice.')); return; }
    var parts = x.x.split('\n'), my = ++play.seq, i = 0;
    play.on = true; drawTools();
    try { speechSynthesis.cancel(); } catch (e) {}
    (function next() {
      if (my !== play.seq) return;
      while (i < parts.length && !parts[i].replace(/[|॥\s೦-೯0-9]/g, '')) i++;
      if (i >= parts.length) return stop();
      mark(i);
      var u = new SpeechSynthesisUtterance(parts[i].replace(/[|॥]+\s*[ಪ೦-೯0-9]*\s*[|॥]*/g, ' '));
      u.voice = v; u.lang = v.lang || 'kn-IN'; u.rate = 0.9;
      u.onend = function () { i++; next(); };
      u.onerror = function (e) { if (my === play.seq && !(e && (e.error === 'interrupted' || e.error === 'canceled'))) stop(); };
      speechSynthesis.speak(u);
    })();
  }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function drawLines() {
    var x = L[cur], parts = x.x.split('\n'), a = st.metre && window.Chandas && x.l !== 'en' ? Chandas.analyse(parts) : null;
    var h = '';
    if (a && a.show && a.metre) h += '<span class="mt">' + esc(EN ? a.metre.en + ' · ' + a.metre.kn : a.metre.kn) + '</span>';
    h += parts.map(function (t, li) {
      var row = a && a.show ? a.rows[li] : null;
      if (!row) return '<span class="ln">' + esc(t) + '</span>';
      return '<span class="ln">' + row.map(function (y) {
        if (y.skip || !y.w) return esc(y.t);
        var m = /^([\s\S]*?[ಀ-೥])([^ಀ-೥]*)$/.exec(y.t) || [0, y.t, ''];
        return '<ruby class="sy ' + y.w + '">' + esc(m[1]) + '<rt aria-hidden="true">' + (y.w === 'G' ? '—' : 'U') + '</rt></ruby>' + esc(m[2]);
      }).join('') + '</span>';
    }).join('');
    q.innerHTML = h;
    lines = Array.prototype.slice.call(q.querySelectorAll('.ln'));
    box.classList.toggle('metre', !!(a && a.show));
    if (st.metre && a && !a.show) say(T('ಈ ಸಾಲುಗಳಿಗೆ ಲಘು ಗುರು ಗುರುತು ಹಾಕಲಾಗಲಿಲ್ಲ.', 'Short and long syllables could not be marked for these lines.'));
    else if (st.metre && a) say(T('U ಲಘು · — ಗುರು', 'U short (laghu) · — long (guru)'));
  }
  function tbtn(label, icon, pressed, fn) {
    var b = el('button', { type: 'button', 'aria-pressed': pressed ? 'true' : 'false' });
    if (icon) b.appendChild(el('span', { 'aria-hidden': 'true' }, icon + ' '));
    b.appendChild(document.createTextNode(label));
    b.addEventListener('click', fn);
    return b;
  }
  function drawTools() {
    if (!tools) return;
    var focused = document.activeElement && tools.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : null;
    tools.textContent = '';
    var en = L[cur] && L[cur].l === 'en';
    var b1 = tbtn(play.on ? T('ನಿಲ್ಲಿಸಿ', 'Stop') : T('ಕೇಳಿ', 'Listen'), play.on ? '⏹' : '▶', play.on, listen); b1.setAttribute('data-k', 'l');
    var b2 = tbtn(T('ಛಂದಸ್ಸು', 'Metre'), '', st.metre, function () {
      st.metre = !st.metre; try { localStorage.setItem('ck-line-metre', st.metre ? '1' : '0'); } catch (e) {}
      say('');
      if (st.metre && !window.Chandas) need('chandas', 'Chandas').then(function () { drawLines(); }, function () { st.metre = false; drawTools(); });
      drawLines(); drawTools();
    }); b2.setAttribute('data-k', 'm');
    var b3 = tbtn(T('ಪದಾರ್ಥ', 'Meanings'), '', st.mean, function () { st.mean = !st.mean; drawWords(); drawTools(); }); b3.setAttribute('data-k', 'w');
    tools.appendChild(b1);
    if (!en) { tools.appendChild(b2); tools.appendChild(b3); }
    if (focused) { var f = tools.querySelector('[data-k="' + focused + '"]'); if (f) f.focus(); }
  }

  // Kittel's dictionary, the same files the reader uses.
  var lex = null;
  function lexReady() {
    if (lex) return Promise.resolve(lex);
    return Promise.all([need('lex', 'Lex'), getJSON('/texts/lex/keys.json')]).then(function (r) {
      var set = {}; r[1].keys.forEach(function (k) { set[k] = 1; });
      lex = { L: r[0], n: r[1].n, has: function (k) { return set[k] === 1; }, shards: {} };
      return lex;
    });
  }
  function lexEntries(key) {
    var i = lex.L.shard(key, lex.n);
    if (!lex.shards[i]) lex.shards[i] = getJSON('/texts/lex/' + i + '.json').catch(function (e) { delete lex.shards[i]; throw e; });
    return lex.shards[i].then(function (s) { return s[key] || []; });
  }
  function drawWords() {
    words.textContent = ''; mean.textContent = '';
    words.hidden = mean.hidden = !st.mean;
    if (!st.mean) return;
    var seen = {}, list = [];
    L[cur].x.split(/\s+/).forEach(function (t) {
      var w = t.replace(/[^ಀ-೥‌‍]/g, '');
      if (/[ಅ-ಹೞೠೡ]/.test(w) && !seen[w]) { seen[w] = 1; list.push(w); }
    });
    var on = null;
    list.forEach(function (w) {
      var c = el('button', { type: 'button', lang: 'kn', 'aria-pressed': 'false' }, w);
      c.addEventListener('click', function () {
        if (on) on.setAttribute('aria-pressed', 'false');
        on = c; c.setAttribute('aria-pressed', 'true');
        mean.textContent = T('ತೆರೆಯುತ್ತಿದೆ…', 'Loading…');
        lexReady().then(function () {
          var r = lex.L.find(w, lex.has);
          if (!r) return [r, []];
          return lexEntries(r.key).then(function (es) { return [r, es]; });
        }).then(function (res) {
          if (on !== c) return;
          var r = res[0], es = res[1];
          mean.textContent = '';
          mean.appendChild(el('h3', { lang: 'kn' }, w));
          if (!r) mean.appendChild(el('p', {}, T('ಕಿಟ್ಟೆಲ್ ಕೋಶದಲ್ಲಿ ಈ ಪದ ಸಿಗಲಿಲ್ಲ.', 'This word was not found in Kittel’s dictionary.')));
          else {
            if (!r.exact) { var p = el('p', { 'class': 'tnote' }, T('ಹುಡುಕಿದ್ದು: ', 'Looked up as ')); p.appendChild(el('strong', { lang: 'kn' }, es[0] ? es[0][0] : r.key)); mean.appendChild(p); }
            es.slice(0, 2).forEach(function (e) {
              var d = el('p', { 'class': 'ent' }); d.appendChild(el('strong', { lang: 'kn' }, e[0])); d.appendChild(document.createTextNode(' ' + (e[1].length > 320 ? e[1].slice(0, 300).replace(/\s+\S*$/, '') + ' …' : e[1])));
              mean.appendChild(d);
            });
            mean.appendChild(el('p', { 'class': 'tnote' }, T('ಕಿಟ್ಟೆಲ್ ಕನ್ನಡ–ಇಂಗ್ಲಿಷ್ ನಿಘಂಟು, ೧೮೯೪', 'Kittel’s Kannada–English dictionary, 1894')));
          }
          var a = el('a', { href: 'https://pada.sanchaya.net/?search=' + encodeURIComponent(w), target: '_blank', rel: 'noopener' }, T('ಪದ ಸಂಚಯದಲ್ಲಿ ಇನ್ನಷ್ಟು ↗', 'More in Pada Sanchaya ↗'));
          var pa = el('p'); pa.appendChild(a); mean.appendChild(pa);
        }, function () { if (on === c) mean.textContent = T('ಅರ್ಥಗಳನ್ನು ತರಲಾಗಲಿಲ್ಲ.', 'The meanings could not be loaded.'); });
      });
      words.appendChild(c);
    });
    lexReady().then(function () {
      Array.prototype.forEach.call(words.children, function (c, i) { if (!lex.L.find(list[i], lex.has)) c.classList.add('no'); });
    }, function () {});
  }

  function show(i) {
    stop();
    cur = i; var x = L[i], w = byId[x.w] || {};
    card.textContent = '';
    q = el('blockquote', { lang: x.l || 'kn' });
    card.appendChild(q);
    tools = el('div', { 'class': 'tools', role: 'group', 'aria-label': T('ಪದ್ಯದೊಂದಿಗೆ ಆಟ', 'Play with the stanza') });
    card.appendChild(tools);
    note = el('p', { 'class': 'tnote', 'aria-live': 'polite' }); note.hidden = true; card.appendChild(note);
    words = el('div', { 'class': 'words', role: 'group', 'aria-label': T('ಪದಗಳು', 'Words') }); card.appendChild(words);
    mean = el('div', { 'class': 'mean', 'aria-live': 'polite' }); card.appendChild(mean);
    drawLines(); drawTools(); drawWords();
    var g = el('p', { 'class': 'gloss', lang: 'en' });
    g.appendChild(el('b', {}, EN ? 'Gloss' : 'ಸರಳ ಅರ್ಥ (ಇಂಗ್ಲಿಷ್)'));
    g.appendChild(document.createTextNode(x.g));
    card.appendChild(g);
    var cap = el('figcaption', { 'class': 'from' });
    cap.appendChild(document.createTextNode('— ' + [poet(w), title(w)].filter(Boolean).join(', ') + ' · '));
    var a = el('a', { href: (EN ? './en/works/' : './works/') + x.w.toLowerCase() + '/#t' + x.t });
    a.appendChild(bi('ಮೂಲದಲ್ಲಿ ಓದಿ', 'Read it in the text'));
    cap.appendChild(a);
    card.appendChild(cap);
  }
  if (st.metre) need('chandas', 'Chandas').then(function () { drawLines(); }, function () {});
  if (window.speechSynthesis && speechSynthesis.getVoices) try { speechSynthesis.getVoices(); } catch (e) {}
  setTimeout(loadAudioIdx, 300);
  var d = new Date();
  var day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  // 20800 is 13 Dec 2026, the first day; the list then goes in order, one a day.
  show(((day - 20800) % L.length + L.length) % L.length);
  btn.addEventListener('click', function () {
    var n = L.length < 2 ? 0 : Math.floor(Math.random() * (L.length - 1));
    show(n >= cur ? n + 1 : n);
  });
})();
