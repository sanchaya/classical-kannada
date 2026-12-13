/* Full-text search inside the works' texts. Loads only the index shards a query needs. */
(function () {
  'use strict';
  if (!window.KS || !document.getElementById('cards')) return;
  var BASE = './texts/', meta = null, shardCache = {}, chunkCache = {}, timer = null, seq = 0;
  var KD = '೦೧೨೩೪೫೬೭೮೯';
  var en = function () { return !!(window.CK && CK.lang === 'en'); };
  var knNum = function (n) { return en() ? String(n) : String(n).replace(/\d/g, function (d) { return KD[d]; }); };
  var label = function () { return window.CK && CK.t ? CK.t('in_text') : 'ಪಠ್ಯದಲ್ಲಿ'; };
  var nWorks = function (n) { return knNum(n) + (en() ? (n === 1 ? ' work' : ' works') : ' ಕೃತಿಗಳು'); };
  var nParts = function (n) { return knNum(n) + (en() ? (n === 1 ? ' passage' : ' passages') : ' ಭಾಗಗಳು'); };
  var SPLIT = /[\s।॥|.,;:!?()"'“”‘’\[\]\-–—…॥೦-೯0-9]+/;

  function getJSON(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function loadMeta() { return meta ? Promise.resolve(meta) : getJSON(BASE + 'idx/meta.json').then(function (m) { meta = m; return m; }); }
  function shard(s) {
    if (meta.shards.indexOf(s) < 0) return Promise.resolve({});
    return shardCache[s] || (shardCache[s] = getJSON(BASE + 'idx/' + s + '.json'));
  }
  function chunk(id, k) { var u = BASE + 'c/' + id + '-' + k + '.json'; return chunkCache[u] || (chunkCache[u] = getJSON(u)); }

  function keyOf(t) { return KS.loose(t).replace(/\s+/g, ''); }

  // Paragraphs (as "w:p") that hold a word starting with the key.
  function hits(key) {
    return shard(key.slice(0, 2)).then(function (sh) {
      var out = {};
      Object.keys(sh).forEach(function (k) {
        if (k.indexOf(key) !== 0) return;
        sh[k].split(' ').forEach(function (part) {
          var c = part.indexOf(':'), w = part.slice(0, c), p = 0;
          part.slice(c + 1).split(',').forEach(function (d) { p += parseInt(d, 36); out[w + ':' + p] = 1; });
        });
      });
      return out;
    });
  }

  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function marked(text, keys) {
    return text.split('\n').map(function (line) {
      return line.split(/(\s+)/).map(function (tok) {
        var ws = tok.split(SPLIT).filter(Boolean), hit = ws.some(function (w) {
          var k = keyOf(w); return keys.some(function (q) { return k.indexOf(q) === 0; });
        });
        return hit ? '<mark>' + esc(tok) + '</mark>' : esc(tok);
      }).join('');
    }).join('<br>');
  }

  var css = '.textres{margin:1.5rem 0}.textres h2{font-size:1.05rem;margin:0 0 .6rem}.textres ul{list-style:none;padding:0;margin:0}'
    + '.textres li{padding:.7rem 0;border-top:1px solid rgba(127,127,127,.25)}.textres .tw{font-weight:600}.textres .tn{opacity:.7;font-size:.9em}'
    + '.textres .snip{display:block;margin:.4rem 0 0;padding:.4rem .6rem;border-left:3px solid currentColor;color:inherit;text-decoration:none;line-height:1.6}'
    + '.textres mark{background:rgba(255,200,0,.35);color:inherit}';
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

  function run(q) {
    var my = ++seq, b = box();
    var keys = String(q || '').trim().split(/[\s,;/]+/).filter(function (t) { return t.length >= 2; }).map(keyOf).filter(function (k) { return k.length >= 2; });
    if (!keys.length) { b.hidden = true; b.textContent = ''; return; }
    loadMeta().then(function () { return Promise.all(keys.map(hits)); }).then(function (sets) {
      if (my !== seq) return;
      var both = Object.keys(sets[0]).filter(function (h) { return sets.every(function (s) { return s[h]; }); });
      var byWork = {};
      both.forEach(function (h) { var c = h.indexOf(':'), w = +h.slice(0, c); (byWork[w] || (byWork[w] = [])).push(+h.slice(c + 1)); });
      var ws = Object.keys(byWork).map(Number).sort(function (a, b) { return byWork[b].length - byWork[a].length; });
      if (!ws.length) { b.hidden = true; b.textContent = ''; return; }
      var empty = document.getElementById('empty'); if (empty) empty.hidden = true;
      var head = document.createElement('h2');
      head.textContent = label() + ': ' + nWorks(ws.length) + ', ' + nParts(both.length);
      var list = document.createElement('ul');
      var jobs = ws.slice(0, 8).map(function (wi) {
        var w = meta.works[wi], ps = byWork[wi].sort(function (a, b) { return a - b; }), url = (window.CK && window.CK.lang === 'en' ? './en/works/' : './works/') + w[0].toLowerCase() + '/';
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
      b.textContent = ''; b.appendChild(head); b.appendChild(list); b.hidden = false;
      if (ws.length > 8) {
        var more = document.createElement('p'); more.className = 'tn';
        more.textContent = '+' + nWorks(ws.length - 8) + (en() ? ' more' : ' ಇನ್ನಷ್ಟು');
        b.appendChild(more);
      }
      return Promise.all(jobs);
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
