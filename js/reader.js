/* Reading tools for the work pages: a page-turning reader, reading settings,
   Kannada in Latin letters (ISO 15919, IAST, ITRANS, IPA) and other Indian
   scripts, citations, and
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
    b_off: ['ಬೇಡ', 'No'], b_lines: ['ಸಾಲಿನ ಕೆಳಗೆ', 'Line by line'], b_side: ['ಪಕ್ಕಪಕ್ಕ', 'Side by side'],
    g_latin: ['ಲ್ಯಾಟಿನ್ ಅಕ್ಷರಗಳು', 'Latin letters'], g_indian: ['ಇತರ ಭಾರತೀಯ ಲಿಪಿಗಳು', 'Other Indian scripts'],
    s_ipa: ['IPA ಉಚ್ಚಾರ', 'IPA (sounds)'], s_deva: ['ದೇವನಾಗರಿ', 'Devanagari'], s_beng: ['ಬಂಗಾಳಿ', 'Bengali (Bangla)'], s_telu: ['ತೆಲುಗು', 'Telugu'],
    s_taml: ['ತಮಿಳು', 'Tamil'], s_mlym: ['ಮಲಯಾಳಂ', 'Malayalam'], s_gujr: ['ಗುಜರಾತಿ', 'Gujarati'], s_guru: ['ಗುರುಮುಖಿ', 'Gurmukhi (Punjabi)'],
    about: ['ಲಿಪಿಗಳ ಬಗ್ಗೆ', 'About scripts'], trans: ['ಇಂಗ್ಲಿಷ್ ಅನುವಾದ', 'English translation'],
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
    parts_n: ['ಭಾಗಗಳು', 'parts'], stanzas_n: ['ಪದ್ಯಗಳು', 'stanzas'],
    t_listen: ['ಕೇಳಿ', 'Listen'], t_scripts: ['ಲಿಪಿಗಳು', 'Scripts'], t_metre: ['ಛಂದಸ್ಸು', 'Metre'], t_look: ['ಓದುವ ನೋಟ', 'Text & colours'],
    look: ['ನೋಟ', 'Look'],
    work: ['ಕೃತಿ', 'Work'], tools: ['ಓದುವ ಸಾಧನಗಳು', 'Reading tools'],
    listen: ['ಓದಿ ಕೇಳಿಸಿ', 'Read aloud'], play: ['ಓದು', 'Play'], pause: ['ತಡೆ', 'Pause'], speed: ['ವೇಗ', 'Speed'],
    from_here: ['ಇಲ್ಲಿಂದ ಕೇಳಿ', 'Listen from here'], paused: ['ನಿಂತಿದೆ', 'Paused'], t_end: ['ಕೃತಿ ಮುಗಿಯಿತು', 'End of the work'],
    t_err: ['ಓದುವುದು ನಿಂತುಹೋಯಿತು. ಮತ್ತೆ ಒತ್ತಿ.', 'Reading stopped. Press play to try again.'],
    nospeech: ['ಈ ಬ್ರೌಸರ್ ಪಠ್ಯವನ್ನು ಓದಿ ಹೇಳಲಾರದು.', 'This browser cannot read text aloud.'],
    novoice: ['ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಇಲ್ಲ, ಹಾಗಾಗಿ ಓದಿ ಹೇಳಲಾಗುತ್ತಿಲ್ಲ. ಬೇರೆ ಭಾಷೆಯ ಧ್ವನಿಯಲ್ಲಿ ಕನ್ನಡವನ್ನು ಓದಿಸುವುದಿಲ್ಲ.', 'This device has no Kannada voice, so the text cannot be read aloud. It will not be read in another language\u2019s voice.'],
    nv_android: ['ಆಂಡ್ರಾಯ್ಡ್ ಫೋನ್: ಸೆಟ್ಟಿಂಗ್ಸ್ › ಸಿಸ್ಟಮ್ › ಭಾಷೆಗಳು › ಪಠ್ಯದಿಂದ ಧ್ವನಿ (Text-to-speech) › Speech Services by Google › ಧ್ವನಿ ಮಾಹಿತಿ ಸೇರಿಸಿ › ಕನ್ನಡ. ಆಮೇಲೆ ಈ ಪುಟವನ್ನು ಮತ್ತೆ ತೆರೆಯಿರಿ. ಫೋನಿಗೆ ತಕ್ಕಂತೆ ಹೆಸರುಗಳು ಸ್ವಲ್ಪ ಬೇರೆ ಇರಬಹುದು.', 'Android phone: Settings › System › Languages › Text-to-speech output › Speech Services by Google › Install voice data › Kannada, then open this page again. The names can differ a little from phone to phone.'],
    nv_desk: ['ಕಂಪ್ಯೂಟರ್: Microsoft Edge ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿಗಳು ಮೊದಲೇ ಇವೆ.', 'Computer: the Microsoft Edge browser comes with Kannada voices.'],
    metre: ['ಛಂದಸ್ಸು (ಲಘು U, ಗುರು —)', 'Metre (laghu U, guru —)'], m_on: ['ತೋರಿಸಿ', 'Show'],
    m_note: ['ಪ್ರತಿ ಅಕ್ಷರದ ಮೇಲೆ ಲಘು (U) ಅಥವಾ ಗುರು (—) ಗುರುತು. ಎಲ್ಲ ಸಾಲುಗಳೂ ಹೊಂದಿಕೆಯಾದಾಗ ಮಾತ್ರ ಛಂದಸ್ಸಿನ ಹೆಸರು: ಕಂದ, ಷಟ್ಪದಿಗಳು, ರಗಳೆಗಳು, ವೃತ್ತಗಳು. ಸಾಂಗತ್ಯ, ತ್ರಿಪದಿ, ಹಾಡುಗಳಿಗೆ ಗುರುತು ಮಾತ್ರ. ಗದ್ಯ, ವಚನಗಳಿಗೆ ಗುರುತಿಲ್ಲ. ಗುರುತುಗಳನ್ನು ನಿಯಮದಿಂದ ಲೆಕ್ಕ ಹಾಕಲಾಗಿದೆ, ಪಠ್ಯದ ತಪ್ಪುಗಳು ಅವನ್ನೂ ತಪ್ಪಿಸಬಹುದು.', 'Each syllable is marked laghu (U) or guru (—). A metre is named only where every line fits it: kanda, the shatpadis, the ragales and the vrittas. Sangatya, tripadi and songs get marks only, and prose gets none. The marks are worked out by rule, so a misprint in the text can throw them off.'],
    meanings: ['ಪದಾರ್ಥ', 'Word meanings'],
    w_pick: ['ಪದವನ್ನು ಒತ್ತಿ ಅರ್ಥ ನೋಡಿ. ಅರ್ಥಗಳು ಕಿಟ್ಟೆಲ್‌ರ ಕನ್ನಡ–ಇಂಗ್ಲಿಷ್ ನಿಘಂಟಿನಿಂದ (೧೮೯೪). ಮಸುಕಾದ ಪದಗಳು ನಿಘಂಟಿನಲ್ಲಿ ಸಿಗಲಿಲ್ಲ.', 'Tap a word for its meaning, from Kittel\u2019s Kannada\u2013English Dictionary (1894). Faded words were not found in it.'],
    w_as: ['ನಿಘಂಟಿನಲ್ಲಿ ಹೀಗೆ ಹುಡುಕಿದೆ:', 'Looked up as'],
    w_as_note: ['ಪದದ ಕೊನೆಯನ್ನು ಬಿಟ್ಟು ಹುಡುಕಿದ ರೂಪ. ಅರ್ಥ ಹೊಂದದಿರಬಹುದು.', 'This is the word with its ending taken off, so the meaning may not fit.'],
    w_none: ['ಕಿಟ್ಟೆಲ್ ನಿಘಂಟಿನಲ್ಲಿ ಈ ಪದ ಸಿಗಲಿಲ್ಲ.', 'No entry for this word in Kittel\u2019s dictionary.'],
    w_more: ['ಪದ ಸಂಚಯದಲ್ಲಿ ನೋಡಿ', 'More in Pada Sanchaya'],
    w_lost: ['/?/ ಇರುವಲ್ಲಿ ನಿಘಂಟಿನ ಡಿಜಿಟಲ್ ಪ್ರತಿಯಲ್ಲಿ ಱ ಅಥವಾ ೞ ಇರುವ ಅಕ್ಷರ ಕಳೆದುಹೋಗಿದೆ.', 'Where /?/ appears, the digital copy of the dictionary lost a letter with ಱ or ೞ.'],
    w_all: ['ಪೂರ್ತಿ ನೋಡಿ', 'Show all'], w_load: ['ತೆರೆಯುತ್ತಿದೆ…', 'Loading\u2026'], w_fail: ['ನಿಘಂಟು ತೆರೆಯಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', 'The dictionary did not load. Please try again.'],
    nv_ios: ['ಐಫೋನ್, ಐಪ್ಯಾಡ್‌ಗಳಲ್ಲಿ ಇನ್ನೂ ಕನ್ನಡ ಧ್ವನಿ ಸಿಗದಿರಬಹುದು.', 'iPhone and iPad may not offer a Kannada voice yet.'],
    norec: ['ಈ ಪದ್ಯಕ್ಕೆ ಇನ್ನೂ ಧ್ವನಿಮುದ್ರಣ ಇಲ್ಲ, ಮತ್ತು ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಇಲ್ಲ. ಧ್ವನಿಮುದ್ರಣ ಇರುವ ಪದ್ಯಗಳನ್ನು ಯಾವ ಸಾಧನದಲ್ಲೂ ಕೇಳಬಹುದು.', 'This stanza has no recording yet, and this device has no Kannada voice. Stanzas that have a recording can be heard on any device.']
  };
  function L(k) { var s = S[k]; return s ? s[EN ? 1 : 0] : k; }
  function num(n) { return window.CK ? CK.num(n) : String(n); }

  // ---------- storage ----------
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var DEF = { size: 110, lh: 'normal', theme: 'auto', font: 'sans', script: 'kn', both: 'off', layout: 'pages', cols: 'auto', metre: 'off' };
  var cfg = Object.assign({}, DEF, get('ck-reader', {}));
  // Older settings kept a plain true or false here.
  if (cfg.both === true) cfg.both = 'lines'; else if (cfg.both !== 'lines' && cfg.both !== 'side') cfg.both = 'off';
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

  // ---------- Kannada to other Indian scripts ----------
  // Unicode gives the Indian scripts the same layout, so most letters move by a fixed
  // offset. These tables hold the letters that a script lacks or places elsewhere.
  var IND = {
    deva: { base: 0x0900, tag: 'kn-Deva', fix: { 'ೞ': 'ऴ', 'ೕ': '' } },
    beng: { base: 0x0980, tag: 'kn-Beng', fix: { 'ಎ': 'এ', 'ಒ': 'ও', 'ೆ': 'ে', 'ೊ': 'ো', 'ಱ': 'র', 'ಳ': 'ল', 'ೞ': 'ল', 'ವ': 'ব', 'ೕ': '' } },
    telu: { base: 0x0C00, tag: 'kn-Telu', fix: { 'ೞ': 'ఴ', 'ೕ': '' } },
    taml: { base: 0x0B80, tag: 'kn-Taml', fix: { 'ೞ': 'ழ', 'ಂ': 'ம்', 'ಋ': 'ரு', 'ೠ': 'ரூ', 'ಌ': 'லு', 'ೡ': 'லூ', 'ೃ': '்ரு', 'ೄ': '்ரூ', 'ಽ': '', 'ೕ': '',
      'ಖ': 'க²', 'ಗ': 'க³', 'ಘ': 'க⁴', 'ಛ': 'ச²', 'ಝ': 'ஜ²', 'ಠ': 'ட²', 'ಡ': 'ட³', 'ಢ': 'ட⁴', 'ಥ': 'த²', 'ದ': 'த³', 'ಧ': 'த⁴', 'ಫ': 'ப²', 'ಬ': 'ப³', 'ಭ': 'ப⁴' } },
    mlym: { base: 0x0D00, tag: 'kn-Mlym', fix: { 'ೞ': 'ഴ', 'ೕ': '' } },
    gujr: { base: 0x0A80, tag: 'kn-Gujr', fix: { 'ಎ': 'એ', 'ಒ': 'ઓ', 'ೆ': 'ે', 'ೊ': 'ો', 'ಱ': 'ર', 'ೞ': 'ળ', 'ೕ': '' } },
    guru: { base: 0x0A00, tag: 'kn-Guru', fix: { 'ಎ': 'ਏ', 'ಒ': 'ਓ', 'ೆ': 'ੇ', 'ೊ': 'ੋ', 'ಱ': 'ਰ', 'ೞ': 'ਲ਼', 'ಷ': 'ਸ਼', 'ಋ': 'ਰਿ', 'ೠ': 'ਰੀ', 'ಌ': 'ਲਿ', 'ೡ': 'ਲੀ', 'ೃ': '੍ਰਿ', 'ೄ': '੍ਰੀ', 'ಽ': '', 'ೕ': '' } }
  };
  var SIGNS = /[ಾ-್ೕೖ]/;
  function toIndic(src, code) {
    var s = IND[code], out = '', sup = '';
    src = String(src).normalize('NFC');
    for (var i = 0; i < src.length; i++) {
      var ch = src[i], cp = ch.charCodeAt(0), t;
      if (s.fix[ch] != null) t = s.fix[ch];
      else if (cp >= 0x0C80 && cp <= 0x0CFF) t = String.fromCharCode(s.base + cp - 0x0C80);
      else t = ch;
      // Tamil marks a missing sound with a small number after the syllable: க² kha, க³ ga, க⁴ gha.
      var m = /^(.)([²³⁴])$/.exec(t);
      if (m) { if (sup) out += sup; out += m[1]; sup = m[2]; continue; }
      if (sup && SIGNS.test(ch)) {
        if (t.charAt(0) === '்' && t.length > 1) { out += '்' + sup + t.slice(1); sup = ''; continue; }
        out += t + sup; sup = ''; continue;
      }
      if (sup) { out += sup; sup = ''; }
      out += t;
    }
    out += sup;
    if (code === 'guru') {
      // Gurmukhi doubles a consonant with the addak and writes the nasal as tippi after a short vowel.
      out = out.replace(/([\u0A15-\u0A39]\u0A3C?)\u0A4D\1/g, '\u0A71$1')
        .replace(/([\u0A15-\u0A39\u0A3C\u0A3F\u0A41\u0A05\u0A07\u0A09])\u0A02/g, '$1\u0A70');
    }
    return out;
  }

  // ---------- Kannada to broad IPA ----------
  var IPA_V = { 'ಅ': 'a', 'ಆ': 'aː', 'ಇ': 'i', 'ಈ': 'iː', 'ಉ': 'u', 'ಊ': 'uː', 'ಋ': 'ɾu', 'ೠ': 'ɾuː', 'ಌ': 'lu', 'ೡ': 'luː', 'ಎ': 'e', 'ಏ': 'eː', 'ಐ': 'ai̯', 'ಒ': 'o', 'ಓ': 'oː', 'ಔ': 'au̯' };
  var IPA_S = { 'ಾ': 'aː', 'ಿ': 'i', 'ೀ': 'iː', 'ು': 'u', 'ೂ': 'uː', 'ೃ': 'ɾu', 'ೄ': 'ɾuː', 'ೢ': 'lu', 'ೣ': 'luː', 'ೆ': 'e', 'ೇ': 'eː', 'ೈ': 'ai̯', 'ೊ': 'o', 'ೋ': 'oː', 'ೌ': 'au̯', 'ೕ': '' };
  var IPA_C = { 'ಕ': 'k', 'ಖ': 'kʰ', 'ಗ': 'g', 'ಘ': 'gʱ', 'ಙ': 'ŋ', 'ಚ': 'tʃ', 'ಛ': 'tʃʰ', 'ಜ': 'dʒ', 'ಝ': 'dʒʱ', 'ಞ': 'ɲ', 'ಟ': 'ʈ', 'ಠ': 'ʈʰ', 'ಡ': 'ɖ', 'ಢ': 'ɖʱ', 'ಣ': 'ɳ',
    'ತ': 't̪', 'ಥ': 't̪ʰ', 'ದ': 'd̪', 'ಧ': 'd̪ʱ', 'ನ': 'n', 'ಪ': 'p', 'ಫ': 'pʰ', 'ಬ': 'b', 'ಭ': 'bʱ', 'ಮ': 'm', 'ಯ': 'j', 'ರ': 'ɾ', 'ಱ': 'r', 'ಲ': 'l', 'ಳ': 'ɭ', 'ವ': 'ʋ', 'ಶ': 'ʃ', 'ಷ': 'ʂ', 'ಸ': 's', 'ಹ': 'h', 'ೞ': 'ɻ' };
  // The nasal ಂ takes the place of the consonant after it.
  var NAS = { 'ಕ': 'ŋ', 'ಖ': 'ŋ', 'ಗ': 'ŋ', 'ಘ': 'ŋ', 'ಚ': 'ɲ', 'ಛ': 'ɲ', 'ಜ': 'ɲ', 'ಝ': 'ɲ', 'ಟ': 'ɳ', 'ಠ': 'ɳ', 'ಡ': 'ɳ', 'ಢ': 'ɳ', 'ತ': 'n̪', 'ಥ': 'n̪', 'ದ': 'n̪', 'ಧ': 'n̪', 'ನ': 'n̪' };
  function toIPA(src) {
    src = String(src).normalize('NFC');
    var out = '', pend = null;
    function flush(v) { if (pend !== null) { out += pend + v; pend = null; } }
    for (var i = 0; i < src.length; i++) {
      var ch = src[i];
      if (IPA_C[ch]) { flush('a'); pend = IPA_C[ch]; }
      else if (IPA_S[ch] != null) { if (pend !== null) { out += pend + IPA_S[ch]; pend = null; } else out += IPA_S[ch]; }
      else if (ch === '್') { if (pend !== null) { out += pend; pend = null; } }
      else if (ch === '಼' || ch === '‌' || ch === '‍') { }
      else {
        flush('a');
        if (IPA_V[ch]) out += IPA_V[ch];
        else if (ch === 'ಂ' || ch === 'ಁ') out += NAS[src[i + 1]] || 'm';
        else if (ch === 'ಃ') out += 'h';
        else if (ch === 'ಽ') { }
        else if (ch >= '೦' && ch <= '೯') out += String(ch.charCodeAt(0) - 0x0CE6);
        else out += ch;
      }
    }
    flush('a');
    // A doubled consonant is written once with a length mark: akka becomes akːa.
    return out.replace(/(t̪|d̪|n̪|tʃ|dʒ|[kgŋɲʈɖɳnpbmjɾrlɭɻʋʃʂsh])\1/g, '$1ː');
  }

  function convert(t, sc) { return IND[sc] ? toIndic(t, sc) : sc === 'ipa' ? toIPA(t) : translit(t, sc); }
  function scriptTag(sc) { return IND[sc] ? IND[sc].tag : sc === 'ipa' ? 'kn-fonipa' : 'kn-Latn'; }
  window.CKScript = convert;

  var LATIN = [['iso', 'ISO 15919'], ['iast', 'IAST'], ['itrans', 'ITRANS'], ['ipa', 's_ipa']];
  var INDIAN = [['deva', 's_deva', 'देवनागरी'], ['beng', 's_beng', 'বাংলা'], ['telu', 's_telu', 'తెలుగు'], ['taml', 's_taml', 'தமிழ்'], ['mlym', 's_mlym', 'മലയാളം'], ['gujr', 's_gujr', 'ગુજરાતી'], ['guru', 's_guru', 'ਗੁਰਮੁਖੀ']];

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
  // load one of the site's own scripts once, when it is first needed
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
    // A heading starts a new part only once the part has text, so a title heading never stands alone on a page.
    blocks.forEach(function (b, i) {
      var len = b.lines.join('').length;
      if (b.h) heading = b.lines.join(' ');
      if (!cur || cur.n >= MAXB || cur.c + len > MAXC || (b.h && cur.body)) {
        cur = { from: i, n: 0, c: 0, body: 0, title: b.h ? heading : (heading ? heading + ' (' + num(parts.filter(function (p) { return p.head === heading; }).length + 1) + ')' : ''), head: heading };
        parts.push(cur);
      } else if (b.h) { cur.title = heading; cur.head = heading; }
      b.part = parts.length - 1; cur.n++; cur.c += len; if (!b.h) cur.body++;
    });
    parts.forEach(function (p, i) { p.to = p.from + p.n; if (!p.title) p.title = L('part') + ' ' + num(i + 1); });
    var byId = {}; blocks.forEach(function (b, i) { b.i = i; byId[b.id] = b; });
    // Stanza numbers within each heading, for citations.
    var sn = 0; blocks.forEach(function (b) { if (b.h) sn = 0; else b.n = ++sn; b.head = parts[b.part].head; });

    // On the page: one card that invites reading, with the reading tools as tiles. The whole text still prints.
    sec.classList.add('rd-on');
    blocks.forEach(function (b) { b.node.classList.add('rd-more'); });
    var posKey = 'ck-rd-pos:' + PATH;
    var nSt = blocks.filter(function (b) { return !b.h; }).length;
    var first = blocks.filter(function (b) { return !b.h; })[0] || blocks[0];
    function lab(b) { return b.h ? b.lines.join(' ') : (b.head ? b.head + ' · ' : '') + L('stanza') + ' ' + num(b.n); }
    var goTxt = el('span', { 'class': 'rd-cd-gt' }), goSub = el('small'), goBar = el('i');
    var startBtn = el('button', { type: 'button', 'class': 'rd-cd-go', onclick: function () { open(get(posKey, null)); } }, [
      el('span', { 'class': 'rd-cd-gi', 'aria-hidden': 'true', text: '📖' }), el('span', { 'class': 'rd-cd-gw' }, [goTxt, goSub]),
      el('span', { 'class': 'rd-cd-pb', 'aria-hidden': 'true' }, [goBar])
    ]);
    function refreshGo() {
      var id = get(posKey, null), b = id && byId[id];
      goTxt.textContent = L(b ? 'cont' : 'read');
      goSub.textContent = b ? L('part') + ' ' + num(b.part + 1) + ' / ' + num(parts.length) : num(parts.length) + ' ' + L('parts_n') + ' · ' + num(nSt) + ' ' + L('stanzas_n');
      goBar.style.width = b ? Math.max(3, Math.round(100 * (b.i + 1) / blocks.length)) + '%' : '0';
      startBtn.classList.toggle('rd-cd-on', !!b);
    }
    function tile(icon, label, fn, attrs) {
      return el('button', Object.assign({ type: 'button', 'class': 'rd-tile', onclick: fn }, attrs || {}), [el('span', { 'class': 'rd-ti', 'aria-hidden': 'true', text: icon }), el('span', { 'class': 'rd-tl2', text: label })]);
    }
    var favW = tile(savedFind(PATH) ? '★' : '☆', L(savedFind(PATH) ? 'saved' : 'save'), function () {
      var on = !savedFind(PATH);
      if (on) savedPut({ id: PATH, title: TITLE, where: L('work'), at: Date.now() }); else savedDel(PATH);
      favW.setAttribute('aria-pressed', on ? 'true' : 'false'); favW.firstChild.textContent = on ? '★' : '☆'; favW.lastChild.textContent = L(on ? 'saved' : 'save');
      say(L(on ? 'saved' : 'del'));
    }, { 'aria-pressed': savedFind(PATH) ? 'true' : 'false', 'aria-label': L('save_work') });
    var quote = el('blockquote', { lang: 'kn' });
    first.lines.slice(0, 4).forEach(function (t, i) { if (i) quote.appendChild(el('br')); quote.appendChild(document.createTextNode(t)); });
    var card = el('div', { 'class': 'rd-card' }, [
      el('button', { type: 'button', 'class': 'rd-cd-q', 'aria-label': L('read') + ': ' + lab(first), onclick: function () { open(first.id); } }, [quote, el('span', { 'class': 'rd-cd-cap', text: lab(first) })]),
      startBtn,
      el('div', { 'class': 'rd-tiles', role: 'group', 'aria-label': L('tools') }, [
        tile('🔊', L('t_listen'), function () { open(get(posKey, null)); ttsOpen(); }),
        tile('☰', L('contents'), function () { open(null, true); }),
        tile('अA', L('t_scripts'), function () { open(get(posKey, null)); showSettings('script'); }),
        tile('U—', L('t_metre'), function () { if (cfg.metre !== 'on') { cfg.metre = 'on'; saveCfg(); } open(get(posKey, null)); }),
        tile('📚', L('meanings'), function () { open(first.id); requestAnimationFrame(function () { meanings(first, lab(first)); }); }),
        tile('Aa', L('t_look'), function () { open(get(posKey, null)); showSettings('look'); }),
        tile('❝', L('cite'), function () { cite(null); }),
        favW
      ])
    ]);
    refreshGo();
    var h2 = sec.querySelector('h2');
    (h2 ? h2.nextSibling : sec.firstChild) ? sec.insertBefore(card, h2 ? h2.nextSibling : sec.firstChild) : sec.appendChild(card);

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
    var rd = null, siteIn = null, footIn = null, siteParts = [], ttsBar, ttsBtn, view, cols, posEl, bar2, prog, titleEl, partNow = -1, page = 0, pages = 1, step = 1, picked = null, actBar, opener = null, layoutTimer, closedAt = 0;

    function build() {
      titleEl = el('h2', { id: 'rd-title', text: TITLE });
      var x = btn(L('close'), { 'class': 'rd-x', onclick: close }, [el('span', { 'aria-hidden': 'true', text: '✕' })]);
      var bc = btn(L('contents'), { 'class': 'rd-ib', onclick: showContents }, [el('span', { 'aria-hidden': 'true', text: '☰' })]);
      var bs = btn(L('settings'), { 'class': 'rd-ib rd-aa', onclick: showSettings }, [el('span', { 'aria-hidden': 'true', text: 'Aa' })]);
      var bm = btn(L('mylist'), { 'class': 'rd-ib', onclick: function () { openSaved(rd); } }, [el('span', { 'aria-hidden': 'true', text: '☆' })]);
      ttsBtn = btn(L('listen'), { 'class': 'rd-ib', 'aria-pressed': 'false', onclick: function () { if (ttsBar.hidden) ttsOpen(); else ttsClose(); } }, [el('span', { 'aria-hidden': 'true', text: '🔊' })]);
      ttsBar = el('div', { 'class': 'rd-tts', role: 'region', 'aria-label': L('listen'), hidden: true });
      cols = el('div', { 'class': 'rd-cols', lang: 'kn' });
      view = el('div', { 'class': 'rd-view' }, [cols]);
      var pv = btn(L('prev'), { 'class': 'rd-nav rd-prev', onclick: function () { turn(-1); } }, [el('span', { 'aria-hidden': 'true', text: '‹' })]);
      var nx = btn(L('next'), { 'class': 'rd-nav rd-next', onclick: function () { turn(1); } }, [el('span', { 'aria-hidden': 'true', text: '›' })]);
      posEl = el('p', { 'class': 'rd-pos', 'aria-live': 'polite' });
      prog = el('div', { 'class': 'rd-prog', 'aria-hidden': 'true' }, [el('i')]);
      actBar = el('div', { 'class': 'rd-act', role: 'toolbar', 'aria-label': L('tools'), hidden: true });
      bar2 = el('div', { 'class': 'rd-bot' }, [pv, posEl, nx]);
      siteIn = el('div', { 'class': 'stick-in' });
      footIn = el('div', { 'class': 'rd-foot' });
      rd = el('div', { 'class': 'rd', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rd-title' }, [
        el('div', { 'class': 'stick rd-site' }, [siteIn]),
        el('div', { 'class': 'rd-top' }, [x, titleEl, el('div', { 'class': 'rd-tbtn' }, [ttsBtn, bc, bm, bs])]),
        prog, ttsBar, view, actBar, bar2, footIn,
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
      if (window.speechSynthesis && speechSynthesis.getVoices) try { speechSynthesis.getVoices(); } catch (e) {}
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
      rd.setAttribute('data-both', cfg.script === 'kn' ? 'off' : cfg.both);
      rd.setAttribute('data-metre', cfg.metre);
    }

    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    // Metre marks: each syllable as ruby with U (laghu) or — (guru) above it.
    function metreOf(b) {
      if (cfg.metre !== 'on' || b.h || !window.Chandas) return null;
      if (b.ch === undefined) { var a = Chandas.analyse(b.lines); b.ch = a && a.show ? a : null; }
      return b.ch;
    }
    function knLine(t, row) {
      if (!row) return esc(t);
      return row.map(function (y) {
        if (y.skip || !y.w) return esc(y.t);
        var m = /^([\s\S]*?[\u0C80-\u0CE5])([^\u0C80-\u0CE5]*)$/.exec(y.t) || [0, y.t, ''];
        return '<ruby class="rd-sy rd-' + y.w + '">' + esc(m[1]) + '<rt aria-hidden="true">' + (y.w === 'G' ? '—' : 'U') + '</rt></ruby>' + esc(m[2]);
      }).join('');
    }
    function metreTag(b) {
      var a = metreOf(b);
      if (!a || !a.metre) return '';
      return '<span class="rd-mt" lang="' + (EN ? 'en' : 'kn') + '">' + esc(EN ? a.metre.en + ' · ' + a.metre.kn : a.metre.kn) + '</span>';
    }
    function lineHTML(t, li, b) {
      var a = b && metreOf(b), row = a ? a.rows[li] : null;
      if (cfg.script === 'kn') return '<span class="rd-l">' + knLine(t, row) + '</span>';
      var lat = '<span class="rd-l" lang="' + scriptTag(cfg.script) + '">' + esc(convert(t, cfg.script)) + '</span>';
      return cfg.both === 'lines' ? '<span class="rd-l rd-kn">' + knLine(t, row) + '</span>' + lat : lat;
    }
    // Side by side: the Kannada in one column and the chosen script in the other.
    function sideHTML(b) {
      var sep = b.h ? ' ' : '<br>', a = metreOf(b);
      return '<span class="rd-sc" lang="kn">' + b.lines.map(function (t, li) { return '<span class="rd-l">' + knLine(t, a ? a.rows[li] : null) + '</span>'; }).join(sep) + '</span>' +
        '<span class="rd-sc" lang="' + scriptTag(cfg.script) + '">' + b.lines.map(function (t) { return '<span class="rd-l">' + esc(convert(t, cfg.script)) + '</span>'; }).join(sep) + '</span>';
    }

    function render(pi) {
      partNow = pi;
      var p = parts[pi], h = [];
      for (var i = p.from; i < p.to; i++) {
        var b = blocks[i], s = savedFind(PATH + '#' + b.id);
        var cls = 'rd-b' + (b.h ? ' rd-h' : '') + (b.lines.length <= 8 ? ' rd-keep' : '') + (s ? ' rd-fav' + (s.note ? ' rd-hasnote' : '') : '');
        var side = cfg.script !== 'kn' && cfg.both === 'side';
        h.push((b.h ? '<h3' : '<p') + ' class="' + cls + (side ? ' rd-sbs' : '') + '" data-id="' + b.id + '" tabindex="0">' + metreTag(b) + (side ? sideHTML(b) : b.lines.map(function (t, li) { return lineHTML(t, li, b); }).join(b.h ? ' ' : (cfg.script !== 'kn' && cfg.both === 'lines' ? '' : '<br>'))) + (b.h ? '</h3>' : '</p>'));
      }
      cols.innerHTML = h.join('');
      cols.setAttribute('aria-label', p.title);
      if (tts.i >= 0 && blocks[tts.i]) {
        if (blocks[tts.i].part !== pi) { if (tts.playing) ttsPause(); }
        else ttsMark(cols.querySelector('[data-id="' + blocks[tts.i].id + '"]'));
      }
    }

    function measure() {
      var vw = view.clientWidth, vh = view.clientHeight;
      if (cfg.layout !== 'pages') { cols.style.cssText = ''; pages = 1; step = 1; return; }
      var side = cfg.script !== 'kn' && cfg.both === 'side';
      var two = !side && (cfg.cols === '2' || (cfg.cols === 'auto' && vw >= 1000 && cfg.size <= 150));
      var maxW = two || side ? 1180 : 720, gap = two ? 56 : 40;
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
      actBar.appendChild(btn(L('from_here'), { 'class': 'rd-small', onclick: function () { unpick(); ttsOpen(b.i); } }, [el('span', { 'aria-hidden': 'true', text: '▶' }), document.createTextNode(' ' + L('from_here'))]));
      if (!b.h) actBar.appendChild(btn(L('meanings'), { 'class': 'rd-small', onclick: function () { meanings(b, label); } }));
      actBar.appendChild(btn(L('note'), { 'class': 'rd-small', onclick: function () { noteFor(b, node, label); } }, [el('span', { 'aria-hidden': 'true', text: '✎' }), document.createTextNode(' ' + L('note'))]));
      actBar.appendChild(btn(L('cite'), { 'class': 'rd-small', onclick: function () { cite(b); } }));
      var lk = btn(L('link'), { 'class': 'rd-small', onclick: function () { copyText(BASE + PATH + '#' + b.id, lk); } });
      actBar.appendChild(lk);
      actBar.appendChild(btn(L('close'), { 'class': 'rd-small rd-actx', onclick: function () { var n = picked; unpick(); if (n) n.focus(); } }, [el('span', { 'aria-hidden': 'true', text: '✕' })]));
      actBar.hidden = false;
      say(label);
    }
    // ---------- word meanings, from Kittel's dictionary ----------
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
    function meanings(b, label) {
      var seen = {}, words = [];
      b.lines.join(' ').split(/\s+/).forEach(function (t) {
        var w = t.replace(/[^\u0C80-\u0CE5\u200C\u200D]/g, '');
        if (/[\u0C85-\u0CB9\u0CDE\u0CE0\u0CE1]/.test(w) && !seen[w]) { seen[w] = 1; words.push(w); }
      });
      var chips = el('div', { 'class': 'rd-words', role: 'group', 'aria-label': L('meanings') });
      var out = el('div', { 'class': 'rd-mean', 'aria-live': 'polite' });
      var body = el('div', null, [el('p', { 'class': 'rd-note', text: L('w_pick') }), chips, out]);
      var sh = sheet(L('meanings') + ': ' + label, body, rd);
      sh.box.classList.add('rd-side');
      var cur = null;
      words.forEach(function (w, i) {
        var c = btn(w, { 'class': 'rd-w', lang: 'kn', autofocus: i === 0 ? true : null, onclick: function () { show(w, c); } });
        chips.appendChild(c);
      });
      out.appendChild(el('p', { 'class': 'rd-note', text: L('w_load') }));
      lexReady().then(function () {
        out.textContent = '';
        Array.prototype.forEach.call(chips.children, function (c, i) { if (!lex.L.find(words[i], lex.has)) c.classList.add('rd-w-no'); });
      }, function () { out.textContent = L('w_fail'); });
      function more(w) {
        return el('p', null, [el('a', { href: 'https://pada.sanchaya.net/?search=' + encodeURIComponent(w), target: '_blank', rel: 'noopener', 'class': 'rd-padalink' }, [L('w_more') + ' ', el('span', { 'aria-hidden': 'true', text: '↗' })])]);
      }
      function show(w, c) {
        if (cur) cur.setAttribute('aria-pressed', 'false');
        cur = c; c.setAttribute('aria-pressed', 'true');
        out.textContent = '';
        out.appendChild(el('p', { 'class': 'rd-note', text: L('w_load') }));
        lexReady().then(function () {
          var r = lex.L.find(w, lex.has);
          if (!r) { out.textContent = ''; out.appendChild(el('h3', { lang: 'kn', text: w })); out.appendChild(el('p', { text: L('w_none') })); out.appendChild(more(w)); return; }
          return lexEntries(r.key).then(function (es) {
            if (cur !== c) return;
            out.textContent = '';
            out.appendChild(el('h3', { lang: 'kn', text: w }));
            if (!r.exact) out.appendChild(el('p', { 'class': 'rd-note' }, [L('w_as') + ' ', el('strong', { lang: 'kn', text: es[0] ? es[0][0] : r.key }), '. ' + L('w_as_note')]));
            var lost = false;
            es.forEach(function (e) {
              if (e[1].indexOf('/?/') >= 0) lost = true;
              var d = el('div', { 'class': 'rd-entry' }, [el('strong', { lang: 'kn', text: e[0] }), ' ']);
              var long = e[1].length > 700, sp = el('span', { text: long ? e[1].slice(0, 600).replace(/\s+\S*$/, '') + ' …' : e[1] });
              d.appendChild(sp);
              if (long) { var all = btn(L('w_all'), { 'class': 'rd-small', onclick: function () { sp.textContent = e[1]; all.remove(); } }); d.appendChild(el('div', null, [all])); }
              out.appendChild(d);
            });
            if (lost) out.appendChild(el('p', { 'class': 'rd-note', text: L('w_lost') }));
            out.appendChild(more(es[0] ? lex.L.anus(es[0][0]) : w));
          });
        }).catch(function () { out.textContent = L('w_fail'); });
      }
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
    function scriptPicker(onSet) {
      // Every script as a chip, written in itself, so the choice can be seen at a glance.
      var fs = el('fieldset', { 'class': 'rd-set' }, [el('legend', { text: L('script') })]);
      var grid = el('div', { 'class': 'rd-seg rd-scg' });
      var opts = [['kn', 'ಕನ್ನಡ', 's_kn']].concat(LATIN.map(function (o) { return [o[0], o[0] === 'ipa' ? 'IPA' : o[1].replace(' 15919', ''), o[0] === 'ipa' ? 's_ipa' : o[1]]; }), INDIAN.map(function (o) { return [o[0], o[2], o[1]]; }));
      if (!opts.some(function (o) { return o[0] === cfg.script; })) cfg.script = 'kn';
      opts.forEach(function (o) {
        var id = 'rd-script-' + o[0];
        var inp = el('input', { type: 'radio', name: 'rd-script', id: id, value: o[0] });
        if (cfg.script === o[0]) inp.checked = true;
        inp.addEventListener('change', function () { cfg.script = o[0]; saveCfg(); onSet(); });
        var sub = S[o[2]] ? L(o[2]) : o[2];
        grid.appendChild(inp);
        grid.appendChild(el('label', { 'for': id }, [el('b', { text: o[1] }), sub !== o[1] ? el('small', { text: sub.replace(/ \(.*\)$/, '') }) : null]));
      });
      fs.appendChild(grid);
      return fs;
    }
    function aboutScripts() {
      var A = EN ? [
        'The text is kept in Kannada, in Unicode. Every other script here is made from it in your browser, letter by letter.',
        'ISO 15919: the international standard for Indian scripts in Latin letters. It keeps every Kannada letter apart, including ಱ ṟ and ೞ ḻ.',
        'IAST: the older scholarly scheme, close to ISO 15919 but writing ṛ and ṃ.',
        'ITRANS: plain keyboard letters, easy to type and search.',
        'IPA: a broad reading in the International Phonetic Alphabet, close to how the words are read today. It is a guide, not a record of how the poets spoke.',
        'Devanagari, Bengali, Telugu, Tamil, Malayalam, Gujarati and Gurmukhi follow each script\u2019s Unicode block.',
        'What is lost: Bengali, Gujarati and Gurmukhi have no short e and o, so ಎ and ಒ become long. They have no ಱ, written as r, and no ೞ, written as l or ḷ. Bengali also writes ಳ as l and ವ as b. Gurmukhi writes ಶ and ಷ alike. Tamil has no aspirated or voiced stops, so these carry small numbers: kha is க², ga is க³, gha is க⁴. Some phone fonts may not show Telugu ఴ.',
        'English translation: none of the works here has an English translation that is free to share yet. When one is, it will sit beside the text here.'
      ] : [
        'ಪಠ್ಯವನ್ನು ಯೂನಿಕೋಡ್ ಕನ್ನಡದಲ್ಲೇ ಇಡಲಾಗಿದೆ. ಉಳಿದ ಎಲ್ಲ ಲಿಪಿಗಳೂ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಅಕ್ಷರಕ್ಕೆ ಅಕ್ಷರವಾಗಿ ಮೂಡುತ್ತವೆ.',
        'ISO 15919: ಭಾರತೀಯ ಲಿಪಿಗಳನ್ನು ಲ್ಯಾಟಿನ್ ಅಕ್ಷರಗಳಲ್ಲಿ ಬರೆಯುವ ಅಂತರರಾಷ್ಟ್ರೀಯ ಮಾನಕ. ಱ ṟ, ೞ ḻ ಸೇರಿ ಎಲ್ಲ ಕನ್ನಡ ಅಕ್ಷರಗಳನ್ನೂ ಬೇರೆಬೇರೆಯಾಗಿ ಉಳಿಸುತ್ತದೆ.',
        'IAST: ಹಳೆಯ ವಿದ್ವತ್ ಪದ್ಧತಿ. ISO 15919ಕ್ಕೆ ಹತ್ತಿರ, ಆದರೆ ṛ, ṃ ಬಳಸುತ್ತದೆ.',
        'ITRANS: ಕೀಲಿಮಣೆಯ ಸಾಮಾನ್ಯ ಅಕ್ಷರಗಳು. ಟೈಪ್ ಮಾಡಲು, ಹುಡುಕಲು ಸುಲಭ.',
        'IPA: ಅಂತರರಾಷ್ಟ್ರೀಯ ಧ್ವನಿಲಿಪಿಯಲ್ಲಿ ಇಂದಿನ ಓದಿಗೆ ಹತ್ತಿರವಾದ ಸ್ಥೂಲ ಉಚ್ಚಾರ. ಇದು ಓದಲು ನೆರವು ಮಾತ್ರ, ಕವಿಗಳ ಕಾಲದ ಉಚ್ಚಾರದ ದಾಖಲೆಯಲ್ಲ.',
        'ದೇವನಾಗರಿ, ಬಂಗಾಳಿ, ತೆಲುಗು, ತಮಿಳು, ಮಲಯಾಳಂ, ಗುಜರಾತಿ, ಗುರುಮುಖಿ ಲಿಪಿಗಳು ಆಯಾ ಯೂನಿಕೋಡ್ ವಿಭಾಗವನ್ನು ಅನುಸರಿಸುತ್ತವೆ.',
        'ಏನು ಕಳೆದುಹೋಗುತ್ತದೆ: ಬಂಗಾಳಿ, ಗುಜರಾತಿ, ಗುರುಮುಖಿಗಳಲ್ಲಿ ಹ್ರಸ್ವ ಎ, ಒ ಇಲ್ಲ. ಅಲ್ಲಿ ಎ, ಒ ದೀರ್ಘವಾಗುತ್ತವೆ. ಱ ರ ಆಗುತ್ತದೆ, ೞ ಲ ಅಥವಾ ಳ ಆಗುತ್ತದೆ. ಬಂಗಾಳಿಯಲ್ಲಿ ಳ ಲ ಆಗುತ್ತದೆ, ವ ಬ ಆಗುತ್ತದೆ. ಗುರುಮುಖಿಯಲ್ಲಿ ಶ, ಷ ಒಂದೇ. ತಮಿಳಿನಲ್ಲಿ ಮಹಾಪ್ರಾಣ, ನಾದ ವ್ಯಂಜನಗಳಿಲ್ಲ. ಅವಕ್ಕೆ ಸಣ್ಣ ಅಂಕಿ ಸೇರುತ್ತದೆ: ಖ க², ಗ க³, ಘ க⁴. ಕೆಲವು ಫೋನ್ ಅಕ್ಷರಶೈಲಿಗಳಲ್ಲಿ ತೆಲುಗಿನ ఴ ಕಾಣದಿರಬಹುದು.',
        'ಇಂಗ್ಲಿಷ್ ಅನುವಾದ: ಇಲ್ಲಿರುವ ಯಾವ ಕೃತಿಗೂ ಮುಕ್ತವಾಗಿ ಹಂಚಬಹುದಾದ ಇಂಗ್ಲಿಷ್ ಅನುವಾದ ಇನ್ನೂ ಇಲ್ಲ. ಸಿಕ್ಕಾಗ ಇಲ್ಲೇ ಪಠ್ಯದ ಪಕ್ಕದಲ್ಲಿ ಬರುತ್ತದೆ.'
      ];
      var d = el('details', { 'class': 'rd-about' }, [el('summary', { text: L('about') })]);
      A.forEach(function (t) { d.appendChild(el('p', { text: t })); });
      return d;
    }
    function showSettings(tab) {
      var anchor = firstOnPage() && firstOnPage().getAttribute('data-id');
      function lay() { applyCfg(); relayout(anchor); }
      function rerender() { applyCfg(); render(partNow); relayout(anchor); }
      var bothSet = radios('both', 'both', [['off', 'b_off'], ['lines', 'b_lines'], ['side', 'b_side']], rerender);
      bothSet.hidden = cfg.script === 'kn';
      var sizeOut = el('output', { text: num(cfg.size) + '%' });
      function setSize(d) { cfg.size = Math.max(80, Math.min(220, cfg.size + d)); sizeOut.textContent = num(cfg.size) + '%'; saveCfg(); lay(); }
      var theme = radios('theme', 'theme', [['auto', 't_auto'], ['light', 't_light'], ['sepia', 't_sepia'], ['dark', 't_dark'], ['contrast', 't_contrast']], applyCfg);
      theme.classList.add('rd-swatch');
      // Three tabs, each short enough for one phone screen.
      var P = {
        look: [
          el('fieldset', { 'class': 'rd-set' }, [el('legend', { text: L('size') }), el('div', { 'class': 'rd-row rd-size' }, [
            btn(L('smaller'), { 'class': 'btn' }, [el('span', { 'aria-hidden': 'true', text: 'A−' })]),
            sizeOut,
            btn(L('bigger'), { 'class': 'btn' }, [el('span', { 'aria-hidden': 'true', text: 'A+' })])
          ])]),
          radios('spacing', 'lh', [['compact', 'compact'], ['normal', 'normal'], ['relaxed', 'relaxed']], lay),
          theme,
          radios('font', 'font', [['sans', 'f_sans'], ['serif', 'f_serif']], function () { applyCfg(); if (document.fonts && document.fonts.ready) document.fonts.load('1em "Noto Serif Kannada"', 'ಕ').then(function () { relayout(anchor); }, function () {}); relayout(anchor); })
        ],
        script: [scriptPicker(function () { bothSet.hidden = cfg.script === 'kn'; rerender(); }), bothSet, aboutScripts()],
        page: [
          radios('layout', 'layout', [['pages', 'l_pages'], ['scroll', 'l_scroll']], lay),
          radios('cols', 'cols', [['auto', 'c_auto'], ['1', 'c_1'], ['2', 'c_2']], lay),
          radios('metre', 'metre', [['off', 'b_off'], ['on', 'm_on']], function () { blocks.forEach(function (x) { delete x.ch; }); if (cfg.metre === 'on') need('chandas', 'Chandas').then(rerender, function () {}); else rerender(); }),
          el('p', { 'class': 'rd-note', text: L('m_note') }),
          el('div', { 'class': 'rd-row' }, [btn(L('reset'), { 'class': 'btn', onclick: function () { cfg = Object.assign({}, DEF); saveCfg(); sh.close(); rerender(); showSettings('look'); } })])
        ]
      };
      var sizeBtns = P.look[0].querySelectorAll('button');
      sizeBtns[0].addEventListener('click', function () { setSize(-10); });
      sizeBtns[1].addEventListener('click', function () { setSize(10); });
      var names = [['look', 'look', 'Aa'], ['script', 'script', 'अA'], ['page', 'page', '▤']];
      if (typeof tab !== 'string' || !P[tab]) tab = get('ck-rd-tab', 'look'); if (!P[tab]) tab = 'look';
      var list = el('div', { 'class': 'rd-tabs', role: 'tablist' }), panels = {}, tabs = {};
      names.forEach(function (n) {
        var k = n[0];
        panels[k] = el('div', { 'class': 'rd-panel', role: 'tabpanel', id: 'rd-p-' + k, 'aria-labelledby': 'rd-tab-' + k }, P[k]);
        tabs[k] = el('button', { type: 'button', role: 'tab', id: 'rd-tab-' + k, 'aria-controls': 'rd-p-' + k, onclick: function () { pickTab(k, true); } }, [el('span', { 'aria-hidden': 'true', text: n[2] }), document.createTextNode(' ' + L(n[1]))]);
        list.appendChild(tabs[k]);
      });
      function pickTab(k, focus) {
        names.forEach(function (n) { var on = n[0] === k; tabs[n[0]].setAttribute('aria-selected', on ? 'true' : 'false'); tabs[n[0]].tabIndex = on ? 0 : -1; panels[n[0]].hidden = !on; });
        put('ck-rd-tab', k); if (focus) tabs[k].focus();
      }
      list.addEventListener('keydown', function (e) {
        var i = names.findIndex(function (n) { return tabs[n[0]] === document.activeElement; }); if (i < 0) return;
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? names.length - 1 : null;
        if (j === null) return; e.preventDefault(); pickTab(names[(j + names.length) % names.length][0], true);
      });
      var body = el('div', { 'class': 'rd-settings' }, [list].concat(names.map(function (n) { return panels[n[0]]; })));
      pickTab(tab);
      tabs[tab].setAttribute('autofocus', '');
      var sh = sheet(L('settings'), body, rd);
      sh.box.classList.add('rd-side', 'rd-setsheet');
    }

    // The site's own top bar (logo, name, language) and its bottom bar stay in view while reading.
    function siteBar(show) {
      if (show) {
        siteParts = [];
        [['.stick .top', siteIn], ['.stick .langs', siteIn], ['.supportbar', footIn]].forEach(function (q) {
          var n = document.querySelector(q[0]);
          if (n && !rd.contains(n)) { siteParts.push([n, n.parentNode, n.nextSibling]); q[1].appendChild(n); }
        });
      } else {
        siteParts.slice().reverse().forEach(function (p) { p[1].insertBefore(p[0], p[2] && p[2].parentNode === p[1] ? p[2] : null); });
        siteParts = [];
      }
    }

    // ---------- read aloud, with the device's own Kannada voice ----------
    var tts = { i: -1, playing: false, voice: null, seq: 0, chunks: [], j: 0, node: null, a: null, ready: false };
    // Recordings made ahead of time play on any device; other stanzas use the device's Kannada voice.
    // audio/index.json: the home page's lines, kept on the site. audio/<work>/index.json: whole works,
    // kept on the Internet Archive ({u: where the files are, r: timings}): files named 0001.mp3 and on,
    // or one file for each part of a long work, with each stanza's place in it.
    var WID = (/\/works\/(kn-\d+)\//i.exec(PATH) || [])[1], recs = null, recUrl = {}, recsReq = null;
    function recsReady() {
      if (recs) return Promise.resolve(recs);
      if (recsReq) return recsReq;
      function soft(p) { return p.then(null, function () { return {}; }); }
      var W = WID ? WID.toUpperCase() : '';
      recsReq = Promise.all([soft(getJSON('/audio/index.json', 1)), W ? soft(getJSON('/audio/' + W + '/index.json', 1)) : {}]).then(function (r) {
        var all = {}, k, home = r[0] || {}, work = r[1] || {};
        if (work.u && work.r) for (k in work.r) {
          all[k] = work.r[k];
          var t = k.split('/')[1], e = work.r[k];
          // a stanza is its own file (0001.mp3), or a stretch of a part's file (f, from o seconds, d long)
          recUrl[k] = e.f ? { u: work.u + e.f, o: e.o, d: e.d } : work.u + ('0000' + t).slice(-Math.max(4, t.length)) + '.mp3';
        }
        for (k in home) { all[k] = home[k]; recUrl[k] = '/audio/' + k + '.mp3?v=' + V; }
        recs = all; return all;
      });
      return recsReq;
    }
    function recKey(b) { return WID && b ? WID.toUpperCase() + '/' + b.id.slice(1) : null; }
    function recOf(b) { var k = recKey(b); return k && recs && recs[k] ? k : null; }
    function workHasRecs() { var p = WID ? WID.toUpperCase() + '/' : '-'; for (var k in recs || {}) if (k.indexOf(p) === 0) return true; return false; }
    var RATES = [0.75, 1, 1.25, 1.5];
    var rate = +get('ck-tts-rate', 1); if (RATES.indexOf(rate) < 0) rate = 1;
    function knVoice() {
      var vs = []; try { vs = speechSynthesis.getVoices() || []; } catch (e) {}
      var kn = vs.filter(function (v) { return /^kn([-_]|$)/i.test(v.lang || ''); });
      return { any: vs.length > 0, v: kn.filter(function (v) { return v['default']; })[0] || kn[0] || null };
    }
    function findVoice(cb) {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return cb(null, 'nospeech');
      var r = knVoice();
      if (r.v || r.any) return cb(r.v, r.v ? null : 'novoice');
      var done = false;
      function fin() { if (done) return; done = true; var x = knVoice(); cb(x.v, x.v ? null : 'novoice'); }
      try { speechSynthesis.addEventListener('voiceschanged', fin); } catch (e) {}
      setTimeout(fin, 1500);
    }
    function clean(t) { return t.replace(/॥\s*[೦-೯0-9]*\s*॥?/g, ' ').replace(/[|“”"]+/g, ' ').replace(/\s+/g, ' ').trim(); }
    // Short pieces: some browsers stop a long utterance part way.
    function chunk(b) {
      var out = [], cur = '';
      b.lines.forEach(function (ln) {
        ln = clean(ln); if (!ln) return;
        if (cur && (cur + ' ' + ln).length > 220) { out.push(cur); cur = ln; } else cur = cur ? cur + ' ' + ln : ln;
        while (cur.length > 260) { var k = cur.lastIndexOf(' ', 220); if (k < 80) k = 220; out.push(cur.slice(0, k)); cur = cur.slice(k).trim(); }
      });
      if (cur) out.push(cur);
      return out;
    }
    function ttsMark(n) {
      if (tts.node && tts.node !== n) tts.node.classList.remove('rd-speak');
      tts.node = n || null; if (n) { n.classList.add('rd-speak'); n.classList.remove('rd-target'); }
    }
    function ttsLabel(b) { return b.h ? b.lines.join(' ') : (b.head ? b.head + ' · ' : '') + L('stanza') + ' ' + num(b.n); }
    function ttsDraw(msg) {
      ttsBar.textContent = '';
      if (msg) {
        ttsBar.classList.add('rd-tts-msg');
        var box = el('div', { 'class': 'rd-tts-note' }, [el('p', { text: L(msg) })]);
        if (msg === 'novoice') ['nv_android', 'nv_desk', 'nv_ios'].forEach(function (k) { box.appendChild(el('p', { text: L(k) })); });
        ttsBar.appendChild(box);
        ttsBar.appendChild(btn(L('close'), { 'class': 'rd-ib', onclick: ttsClose }, [el('span', { 'aria-hidden': 'true', text: '✕' })]));
        return;
      }
      ttsBar.classList.remove('rd-tts-msg');
      var pb = btn(tts.playing ? L('pause') : L('play'), { 'class': 'rd-ib rd-tts-pp', onclick: function () { if (tts.playing) ttsPause(); else ttsPlay(); } }, [el('span', { 'aria-hidden': 'true', text: tts.playing ? '⏸' : '▶' })]);
      var st = el('span', { 'class': 'rd-tts-st', lang: 'kn', 'aria-live': 'off', text: tts.i >= 0 ? ttsLabel(blocks[tts.i]) + (tts.playing ? '' : ' · ' + L('paused')) : L('listen') });
      var sel = el('select', { 'aria-label': L('speed'), 'class': 'rd-tts-sp' });
      RATES.forEach(function (r) { var o = el('option', { value: String(r), text: (EN ? String(r) : num(r)) + '×' }); if (r === rate) o.selected = true; sel.appendChild(o); });
      sel.addEventListener('change', function () { rate = +sel.value; put('ck-tts-rate', rate); if (tts.a) { try { tts.a.playbackRate = rate; } catch (e) {} return; } if (tts.playing) { tts.seq++; try { speechSynthesis.cancel(); } catch (e) {} setTimeout(function () { speakChunk(); }, 60); } });
      ttsBar.appendChild(pb); ttsBar.appendChild(st);
      ttsBar.appendChild(el('label', { 'class': 'rd-tts-sl' }, [el('span', { 'class': 'rd-tts-sw', text: L('speed') }), sel]));
      ttsBar.appendChild(btn(L('close'), { 'class': 'rd-ib', onclick: ttsClose }, [el('span', { 'aria-hidden': 'true', text: '✕' })]));
    }
    function ttsShow(on) {
      var anchor = firstOnPage() && firstOnPage().getAttribute('data-id');
      if (ttsBar.hidden === !on) return;
      ttsBar.hidden = !on; ttsBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      relayout(tts.playing && tts.i >= 0 ? blocks[tts.i].id : anchor);
    }
    function ttsOpen(from) {
      recsReady().then(function () {
        findVoice(function (v, err) {
          tts.voice = v;
          if (err && !workHasRecs()) { ttsDraw(err); ttsShow(true); say(L(err)); return; }
          tts.ready = true;
          ttsShow(true);
          ttsPlay(from);
        });
      });
    }
    function ttsClose() { ttsPause(true); ttsMark(null); tts.i = -1; ttsShow(false); ttsBtn.focus(); }
    function ttsStartIndex() {
      if (tts.i >= 0 && blocks[tts.i].part === partNow) {
        var n = cols.querySelector('[data-id="' + blocks[tts.i].id + '"]');
        if (n && (cfg.layout !== 'pages' || pageOf(n) === page)) return tts.i;
      }
      var f = firstOnPage(); return f ? byId[f.getAttribute('data-id')].i : 0;
    }
    function ttsPlay(from) {
      if (!tts.ready) return ttsOpen(from);
      tts.playing = true;
      var i = typeof from === 'number' ? from : ttsStartIndex();
      ttsBlock(i);
    }
    function ttsPause(quiet) {
      var was = tts.playing; tts.playing = false; tts.seq++;
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
      if (tts.a) { try { tts.a.pause(); } catch (e) {} tts.a = null; }
      if (!quiet && was) ttsDraw();
    }
    function ttsBlock(i) {
      if (i >= blocks.length) { ttsPause(); ttsMark(null); tts.i = -1; ttsDraw(); say(L('t_end')); return; }
      var b = blocks[i];
      tts.i = i; tts.chunks = chunk(b); tts.j = 0;
      if (b.part !== partNow) showPart(b.part, 'start', b.id);
      var n = cols.querySelector('[data-id="' + b.id + '"]');
      ttsMark(n);
      if (n) { if (cfg.layout === 'pages') { var p = pageOf(n); if (p !== page) go(p, true); } else n.scrollIntoView({ block: 'nearest', behavior: reduce() ? 'auto' : 'smooth' }); }
      ttsDraw();
      if (!tts.chunks.length) return ttsBlock(i + 1);
      tts.seq++;
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
      if (tts.a) { try { tts.a.pause(); } catch (e) {} tts.a = null; }
      var rk = recOf(b);
      if (rk) return playRec(rk, b);
      if (!tts.voice) {
        if (b.h) return ttsBlock(i + 1);   // a heading with no recording: go on to the text
        ttsPause(true); ttsDraw();
        var nst = ttsBar.querySelector('.rd-tts-st'); if (nst) nst.textContent = L('norec');
        say(L('norec')); return;
      }
      setTimeout(speakChunk, 30);
    }
    // One audio element for the whole session: once a tap has started it, iPhones let it play the next stanzas too.
    function playRec(key, b) {
      var my = tts.seq;
      if (!tts.el) {
        tts.el = new Audio();
        var next = function () { tts.el.endAt = 0; if (tts.el.my === tts.seq && tts.playing && tts.a) ttsBlock(tts.el.b.i + 1); };
        tts.el.addEventListener('ended', next);
        tts.el.addEventListener('timeupdate', function () { if (tts.el.endAt && tts.el.currentTime >= tts.el.endAt - 0.05) next(); });
        tts.el.addEventListener('loadedmetadata', function () { if (tts.el.seekTo) { tts.el.currentTime = tts.el.seekTo; tts.el.seekTo = 0; } });
        tts.el.addEventListener('error', function () {
          tts.el.cur = '';
          if (tts.el.my !== tts.seq || !tts.a) return;
          ttsPause(true); ttsDraw(); var st = ttsBar.querySelector('.rd-tts-st'); if (st) st.textContent = L('t_err');
        });
      }
      var a = tts.el; a.my = my; a.b = b; tts.a = a;
      var r = recUrl[key] || '/audio/' + key + '.mp3?v=' + V, url = r.u || r, o = r.u ? r.o : 0;
      a.endAt = r.u ? o + r.d : 0;
      if (a.cur !== url || !r.u) { a.cur = url; a.seekTo = o; a.src = url; }
      else if (Math.abs(a.currentTime - o) > 0.5) a.currentTime = o;   // the next stanza of the same file just plays on
      try { a.playbackRate = rate; } catch (e) {}
      var p = a.play(); if (p && p.catch) p.catch(function () { if (my === tts.seq) { ttsPause(true); ttsDraw(); } });
    }
    function speakChunk() {
      if (!tts.playing) return;
      var my = ++tts.seq, b = blocks[tts.i];
      var u = new SpeechSynthesisUtterance(tts.chunks[tts.j] || '');
      u.voice = tts.voice; u.lang = tts.voice.lang || 'kn-IN'; u.rate = rate;
      u.onend = function () {
        if (my !== tts.seq || !tts.playing) return;
        if (++tts.j < tts.chunks.length) speakChunk(); else ttsBlock(b.i + 1);
      };
      u.onerror = function (e) {
        if (my !== tts.seq || (e && (e.error === 'interrupted' || e.error === 'canceled'))) return;
        ttsPause(true); ttsDraw(); var st = ttsBar.querySelector('.rd-tts-st'); if (st) st.textContent = L('t_err');
      };
      tts.u = u;
      speechSynthesis.speak(u);
    }

    function open(id, toc) {
      if (!rd) build();
      siteBar(true);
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
      recsReady();
      if (cfg.metre === 'on' && !window.Chandas) need('chandas', 'Chandas').then(function () {
        if (rd.hidden) return;
        var f = firstOnPage(), a = f && f.getAttribute('data-id');
        render(partNow); relayout(a);
      }, function () {});
    }
    function close(fromPop) {
      if (!rd || rd.hidden) return;
      unpick();
      ttsPause(true); ttsMark(null); tts.i = -1; ttsBar.hidden = true; ttsBtn.setAttribute('aria-pressed', 'false');
      rd.hidden = true; closedAt = Date.now();
      siteBar(false);
      document.documentElement.classList.remove('rd-lock');
      refreshGo();
      if (fromPop !== true && history.state && history.state.rd) { try { history.back(); } catch (e) {} }
      if (opener && opener.focus && document.contains(opener)) opener.focus(); else startBtn.focus();
    }

    // A link to a stanza (#t12) opens the reader there.
    var m = /^#(t\d+)$/.exec(location.hash);
    if (m && byId[m[1]]) open(m[1]);
    window.addEventListener('hashchange', function () { var h = /^#(t\d+)$/.exec(location.hash); if (h && byId[h[1]] && (!rd || rd.hidden) && Date.now() - closedAt > 1000) open(h[1]); });
  }
})();
