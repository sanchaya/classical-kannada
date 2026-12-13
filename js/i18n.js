/* Language switch for the portal: Kannada and English.
   The choice comes from ?lang=, then the saved choice, then the browser's languages, else English.
   The switch follows Gandhi Sanchaya's: an icon button that opens a short list. */
(function () {
  'use strict';
  var LANGS = { kn: 'ಕನ್ನಡ', en: 'English' };
  var SHORT = { kn: 'ಕ', en: 'EN' };
  var KEY = 'ck-lang';
  var S = {
    kn: {
      skip: 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ', home: 'ಮುಖಪುಟ', sections: 'ವಿಭಾಗಗಳು', search: 'ಹುಡುಕಿ',
      q_ph: 'ಕೃತಿ, ಕವಿ, ಪ್ರಕಾರ… ಕನ್ನಡ ಅಥವಾ English', popular: 'ಜನಪ್ರಿಯ ಹುಡುಕಾಟಗಳು',
      period: 'ಕಾಲ', type: 'ಬಗೆ', status: 'ಸ್ಥಿತಿ', placekind: 'ಸ್ಥಳದ ಬಗೆ',
      map_label: 'ಕರ್ನಾಟಕ ಮತ್ತು ನೆರೆಯ ರಾಜ್ಯಗಳ ನಕ್ಷೆ', support: 'ಬೆಂಬಲ', language: 'ಭಾಷೆ',
      st_extant: 'ಪಠ್ಯ ಉಳಿದಿದೆ', st_read: 'ಇಲ್ಲೇ ಓದಿ', st_soon: 'ಪಠ್ಯ ಶೀಘ್ರದಲ್ಲಿ', s_read: 'ಇಲ್ಲೇ ಓದಬಹುದಾದ ಕೃತಿಗಳು', st_attested: 'ಉಲ್ಲೇಖ ಮಾತ್ರ', st_reference: 'ಆಕರ',
      century: 'ನೇ ಶ.', poet: 'ಕವಿ', date: 'ಕಾಲ', genre: 'ಪ್ರಕಾರ', lang: 'ಭಾಷೆ', survival: 'ಸ್ಥಿತಿ', place: 'ಸ್ಥಳ',
      open_page: 'ಈ ಕೃತಿಯ ಪುಟ ತೆರೆಯಿರಿ', records: 'ದಾಖಲೆಗಳು', more: 'ಇನ್ನಷ್ಟು ತೋರಿಸಿ', more_n: 'ಇನ್ನಷ್ಟು',
      less: 'ಕಡಿಮೆ ತೋರಿಸಿ', s_records: 'ದಾಖಲೆಗಳು', s_extant: 'ಪಠ್ಯ ಉಳಿದ ಕೃತಿಗಳು', s_poets: 'ಕವಿಗಳು',
      s_places: 'ನಕ್ಷೆಯ ಸ್ಥಳಗಳು', all_periods: 'ಎಲ್ಲ ಕಾಲ', all_types: 'ಎಲ್ಲ ಬಗೆ', all_status: 'ಎಲ್ಲ ಸ್ಥಿತಿ',
      all_places: 'ಎಲ್ಲ ಸ್ಥಳಗಳು', places: 'ಸ್ಥಳಗಳು', no_places: 'ಈ ಆಯ್ಕೆಗೆ ಯಾವ ಸ್ಥಳವೂ ಇಲ್ಲ.',
      fail: 'ಕೃತಿಗಳ ಪಟ್ಟಿ ತೆರೆಯಲಾಗಲಿಲ್ಲ.', in_text: 'ಪಠ್ಯದಲ್ಲಿ'
    },
    en: {
      skip: 'Skip to the main content', home: 'Home', sections: 'Sections', search: 'Search',
      q_ph: 'A work, a poet, a genre… in Kannada or English', popular: 'Popular searches',
      period: 'Period', type: 'Kind', status: 'Status', placekind: 'Kind of place',
      map_label: 'Map of Karnataka and its neighbouring states', support: 'Support', language: 'Language',
      st_extant: 'Text survives', st_read: 'Read here', st_soon: 'Text coming soon', s_read: 'works to read here', st_attested: 'Known by name only', st_reference: 'Reference',
      century: 'th c.', poet: 'Poet', date: 'Date', genre: 'Genre', lang: 'Language', survival: 'Status', place: 'Places',
      open_page: 'Open the page for this work', records: 'records', more: 'Show more', more_n: 'more',
      less: 'Show less', s_records: 'records', s_extant: 'works whose text survives', s_poets: 'poets',
      s_places: 'places on the map', all_periods: 'All periods', all_types: 'All kinds', all_status: 'Any status',
      all_places: 'All places', places: 'Places', no_places: 'No places for this choice.',
      fail: 'The list of works could not be opened.', in_text: 'In the texts'
    }
  };

  function pick() {
    var q = null;
    try { q = new URL(location.href).searchParams.get('lang'); } catch (e) { /* old browsers */ }
    if (q && LANGS[q]) { try { localStorage.setItem(KEY, q); } catch (e) {} return q; }
    try { var s = localStorage.getItem(KEY); if (s && LANGS[s]) return s; } catch (e) {}
    var nav = navigator.languages || [navigator.language || ''];
    for (var i = 0; i < nav.length; i++) { var c = String(nav[i]).slice(0, 2).toLowerCase(); if (LANGS[c]) return c; }
    return 'en';
  }
  // A work page is written in one language (data-lang-fixed); its other language is at the hreflang link.
  var fixed = document.documentElement.getAttribute('data-lang-fixed');
  var lang = LANGS[fixed] ? fixed : pick();
  if (fixed) { try { localStorage.setItem(KEY, lang); } catch (e) {} }
  document.documentElement.lang = lang;

  var KD = '೦೧೨೩೪೫೬೭೮೯';
  var CK = window.CK = {
    lang: lang,
    t: function (k) { return (S[lang] && S[lang][k]) || S.kn[k] || k; },
    num: function (n) { return lang === 'kn' ? String(n).replace(/\d/g, function (d) { return KD[d]; }) : String(n); },
    set: function (l) {
      if (!LANGS[l] || l === lang) return;
      try { localStorage.setItem(KEY, l); } catch (e) {}
      var alt = fixed && document.querySelector('link[rel="alternate"][hreflang="' + l + '"]');
      if (alt) { location.href = alt.getAttribute('href') + location.hash; return; }
      try { var u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u); } catch (e) {}
      location.reload();
    }
  };

  var ICON = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<text x="1" y="13" font-size="12" font-family="Noto Sans Kannada,Nirmala UI,sans-serif" fill="currentColor" stroke="none">ಕ</text>' +
    '<text x="12" y="22" font-size="12" font-weight="700" font-family="Arial,Helvetica,sans-serif" fill="currentColor" stroke="none">A</text>' +
    '<path d="M13 3.5h6a2 2 0 0 1 2 2v4M3 15v3.5a2 2 0 0 0 2 2h4"/></svg>';

  function switcher(nav) {
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'langbtn';
    btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', CK.t('language') + ': ' + LANGS[lang]);
    btn.innerHTML = ICON + '<span class="lname">' + LANGS[lang] + '</span><span class="lshort">' + SHORT[lang] + '</span>';
    var ul = document.createElement('ul'); ul.className = 'langlist'; ul.hidden = true;
    Object.keys(LANGS).forEach(function (l) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.lang = l; b.textContent = LANGS[l];
      if (l === lang) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { CK.set(l); close(); });
      li.appendChild(b); ul.appendChild(li);
    });
    function close() { ul.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = ul.hidden; ul.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      if (open) { var c = ul.querySelector('[aria-current]') || ul.querySelector('button'); c.focus(); }
    });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ul.hidden) { close(); btn.focus(); } });
    nav.appendChild(btn); nav.appendChild(ul);
  }

  // Attributes that the page sets per language: data-i18n-attr="placeholder:q_ph;aria-label:search".
  function apply() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-attr]'), function (e) {
      e.getAttribute('data-i18n-attr').split(';').forEach(function (p) {
        var kv = p.split(':'); if (kv[1]) e.setAttribute(kv[0].trim(), CK.t(kv[1].trim()));
      });
    });
    if (lang === 'en') Array.prototype.forEach.call(document.querySelectorAll('[data-href-en]'), function (e) { e.setAttribute('href', e.getAttribute('data-href-en')); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-langs]'), switcher);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
