/* Reading tools for the work pages: a page-turning reader, reading settings,
   Kannada in Latin letters (ISO 15919, IAST, ITRANS), citations, and
   favourites and notes that stay in the reader's own browser. */
(function () {
  'use strict';

  var me = document.currentScript;
  var V = (me && /[?&]v=([^&]+)/.exec(me.src) || [])[1] || '';
  var BASE = 'https://classicalkannada.org';
  var EN = window.CK ? CK.lang === 'en' : document.documentElement.lang === 'en';

  var S = {
    read: ['ಓದಲು ತೆರೆಯಿರಿ', 'Start reading'],
    cont: ['ಓದು ಮುಂದುವರಿಸಿ', 'Continue reading'],
    full: ['ಪೂರ್ಣ ಪಠ್ಯ ಓದಿ', 'Read the full text'],
    contents: ['ಪರಿವಿಡಿ', 'Contents'],
    close: ['ಮುಚ್ಚಿ', 'Close'],
    settings: ['ಓದುವ ಆಯ್ಕೆಗಳು', 'Reading settings'],
    prev: ['ಹಿಂದಿನ ಪುಟ', 'Previous page'],
    next: ['ಮುಂದಿನ ಪುಟ', 'Next page'],
    page: ['ಪುಟ', 'Page'], of: ['/', 'of'], part: ['ಭಾಗ', 'Part'],
    size: ['ಅಕ್ಷರದ ಗಾತ್ರ', 'Text size'], smaller: ['ಚಿಕ್ಕದು', 'Smaller'], bigger: ['ದೊಡ್ಡದು', 'Bigger'],
    spacing: ['ಸಾಲುಗಳ ಅಂತರ', 'Line spacing'], compact: ['ಕಡಿಮೆ', 'Compact'], normal: ['ಸಾಮಾನ್ಯ', 'Normal'], relaxed: ['ಹೆಚ್ಚು', 'Relaxed'],
    theme: ['ಬಣ್ಣ', 'Colours'], t_auto: ['ಸಾಧನದಂತೆ', 'Device'], t_light: ['ಬಿಳಿ', 'Light'], t_sepia: ['ಹಳದಿ ಕಾಗದ', 'Sepia'], t_dark: ['ಕಪ್ಪು', 'Dark'], t_contrast: ['ಹೆಚ್ಚು ಕಾಂಟ್ರಾಸ್ಟ್', 'High contrast'],
    font: ['ಅಕ್ಷರ ಶೈಲಿ', 'Font'], f_sans: ['ಸರಳ', 'Sans'], f_serif: ['ಸೆರಿಫ್', 'Serif'],
    script: ['ಲಿಪಿ', 'Script'], s_kn: ['ಕನ್ನಡ', 'Kannada'], both: ['ಕನ್ನಡವನ್ನೂ ತೋರಿಸಿ', 'Show the Kannada too'],
    layout: ['ಓದುವ ರೀತಿ', 'Layout'], l_pages: ['ಪುಟಗಳು', 'Pages'], l_scroll: ['ಸುರುಳಿ', 'Scroll'],
    cols: ['ಅಂಕಣಗಳು', 'Columns'], c_auto: ['ಸ್ವಯಂ', 'Auto'], c_1: ['ಒಂದು', 'One'], c_2: ['ಎರಡು', 'Two'],
    reset: ['ಮೊದಲಿನಂತೆ', 'Reset'],
    cite: ['ಉಲ್ಲೇಖಿಸಿ', 'Cite'], cite_work: ['ಕೃತಿಯನ್ನು ಉಲ್ಲೇಖಿಸಿ', 'Cite this work'],
    copy: ['ನಕಲಿಸಿ', 'Copy'], copied: ['ನಕಲಾಯಿತು', 'Copied'], link: ['ಕೊಂಡಿ ನಕಲಿಸಿ', 'Copy link'],
    save: ['ಉಳಿಸಿ', 'Save'], saved: ['ಉಳಿಸಲಾಗಿದೆ', 'Saved'], save_work: ['ಕೃತಿಯನ್ನು ಉಳಿಸಿ', 'Save this work'],
    note: ['ಟಿಪ್ಪಣಿ', 'Note'], note_ph: ['ನಿಮ್ಮ ಟಿಪ್ಪಣಿ', 'Your note'], done: ['ಆಯಿತು', 'Done'], del: ['ಅಳಿಸಿ', 'Delete'],
    mylist: ['ನನ್ನ ಉಳಿಕೆಗಳು', 'My saved'], none: ['ಇನ್ನೂ ಏನೂ ಉಳಿಸಿಲ್ಲ. ಪದ್ಯವನ್ನು ಆರಿಸಿ ☆ ಒತ್ತಿ.', 'Nothing saved yet. Pick a stanza and press ☆.'],
    local: ['ಇವು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ ಇರುತ್ತವೆ. ಬೇರೆಡೆ ಬಳಸಲು ರಫ್ತು ಮಾಡಿ.', 'These stay in this browser only. Export them to keep a copy or move them.'],
    exp: ['ರಫ್ತು', 'Export'], imp: ['ಆಮದು', 'Import'], imported: ['ಆಮದಾಯಿತು', 'Imported'], bad: ['ಈ ಕಡತವನ್ನು ಓದಲಾಗಲಿಲ್ಲ', 'That file could not be read'],
    stanza: ['ಪದ್ಯ', 'stanza'], keys: ['← → ಪುಟ ತಿರುಗಿಸಿ · Esc ಮುಚ್ಚಿ', '← → turn pages · Esc closes'],
    fmt: ['ರೂಪ', 'Style'], acc: ['ನೋಡಿದ ದಿನ', 'accessed'], site: ['ಅಭಿಜಾತ ಕನ್ನಡ ಸಂಚಯ', 'Classical Kannada Sanchaya'],
    work: ['ಕೃತಿ', 'Work'], tools: ['ಓದುವ ಸಾಧನಗಳು', 'Reading tools']
  };
  function L(k) { var s = S[k]; return s ? s[EN ? 1 : 0] : k; }
  function num(n) { return window.CK ? CK.num(n) : String(n); }

  // ---------- storage ----------
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var DEF = { size: 110, lh: 'normal', theme: 'auto', font: 'sans', script: 'kn', both: false, layout: 'pages', cols: 'auto' };
  var cfg = Object.assign({}, DEF, get('ck-reader', {}));
  function saveCfg() { put('ck-reader', cfg); }
  var SAVED = 'ck-saved';
  function savedAll() { var a = get(SAVED, []); return Array.isArray(a) ? a : []; }
  function savedFind(id) { var a = savedAll(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function savedPut(item) {
    var a = savedAll().filter(function (x) { return x.id !== item.id; });
    if (item) a.unshift(item);
    put(SAVED, a);
  }
  function savedDel(id) { put(SAVED, savedAll().filter(function (x) { return x.id !== id; })); }

  // ---------- Kannada to Latin letters ----------
  var V_IND = { 'ಅ': 'a', 'ಆ': 'ā', 'ಇ': 'i', 'ಈ': 'ī', 'ಉ': 'u', 'ಊ': 'ū', 'ಋ': 'r̥', 'ೠ': 'r̥̄', 'ಌ': 'l̥', 'ೡ': 'l̥̄', 'ಎ': 'e', 'ಏ': 'ē', 'ಐ': 'ai', 'ಒ': 'o', 'ಓ': 'ō', 'ಔ': 'au' };
  var V_SIGN = { 'ಾ': 'ā', 'ಿ': 'i', 'ೀ': 'ī', 'ು': 'u', 'ೂ': 'ū', 'ೃ': 'r̥', 'ೄ': 'r̥̄', 'ೢ': 'l̥', 'ೣ': 'l̥̄', 'ೆ': 'e', 'ೇ': 'ē', 'ೈ': 'ai', 'ೊ': 'o', 'ೋ': 'ō', 'ೌ': 'au' };
  var CONS = { 'ಕ': 'k', 'ಖ': 'kh', 'ಗ': 'g', 'ಘ': 'gh', 'ಙ': 'ṅ', 'ಚ': 'c', 'ಛ': 'ch', 'ಜ': 'j', 'ಝ': 'jh', 'ಞ': 'ñ', 'ಟ': 'ṭ', 'ಠ': 'ṭh', 'ಡ': 'ḍ', 'ಢ': 'ḍh', 'ಣ': 'ṇ', 'ತ': 't', 'ಥ': 'th', 'ದ': 'd', 'ಧ': 'dh', 'ನ': 'n', 'ಪ': 'p', 'ಫ': 'ph', 'ಬ': 'b', 'ಭ': 'bh', 'ಮ': 'm', 'ಯ': 'y', 'ರ': 'r', 'ಱ': 'ṟ', 'ಲ': 'l', 'ಳ': 'ḷ', 'ವ': 'v', 'ಶ': 'ś', 'ಷ': 'ṣ', 'ಸ': 's', 'ಹ': 'h', 'ೞ': 'ḻ' };
  var MISC = { 'ಂ': 'ṁ', 'ಃ': 'ḥ', 'ಁ': 'm̐', 'ಽ': '’', 'ೱ': 'ẖ', 'ೲ': 'ḫ' };
  // IAST and ITRANS differ from ISO 15919 only in these letters.
  var IAST = { 'r̥': 'ṛ', 'r̥̄': 'ṝ', 'l̥': 'ḷ', 'l̥̄': 'ḹ', 'ṁ': 'ṃ' };
  var ITRANS = { 'a': 'a', 'ā': 'A', 'i': 'i', 'ī': 'I', 'u': 'u', 'ū': 'U', 'r̥': 'R^i', 'r̥̄': 'R^I', 'l̥': 'L^i', 'l̥̄': 'L^I', 'e': 'e', 'ē': 'E', 'ai': 'ai', 'o': 'o', 'ō': 'O', 'au': 'au',
    'k': 'k', 'kh': 'kh', 'g': 'g', 'gh': 'gh', 'ṅ': '~N', 'c': 'ch', 'ch': 'Ch', 'j': 'j', 'jh': 'jh', 'ñ': '~n', 'ṭ': 'T', 'ṭh': 'Th', 'ḍ': 'D', 'ḍh': 'Dh', 'ṇ': 'N', 't': 't', 'th': 'th', 'd': 'd', 'dh': 'dh', 'n': 'n',
    'p': 'p', 'ph': 'ph', 'b': 'b', 'bh': 'bh', 'm': 'm', 'y': 'y', 'r': 'r', 'ṟ': 'R', 'l': 'l', 'ḷ': 'L', 'v': 'v', 'ś': 'sh', 'ṣ': 'Sh', 's': 's', 'h': 'h', 'ḻ': 'zh',
    'ṁ': 'M', 'ḥ': 'H', 'm̐': '.N', '’': '.a', 'ẖ': 'H', 'ḫ': 'H' };
  var ASP = /[kgcjṭḍtdpb]$/;

  function translit(src, scheme) {
    src = String(src).normalize('NFC');
    var out = '', pend = null, last = '';
    lastWasVirama = false;
    function emit(s) { out += s; last = s; }
    function map(s) { return scheme === 'iast' ? (IAST[s] || s) : scheme === 'itrans' ? (ITRANS[s] != null ? ITRANS[s] : s) : s; }
    function flush(v) { if (pend !== null) { emit(map(pend) + map(v)); pend = null; } }
    for (var i = 0; i < src.length; i++) {
      var ch = src[i];
      if (CONS[ch]) {
        flush('a');
        var c = CONS[ch];
        // ISO 15919 writes k:h when ಕ್ಹ would otherwise read as ಖ.
        if (scheme === 'iso' && ch === 'ಹ' && lastWasVirama && ASP.test(out)) out += ':';
        pend = c; lastWasVirama = false;
      } else if (V_SIGN[ch]) {
        if (pend !== null) { emit(map(pend) + map(V_SIGN[ch])); pend = null; } else emit(map(V_SIGN[ch]));
        lastWasVirama = false;
      } else if (ch === '್') {
        if (pend !== null) { emit(map(pend)); pend = null; }
        lastWasVirama = true;
      } else if (ch === '಼' || ch === '‌' || ch === '‍') {
        // nukta and joiners carry no sound of their own
      } else {
        flush('a');
        lastWasVirama = false;
        if (V_IND[ch]) {
          // ISO 15919 writes a:i and a:u so that ಅಇ is not read as ಐ.
          if (scheme === 'iso' && (ch === 'ಇ' || ch === 'ಉ') && /a$/.test(out)) out += ':';
          emit(map(V_IND[ch]));
        } else if (MISC[ch]) emit(map(MISC[ch]));
        else if (ch >= '೦' && ch <= '೯') emit(String(ch.charCodeAt(0) - 0x0CE6));
        else emit(ch);
      }
    }
    flush('a');
    return out;
  }
  var lastWasVirama = false;
  window.CKTranslit = translit;

  var SCRIPTS = [['kn', 's_kn'], ['iso', 'ISO 15919'], ['iast', 'IAST'], ['itrans', 'ITRANS']];

  // ---------- small DOM helpers ----------
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function btn(label, attrs, kids) { var a = Object.assign({ type: 'button' }, attrs || {}); if (!kids) a.text = label; var b = el('button', a, kids); if (kids) b.setAttribute('aria-label', label); return b; }
  var live = null;
  function say(msg) { if (!live) { live = el('div', { 'class': 'rd-sr', 'aria-live': 'polite' }); document.body.appendChild(live); } live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30); }
  function copyText(t, b) {
    function ok() { if (b) { var o = b.textContent; b.textContent = L('copied'); setTimeout(function () { b.textContent = o; }, 1400); } say(L('copied')); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fallback); else fallback();
    function fallback() { var ta = el('textarea', { 'class': 'rd-sr' }); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} ta.remove(); }
  }

  // ---------- a dialog that keeps focus inside ----------
  function trap(box, onEsc, inner) {
    box.addEventListener('keydown', function (e) {
      if (inner && (e.key === 'Tab' || e.key === 'Escape')) e.stopPropagation();
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); onEsc(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(box.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]'), function (x) { return !x.disabled && x.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  }
  function sheet(title, body, back) {
    var prev = document.activeElement;
    var wrap = el('div', { 'class': 'rd-sheet-bg' });
    var h = el('h2', { id: 'rd-sh-' + Date.now(), text: title });
    var x = btn(L('close'), { 'class': 'rd-x' }, [el('span', { 'aria-hidden': 'true', text: '✕' })]);
    var box = el('div', { 'class': 'rd-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': h.id }, [el('div', { 'class': 'rd-sh-top' }, [h, x]), body]);
    wrap.appendChild(box);
    (back || document.body).appendChild(wrap);
    function close() { wrap.remove(); if (prev && prev.focus) prev.focus(); }
    x.addEventListener('click', close);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    trap(box, close, true);
    setTimeout(function () { (box.querySelector('[autofocus]') || x).focus(); }, 0);
    return { close: close, box: box };
  }

  // ---------- the saved list, on every page ----------
  function openSaved(back) {
    var body = el('div', { 'class': 'rd-saved' });
    function draw() {
      body.textContent = '';
      body.appendChild(el('p', { 'class': 'rd-note', text: L('local') }));
      var a = savedAll();
      if (!a.length) body.appendChild(el('p', { text: L('none') }));
      var ul = el('ul');
      a.forEach(function (it) {
        var li = el('li', null, [
          el('a', { href: it.id, lang: 'kn' }, [el('strong', { text: it.title || it.id })]),
          it.where ? el('span', { 'class': 'rd-where', text: ' · ' + it.where }) : null,
          it.text ? el('p', { 'class': 'rd-snip', lang: 'kn', text: it.text }) : null,
          it.note ? el('p', { 'class': 'rd-mynote', text: '✎ ' + it.note }) : null,
          btn(L('del') + ': ' + (it.title || ''), { 'class': 'rd-small', onclick: function () { savedDel(it.id); draw(); say(L('del')); } }, [document.createTextNode(L('del'))])
        ]);
        ul.appendChild(li);
      });
      body.appendChild(ul);
      var file = el('input', { type: 'file', accept: 'application/json,.json', 'class': 'rd-sr', tabindex: '-1' });
      file.addEventListener('change', function () {
        var f = file.files && file.files[0]; if (!f) return;
        var r = new FileReader();
        r.onload = function () {
          try {
            var inc = JSON.parse(r.result); inc = Array.isArray(inc) ? inc : inc.items;
            if (!Array.isArray(inc)) throw 0;
            var have = savedAll(), byId = {};
            have.forEach(function (x) { byId[x.id] = x; });
            inc.forEach(function (x) { if (x && typeof x.id === 'string' && x.id.charAt(0) === '/') byId[x.id] = Object.assign({}, byId[x.id] || {}, { id: x.id, title: String(x.title || ''), where: String(x.where || ''), text: String(x.text || '').slice(0, 400), note: String(x.note || '').slice(0, 4000), at: x.at || Date.now() }); });
            put(SAVED, Object.keys(byId).map(function (k) { return byId[k]; }).sort(function (p, q) { return (q.at || 0) - (p.at || 0); }));
            draw(); say(L('imported'));
          } catch (e) { say(L('bad')); alert(L('bad')); }
        };
        r.readAsText(f);
      });
      body.appendChild(el('div', { 'class': 'rd-row' }, [
        btn(L('exp'), { 'class': 'btn', onclick: function () {
          var blob = new Blob([JSON.stringify({ site: BASE, exported: new Date().toISOString(), items: savedAll() }, null, 1)], { type: 'application/json' });
          var a = el('a', { href: URL.createObjectURL(blob), download: 'classicalkannada-saved.json' }); document.body.appendChild(a); a.click(); a.remove();
        } }),
        btn(L('imp'), { 'class': 'btn', onclick: function () { file.click(); } }),
        file
      ]));
    }
    draw();
    sheet(L('mylist'), body, back);
  }
  function addSavedTab() {
    var tabs = document.querySelector('.tabs');
    if (!tabs || tabs.querySelector('.rd-savedtab')) return;
    tabs.appendChild(btn(L('mylist'), { 'class': 'rd-savedtab', title: L('mylist'), onclick: function () { openSaved(); } }, [el('span', { 'aria-hidden': 'true', text: '☆' }), el('span', { 'class': 'rd-tl', text: ' ' + L('mylist') })]));
  }

  // ---------- the work page ----------
  var sec = document.getElementById('text');
  if (me) document.head.appendChild(el('link', { rel: 'stylesheet', href: '/css/reader.css' + (V ? '?v=' + V : '') }));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  function start() {
    addSavedTab();
    sec = document.getElementById('text');
    if (!sec || sec.dataset.rd) return;
    sec.dataset.rd = '1';
    var PATH = location.pathname.replace(/index\.html$/, '');
    var art = sec.closest('article') || document;
    function pick(node) { if (!node) return ''; var s = node.querySelector('[data-l="' + (EN ? 'en' : 'kn') + '"]'); return (s || node).textContent.trim(); }
    function both(node) { if (!node) return ['', '']; var k = node.querySelector('[data-l="kn"]'), e = node.querySelector('[data-l="en"]'); return [(k || node).textContent.trim(), (e || k || node).textContent.trim()]; }
    var T = both(art.querySelector('h1'));
    var P = both(art.querySelector('dl dd'));
    // Work pages are now one language each, so take both names from the structured data.
    try {
      var KN = /[\u0C80-\u0CFF]/;
      var pair = function (o) { var a = [].concat(o.name || [], o.alternateName || []), k = '', e = ''; a.forEach(function (x) { if (KN.test(x)) { if (!k) k = x; } else if (!e) e = x; }); return [k || e, e || k]; };
      Array.prototype.forEach.call(document.querySelectorAll('script[type="application/ld+json"]'), function (sc) {
        var g = JSON.parse(sc.textContent); g = g['@graph'] || [g];
        g.forEach(function (o) { if (o && o['@type'] === 'Book') { T = pair(o); if (o.author) P = pair(o.author); } });
      });
    } catch (e) {}
    var TITLE = pick(art.querySelector('h1'));

    // Read the blocks: <h3 id=tN> headings and <p id=tN> stanzas.
    var blocks = [];
    Array.prototype.forEach.call(sec.children, function (n) {
      if (!/^t\d+$/.test(n.id)) return;
      var lines = [], cur = '';
      Array.prototype.forEach.call(n.childNodes, function (c) { if (c.nodeName === 'BR') { lines.push(cur); cur = ''; } else cur += c.textContent; });
      lines.push(cur);
      blocks.push({ id: n.id, h: n.nodeName === 'H3', lines: lines, node: n });
    });
    if (!blocks.length) return;

    // Parts: split at headings, and cut long runs so a part stays light to lay out.
    var MAXB = 120, MAXC = 24000, parts = [], cur = null, heading = '';
    blocks.forEach(function (b, i) {
      var len = b.lines.join('').length;
      if (b.h || !cur || cur.n >= MAXB || cur.c + len > MAXC) {
        if (b.h) heading = b.lines.join(' ');
        cur = { from: i, n: 0, c: 0, title: b.h ? heading : (heading ? heading + ' (' + num(parts.filter(function (p) { return p.head === heading; }).length + 1) + ')' : ''), head: heading };
        parts.push(cur);
      }
      b.part = parts.length - 1; cur.n++; cur.c += len;
    });
    parts.forEach(function (p, i) { p.to = p.from + p.n; if (!p.title) p.title = L('part') + ' ' + num(i + 1); });
    var byId = {}; blocks.forEach(function (b, i) { b.i = i; byId[b.id] = b; });
    // Stanza numbers within each heading, for citations.
    var sn = 0; blocks.forEach(function (b) { if (b.h) sn = 0; else b.n = ++sn; b.head = parts[b.part].head; });

    // On the page: a short preview, then buttons. The whole text still prints.
    var PREV = 3;
    sec.classList.add('rd-on');
    blocks.forEach(function (b, i) { if (i >= PREV) b.node.classList.add('rd-more'); });
    var posKey = 'ck-rd-pos:' + PATH;
    var startBtn = btn(L(get(posKey, null) ? 'cont' : 'read'), { 'class': 'btn rd-go', onclick: function () { open(get(posKey, null)); } });
    var favW = btn(L('save_work'), { 'class': 'btn', 'aria-pressed': savedFind(PATH) ? 'true' : 'false', onclick: function () {
      if (savedFind(PATH)) { savedDel(PATH); favW.setAttribute('aria-pressed', 'false'); say(L('del')); }
      else { savedPut({ id: PATH, title: TITLE, where: L('work'), at: Date.now() }); favW.setAttribute('aria-pressed', 'true'); say(L('saved')); }
    } });
    var bar = el('div', { 'class': 'rd-bar', role: 'group', 'aria-label': L('tools') }, [
      startBtn,
      btn(L('contents'), { 'class': 'btn', onclick: function () { open(null, true); } }),
      btn(L('cite_work'), { 'class': 'btn', onclick: function () { cite(null); } }),
      favW
    ]);
    var h2 = sec.querySelector('h2');
    (h2 ? h2.nextSibling : sec.firstChild) ? sec.insertBefore(bar, h2 ? h2.nextSibling : sec.firstChild) : sec.appendChild(bar);
    var tail = el('div', { 'class': 'rd-tail' }, [btn(L('full'), { 'class': 'btn rd-go', onclick: function () { open(blocks[Math.min(PREV, blocks.length - 1)].id); } })]);
    if (blocks.length > PREV) blocks[PREV - 1].node.after(tail);
    else tail.remove();

    // ---------- citations ----------
    function cite(b) {
      var url = BASE + PATH + (b ? '#' + b.id : '');
      var d = new Date(), months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      var acc = d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
      var where = b ? (b.head ? b.head + ', ' : '') + (b.h ? '' : 'stanza ' + b.n) : '';
      where = where.replace(/, $/, '');
      var whereKn = b ? (b.head ? b.head + ', ' : '') + (b.h ? '' : L('stanza') + ' ' + num(b.n)) : '';
      whereKn = whereKn.replace(/, $/, '');
      var id = PATH.split('/').filter(Boolean).pop() || 'work';
      var F = {
        simple: (EN ? P[1] + ', ' + T[1] + ' (' + T[0] + ')' : P[0] + ', ' + T[0]) + (b ? ', ' + (EN ? where : whereKn) : '') + '. ' + L('site') + '. ' + url,
        mla: P[1] + '. ' + T[1] + ' (' + T[0] + ')' + (b ? ', ' + where : '') + '. Classical Kannada Sanchaya, ' + url + '. Accessed ' + acc + '.',
        chicago: P[1] + '. ' + T[1] + ' (' + T[0] + ')' + (b ? ', ' + where : '') + '. Classical Kannada Sanchaya. Accessed ' + acc + '. ' + url + '.',
        bibtex: '@misc{' + id.replace(/-/g, '') + (b ? '_' + b.id : '') + ',\n  author = {' + P[1] + '},\n  title = {' + T[1] + ' (' + T[0] + ')' + (b ? ', ' + where : '') + '},\n  howpublished = {Classical Kannada Sanchaya},\n  url = {' + url + '},\n  note = {Accessed ' + acc + '}\n}'
      };
      var fmt = get('ck-cite', 'simple'); if (!F[fmt]) fmt = 'simple';
      var ta = el('textarea', { 'class': 'rd-cite', rows: '5', readonly: true, 'aria-label': L('cite') });
      var sel = el('select', { 'aria-label': L('fmt') });
      [['simple', EN ? 'Simple' : 'ಸರಳ'], ['mla', 'MLA'], ['chicago', 'Chicago'], ['bibtex', 'BibTeX']].forEach(function (o) { var op = el('option', { value: o[0], text: o[1] }); if (o[0] === fmt) op.selected = true; sel.appendChild(op); });
      function fill() { ta.value = F[sel.value]; ta.lang = sel.value === 'simple' && !EN ? 'kn' : 'en'; put('ck-cite', sel.value); }
      sel.addEventListener('change', fill); fill();
      var cp = btn(L('copy'), { 'class': 'btn rd-go', autofocus: true, onclick: function () { copyText(ta.value, cp); } });
      var lk = btn(L('link'), { 'class': 'btn', onclick: function () { copyText(url, lk); } });
      sheet(b ? L('cite') + ': ' + (b.h ? b.lines.join(' ') : (whereKn || TITLE)) : L('cite_work'), el('div', null, [el('label', { 'class': 'rd-lab' }, [L('fmt') + ' ', sel]), ta, el('div', { 'class': 'rd-row' }, [cp, lk])]), rd || undefined);
    }

    // ---------- the reader ----------
    var rd = null, view, cols, posEl, bar2, prog, titleEl, partNow = -1, page = 0, pages = 1, step = 1, picked = null, actBar, opener = null, layoutTimer, closedAt = 0;

    function build() {
      titleEl = el('h2', { id: 'rd-title', text: TITLE });
      var x = btn(L('close'), { 'class': 'rd-x', onclick: close }, [el('span', { 'aria-hidden': 'true', text: '✕' })]);
      var bc = btn(L('contents'), { 'class': 'rd-ib', onclick: showContents }, [el('span', { 'aria-hidden': 'true', text: '☰' })]);
      var bs = btn(L('settings'), { 'class': 'rd-ib rd-aa', onclick: showSettings }, [el('span', { 'aria-hidden': 'true', text: 'Aa' })]);
      var bm = btn(L('mylist'), { 'class': 'rd-ib', onclick: function () { openSaved(rd); } }, [el('span', { 'aria-hidden': 'true', text: '☆' })]);
      cols = el('div', { 'class': 'rd-cols', lang: 'kn' });
      view = el('div', { 'class': 'rd-view' }, [cols]);
      var pv = btn(L('prev'), { 'class': 'rd-nav rd-prev', onclick: function () { turn(-1); } }, [el('span', { 'aria-hidden': 'true', text: '‹' })]);
      var nx = btn(L('next'), { 'class': 'rd-nav rd-next', onclick: function () { turn(1); } }, [el('span', { 'aria-hidden': 'true', text: '›' })]);
      posEl = el('p', { 'class': 'rd-pos', 'aria-live': 'polite' });
      prog = el('div', { 'class': 'rd-prog', 'aria-hidden': 'true' }, [el('i')]);
      actBar = el('div', { 'class': 'rd-act', role: 'toolbar', 'aria-label': L('tools'), hidden: true });
      bar2 = el('div', { 'class': 'rd-bot' }, [pv, posEl, nx]);
      rd = el('div', { 'class': 'rd', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rd-title' }, [
        el('div', { 'class': 'rd-top' }, [x, titleEl, el('div', { 'class': 'rd-tbtn' }, [bc, bm, bs])]),
        prog, view, actBar, bar2,
        el('p', { 'class': 'rd-sr', text: L('keys') })
      ]);
      document.body.appendChild(rd);
      trap(rd, function () { if (!actBar.hidden) { unpick(); return; } close(); });
      rd.addEventListener('keydown', keys);
      // Tapping the left or right edge turns the page; tapping a stanza picks it.
      view.addEventListener('click', function (e) {
        var blk = e.target.closest && e.target.closest('.rd-b');
        if (blk && cols.contains(blk) && !(window.getSelection && String(window.getSelection()).length)) { pickBlock(blk); return; }
        if (cfg.layout !== 'pages') return;
        var r = view.getBoundingClientRect(), x0 = e.clientX - r.left;
        if (x0 < r.width * 0.18) turn(-1); else if (x0 > r.width * 0.82) turn(1);
      });
      var sx = null, sy = 0;
      view.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
      view.addEventListener('pointerup', function (e) {
        if (sx === null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
        if (cfg.layout === 'pages' && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { e.preventDefault(); turn(dx < 0 ? 1 : -1); }
      });
      cols.addEventListener('focusin', function (e) { var blk = e.target.closest('.rd-b'); if (blk && cfg.layout === 'pages') { var p = pageOf(blk); if (p !== page) go(p, true); } });
      cols.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('rd-b')) { e.preventDefault(); e.stopPropagation(); pickBlock(e.target); } });
      cols.addEventListener('scroll', function () { if (cfg.layout === 'pages' && Math.abs(cols.scrollLeft - page * step) > 2) cols.scrollLeft = page * step; });
      view.addEventListener('scroll', function () { if (cfg.layout === 'scroll') { clearTimeout(layoutTimer); layoutTimer = setTimeout(remember, 300); posScroll(); } });
      window.addEventListener('resize', function () { if (rd && !rd.hidden) { clearTimeout(layoutTimer); layoutTimer = setTimeout(function () { relayout(); }, 120); } });
      window.addEventListener('popstate', function () { if (rd && !rd.hidden && !(history.state && history.state.rd)) close(true); });
      applyCfg();
    }

    function applyCfg() {
      if (!rd) return;
      rd.style.setProperty('--rd-size', cfg.size / 100);
      rd.setAttribute('data-lh', cfg.lh);
      rd.setAttribute('data-theme', cfg.theme);
      rd.setAttribute('data-font', cfg.font);
      rd.setAttribute('data-layout', cfg.layout);
      rd.setAttribute('data-script', cfg.script);
    }

    function lineHTML(t) {
      var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
      if (cfg.script === 'kn') return '<span class="rd-l">' + esc(t) + '</span>';
      var lat = '<span class="rd-l" lang="kn-Latn">' + esc(translit(t, cfg.script)) + '</span>';
      return cfg.both ? '<span class="rd-l rd-kn">' + esc(t) + '</span>' + lat : lat;
    }

    function render(pi) {
      partNow = pi;
      var p = parts[pi], h = [];
      for (var i = p.from; i < p.to; i++) {
        var b = blocks[i], s = savedFind(PATH + '#' + b.id);
        var cls = 'rd-b' + (b.h ? ' rd-h' : '') + (b.lines.length <= 8 ? ' rd-keep' : '') + (s ? ' rd-fav' + (s.note ? ' rd-hasnote' : '') : '');
        h.push((b.h ? '<h3' : '<p') + ' class="' + cls + '" data-id="' + b.id + '" tabindex="0">' + b.lines.map(lineHTML).join(b.h ? ' ' : (cfg.script !== 'kn' && cfg.both ? '' : '<br>')) + (b.h ? '</h3>' : '</p>'));
      }
      cols.innerHTML = h.join('');
      cols.setAttribute('aria-label', p.title);
    }

    function measure() {
      var vw = view.clientWidth, vh = view.clientHeight;
      if (cfg.layout !== 'pages') { cols.style.cssText = ''; pages = 1; step = 1; return; }
      var two = cfg.cols === '2' || (cfg.cols === 'auto' && vw >= 1000 && cfg.size <= 150);
      var maxW = two ? 1180 : 720, gap = two ? 56 : 40;
      var w = Math.max(200, Math.min(vw - 32, maxW));
      cols.style.width = w + 'px';
      cols.style.height = Math.max(160, vh - 24) + 'px';
      cols.style.columnCount = two ? 2 : 1;
      cols.style.columnGap = gap + 'px';
      step = w + gap;
      pages = Math.max(1, Math.round((cols.scrollWidth + gap) / step));
    }
    function pageOf(node) { return Math.max(0, Math.min(pages - 1, Math.floor((node.offsetLeft + 4) / step))); }
    function firstOnPage() {
      var ns = cols.children;
      if (cfg.layout !== 'pages') {
        var top = view.getBoundingClientRect().top;
        for (var i = 0; i < ns.length; i++) if (ns[i].getBoundingClientRect().bottom > top + 8) return ns[i];
        return ns[0];
      }
      for (var j = 0; j < ns.length; j++) if (pageOf(ns[j]) >= page) return ns[j];
      return ns[0];
    }
    function relayout(anchorId) {
      var a = anchorId || (cols.firstChild && firstOnPage() && firstOnPage().getAttribute('data-id'));
      measure();
      var n = a && cols.querySelector('[data-id="' + a + '"]');
      if (cfg.layout === 'pages') go(n ? pageOf(n) : 0, true);
      else { if (n) view.scrollTop = n.offsetTop - 8; posScroll(); }
    }
    function go(p, quiet) {
      page = Math.max(0, Math.min(pages - 1, p));
      cols.scrollLeft = page * step;
      updatePos(quiet);
      remember();
    }
    function totalFrac() {
      var p = parts[partNow], within = cfg.layout === 'pages' ? (pages > 1 ? page / (pages - 1) : 1) : (view.scrollHeight > view.clientHeight ? view.scrollTop / (view.scrollHeight - view.clientHeight) : 1);
      return (p.from + within * p.n) / blocks.length;
    }
    function updatePos(quiet) {
      var t = cfg.layout === 'pages' ? L('page') + ' ' + num(page + 1) + ' ' + L('of') + ' ' + num(pages) : '';
      if (parts.length > 1) t += (t ? ' · ' : '') + parts[partNow].title + (EN ? ' (' + (partNow + 1) + ' of ' + parts.length + ')' : ' (' + num(partNow + 1) + '/' + num(parts.length) + ')');
      posEl.textContent = t;
      if (quiet) posEl.setAttribute('aria-live', 'off'); else posEl.setAttribute('aria-live', 'polite');
      prog.firstChild.style.width = (totalFrac() * 100).toFixed(1) + '%';
      rd.querySelector('.rd-prev').disabled = partNow === 0 && (cfg.layout !== 'pages' || page === 0) && (cfg.layout === 'pages' || view.scrollTop <= 0);
      rd.querySelector('.rd-next').disabled = partNow === parts.length - 1 && (cfg.layout !== 'pages' || page === pages - 1) && (cfg.layout === 'pages' || view.scrollTop + view.clientHeight >= view.scrollHeight - 2);
    }
    function posScroll() { updatePos(true); }
    function remember() {
      var f = firstOnPage(); if (!f) return;
      var id = f.getAttribute('data-id');
      put(posKey, id);
      try { history.replaceState(history.state, '', '#' + id); } catch (e) {}
    }
    function turn(d) {
      unpick();
      if (cfg.layout === 'scroll') {
        var t = view.scrollTop + d * (view.clientHeight - 48);
        if (d > 0 && view.scrollTop + view.clientHeight >= view.scrollHeight - 2) return showPart(partNow + 1, 'start');
        if (d < 0 && view.scrollTop <= 0) return showPart(partNow - 1, 'end');
        view.scrollTo({ top: t, behavior: reduce() ? 'auto' : 'smooth' });
        return;
      }
      if (page + d >= pages) return showPart(partNow + 1, 'start');
      if (page + d < 0) return showPart(partNow - 1, 'end');
      go(page + d);
    }
    function reduce() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
    function showPart(pi, where, anchor) {
      if (pi < 0 || pi >= parts.length) return;
      if (pi !== partNow) render(pi);
      measure();
      if (anchor) return relayout(anchor);
      if (cfg.layout === 'pages') go(where === 'end' ? pages - 1 : 0);
      else { view.scrollTop = where === 'end' ? view.scrollHeight : 0; posScroll(); remember(); }
    }

    function keys(e) {
      if (e.target.closest('.rd-sheet') || /INPUT|SELECT|TEXTAREA/.test(e.target.nodeName)) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var k = e.key;
      if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey && !e.target.classList.contains('rd-b'))) { e.preventDefault(); turn(1); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey)) { e.preventDefault(); turn(-1); }
      else if (k === 'Home' && e.target.nodeName !== 'INPUT') { e.preventDefault(); showPart(0, 'start'); }
      else if (k === 'End') { e.preventDefault(); showPart(parts.length - 1, 'end'); }
    }

    // A stanza that was tapped or picked with Enter gets its own small toolbar.
    function unpick() { if (picked) picked.classList.remove('rd-picked'); picked = null; if (actBar) actBar.hidden = true; }
    function pickBlock(node) {
      if (picked === node) return unpick();
      unpick();
      picked = node; node.classList.add('rd-picked');
      var b = byId[node.getAttribute('data-id')], key = PATH + '#' + b.id, s = savedFind(key);
      actBar.textContent = '';
      var label = b.h ? b.lines.join(' ') : (b.head ? b.head + ' · ' : '') + L('stanza') + ' ' + num(b.n);
      var star = btn(s ? L('saved') : L('save'), { 'class': 'rd-small', 'aria-pressed': s ? 'true' : 'false', onclick: function () {
        if (savedFind(key)) { savedDel(key); node.classList.remove('rd-fav', 'rd-hasnote'); star.setAttribute('aria-pressed', 'false'); star.lastChild.textContent = ' ' + L('save'); say(L('del')); }
        else { savedPut({ id: key, title: TITLE, where: label, text: b.lines.join(' / ').slice(0, 300), at: Date.now() }); node.classList.add('rd-fav'); star.setAttribute('aria-pressed', 'true'); star.lastChild.textContent = ' ' + L('saved'); say(L('saved')); }
      } }, [el('span', { 'aria-hidden': 'true', text: '☆' }), document.createTextNode(' ' + (s ? L('saved') : L('save')))]);
      actBar.appendChild(el('span', { 'class': 'rd-actl', text: label }));
      actBar.appendChild(star);
      actBar.appendChild(btn(L('note'), { 'class': 'rd-small', onclick: function () { noteFor(b, node, label); } }, [el('span', { 'aria-hidden': 'true', text: '✎' }), document.createTextNode(' ' + L('note'))]));
      actBar.appendChild(btn(L('cite'), { 'class': 'rd-small', onclick: function () { cite(b); } }));
      var lk = btn(L('link'), { 'class': 'rd-small', onclick: function () { copyText(BASE + PATH + '#' + b.id, lk); } });
      actBar.appendChild(lk);
      actBar.appendChild(btn(L('close'), { 'class': 'rd-small rd-actx', onclick: function () { var n = picked; unpick(); if (n) n.focus(); } }, [el('span', { 'aria-hidden': 'true', text: '✕' })]));
      actBar.hidden = false;
      say(label);
    }
    function noteFor(b, node, label) {
      var key = PATH + '#' + b.id, s = savedFind(key) || { id: key, title: TITLE, where: label, text: b.lines.join(' / ').slice(0, 300) };
      var ta = el('textarea', { rows: '6', 'class': 'rd-cite', placeholder: L('note_ph'), 'aria-label': L('note_ph'), autofocus: true });
      ta.value = s.note || '';
      var sh = sheet(L('note') + ': ' + label, el('div', null, [
        el('p', { 'class': 'rd-snip', lang: 'kn', text: b.lines.join(' / ').slice(0, 300) }), ta,
        el('p', { 'class': 'rd-note', text: L('local') }),
        el('div', { 'class': 'rd-row' }, [btn(L('done'), { 'class': 'btn rd-go', onclick: function () {
          s.note = ta.value.trim().slice(0, 4000); s.at = Date.now(); savedPut(s);
          node.classList.add('rd-fav'); node.classList.toggle('rd-hasnote', !!s.note);
          sh.close(); say(L('saved'));
          var n = picked; unpick(); if (n) pickBlock(n);
        } })])
      ]), rd);
    }

    function showContents() {
      var ul = el('ol', { 'class': 'rd-toc' });
      parts.forEach(function (p, i) {
        var a = btn(p.title, { 'aria-current': i === partNow ? 'true' : null, onclick: function () { sh.close(); showPart(i, 'start'); unpick(); cols.focus(); } });
        a.setAttribute('lang', 'kn');
        ul.appendChild(el('li', null, [a]));
      });
      var sh = sheet(L('contents'), ul, rd || undefined);
      var cur = ul.querySelector('[aria-current]'); if (cur) setTimeout(function () { cur.focus(); cur.scrollIntoView({ block: 'center' }); }, 10);
    }

    function radios(name, key, opts, onSet) {
      var fs = el('fieldset', { 'class': 'rd-set' }, [el('legend', { text: L(name) })]);
      var row = el('div', { 'class': 'rd-seg' });
      opts.forEach(function (o) {
        var id = 'rd-' + key + '-' + o[0];
        var inp = el('input', { type: 'radio', name: 'rd-' + key, id: id, value: o[0] });
        if (String(cfg[key]) === o[0]) inp.checked = true;
        inp.addEventListener('change', function () { cfg[key] = o[0]; saveCfg(); onSet(); });
        row.appendChild(inp); row.appendChild(el('label', { 'for': id, text: S[o[1]] ? L(o[1]) : o[1] }));
      });
      fs.appendChild(row);
      return fs;
    }
    function showSettings() {
      var anchor = firstOnPage() && firstOnPage().getAttribute('data-id');
      function lay() { applyCfg(); relayout(anchor); }
      function rerender() { applyCfg(); render(partNow); relayout(anchor); }
      var sizeOut = el('output', { text: num(cfg.size) + '%' });
      function setSize(d) { cfg.size = Math.max(80, Math.min(220, cfg.size + d)); sizeOut.textContent = num(cfg.size) + '%'; saveCfg(); lay(); }
      var body = el('div', { 'class': 'rd-settings' }, [
        el('fieldset', { 'class': 'rd-set' }, [el('legend', { text: L('size') }), el('div', { 'class': 'rd-row' }, [
          btn(L('smaller'), { 'class': 'btn', onclick: function () { setSize(-10); } }, [el('span', { 'aria-hidden': 'true', text: 'A−' })]),
          sizeOut,
          btn(L('bigger'), { 'class': 'btn', autofocus: true, onclick: function () { setSize(10); } }, [el('span', { 'aria-hidden': 'true', text: 'A+' })])
        ])]),
        radios('spacing', 'lh', [['compact', 'compact'], ['normal', 'normal'], ['relaxed', 'relaxed']], lay),
        radios('theme', 'theme', [['auto', 't_auto'], ['light', 't_light'], ['sepia', 't_sepia'], ['dark', 't_dark'], ['contrast', 't_contrast']], applyCfg),
        radios('font', 'font', [['sans', 'f_sans'], ['serif', 'f_serif']], function () { applyCfg(); if (document.fonts && document.fonts.ready) document.fonts.load('1em "Noto Serif Kannada"', 'ಕ').then(function () { relayout(anchor); }, function () {}); relayout(anchor); }),
        radios('script', 'script', SCRIPTS, rerender),
        (function () {
          var cb = el('input', { type: 'checkbox', id: 'rd-both' }); cb.checked = !!cfg.both;
          cb.addEventListener('change', function () { cfg.both = cb.checked; saveCfg(); rerender(); });
          return el('div', { 'class': 'rd-check' }, [cb, el('label', { 'for': 'rd-both', text: L('both') })]);
        })(),
        radios('layout', 'layout', [['pages', 'l_pages'], ['scroll', 'l_scroll']], lay),
        radios('cols', 'cols', [['auto', 'c_auto'], ['1', 'c_1'], ['2', 'c_2']], lay),
        el('div', { 'class': 'rd-row' }, [btn(L('reset'), { 'class': 'btn', onclick: function () { cfg = Object.assign({}, DEF); saveCfg(); sh.close(); rerender(); showSettings(); } })])
      ]);
      var sh = sheet(L('settings'), body, rd);
      sh.box.classList.add('rd-side');
    }

    function open(id, toc) {
      if (!rd) build();
      opener = document.activeElement;
      var b = (id && byId[id]) || blocks[0];
      rd.hidden = false;
      document.documentElement.classList.add('rd-lock');
      if (!(history.state && history.state.rd)) { try { history.pushState({ rd: 1 }, '', '#' + b.id); } catch (e) {} }
      render(b.part);
      requestAnimationFrame(function () {
        relayout(b.id);
        if (id && byId[id] && location.hash === '#' + id) { var n = cols.querySelector('[data-id="' + id + '"]'); if (n && id !== get(posKey, null)) { n.classList.add('rd-target'); } }
        (cols.querySelector('[data-id="' + b.id + '"]') || cols).focus({ preventScroll: true });
        if (cfg.layout === 'pages') go(pageOf(cols.querySelector('[data-id="' + b.id + '"]') || cols.firstChild), true);
        if (toc) showContents();
      });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!rd.hidden) relayout(); });
    }
    function close(fromPop) {
      if (!rd || rd.hidden) return;
      unpick();
      rd.hidden = true; closedAt = Date.now();
      document.documentElement.classList.remove('rd-lock');
      startBtn.textContent = L('cont');
      if (fromPop !== true && history.state && history.state.rd) { try { history.back(); } catch (e) {} }
      if (opener && opener.focus && document.contains(opener)) opener.focus(); else startBtn.focus();
    }

    // A link to a stanza (#t12) opens the reader there.
    var m = /^#(t\d+)$/.exec(location.hash);
    if (m && byId[m[1]]) open(m[1]);
    window.addEventListener('hashchange', function () { var h = /^#(t\d+)$/.exec(location.hash); if (h && byId[h[1]] && (!rd || rd.hidden) && Date.now() - closedAt > 1000) open(h[1]); });
  }
})();
