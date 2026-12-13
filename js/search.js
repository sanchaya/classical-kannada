/* Kannada-aware search: Kannada script or Latin transliteration, with small typos allowed. */
(function (root) {
  'use strict';

  var V = { 'ಅ': 'a', 'ಆ': 'aa', 'ಇ': 'i', 'ಈ': 'ii', 'ಉ': 'u', 'ಊ': 'uu', 'ಋ': 'ri', 'ೠ': 'rii',
    'ಎ': 'e', 'ಏ': 'ee', 'ಐ': 'ai', 'ಒ': 'o', 'ಓ': 'oo', 'ಔ': 'au' };
  var M = { 'ಾ': 'aa', 'ಿ': 'i', 'ೀ': 'ii', 'ು': 'u', 'ೂ': 'uu', 'ೃ': 'ri', 'ೄ': 'rii',
    'ೆ': 'e', 'ೇ': 'ee', 'ೈ': 'ai', 'ೊ': 'o', 'ೋ': 'oo', 'ೌ': 'au' };
  var C = { 'ಕ': 'k', 'ಖ': 'kh', 'ಗ': 'g', 'ಘ': 'gh', 'ಙ': 'n', 'ಚ': 'c', 'ಛ': 'ch', 'ಜ': 'j', 'ಝ': 'jh', 'ಞ': 'n',
    'ಟ': 't', 'ಠ': 'th', 'ಡ': 'd', 'ಢ': 'dh', 'ಣ': 'n', 'ತ': 't', 'ಥ': 'th', 'ದ': 'd', 'ಧ': 'dh', 'ನ': 'n',
    'ಪ': 'p', 'ಫ': 'ph', 'ಬ': 'b', 'ಭ': 'bh', 'ಮ': 'm', 'ಯ': 'y', 'ರ': 'r', 'ಱ': 'r', 'ಲ': 'l', 'ವ': 'v',
    'ಶ': 'sh', 'ಷ': 'sh', 'ಸ': 's', 'ಹ': 'h', 'ಳ': 'l', 'ೞ': 'l' };
  var DIG = '೦೧೨೩೪೫೬೭೮೯';

  // Kannada script and invisible joiners, normalised for direct matching.
  function kn(s) {
    return String(s || '').normalize('NFC').replace(/[​-‍಼]/g, '')
      .replace(/ಱ/g, 'ರ').replace(/ೞ/g, 'ಳ').toLowerCase();
  }

  // Kannada to plain Latin letters.
  function toLatin(s) {
    s = kn(s);
    var out = '', i, ch, nx;
    for (i = 0; i < s.length; i++) {
      ch = s[i];
      if (C[ch]) {
        out += C[ch]; nx = s[i + 1];
        if (nx === '್') { i++; }
        else if (M[nx]) { out += M[nx]; i++; }
        else { out += 'a'; }
      } else if (V[ch]) out += V[ch];
      else if (M[ch]) out += M[ch];
      else if (ch === 'ಂ') out += 'n';
      else if (ch === 'ಃ') out += 'h';
      else if (DIG.indexOf(ch) >= 0) out += DIG.indexOf(ch);
      else out += ch;
    }
    return out;
  }

  // Latin letters with case, marks and aspiration flattened; doubled letters kept.
  function plain(s) {
    s = toLatin(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    return s.replace(/x/g, 'ks').replace(/q/g, 'k').replace(/w/g, 'v').replace(/z/g, 'j').replace(/f/g, 'p')
      .replace(/([kgcjtdpbs])h/g, '$1')
      .replace(/m(?=[pb])/g, 'n')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  // One loose spelling for every way of writing a word in Latin letters: doubled letters merged too.
  function loose(s) { return plain(s).replace(/([a-z])\1/g, '$1'); }

  // Edit distance where swapping two neighbouring letters counts as one edit.
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var d = [], i, j, best;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      best = i;
      for (j = 1; j <= b.length; j++) {
        var c = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        if (d[i][j] < best) best = d[i][j];
      }
      if (best > max) return max + 1;
    }
    return d[a.length][b.length];
  }

  // fields: [{text, weight}]
  function prepare(fields) {
    return fields.map(function (f) {
      var l = loose(f.text), p = plain(f.text);
      return { w: f.weight, kn: kn(f.text), toks: l.split(' '), ptoks: p.split(' ') };
    });
  }

  var KN = /[\u0c80-\u0cff]/;

  function termScore(term, prep) {
    var tk = kn(term), tl = loose(term), tp = plain(term), best = 0;
    if (!tl && !tk) return 1;
    var isKn = KN.test(tk);
    var allow = tl.length >= 8 ? 2 : tl.length >= 5 ? 1 : 0;
    prep.forEach(function (f) {
      var s = 0, i, t, dist;
      if (isKn && f.kn.indexOf(tk) >= 0) s = 3;
      else {
        for (i = 0; i < f.toks.length; i++) {
          t = f.toks[i];
          if (t.indexOf(tl) === 0) { s = Math.max(s, t === tl ? 3 : 2.5); }
          else if (tp.length >= 4 && f.ptoks[i] && f.ptoks[i].indexOf(tp) > 0) { s = Math.max(s, tp.length >= 6 ? 1.8 : 1.2); }
          else if (allow) {
            dist = Math.min(lev(tl, t.slice(0, tl.length), allow), lev(tl, t, allow));
            if (dist <= allow) s = Math.max(s, 1.6 - 0.4 * dist);
          }
        }
      }
      if (s * f.w > best) best = s * f.w;
    });
    return best;
  }

  // Every term must match somewhere. Returns 0 for no match.
  function score(query, prep) {
    var terms = String(query || '').trim().split(/[\s\-\u2013,;/]+/).filter(Boolean), total = 0;
    for (var i = 0; i < terms.length; i++) {
      var s = termScore(terms[i], prep);
      if (!s) return 0;
      total += s;
    }
    return terms.length ? total : 1;
  }

  var api = { kn: kn, toLatin: toLatin, plain: plain, loose: loose, prepare: prepare, score: score };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KS = api;
})(this);
