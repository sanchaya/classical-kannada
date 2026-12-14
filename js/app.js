(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var CK = window.CK || { lang: 'kn', t: function (k) { return k; }, num: String };
  var T = CK.t, EN = CK.lang === 'en';
  var knNum = CK.num;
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
  // What a reader can do here: read the text on the site, wait for it, or know the work by name only.
  var TX = window.CK_TEXTS || {};
  function grpOf(w) {
    if (TX[w.id]) return 'read';
    var g = statusGroup(w.survival_status);
    return g === 'extant' ? 'soon' : g;
  }
  var STATUS = { read: T('st_read'), soon: T('st_soon'), extant: T('st_extant'), attested: T('st_attested'), reference: T('st_reference') };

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
  var periodOf = function (v) { return CFG.periods.filter(function (x) { return x.value === v; })[0] || { value: v, kn: v, color: '#777' }; };

  // The same field in the reader's language: English from the catalogue, Kannada from the i18n columns.
  function I(k) { return (CFG.i18n || {})[k] || {}; }
  function perF(p, f) { return EN ? ((I('periods')[p.value] || {})[f] || p[f]) : p[f]; }
  function perLabel(p) { return EN ? ((I('periods')[p.value] || {}).label || p.value) : p.kn; }
  function typeL(t) { return EN ? (I('types')[t] || t) : (CFG.types[t] || t); }
  function kindL(k) { return EN ? (I('kinds_en')[k] || PL.kinds[k]) : PL.kinds[k]; }
  function placeL(p) { return EN ? p.en : p.kn; }
  function fld(w, en, kn) { return EN ? w[en] : (w[kn] || w[en]); }
  function author(w) { return fld(w, 'author_or_attribution', 'author_kn'); }
  function wdate(w) { return fld(w, 'composition_date', 'date_kn'); }
  function title(w) { return EN ? (w.title_roman || w.title_kannada) : (w.title_kannada || w.title_roman); }
  function subtitle(w) { return w.title_roman && w.title_kannada ? (EN ? w.title_kannada : w.title_roman) : ''; }
  var SUBLANG = EN ? 'kn' : 'en';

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
    return m ? (EN ? m[0] + ' c.' : knNum(m[1]) + T('century')) : '';
  }

  function placesOf(id) { return (PL.works[id] || []).map(function (p) { return { key: p[0], kind: p[1], place: PL.places[p[0]] }; }).filter(function (p) { return p.place; }); }

  // Compact card: opens the detail view.
  function card(w) {
    var li = el('li', { 'class': 'card', id: w.id });
    var b = el('button', { type: 'button', 'class': 'cardbtn', 'data-id': w.id });
    var per = periodOf(w.period);
    b.style.setProperty('--era', per.color);
    b.appendChild(el('span', { 'class': 'kind' }, typeL(w.record_type) + ' · ' + perLabel(per)));
    b.appendChild(el('span', { 'class': 'ttl', lang: EN && w.title_roman ? 'en' : 'kn' }, title(w)));
    if (subtitle(w)) b.appendChild(el('span', { 'class': 'roman', lang: SUBLANG }, subtitle(w)));
    var meta = [author(w), wdate(w)].filter(Boolean).join(' · ');
    if (meta) b.appendChild(el('span', { 'class': 'meta' }, meta));
    var grp = grpOf(w);
    if (grp !== 'reference') b.appendChild(el('span', { 'class': 'status ' + grp }, STATUS[grp]));
    li.appendChild(b);
    return li;
  }

  function openDetail(id) {
    var w = byId[id]; if (!w) return;
    var d = $('#dbody'), per = periodOf(w.period); d.textContent = '';
    d.style.setProperty('--era', per.color);
    d.appendChild(el('p', { 'class': 'kind' }, typeL(w.record_type) + ' · ' + perLabel(per)));
    d.appendChild(el('h2', { id: 'dtitle' }, title(w)));
    if (subtitle(w)) d.appendChild(el('p', { 'class': 'roman', lang: SUBLANG }, subtitle(w)));
    if (w.alternate_titles) d.appendChild(el('p', { 'class': 'alt' }, w.alternate_titles));
    var dl = el('dl');
    [[T('poet'), author(w)], [T('date'), wdate(w)], [T('genre'), fld(w, 'genre', 'genre_kn')],
     [T('lang'), w.language && w.language !== 'Kannada' ? fld(w, 'language', 'language_kn') : ''], [T('survival'), grpOf(w) === 'read' || grpOf(w) === 'soon' ? STATUS[grpOf(w)] : fld(w, 'survival_status', 'status_kn')]].forEach(function (r) {
      if (!r[1]) return; dl.appendChild(el('dt', {}, r[0])); dl.appendChild(el('dd', {}, r[1]));
    });
    var pl = placesOf(w.id);
    if (pl.length) {
      dl.appendChild(el('dt', {}, T('place')));
      var dd = el('dd');
      pl.forEach(function (p) {
        var a = el('button', { type: 'button', 'class': 'linkish', 'data-place': p.key }, placeL(p.place) + ' (' + kindL(p.kind) + ')');
        dd.appendChild(a);
      });
      dl.appendChild(dd);
    }
    d.appendChild(dl);
    if (w.notes) d.appendChild(el('p', { 'class': 'dnote', lang: 'en' }, w.notes));
    var pg = el('a', { 'class': 'pagelink', href: (EN ? '/en/works/' : '/works/') + w.id.toLowerCase() + '/' }, T('open_page'));
    d.appendChild(el('p', {}, '')).appendChild(pg);
    if (TX[w.id]) d.appendChild(el('p', {}, '')).appendChild(el('a', { 'class': 'pagelink', href: (EN ? '/en/works/' : '/works/') + w.id.toLowerCase() + '/#text' }, T('st_read')));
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
        if (state.status !== 'any' && grpOf(w) !== state.status) return;
        var s = KS.score(state.q, it.prep);
        if (s) shown.push({ it: it, s: s, n: n });
      });
      if (state.q.trim()) shown.sort(function (a, b) { return b.s - a.s || a.n - b.n; });
      ul.textContent = '';
      shown.slice(0, state.shown).forEach(function (x) { ul.appendChild(x.it.node); });
      $('#count').textContent = knNum(shown.length) + ' / ' + knNum(items.length) + ' ' + T('records');
      $('#empty').hidden = shown.length > 0;
      var left = shown.length - state.shown;
      $('#more').hidden = left <= 0;
      $('#more').textContent = T('more') + ' (' + knNum(Math.max(left, 0)) + ')';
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
    b.appendChild(el('span', { 'class': 'big' }, title(w)));
    if (subtitle(w)) b.appendChild(el('span', { 'class': 'roman', lang: SUBLANG }, subtitle(w)));
    b.appendChild(el('span', { 'class': 'meta' }, [author(w), wdate(w)].filter(Boolean).join(' · ')));
    b.appendChild(el('span', { 'class': 'kind' }, perLabel(per) + ' · ' + (fld(w, 'genre', 'genre_kn') || '')));
    box.appendChild(b);
  }

  function buildHome(rows) {
    var quick = $('#quick');
    (CFG.featured || []).forEach(function (f) {
      var b = el('button', { type: 'button', 'class': 'chip' }, EN ? (I('featured_en')[f[0]] || f[0]) : f[0]);
      b.addEventListener('click', function () { setQuery(f[1]); });
      quick.appendChild(b);
    });
    var authors = {}, extant = 0, placesUsed = {};
    rows.forEach(function (w) {
      if (grpOf(w) === 'read') extant++;
      if (w.author_or_attribution && w.record_type !== 'Reference') authors[w.author_or_attribution.replace(/\s*\(.*$/, '')] = 1;
      placesOf(w.id).forEach(function (p) { placesUsed[p.key] = 1; });
    });
    var stats = $('#stats');
    [[knNum(rows.length), T('s_records'), null], [knNum(extant), T('s_read'), 'read'],
     [knNum(Object.keys(authors).length) + '+', T('s_poets'), null], [knNum(Object.keys(placesUsed).length), T('s_places'), 'map']].forEach(function (s) {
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
      b.appendChild(el('span', { 'class': 'yrs' }, perF(p, 'years')));
      b.appendChild(el('strong', {}, perF(p, 'name')));
      b.appendChild(el('span', { 'class': 'n' }, knNum(n) + ' ' + T('records')));
      b.addEventListener('click', function () { allMode = false; state.period = p.value; state.shown = PAGE; render(); });
      li.appendChild(b); tiles.appendChild(li);
    });
    var present = function (field) { var s = {}; rows.forEach(function (r) { s[r[field]] = 1; }); return s; };
    var per = present('period'), typ = present('record_type');
    var again = function () { allMode = false; state.shown = PAGE; render(); };
    pillRow($('#periods'), [{ k: 'any', label: T('all_periods') }].concat(CFG.periods.filter(function (p) { return per[p.value]; })
      .map(function (p) { return { k: p.value, label: perLabel(p), title: p.value, color: p.color }; })), state, 'period', again);
    pillRow($('#types'), [{ k: 'any', label: T('all_types') }].concat(Object.keys(CFG.types).filter(function (t) { return typ[t]; })
      .map(function (t) { return { k: t, label: typeL(t), title: t }; })), state, 'type', again);
    pillRow($('#status'), [{ k: 'any', label: T('all_status') }, { k: 'read', label: STATUS.read, title: 'Text on this site' }, { k: 'soon', label: STATUS.soon, title: 'Text survives; not on this site yet' },
      { k: 'attested', label: STATUS.attested, title: 'Attested or reported; text to locate or verify' }], state, 'status', again);
    surprise();
  }
  // "All records": the results view with nothing narrowed.
  var allMode = false;
  function showAll() { allMode = true; $('#intro').hidden = true; $('#results').hidden = false; renderAll(); }
  function renderAll() {
    var ul = $('#cards'); ul.textContent = '';
    items.slice(0, state.shown).forEach(function (it) { ul.appendChild(it.node); });
    $('#count').textContent = knNum(items.length) + ' ' + T('records');
    $('#empty').hidden = true;
    var left = items.length - state.shown; $('#more').hidden = left <= 0;
    $('#more').textContent = T('more') + ' (' + knNum(Math.max(left, 0)) + ')';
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
      body.appendChild(el('span', { 'class': 'tl-badge' }, perF(p, 'years')));
      body.appendChild(el('h2', {}, perF(p, 'name')));
      body.appendChild(el('p', { 'class': 'tl-desc' }, perF(p, 'desc') + ' (' + knNum(ws.length) + ' ' + T('records') + ')'));
      var row = el('div', { 'class': 'tl-works' });
      ws.forEach(function (x, j) {
        var w = x.w, grp = grpOf(w);
        var b = el('button', { type: 'button', 'class': 'tl-chip ' + grp, 'data-id': w.id, title: subtitle(w) || title(w) });
        if (j >= 10) b.classList.add('extra');
        var yl = yearLabel(w.composition_date);
        if (yl) b.appendChild(el('span', { 'class': 'y' }, yl));
        b.appendChild(el('span', { 'class': 't' }, title(w)));
        if (author(w)) b.appendChild(el('span', { 'class': 'a' }, author(w).replace(/\s*\(.*$/, '')));
        row.appendChild(b);
      });
      if (ws.length > 10) {
        var more = el('button', { type: 'button', 'class': 'tl-more' }, '+' + knNum(ws.length - 10) + ' ' + T('more_n'));
        more.addEventListener('click', function () { row.classList.toggle('open'); more.textContent = row.classList.contains('open') ? T('less') : '+' + knNum(ws.length - 10) + ' ' + T('more_n'); });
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

  // Size the map and the places list to the room left above the pinned support bar, so neither runs under it.
  function fitMap() {
    var wrap = $('.mapwrap'); if (!wrap || $('#view-map').hidden) return;
    var bar = document.querySelector('.supportbar'), head = document.querySelector('.stick');
    var bh = bar ? bar.offsetHeight : 0, hh = head ? head.offsetHeight : 0, vh = window.innerHeight;
    var h = vh - (wrap.getBoundingClientRect().top + window.pageYOffset) - bh - 16;
    if (h < 380) h = vh - hh - bh - 24;
    wrap.style.setProperty('--maph', Math.max(280, Math.round(h)) + 'px');
  }
  window.addEventListener('resize', fitMap); window.addEventListener('load', fitMap);

  function buildMap(rows) {
    var svg = $('#mapsvg');
    svg.setAttribute('viewBox', '0 0 ' + MAP.width + ' ' + MAP.height);
    var g = sv('g', { 'class': 'states' });
    Object.keys(MAP.states).forEach(function (k) { g.appendChild(sv('path', { d: MAP.states[k], 'class': 'st' + (k === 'ka' ? ' ka' : '') })); });
    svg.appendChild(g);
    svg.appendChild(sv('g', { id: 'dots' }));
    pillRow($('#mapkinds'), [{ k: 'any', label: T('all_places') }].concat(Object.keys(PL.kinds).map(function (k) { return { k: k, label: kindL(k), color: KINDCOL[k] }; })), mapState, 'kind', drawDots);
    var per = {}; rows.forEach(function (r) { per[r.period] = 1; });
    Array.prototype.forEach.call($('#mapkinds').children, function (b) { if (b.getAttribute('data-k') !== 'any') b.classList.add('swatch'); });
    // Periods: one small dropdown; the dot beside it shows the chosen period's colour.
    var sel = $('#mapperiod'), cols = {};
    sel.appendChild(el('option', { value: 'any' }, T('all_periods')));
    CFG.periods.filter(function (p) { return per[p.value] && p.value !== 'Research references'; }).forEach(function (p) {
      cols[p.value] = p.color; sel.appendChild(el('option', { value: p.value }, perLabel(p)));
    });
    function perDot() { sel.parentNode.style.setProperty('--era', cols[sel.value] || 'transparent'); sel.parentNode.classList.toggle('on', sel.value !== 'any'); }
    sel.addEventListener('change', function () { mapState.period = sel.value; perDot(); drawDots(); });
    sel.resetPeriod = function () { sel.value = 'any'; perDot(); };
    perDot();
    fitMap();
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
      var t = sv('text', { x: (xy[0] + r + 3).toFixed(1), y: (xy[1] + 4).toFixed(1) }); t.textContent = placeL(gr.place).replace(/\s*\(.*$/, '');
      if (gr.works.length > 1 || mapState.place === k) g.appendChild(t);
      var tt = sv('title'); tt.textContent = placeL(gr.place) + ': ' + knNum(gr.works.length); g.appendChild(tt);
      dots.appendChild(g);
    });
    if (mapState.place && !groups[mapState.place]) mapState.place = '';
    side(groups, keys);
  }
  function side(groups, keys) {
    var s = $('#mapside'); s.textContent = '';
    if (!mapState.place) {
      s.appendChild(el('h2', {}, T('places')));
      if (!keys.length) { s.appendChild(el('p', { 'class': 'fine' }, T('no_places'))); return; }
      var ul = el('ul', { 'class': 'plist' });
      keys.forEach(function (k) {
        var li = el('li'), b = el('button', { type: 'button', 'class': 'linkish', 'data-place': k }, placeL(groups[k].place));
        li.appendChild(b); li.appendChild(el('span', { 'class': 'n' }, knNum(groups[k].works.length))); ul.appendChild(li);
      });
      s.appendChild(ul);
      return;
    }
    var gr = groups[mapState.place];
    var back = el('button', { type: 'button', 'class': 'linkish back' }, '← ' + T('all_places'));
    back.addEventListener('click', function () { mapState.place = ''; drawDots(); });
    s.appendChild(back);
    s.appendChild(el('h2', {}, placeL(gr.place)));
    s.appendChild(el('p', { 'class': 'roman', lang: SUBLANG }, EN ? gr.place.kn : gr.place.en));
    var ul2 = el('ul', { 'class': 'wlist' });
    gr.works.forEach(function (x) {
      // Each work links to its own page, in the language the reader is using.
      var href = (EN ? '/en/works/' : '/works/') + x.w.id.toLowerCase() + '/';
      var li = el('li'), main = el('span', { 'class': 'wl' });
      main.appendChild(el('a', { href: href }, title(x.w)));
      if (TX[x.w.id]) main.appendChild(el('a', { 'class': 'status read', href: href + '#text' }, T('st_read')));
      li.appendChild(main);
      li.appendChild(el('span', { 'class': 'k k-' + x.kind }, kindL(x.kind)));
      ul2.appendChild(li);
    });
    s.appendChild(ul2);
  }
  function pickPlace(k) {
    mapState.place = k; drawDots();
    // On phones the list sits under the map, so bring it into view after a tap.
    var s = $('#mapside');
    if (s && window.matchMedia && window.matchMedia('(max-width: 760px)').matches && s.scrollIntoView) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------- Tabs ----------
  function route() {
    var tab = (location.hash || '#home').slice(1);
    if (['home', 'timeline', 'map'].indexOf(tab) < 0) tab = 'home';
    ['home', 'timeline', 'map'].forEach(function (t) { $('#view-' + t).hidden = t !== tab; });
    if (tab === 'map') fitMap();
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
          { text: [w.author_or_attribution, w.author_kn].join(' '), weight: 2 },
          { text: [w.genre, w.record_type, cfg.types[w.record_type] || '', w.period, periodOf(w.period).kn, w.composition_date,
            w.language, w.survival_status, w.notes, w.id, w.genre_kn, w.date_kn, w.status_kn, w.language_kn, (I('types')[w.record_type] || ''),
            ((I('periods')[w.period] || {}).name || '')].concat(pl).join(' '), weight: 1 }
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
    // The Sanchaya logo and the name in the top bar take you back to the start of the home page, search cleared.
    Array.prototype.forEach.call(document.querySelectorAll('.brand a'), function (a) {
      a.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
        e.preventDefault();
        var dlg = $('#detail'); if (dlg.open && dlg.close) dlg.close();
        allMode = false; q.value = ''; state = { q: '', period: 'any', type: 'any', status: 'any', shown: PAGE };
        render();
        if (location.hash && location.hash !== '#home') location.hash = '#home'; else route();
        window.scrollTo(0, 0);
      });
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-id],[data-place]') : null;
      if (!b) return;
      if (b.hasAttribute('data-place')) {
        var dlg = $('#detail'); if (dlg.open && dlg.close) dlg.close();
        if (!b.closest('#view-map')) { mapState.kind = 'any'; mapState.period = 'any'; syncPills($('#mapkinds'), 'any'); $('#mapperiod').resetPeriod(); }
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

  // ---------- Daily picks: the line from the classics and the work for today share one spot, as two tabs ----------
  function dailyTabs() {
    var intro = $('#intro'), tabs = $('#dailytabs'), work = $('#daily-work');
    var line = intro && intro.querySelector('#intro > .ckline');
    if (!tabs || !work || !line) return;
    if (!line.id) line.id = 'daily-line';
    line.setAttribute('role', 'tabpanel'); work.setAttribute('role', 'tabpanel'); work.setAttribute('aria-labelledby', 'dt-work');
    $('#dt-line').setAttribute('aria-controls', line.id);
    tabs.setAttribute('aria-label', EN ? 'Daily picks' : 'ದಿನದ ಆಯ್ಕೆ');
    var btns = Array.prototype.slice.call(tabs.querySelectorAll('[role=tab]'));
    function pick(k, focus) {
      intro.setAttribute('data-daily', k);
      btns.forEach(function (b) {
        var on = b.getAttribute('data-daily') === k;
        b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      try { localStorage.setItem('ck-daily', k); } catch (e) {}
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[role=tab]'); if (b) pick(b.getAttribute('data-daily')); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); pick(intro.getAttribute('data-daily') === 'line' ? 'work' : 'line', true);
    });
    var k = 'line'; try { k = localStorage.getItem('ck-daily') === 'work' ? 'work' : 'line'; } catch (e) {}
    pick(k); tabs.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dailyTabs); else dailyTabs();

  function fail() { var e = $('#empty'); $('#results').hidden = false; e.hidden = false; e.textContent = T('fail'); }
  var D = window.PORTAL_DATA;
  if (D) start(D.cfg, D.rows || parseCSV(D.csv), D.places, D.map);
  else fail();
})();
