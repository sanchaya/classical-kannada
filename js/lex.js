/* Word lookup in Kittel's Kannada-English dictionary (1894).
   The same code finds the headword for a word when the data is built and
   when a reader taps a word, so both always agree. */
(function (root) {
  'use strict';
  var VIR = '್';
  function isCons(c) { var x = c ? c.charCodeAt(0) : 0; return (x >= 0x0C95 && x <= 0x0CB9) || x === 0x0CDE; }
  function isSign(c) { var x = c ? c.charCodeAt(0) : 0; return (x >= 0x0CBE && x <= 0x0CCC) || x === 0x0CE2 || x === 0x0CE3; }

  /* One spelling for matching: Kittel writes a nasal before a stop as a
     letter with virama (ಎಮ್ಬನ್ತೆ) where the texts use anusvara (ಎಂಬಂತೆ),
     and ಱ, ೞ are matched as ರ, ಳ (his copy often lost them). */
  function anus(w) {
    return w.replace(/[\u200C\u200D]/g, '')
      .replace(/[\u0C99\u0C9E\u0CA3\u0CA8\u0CAE]\u0CCD(?=[\u0C95-\u0CAD])/g, function (m, i, s) {
        return s[i + 2] === m[0] ? m : '\u0C82';
      });
  }
  function norm(w) { return anus(w).replace(/\u0CB1/g, '\u0CB0').replace(/\u0CDE/g, '\u0CB3'); }

  // aksharas: a consonant cluster with its vowel sign and anusvara
  function aksharas(w) {
    var out = [], i = 0;
    while (i < w.length) {
      var j = i + 1;
      if (isCons(w[i])) {
        while (w[j] === VIR && isCons(w[j + 1])) j += 2;
        if (w[j] === VIR) j++;
        else if (isSign(w[j])) j++;
      }
      while (w[j] === 'ಂ' || w[j] === 'ಃ') j++;
      out.push(w.slice(i, j)); i = j;
    }
    return out;
  }

  // ways the base of a word may be written once an ending is taken off
  function forms(r) {
    var out = [r], last = r[r.length - 1];
    if (last === 'ಂ') { var b = r.slice(0, -1); out.push(b, b + 'ಮ್', b + 'ು'); }
    else if (isSign(last)) { var c = r.slice(0, -1); out.push(c, c + 'ು', c + VIR, c + 'ೆ'); }
    else if (last === VIR) { out.push(r.slice(0, -1) + 'ು', r.slice(0, -1)); }
    else if (isCons(last)) { out.push(r + 'ು', r + VIR, r + 'ೆ'); }
    return out;
  }

  /* The forms to try for a word, longest first: the word itself, then the
     word with up to five aksharas of ending taken off, never leaving fewer
     than two aksharas. A long compound may so be found by its first part. */
  function candidates(word) {
    var w = norm(word), A = aksharas(w), n = A.length, out = [], seen = {};
    for (var k = 0; k <= 5 && n - k >= Math.min(2, n); k++) {
      forms(A.slice(0, n - k).join('')).forEach(function (f) {
        if (f && !seen[f]) { seen[f] = 1; out.push(f); }
      });
    }
    return out;
  }

  // the letters of a word as written in a text, without punctuation
  function clean(t) { return t.replace(/[^ಀ-೿‌‍]/g, ''); }

  /* Find a word: has(key) says whether the dictionary has that headword.
     Returns {key, exact} or null. */
  function find(word, has) {
    var c = candidates(clean(word));
    for (var i = 0; i < c.length; i++) if (has(c[i])) return { key: c[i], exact: i === 0 };
    return null;
  }

  // which file of entries holds a headword
  function shard(key, n) {
    var h = 0;
    for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    return h % n;
  }

  var api = { anus: anus, norm: norm, aksharas: aksharas, candidates: candidates, clean: clean, find: find, shard: shard };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Lex = api;
})(this);
