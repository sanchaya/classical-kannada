/* Full-text search inside the works' texts. Loads only the index shards a query needs.
   Finds words in Kannada or in Latin letters (ISO 15919, IAST, ITRANS or plain spelling),
   also inside compounds, and shows a concordance: every place a word appears, in context. */
(function () {
  'use strict';
  if (!window.KS || !document.getElementById('cards')) return;
  var BASE = './texts/', meta = null, shardCache = {}, chunkCache = {}, words = null, timer = null, seq = 0;
  var KD = '೦೧೨೩೪೫೬೭೮೯';
  var en = function () { return !!(window.CK && CK.lang === 'en'); };
  var knNum = function (n) { return en() ? String(n) : String(n).replace(/\d/g, function (d) { return KD[d]; }); };
  var label = function () { return window.CK && CK.t ? CK.t('in_text') : 'ಪಠ್ಯದಲ್ಲಿ'; };
  var nWorks = function (n) { return knNum(n) + (en() ? (n === 1 ? ' work' : ' works') : ' ಕೃತಿಗಳು'); };
  var nParts = function (n) { return knNum(n) + (en() ? (n === 1 ? ' passage' : ' passages') : ' ಭಾಗಗಳು'); };
  var T = function (kn, e) { return en() ? e : kn; };
  var SPLIT = /[\s।॥|.,;:!?()"'“”‘’\[\]\-–—…॥೦-೯0-9]+/;
  var INWORD = 60;   // most compound words to follow for one search word
  var PER = 12;      // passages on one concordance page

  function getJSON(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function loadMeta() { return meta ? Promise.resolve(meta) : getJSON(BASE + 'idx/meta.json').then(function (m) { meta = m; return m; }); }
  function shard(s) {
    if (meta.shards.indexOf(s) < 0) return Promise.resolve({});
    return shardCache[s] || (shardCache[s] = getJSON(BASE + 'idx/' + s + '.json'));
  }
  function chunk(id, k) { var u = BASE + 'c/' + id + '-' + k + '.json'; return chunkCache[u] || (chunkCache[u] = getJSON(u)); }
  function wordList() { return words || (words = getJSON(BASE + 'idx/words.json').then(function (s) { return ' ' + s + ' '; }, function () { return ' '; })); }

  // ITRANS marks (R^i, ~N, .N) carry no letters of their own for matching.
  // ISO 15919 and IAST vocalic r (r̥, ṛ) is written "ri" in the index, and their anusvara (ṁ, ṃ) "n".
  function keyOf(t) {
    t = String(t).normalize('NFD').replace(/r\u0325\u0304?|r\u0323\u0304?/g, 'ri').replace(/m[\u0307\u0323]/g, 'n').normalize('NFC');
    return KS.loose(t.replace(/[\^~]|\.(?=[a-zA-Z])/g, '')).replace(/\s+/g, '');
  }

  function addPosts(out, list) {
    list.split(' ').forEach(function (part) {
      var c = part.indexOf(':'), w = part.slice(0, c), p = 0;
      part.slice(c + 1).split(',').forEach(function (d) { p += parseInt(d, 36); out[w + ':' + p] = 1; });
    });
  }
  // Paragraphs (as "w:p") that hold a word starting with the key.
  function hits(key) {
    return shard(key.slice(0, 2)).then(function (sh) {
      var out = {};
      Object.keys(sh).forEach(function (k) { if (k.indexOf(key) === 0) addPosts(out, sh[k]); });
      return out;
    });
  }
  // Paragraphs that hold the key inside a longer word, such as the second half of a compound.
  function inner(key, out) {
    if (key.length < 4) return Promise.resolve(out);
    return wordList().then(function (all) {
      var found = [], i = 0, j;
      while (found.length < INWORD && (i = all.indexOf(key, i + 1)) > 0) {
        if (all[i - 1] === ' ') { i += key.length; continue; }   // a word start: already found
        var a = all.lastIndexOf(' ', i) + 1; j = all.indexOf(' ', i);
        found.push(all.slice(a, j)); i = j;
      }
      var need = {};
      found.forEach(function (k) { (need[k.slice(0, 2)] || (need[k.slice(0, 2)] = [])).push(k); });
      return Promise.all(Object.keys(need).map(function (s) {
        return shard(s).then(function (sh) { need[s].forEach(function (k) { if (sh[k]) addPosts(out, sh[k]); }); });
      })).then(function () { return out; });
    });
  }

  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tokHit(tok, keys) {
    return tok.split(SPLIT).filter(Boolean).some(function (w) {
      var k = keyOf(w); return keys.some(function (q) { return k.indexOf(q) >= 0; });
    });
  }
  function markLine(line, keys) {
    return line.split(/(\s+)/).map(function (tok) { return tokHit(tok, keys) ? '<mark>' + esc(tok) + '</mark>' : esc(tok); }).join('');
  }
  function marked(text, keys) { return text.split('\n').map(function (l) { return markLine(l, keys); }).join('<br>'); }

  var css = '.textres{margin:1.5rem 0}.textres h2{font-size:1.05rem;margin:0 0 .6rem}.textres ul{list-style:none;padding:0;margin:0}'
    + '.textres li{padding:.7rem 0;border-top:1px solid rgba(127,127,127,.25)}.textres .tw{font-weight:600}.textres .tn{opacity:.7;font-size:.9em}'
    + '.textres .snip{display:block;margin:.4rem 0 0;padding:.4rem .6rem;border-left:3px solid currentColor;color:inherit;text-decoration:none;line-height:1.6}'
    + '.textres mark{background:rgba(255,200,0,.35);color:inherit}'
    + '.textres .thead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:.6rem}.textres .thead h2{margin:0}'
    + '.kwic{width:100%;border-collapse:collapse;font-size:.95rem;line-height:1.6;text-align:left}.kwic td{padding:.35rem .4rem;border-top:1px solid rgba(127,127,127,.2);vertical-align:top}'
    + '.kwic .kw{white-space:nowrap;font-size:.82rem;width:1%}.kwic .kw a{color:inherit}.kwic .ctx{opacity:.6;font-size:.88em;display:block}'
    + '.kpager{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;margin:.8rem 0}'
    + '@media(max-width:560px){.kwic tr{display:block;border-top:1px solid rgba(127,127,127,.2)}.kwic td{display:block;border:0}.kwic .kw{white-space:normal;width:auto;padding-bottom:0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function box() {
    var b = document.getElementById('textres');
    if (!b) {
      b = document.createElement('section');
      b.id = 'textres'; b.className = 'textres'; b.setAttribute('lang', 'kn'); b.hidden = true;
      var cards = document.getElementById('cards');
      cards.parentNode.insertBefore(b, cards.nextSibling);
    }
    return b;
  }
  function workUrl(w) { return (en() ? './en/works/' : './works/') + w[0].toLowerCase() + '/'; }
  function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function focusHead(b) { var h = b.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }

  // The concordance: every matching line, a page of passages at a time, with the lines around it.
  function concordance(b, keys, all, q, my, from) {
    var total = all.length, page = all.slice(from, from + PER);
    b.textContent = '';
    var head = mk('div', 'thead');
    head.appendChild(mk('h2', null, T('ಪದಾನುಕ್ರಮ', 'Concordance') + ': ' + q.trim() + ' · ' + nParts(total)));
    var back = mk('button', 'btn', T('ಫಲಿತಾಂಶಗಳಿಗೆ ಹಿಂತಿರುಗಿ', 'Back to the results'));
    back.type = 'button'; back.addEventListener('click', function () { run(q, true); });
    head.appendChild(back);
    b.appendChild(head);
    var table = mk('table', 'kwic'), tb = mk('tbody');
    table.appendChild(tb); b.appendChild(table);
    var pager = mk('div', 'kpager');
    function nav(lbl, to, dis) {
      var x = mk('button', 'btn', lbl); x.type = 'button'; x.disabled = dis;
      x.addEventListener('click', function () { concordance(b, keys, all, q, my, to); b.scrollIntoView({ block: 'start' }); focusHead(b); });
      return x;
    }
    pager.appendChild(nav(T('‹ ಹಿಂದೆ', '‹ Previous'), Math.max(0, from - PER), from === 0));
    pager.appendChild(mk('span', 'tn', knNum(from + 1) + '–' + knNum(Math.min(total, from + PER)) + ' / ' + knNum(total)));
    pager.appendChild(nav(T('ಮುಂದೆ ›', 'Next ›'), from + PER, from + PER >= total));
    b.appendChild(pager);
    b.hidden = false;
    function row(w, p, html) {
      var tr = mk('tr'), a = mk('td', 'kw'), t = mk('td');
      var link = mk('a', null, w[1] + ' · ' + knNum(p + 1)); link.href = workUrl(w) + '#t' + (p + 1);
      a.appendChild(link); t.innerHTML = html;
      tr.appendChild(a); tr.appendChild(t); tb.appendChild(tr);
    }
    return Promise.all(page.map(function (h) {
      var w = meta.works[h[0]], p = h[1];
      return chunk(w[0], Math.floor(p / meta.chunk)).then(function (c) { return [w, p, c[p % meta.chunk] || '']; });
    })).then(function (rows) {
      if (my !== seq) return;
      rows.forEach(function (r) {
        var lines = r[2].replace(/^## /, '').split('\n'), any = false;
        lines.forEach(function (line, i) {
          if (!tokHit(line, keys)) return;
          any = true;
          row(r[0], r[1], (i > 0 ? '<span class="ctx">' + esc(lines[i - 1]) + '</span>' : '') + markLine(line, keys)
            + (i + 1 < lines.length ? '<span class="ctx">' + esc(lines[i + 1]) + '</span>' : ''));
        });
        if (!any) row(r[0], r[1], marked(r[2].replace(/^## /, ''), keys));   // words on different lines
      });
    });
  }

  function run(q, refocus) {
    var my = ++seq, b = box();
    var keys = String(q || '').trim().split(/[\s,;/]+/).filter(function (t) { return t.length >= 2; }).map(keyOf).filter(function (k) { return k.length >= 2; });
    if (!keys.length) { b.hidden = true; b.textContent = ''; return; }
    var deep = false;
    function show(sets) {
      if (my !== seq) return;
      var both = Object.keys(sets[0]).filter(function (h) { return sets.every(function (s) { return s[h]; }); });
      var byWork = {};
      both.forEach(function (h) { var c = h.indexOf(':'), w = +h.slice(0, c); (byWork[w] || (byWork[w] = [])).push(+h.slice(c + 1)); });
      var ws = Object.keys(byWork).map(Number).sort(function (a, b) { return byWork[b].length - byWork[a].length; });
      if (!ws.length) { if (deep) { b.hidden = true; b.textContent = ''; } return; }
      var empty = document.getElementById('empty'); if (empty) empty.hidden = true;
      var all = [];
      Object.keys(byWork).map(Number).sort(function (a, b) { return a - b; }).forEach(function (w) {
        byWork[w].sort(function (a, b) { return a - b; }).forEach(function (p) { all.push([w, p]); });
      });
      var top = mk('div', 'thead');
      top.appendChild(mk('h2', null, label() + ': ' + nWorks(ws.length) + ', ' + nParts(both.length)));
      var cb = mk('button', 'btn', T('ಪದಾನುಕ್ರಮ: ಎಲ್ಲ ಸ್ಥಳಗಳು', 'Concordance: every place'));
      cb.type = 'button'; cb.addEventListener('click', function () { concordance(b, keys, all, q, my, 0); focusHead(b); });
      top.appendChild(cb);
      var list = mk('ul');
      var jobs = ws.slice(0, 8).map(function (wi) {
        var w = meta.works[wi], ps = byWork[wi], url = workUrl(w);
        var li = document.createElement('li');
        li.innerHTML = '<a class="tw" href="' + url + '">' + esc(w[1]) + '</a> <span class="tn">' + nParts(ps.length) + '</span>';
        list.appendChild(li);
        return Promise.all(ps.slice(0, 2).map(function (p) {
          return chunk(w[0], Math.floor(p / meta.chunk)).then(function (c) { return [p, c[p % meta.chunk] || '']; });
        })).then(function (snips) {
          snips.forEach(function (s) {
            var a = document.createElement('a');
            a.className = 'snip'; a.href = url + '#t' + (s[0] + 1);   // page ids count from 1
            a.innerHTML = marked(s[1].replace(/^## /, ''), keys);
            li.appendChild(a);
          });
        });
      });
      b.textContent = ''; b.appendChild(top); b.appendChild(list); b.hidden = false;
      if (ws.length > 8) b.appendChild(mk('p', 'tn', '+' + nWorks(ws.length - 8) + T(' ಇನ್ನಷ್ಟು', ' more')));
      if (refocus) { refocus = false; focusHead(b); }
      return Promise.all(jobs);
    }
    loadMeta().then(function () { return Promise.all(keys.map(hits)); }).then(function (sets) {
      var before = sets.map(function (s) { return Object.keys(s).length; });
      show(sets);
      // Then look inside longer words too, and show again if that found more.
      return Promise.all(keys.map(function (k, i) { return inner(k, sets[i]); })).then(function (s2) {
        deep = true;
        if (my !== seq) return;
        var grew = s2.some(function (s, i) { return Object.keys(s).length > before[i]; });
        if ((grew || !before[0]) && !b.querySelector('.kwic')) show(s2);
      });
    }).catch(function () { if (my === seq) { b.hidden = true; } });
  }

  var input = document.getElementById('q');
  var last = null;
  function later() { clearTimeout(timer); timer = setTimeout(function () { last = input.value; run(input.value); }, 300); }
  input.addEventListener('input', later);
  input.addEventListener('search', later);
  // Featured chips and other code set the box's value directly; watch the results view too.
  setInterval(function () { if (input.value !== last) { last = input.value; later(); } }, 500);
})();
