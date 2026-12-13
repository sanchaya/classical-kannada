/* Kannada prosody: splits a stanza into syllables, marks each one laghu or
   guru, and names the metre when the pattern fits one clearly. */
(function (root) {
  'use strict';
  var VIR = '್', ANU = 'ಂ', VIS = 'ಃ';
  var isCons = function (c) { var x = c.charCodeAt(0); return (x >= 0x0C95 && x <= 0x0CB9) || x === 0x0CDE; };
  var isIndepV = function (c) { var x = c.charCodeAt(0); return (x >= 0x0C85 && x <= 0x0C94) || x === 0x0CE0 || x === 0x0CE1; };
  var isMatra = function (c) { var x = c.charCodeAt(0); return (x >= 0x0CBE && x <= 0x0CCC) || x === 0x0CE2 || x === 0x0CE3; };
  var LONG_M = { 'ಾ': 1, 'ೀ': 1, 'ೂ': 1, 'ೄ': 1, 'ೇ': 1, 'ೈ': 1, 'ೋ': 1, 'ೌ': 1 };
  var LONG_V = { 'ಆ': 1, 'ಈ': 1, 'ಊ': 1, 'ಏ': 1, 'ಐ': 1, 'ಓ': 1, 'ಔ': 1, 'ೠ': 1 };

  /* Split one line into syllables. Each: {t: text, lead: starts with a cluster,
     long: long vowel, heavy: closed by anusvara, visarga or a final consonant}.
     Spaces stay with the syllable before them so the line can be redrawn whole. */
  function sylls(line) {
    var out = [], i = 0, n = line.length, cur = null;
    function push(s) { out.push(s); cur = s; }
    while (i < n) {
      var c = line[i];
      if (isCons(c)) {
        var j = i, k = 0;
        while (j + 1 < n && line[j + 1] === VIR && j + 2 < n && isCons(line[j + 2])) { j += 2; k++; }
        // a consonant with virama and nothing after it closes the syllable before
        if (j + 1 < n && line[j + 1] === VIR && !(j + 2 < n && isCons(line[j + 2]))) {
          var tail = line.slice(i, j + 2);
          if (cur) { cur.t += tail; cur.heavy = true; } else push({ t: tail, lead: false, long: false, heavy: true, bare: true });
          i = j + 2; continue;
        }
        var s = { t: line.slice(i, j + 1), lead: k > 0, long: false, heavy: false };
        i = j + 1;
        if (i < n && isMatra(line[i])) { if (LONG_M[line[i]]) s.long = true; s.t += line[i]; i++; }
        if (i < n && line[i] === 'ಃ') {}
        while (i < n && (line[i] === ANU || line[i] === VIS || line[i] === 'ೱ' || line[i] === 'ೲ')) { s.heavy = true; s.t += line[i]; i++; }
        push(s); continue;
      }
      if (isIndepV(c)) {
        var v = { t: c, lead: false, long: !!LONG_V[c], heavy: false };
        i++;
        while (i < n && (line[i] === ANU || line[i] === VIS)) { v.heavy = true; v.t += line[i]; i++; }
        push(v); continue;
      }
      // anything else (spaces, marks, digits) rides on the syllable before
      if (cur) cur.t += c; else push({ t: c, skip: true });
      i++;
    }
    return out;
  }

  /* Weigh a stanza: lines -> arrays of syllables with w = 'L' or 'G'.
     A cluster at the start of the next syllable, even on the next line, makes
     the syllable before it heavy. */
  function weigh(lines) {
    var L = lines.map(function (l) { return sylls(l); });
    var flat = [];
    L.forEach(function (a) { a.forEach(function (s) { if (!s.skip && !s.bare) flat.push(s); }); });
    for (var i = 0; i < flat.length; i++) {
      var s = flat[i], nx = flat[i + 1];
      s.w = (s.long || s.heavy || (nx && nx.lead)) ? 'G' : 'L';
    }
    return { all: L, real: L.map(function (a) { return a.filter(function (s) { return !s.skip && !s.bare; }); }) };
  }

  function pat(a) { return a.map(function (s) { return s.w; }).join(''); }
  function matras(p, lastGuru) {
    var m = 0; for (var i = 0; i < p.length; i++) m += (p[i] === 'G' || (lastGuru && i === p.length - 1)) ? 2 : 1;
    return m;
  }

  var VRITTA = [
    ['utpalamale', 'ಉತ್ಪಲಮಾಲೆ', 'Utpalamale', 'GLLGLGLLLGLLGLLGLGLG'],
    ['champakamale', 'ಚಂಪಕಮಾಲೆ', 'Champakamale', 'LLLLGLGLLLGLLGLLGLGLG'],
    ['mattebha', 'ಮತ್ತೇಭವಿಕ್ರೀಡಿತ', 'Mattebhavikridita', 'LLGGLLGLGLLLGGGLGGLG'],
    ['shardula', 'ಶಾರ್ದೂಲವಿಕ್ರೀಡಿತ', 'Shardulavikridita', 'GGGLLGLGLLLGGGLGGLG'],
    ['sragdhare', 'ಸ್ರಗ್ಧರೆ', 'Sragdhare', 'GGGGLGGLLLLLLGGLGGLGG'],
    ['mahasragdhare', 'ಮಹಾಸ್ರಗ್ಧರೆ', 'Mahasragdhare', 'LLGGGLGGLLLLLLGGLGGLGG'],
    ['vasantatilaka', 'ವಸಂತತಿಲಕ', 'Vasantatilaka', 'GGLGLLLGLLGLGG'],
    ['malini', 'ಮಾಲಿನಿ', 'Malini', 'LLLLLLGGGLGGLGG'],
    ['mandakranta', 'ಮಂದಾಕ್ರಾಂತ', 'Mandakranta', 'GGGGLLLLLGGLGGLGG'],
    ['shikharini', 'ಶಿಖರಿಣಿ', 'Shikharini', 'LGGGGGLLLLLGGLLLG'],
    ['prithvi', 'ಪೃಥ್ವೀ', 'Prithvi', 'LGLLLGLGLLLGLGGLG']
  ];
  var SHAT = { 8: ['shara', 'ಶರ ಷಟ್ಪದಿ', 'Shara shatpadi'], 10: ['kusuma', 'ಕುಸುಮ ಷಟ್ಪದಿ', 'Kusuma shatpadi'], 12: ['bhoga', 'ಭೋಗ ಷಟ್ಪದಿ', 'Bhoga shatpadi'], 14: ['bhamini', 'ಭಾಮಿನೀ ಷಟ್ಪದಿ', 'Bhamini shatpadi'], 16: ['parivardhini', 'ಪರಿವರ್ಧಿನೀ ಷಟ್ಪದಿ', 'Parivardhini shatpadi'], 20: ['vardhaka', 'ವಾರ್ಧಕ ಷಟ್ಪದಿ', 'Vardhaka shatpadi'] };
  var RAGALE = { 12: ['utsaha', 'ಉತ್ಸಾಹ ರಗಳೆ', 'Utsaha ragale'], 16: ['mandanila', 'ಮಂದಾನಿಲ ರಗಳೆ', 'Mandanila ragale'], 20: ['lalita', 'ಲಲಿತ ರಗಳೆ', 'Lalita ragale'] };

  // same pattern, last syllable free, at most `slack` other differences
  function near(p, want, slack) {
    if (p.length !== want.length) return false;
    var d = 0;
    for (var i = 0; i < want.length - 1; i++) if (p[i] !== want[i] && ++d > slack) return false;
    return true;
  }
  function mOk(p, want) { return matras(p, false) === want || matras(p, true) === want; }

  // one line may lose or gain a syllable (a misprint): edit distance 1, last syllable free
  function near1(p, want) {
    if (near(p, want, 1)) return true;
    var a = p.slice(0, -1), b = want.slice(0, -1);
    if (Math.abs(a.length - b.length) !== 1) return false;
    var lo = a.length < b.length ? a : b, hi = a.length < b.length ? b : a;
    for (var i = 0; i < hi.length; i++) if (hi.slice(0, i) + hi.slice(i + 1) === lo) return true;
    return false;
  }
  // every line fits its matra count; at most one line may be off by one
  function fitsAll(P, want) {
    var off = 0;
    for (var i = 0; i < P.length; i++) {
      if (mOk(P[i], want[i])) continue;
      if (++off > 1) return false;
      if (!(mOk(P[i], want[i] + 1) || mOk(P[i], want[i] - 1))) return false;
    }
    return true;
  }

  /* Name the metre, or null. Every line has to fit. A misprint is allowed in
     one line only, and only if the other lines are exact. */
  function identify(P) {
    var n = P.length;
    // half a vritta stanza (the rest on the next page of the source)
    if (n === 2) {
      for (var h = 0; h < VRITTA.length; h++) {
        var hw = VRITTA[h][3];
        if ((near(P[0], hw, 0) && near1(P[1], hw)) || (near1(P[0], hw) && near(P[1], hw, 0))) return VRITTA[h];
      }
    }
    if (n === 4) {
      for (var v = 0; v < VRITTA.length; v++) {
        var w = VRITTA[v][3], exact = 0, ok = true;
        for (var i = 0; i < 4 && ok; i++) {
          if (near(P[i], w, 0)) exact++; else if (!near1(P[i], w)) ok = false;
        }
        if (ok && exact >= 3) return VRITTA[v];
      }
      if (fitsAll(P, [12, 20, 12, 20])) return ['kanda', 'ಕಂದ', 'Kanda'];
    }
    if (n === 6) {
      for (var x in SHAT) {
        x = +x; var l = x * 1.5 + 2;
        if (fitsAll(P, [x, x, l, x, x, l])) return SHAT[x];
      }
    }
    if (n >= 4 && n % 2 === 0) {
      for (var r in RAGALE) {
        r = +r;
        if (P.every(function (p) { return mOk(p, r); })) return RAGALE[r];
      }
    }
    return null;
  }

  // a line with no letters (a verse number), a label such as "ಸೂತ್ರಂ ೧",
  // or a citation in brackets takes no part in the metre
  function isAside(l) {
    var t = l.trim();
    return !/[\u0C85-\u0CB9\u0CDE\u0CE0\u0CE1]/.test(t) || /^\(.*\)$/.test(t) || /^\[.*\]$/.test(t) ||
      /^(ಸೂತ್ರ|ವೃತ್ತ|ಕಂದ|ಗದ್ಯ|ವಚನ|ಪದ್ಯ)[ಂಮ್]?\s*[೦-೯0-9]*\s*[।॥|.:]*\s*$/.test(t);
  }

  /* Analyse one stanza (array of lines). Returns rows of syllables for every
     line (asides get none), the weight patterns, the metre or null, and
     show: whether marks are worth drawing at all (not for prose). */
  function analyse(lines) {
    var idx = [], ls = [];
    lines.forEach(function (l, i) { if (!isAside(l)) { idx.push(i); ls.push(l); } });
    if (!ls.length) return null;
    var W = weigh(ls), P = W.real.map(pat);
    if (P.some(function (p) { return p.length > 34 || p.length < 2; })) return null;
    var m = ls.length >= 2 ? identify(P) : null;
    // prose runs on to a dash; a line too long for verse is prose too
    var prose = /[—–-]\s*$/.test(ls[ls.length - 1]) || P.some(function (p) { return p.length > 26; });
    var show = !!m || (ls.length >= 2 && !prose);
    var rows = lines.map(function () { return null; });
    idx.forEach(function (li, k) { rows[li] = W.all[k]; });
    return { rows: rows, pats: P, metre: m ? { id: m[0], kn: m[1], en: m[2] } : null, show: show };
  }


  var api = { sylls: sylls, weigh: weigh, analyse: analyse, identify: identify, matras: matras };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Chandas = api;
})(this);
