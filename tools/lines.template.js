/* Lines from the classics: one stanza on the home page, a new one each day or on "Another".
   Built by tools/build_lines.py from tools/lines-src.json; the stanza text is copied from texts/. */
(function () {
  var L = __LINES__;
  var intro = document.getElementById('intro');
  if (!intro || !L.length) return;
  var CK = window.CK || { lang: 'kn' }, EN = CK.lang === 'en';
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
    '@media (max-width:520px){.ckline .linecard{padding:14px 15px}.ckline blockquote{font-size:1rem}}' +
    '@media (prefers-reduced-motion:no-preference){.ckline .linecard{animation:ckfade .35s ease}@keyframes ckfade{from{opacity:0}}}';
  document.head.appendChild(el('style', {}, css));

  var box = el('section', { 'class': 'surprise ckline', 'aria-labelledby': 'ckline-h' });
  var head = el('div', { 'class': 'shead' });
  var h = el('h2', { id: 'ckline-h' }); h.appendChild(bi('ಕಾವ್ಯದ ಸಾಲು', 'A line from the classics'));
  var btn = el('button', { type: 'button', 'class': 'btn' }, '🎲 '); btn.appendChild(bi('ಇನ್ನೊಂದು', 'Another'));
  head.appendChild(h); head.appendChild(btn); box.appendChild(head);
  var card = el('figure', { 'class': 'linecard', 'aria-live': 'polite' });
  box.appendChild(card);
  var after = intro.querySelector('.surprise');
  if (after && after.nextSibling) intro.insertBefore(box, after.nextSibling); else intro.appendChild(box);

  var cur = -1;
  function show(i) {
    cur = i; var x = L[i], w = byId[x.w] || {};
    card.textContent = '';
    card.appendChild(el('blockquote', { lang: x.l || 'kn' }, x.x));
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
  var d = new Date();
  var day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  // 20800 is 13 Dec 2026, the first day; the list then goes in order, one a day.
  show(((day - 20800) % L.length + L.length) % L.length);
  btn.addEventListener('click', function () {
    var n = L.length < 2 ? 0 : Math.floor(Math.random() * (L.length - 1));
    show(n >= cur ? n + 1 : n);
  });
})();
