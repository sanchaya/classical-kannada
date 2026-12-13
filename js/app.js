(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var KD = '೦೧೨೩೪೫೬೭೮೯';
  var knNum = function (n) { return String(n).replace(/\d/g, function (d) { return KD[d]; }); };
  var PAGE = 12;
  var state = { q: '', period: 'any', type: 'any', status: 'any', shown: PAGE };
  var mapState = { kind: 'any', period: 'any', place: '' };
  var CFG, PL, MAP, items = [], byId = {};

  // Survival status from the catalogue, in two groups.
  function statusGroup(s) {
    s = (s || '').toLowerCase();
    if (/^survives|fragmentary|partly preserved|unfinished/.test(s)) return 'extant';
    if (s === 'reference') return 'reference';
    return 'attested';
  }
  var STATUS = { extant: 'ಪಠ್ಯ ಉಳಿದಿದೆ', attested: 'ಉಲ್ಲೇಖ ಮಾತ್ರ', reference: 'ಆಕರ' };

  // RFC 4180 CSV: quoted fields, doubled quotes, newlines inside quotes.
  function parseCSV(text) {
    var rows = [], row = [], f = '', q = false, i, c;
    text = text.replace(/^﻿/, '');
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; }
      else f += c;
    }
    if (f || row.length) { row.push(f.replace(/\r$/, '')); rows.push(row); }
    var head = rows.shift().map(function (h) { return h.trim(); });
    return rows.filter(function (r) { return r.join('').trim(); }).map(function (r) {
      var o = {}; head.forEach(function (h, j) { o[h] = (r[j] || '').trim(); }); return o;
    });
  }

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }
  var periodOf = function (v) { return CFG.periods.filter(function (x) { return x.value === v; })[0] || { kn: v, color: '#777' }; };

  // A rough year for ordering: a written year, else the middle of the named century.
  function yearOf(s) {
    s = s || '';
    var m = s.match(/\b(\d{3,4})\b/);
    if (m) return +m[1];
    m = s.match(/(\d{1,2})(?:st|nd|rd|th)/);
    if (!m) return null;
    var y = (m[1] - 1) * 100 + 50, pre = s.slice(0, m.index).toLowerCase();
    if (/early/.test(pre)) y -= 30; else if (/late/.test(pre)) y += 30;
    return y;
  }
  function yearLabel(s) {
    var m = (s || '').match(/\b(\d{3,4})\b/);
    if (m) return knNum(m[1]);
    m = (s || '').match(/(\d{1,2})(?:st|nd|rd|th)/);
    return m ? knNum(m[1]) + 'ನೇ ಶ.' : '';
  }

  function placesOf(id) { return (PL.works[id] || []).map(function (p) { return { key: p[0], kind: p[1], place: PL.places[p[0]] }; }).filter(function (p) { return p.place; }); }

  // Compact card: opens the detail view.
  function card(w) {
    var li = el('li', { 'class': 'card', id: w.id });
    var b = el('button', { type: 'button', 'class': 'cardbtn', 'data-id': w.id });
    var per = periodOf(w.period);
    b.style.setProperty('--era', per.color);
    b.appendChild(el('span', { 'class': 'kind' }, (CFG.types[w.record_type] || w.record_type) + ' · ' + per.kn));
    b.appendChild(el('span', { 'class': 'ttl' }, w.title_kannada || w.title_roman));
    if (w.title_roman) b.appendChild(el('span', { 'class': 'roman', lang: 'en' }, w.title_roman));
    var meta = [w.author_or_attribution, w.composition_date].filter(Boolean).join(' · ');
    if (meta) b.appendChild(el('span', { 'class': 'meta', lang: 'en' }, meta));
    var grp = statusGroup(w.survival_status);
    if (grp !== 'reference') b.appendChild(el('span', { 'class': 'status ' + grp }, STATUS[grp]));
    li.appendChild(b);
    return li;
  }

  function openDetail(id) {
    var w = byId[id]; if (!w) return;
    var d = $('#dbody'), per = periodOf(w.period); d.textContent = '';
    d.style.setProperty('--era', per.color);
    d.appendChild(el('p', { 'class': 'kind' }, (CFG.types[w.record_type] || w.record_type) + ' · ' + per.kn));
    d.appendChild(el('h2', { id: 'dtitle' }, w.title_kannada || w.title_roman));
    if (w.title_roman) d.appendChild(el('p', { 'class': 'roman', lang: 'en' }, w.title_roman));
    if (w.alternate_titles) d.appendChild(el('p', { 'class': 'alt' }, w.alternate_titles));
    var dl = el('dl');
    [['ಕವಿ', w.author_or_attribution], ['ಕಾಲ', w.composition_date], ['ಪ್ರಕಾರ', w.genre],
     ['ಭಾಷೆ', w.language && w.language !== 'Kannada' ? w.language : ''], ['ಸ್ಥಿತಿ', w.survival_status]].forEach(function (r) {
      if (!r[1]) return; dl.appendChild(el('dt', {}, r[0])); dl.appendChild(el('dd', { lang: 'en' }, r[1]));
    });
    var pl = placesOf(w.id);
    if (pl.length) {
      dl.appendChild(el('dt', {}, 'ಸ್ಥಳ'));
      var dd = el('dd');
      pl.forEach(function (p) {
        var a = el('button', { type: 'button', 'class': 'linkish', 'data-place': p.key }, p.place.kn + ' (' + PL.kinds[p.kind] + ')');
        dd.appendChild(a);
      });
      dl.appendChild(dd);
    }
    d.appendChild(dl);
    if (w.notes) d.appendChild(el('p', { 'class': 'dnote', lang: 'en' }, w.notes));
    d.appendChild(el('p', { 'class': 'rid', lang: 'en' }, w.id));
    var dlg = $('#detail');
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
  }

  function pillRow(row, opts, obj, key, after) {
    row.textContent = '';
    opts.forEach(function (o) {
      var b = el('button', { type: 'button', 'class': 'pill', 'data-k': o.k, 'aria-pressed': String(obj[key] === o.k) }, o.label);
      if (o.title) b.title = o.title;
      if (o.color) b.style.setProperty('--era', o.color);
      b.addEventListener('click', function () { obj[key] = o.k; syncPills(row, o.k); after(); });
      row.appendChild(b);
    });
  }
  function syncPills(row, k) { Array.prototype.forEach.call(row.children, function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-k') === k)); }); }

  // ---------- Home ----------
  function active() { return state.q.trim() || state.period !== 'any' || state.type !== 'any' || state.status !== 'any'; }

  function render() {
    var on = !!active();
    $('#intro').hidden = on; $('#results').hidden = !on;
    syncPills($('#periods'), state.period); syncPills($('#types'), state.type); syncPills($('#status'), state.status);
    if (on) {
      var ul = $('#cards'), shown = [];
      items.forEach(function (it, n) {
        var w = it.w;
        if (state.period !== 'any' && w.period !== state.period) return;
        if (state.type !== 'any' && w.record_type !== state.type) return;
        if (state.status !== 'any' && statusGroup(w.survival_status) !== state.status) return;
        var s = KS.score(state.q, it.prep);
        if (s) shown.push({ it: it, s: s, n: n });
      });
      if (state.q.trim()) shown.sort(function (a, b) { return b.s - a.s || a.n - b.n; });
      ul.textContent = '';
      shown.slice(0, state.shown).forEach(function (x) { ul.appendChild(x.it.node); });
      $('#count').textContent = knNum(shown.length) + ' / ' + knNum(items.length) + ' ದಾಖಲೆಗಳು';
      $('#empty').hidden = shown.length > 0;
      var left = shown.length - state.shown;
      $('#more').hidden = left <= 0;
      $('#more').textContent = 'ಇನ್ನಷ್ಟು ತೋರಿಸಿ (' + knNum(Math.max(left, 0)) + ')';
    }
    try {
      var u = new URL(location.href);
      if (state.q.trim()) u.searchParams.set('q', state.q.trim()); else u.searchParams.delete('q');
      history.replaceState(null, '', u);
    } catch (e) { /* some embedded viewers refuse this */ }
  }
  function setQuery(v) { state.q = v; state.shown = PAGE; $('#q').value = v; render(); }

  function surprise() {
    var pool = items.filter(function (it) { return statusGroup(it.w.survival_status) === 'extant' && it.w.title_kannada; });
    var it = pool[Math.floor(Math.random() * pool.length)];
    var box = $('#pick'); box.textContent = '';
    var w = it.w, per = periodOf(w.period);
    var b = el('button', { type: 'button', 'class': 'pickcard', 'data-id': w.id });
    b.style.setProperty('--era', per.color);
    b.appendChild(el('span', { 'class': 'big' }, w.title_kannada));
    b.appendChild(el('span', { 'class': 'roman', lang: 'en' }, w.title_roman));
    b.appendChild(el('span', { 'class': 'meta', lang: 'en' }, [w.author_or_attribution, w.composition_date].filter(Boolean).join(' · ')));
    b.appendChild(el('span', { 'class': 'kind' }, per.kn + ' · ' + (w.genre || '')));
    box.appendChild(b);
  }

  function buildHome(rows) {
    var quick = $('#quick');
    (CFG.featured || []).forEach(function (f) {
      var b = el('button', { type: 'button', 'class': 'chip' }, f[0]);
      b.addEventListener('click', function () { setQuery(f[1]); });
      quick.appendChild(b);
    });
    var authors = {}, extant = 0, placesUsed = {};
    rows.forEach(function (w) {
      if (statusGroup(w.survival_status) === 'extant') extant++;
      if (w.author_or_attribution && w.record_type !== 'Reference') authors[w.author_or_attribution.replace(/\s*\(.*$/, '')] = 1;
      placesOf(w.id).forEach(function (p) { placesUsed[p.key] = 1; });
    });
    var stats = $('#stats');
    [[knNum(rows.length), 'ದಾಖಲೆಗಳು', null], [knNum(extant), 'ಪಠ್ಯ ಉಳಿದ ಕೃತಿಗಳು', 'extant'],
     [knNum(Object.keys(authors).length) + '+', 'ಕವಿಗಳು', null], [knNum(Object.keys(placesUsed).length), 'ನಕ್ಷೆಯ ಸ್ಥಳಗಳು', 'map']].forEach(function (s) {
      var li = el('li'), b = el('button', { type: 'button', 'class': 'stat' });
      b.appendChild(el('strong', {}, s[0])); b.appendChild(el('span', {}, s[1]));
      b.addEventListener('click', function () {
        if (s[2] === 'map') location.hash = '#map';
        else if (s[2]) { allMode = false; state.status = s[2]; state.shown = PAGE; render(); }
        else { state.shown = PAGE; showAll(); }
      });
      li.appendChild(b); stats.appendChild(li);
    });
    var tiles = $('#eratiles');
    CFG.periods.forEach(function (p) {
      var n = rows.filter(function (w) { return w.period === p.value; }).length;
      if (!n) return;
      var li = el('li'), b = el('button', { type: 'button', 'class': 'eratile' });
      b.style.setProperty('--era', p.color);
      b.appendChild(el('span', { 'class': 'yrs' }, p.years));
      b.appendChild(el('strong', {}, p.name));
      b.appendChild(el('span', { 'class': 'n' }, knNum(n) + ' ದಾಖಲೆಗಳು'));
      b.addEventListener('click', function () { allMode = false; state.period = p.value; state.shown = PAGE; render(); });
      li.appendChild(b); tiles.appendChild(li);
    });
    var present = function (field) { var s = {}; rows.forEach(function (r) { s[r[field]] = 1; }); return s; };
    var per = present('period'), typ = present('record_type');
    var again = function () { allMode = false; state.shown = PAGE; render(); };
    pillRow($('#periods'), [{ k: 'any', label: 'ಎಲ್ಲ ಕಾಲ' }].concat(CFG.periods.filter(function (p) { return per[p.value]; })
      .map(function (p) { return { k: p.value, label: p.kn, title: p.value, color: p.color }; })), state, 'period', again);
    pillRow($('#types'), [{ k: 'any', label: 'ಎಲ್ಲ ಬಗೆ' }].concat(Object.keys(CFG.types).filter(function (t) { return typ[t]; })
      .map(function (t) { return { k: t, label: CFG.types[t], title: t }; })), state, 'type', again);
    pillRow($('#status'), [{ k: 'any', label: 'ಎಲ್ಲ ಸ್ಥಿತಿ' }, { k: 'extant', label: STATUS.extant, title: 'Text survives' },
      { k: 'attested', label: STATUS.attested, title: 'Attested or reported; text to locate or verify' }], state, 'status', again);
    surprise();
  }
  // "All records": the results view with nothing narrowed.
  var allMode = false;
  function showAll() { allMode = true; $('#intro').hidden = true; $('#results').hidden = false; renderAll(); }
  function renderAll() {
    var ul = $('#cards'); ul.textContent = '';
    items.slice(0, state.shown).forEach(function (it) { ul.appendChild(it.node); });
    $('#count').textContent = knNum(items.length) + ' ದಾಖಲೆಗಳು';
    $('#empty').hidden = true;
    var left = items.length - state.shown; $('#more').hidden = left <= 0;
    $('#more').textContent = 'ಇನ್ನಷ್ಟು ತೋರಿಸಿ (' + knNum(Math.max(left, 0)) + ')';
  }

  // ---------- Timeline ----------
  function buildTimeline(rows) {
    var tl = $('#tl');
    CFG.periods.forEach(function (p, i) {
      var ws = rows.filter(function (w) { return w.period === p.value; });
      if (!ws.length) return;
      ws = ws.map(function (w, n) { return { w: w, y: yearOf(w.composition_date), n: n }; })
        .sort(function (a, b) { return (a.y == null ? 9999 : a.y) - (b.y == null ? 9999 : b.y) || a.n - b.n; });
      var era = el('section', { 'class': 'tl-era' }); era.style.setProperty('--era', p.color);
      var mk = el('div', { 'class': 'tl-marker' }); mk.appendChild(el('div', { 'class': 'tl-dot' })); mk.appendChild(el('div', { 'class': 'tl-line' }));
      era.appendChild(mk);
      var body = el('div', { 'class': 'tl-body' });
      body.appendChild(el('span', { 'class': 'tl-badge' }, p.years));
      body.appendChild(el('h2', {}, p.name));
      body.appendChild(el('p', { 'class': 'tl-desc' }, p.desc + ' (' + knNum(ws.length) + ' ದಾಖಲೆಗಳು)'));
      var row = el('div', { 'class': 'tl-works' });
      ws.forEach(function (x, j) {
        var w = x.w, grp = statusGroup(w.survival_status);
        var b = el('button', { type: 'button', 'class': 'tl-chip ' + grp, 'data-id': w.id, title: w.title_roman });
        if (j >= 10) b.classList.add('extra');
        var yl = yearLabel(w.composition_date);
        if (yl) b.appendChild(el('span', { 'class': 'y' }, yl));
        b.appendChild(el('span', { 'class': 't' }, w.title_kannada || w.title_roman));
        if (w.author_or_attribution) b.appendChild(el('span', { 'class': 'a', lang: 'en' }, w.author_or_attribution.replace(/\s*\(.*$/, '')));
        row.appendChild(b);
      });
      if (ws.length > 10) {
        var more = el('button', { type: 'button', 'class': 'tl-more' }, '+' + knNum(ws.length - 10) + ' ಇನ್ನಷ್ಟು');
        more.addEventListener('click', function () { row.classList.toggle('open'); more.textContent = row.classList.contains('open') ? 'ಕಡಿಮೆ ತೋರಿಸಿ' : '+' + knNum(ws.length - 10) + ' ಇನ್ನಷ್ಟು'; });
        body.appendChild(row); body.appendChild(more);
      } else body.appendChild(row);
      era.appendChild(body);
      tl.appendChild(era);
    });
  }

  // ---------- Map ----------
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs) { var e = document.createElementNS(SVGNS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  function proj(lat, lon) { return [(lon - MAP.lon0) * MAP.k * MAP.cos, (MAP.lat1 - lat) * MAP.k]; }
  var KINDCOL = { seen: '#8B4513', created: '#2E4057', home: '#CD5C5C' };

  function buildMap(rows) {
    var svg = $('#mapsvg');
    svg.setAttribute('viewBox', '0 0 ' + MAP.width + ' ' + MAP.height);
    var g = sv('g', { 'class': 'states' });
    Object.keys(MAP.states).forEach(function (k) { g.appendChild(sv('path', { d: MAP.states[k], 'class': 'st' + (k === 'ka' ? ' ka' : '') })); });
    svg.appendChild(g);
    svg.appendChild(sv('g', { id: 'dots' }));
    pillRow($('#mapkinds'), [{ k: 'any', label: 'ಎಲ್ಲ ಸ್ಥಳಗಳು' }].concat(Object.keys(PL.kinds).map(function (k) { return { k: k, label: PL.kinds[k], color: KINDCOL[k] }; })), mapState, 'kind', drawDots);
    var per = {}; rows.forEach(function (r) { per[r.period] = 1; });
    pillRow($('#mapperiods'), [{ k: 'any', label: 'ಎಲ್ಲ ಕಾಲ' }].concat(CFG.periods.filter(function (p) { return per[p.value] && p.value !== 'Research references'; })
      .map(function (p) { return { k: p.value, label: p.kn, color: p.color }; })), mapState, 'period', drawDots);
    Array.prototype.forEach.call($('#mapkinds').children, function (b) { if (b.getAttribute('data-k') !== 'any') b.classList.add('swatch'); });
    drawDots();
  }
  function mapGroups() {
    var groups = {};
    items.forEach(function (it) {
      var w = it.w;
      if (mapState.period !== 'any' && w.period !== mapState.period) return;
      placesOf(w.id).forEach(function (p) {
        if (mapState.kind !== 'any' && p.kind !== mapState.kind) return;
        var g = groups[p.key] || (groups[p.key] = { key: p.key, place: p.place, works: [], kinds: {} });
        g.works.push({ w: w, kind: p.kind }); g.kinds[p.kind] = (g.kinds[p.kind] || 0) + 1;
      });
    });
    return groups;
  }
  function drawDots() {
    var dots = $('#dots'); dots.textContent = '';
    var groups = mapGroups(), keys = Object.keys(groups).sort(function (a, b) { return groups[b].works.length - groups[a].works.length; });
    keys.slice().reverse().forEach(function (k) {
      var gr = groups[k], xy = proj(gr.place.lat, gr.place.lon);
      var main = Object.keys(gr.kinds).sort(function (a, b) { return gr.kinds[b] - gr.kinds[a]; })[0];
      var r = 6 + Math.sqrt(gr.works.length) * 3.2;
      var g = sv('g', { 'class': 'dot' + (mapState.place === k ? ' on' : ''), tabindex: '0', role: 'button', 'data-place': k });
      g.appendChild(sv('circle', { cx: xy[0].toFixed(1), cy: xy[1].toFixed(1), r: r.toFixed(1), fill: KINDCOL[main] }));
      var t = sv('text', { x: (xy[0] + r + 3).toFixed(1), y: (xy[1] + 4).toFixed(1) }); t.textContent = gr.place.kn.replace(/\s*\(.*$/, '');
      if (gr.works.length > 1 || mapState.place === k) g.appendChild(t);
      var tt = sv('title'); tt.textContent = gr.place.kn + ': ' + knNum(gr.works.length); g.appendChild(tt);
      dots.appendChild(g);
    });
    if (mapState.place && !groups[mapState.place]) mapState.place = '';
    side(groups, keys);
  }
  function side(groups, keys) {
    var s = $('#mapside'); s.textContent = '';
    if (!mapState.place) {
      s.appendChild(el('h2', {}, 'ಸ್ಥಳಗಳು'));
      if (!keys.length) { s.appendChild(el('p', { 'class': 'fine' }, 'ಈ ಆಯ್ಕೆಗೆ ಯಾವ ಸ್ಥಳವೂ ಇಲ್ಲ.')); return; }
      var ul = el('ul', { 'class': 'plist' });
      keys.forEach(function (k) {
        var li = el('li'), b = el('button', { type: 'button', 'class': 'linkish', 'data-place': k }, groups[k].place.kn);
        li.appendChild(b); li.appendChild(el('span', { 'class': 'n' }, knNum(groups[k].works.length))); ul.appendChild(li);
      });
      s.appendChild(ul);
      return;
    }
    var gr = groups[mapState.place];
    var back = el('button', { type: 'button', 'class': 'linkish back' }, '← ಎಲ್ಲ ಸ್ಥಳಗಳು');
    back.addEventListener('click', function () { mapState.place = ''; drawDots(); });
    s.appendChild(back);
    s.appendChild(el('h2', {}, gr.place.kn));
    s.appendChild(el('p', { 'class': 'roman', lang: 'en' }, gr.place.en));
    var ul2 = el('ul', { 'class': 'wlist' });
    gr.works.forEach(function (x) {
      var li = el('li'), b = el('button', { type: 'button', 'class': 'linkish', 'data-id': x.w.id }, x.w.title_kannada || x.w.title_roman);
      li.appendChild(b);
      li.appendChild(el('span', { 'class': 'k k-' + x.kind }, PL.kinds[x.kind]));
      ul2.appendChild(li);
    });
    s.appendChild(ul2);
  }
  function pickPlace(k) { mapState.place = k; drawDots(); }

  // ---------- Tabs ----------
  function route() {
    var tab = (location.hash || '#home').slice(1);
    if (['home', 'timeline', 'map'].indexOf(tab) < 0) tab = 'home';
    ['home', 'timeline', 'map'].forEach(function (t) { $('#view-' + t).hidden = t !== tab; });
    Array.prototype.forEach.call(document.querySelectorAll('.tabs a'), function (a) {
      if (a.getAttribute('data-tab') === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function start(cfg, rows, places, map) {
    CFG = cfg; PL = places; MAP = map;
    rows.forEach(function (w) { byId[w.id] = w; });
    items = rows.map(function (w) {
      var pl = placesOf(w.id).map(function (p) { return p.place.kn + ' ' + p.place.en; });
      return {
        w: w, node: card(w), prep: KS.prepare([
          { text: [w.title_kannada, w.title_roman, w.alternate_titles].join(' '), weight: 3 },
          { text: w.author_or_attribution, weight: 2 },
          { text: [w.genre, w.record_type, cfg.types[w.record_type] || '', w.period, periodOf(w.period).kn, w.composition_date,
            w.language, w.survival_status, w.notes, w.id].concat(pl).join(' '), weight: 1 }
        ])
      };
    });
    buildHome(rows); buildTimeline(rows); buildMap(rows);

    var q = $('#q'), t;
    try { state.q = new URL(location.href).searchParams.get('q') || ''; } catch (e) { state.q = ''; }
    q.value = state.q;
    q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { allMode = false; state.q = q.value; state.shown = PAGE; render(); }, 120); });
    $('#more').addEventListener('click', function () { state.shown += PAGE; if (allMode) renderAll(); else render(); });
    $('#clear').addEventListener('click', function () {
      allMode = false; q.value = ''; state = { q: '', period: 'any', type: 'any', status: 'any', shown: PAGE };
      render(); surprise(); q.focus();
    });
    $('#shuffle').addEventListener('click', surprise);
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-id],[data-place]') : null;
      if (!b) return;
      if (b.hasAttribute('data-place')) {
        var dlg = $('#detail'); if (dlg.open && dlg.close) dlg.close();
        if (!b.closest('#view-map')) { mapState.kind = 'any'; mapState.period = 'any'; syncPills($('#mapkinds'), 'any'); syncPills($('#mapperiods'), 'any'); }
        if (location.hash !== '#map') location.hash = '#map';
        pickPlace(b.getAttribute('data-place'));
      } else openDetail(b.getAttribute('data-id'));
    });
    $('#mapsvg').addEventListener('keydown', function (e) {
      var g = e.target.closest && e.target.closest('[data-place]');
      if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickPlace(g.getAttribute('data-place')); }
    });
    $('#detail').addEventListener('click', function (e) { if (e.target === this && this.close) this.close(); });
    window.addEventListener('hashchange', route);
    route(); render();
  }

  function fail() { var e = $('#empty'); $('#results').hidden = false; e.hidden = false; e.textContent = 'ಕೃತಿಗಳ ಪಟ್ಟಿ ತೆರೆಯಲಾಗಲಿಲ್ಲ.'; }
  var D = window.PORTAL_DATA;
  if (D) start(D.cfg, parseCSV(D.csv), D.places, D.map);
  else Promise.all([
    fetch('./data/sanchaya.json').then(function (r) { return r.json(); }),
    fetch('./data/catalogue.csv').then(function (r) { return r.text(); }),
    fetch('./data/places.json').then(function (r) { return r.json(); }),
    fetch('./data/map.json').then(function (r) { return r.json(); })
  ]).then(function (v) { start(v[0], parseCSV(v[1]), v[2], v[3]); }).catch(fail);
})();
