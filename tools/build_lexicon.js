#!/usr/bin/env node
/* Builds the word-meaning data for the reader from Kittel's dictionary.
   node tools/build_lexicon.js path/to/kittel.babylon
   Keeps only the headwords that some word in texts/KN-*.txt reaches, and
   writes texts/lex/keys.json (those headwords) and texts/lex/<n>.json. */
'use strict';
const fs = require('fs'), path = require('path');
const Lex = require('../js/lex.js');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'texts', 'lex'), N = 64;
const src = process.argv[2];
if (!src) { console.error('usage: build_lexicon.js kittel.babylon'); process.exit(1); }

/* This digital copy wrote ೆ as ೈ and ೊ as ೌ in many entries (nearly all
   from ನ on). Each entry also gives Kittel's own romanization, so a headword
   is set right wherever its vowels line up with the romanization. */
const E_SIGNS = /[ೆೈಎಐ]/g, O_SIGNS = /[ೊೌಒಔ]/g;
function fixHead(hw, roman) {
  const r = roman.replace(/[^a-zāīūṛēō]/g, ' ');
  const ev = (r.match(/ai|e(?!\u0304)/g) || []), ov = (r.match(/au|o/g) || []);
  const he = hw.match(E_SIGNS) || [], ho = hw.match(O_SIGNS) || [];
  let out = hw;
  if (he.length === ev.length) { let n = 0; out = out.replace(E_SIGNS, c => { const v = ev[n++]; return c === 'ೈ' && v === 'e' ? 'ೆ' : c === 'ಐ' && v === 'e' ? 'ಎ' : c; }); }
  if (ho.length === ov.length) { let n = 0; out = out.replace(O_SIGNS, c => { const v = ov[n++]; return c === 'ೌ' && v === 'o' ? 'ೊ' : c === 'ಔ' && v === 'o' ? 'ಒ' : c; }); }
  return out;
}

// entries: headword line(s joined by |), then the meaning on a line starting with a space
const lines = fs.readFileSync(src, 'utf8').split('\n');
const raw = [];
let total = 0, lost = 0, fixed = 0;
for (let i = 0; i < lines.length; i++) {
  const head = lines[i].trim(), def = lines[i + 1];
  if (!head || head.startsWith('#') || def === undefined || !def.startsWith(' ')) continue;
  i++;
  total++;
  let text = def.trim().replace(/&?e?mdash;/g, '\u2014');
  if (text.includes('/?/')) lost++;
  const first = head.split('|')[0];
  if (text.startsWith(first + ' ')) text = text.slice(first.length + 1);
  const roman = (text.match(/^(\S+)/) || ['', ''])[1];
  const heads = head.split('|').map(h => fixHead(h, roman));
  if (heads[0] !== first) fixed++;
  raw.push({ heads, text, line: i });
}
// the same slip in the Kannada of the meanings: change a word only where the
// corrected spelling is a headword and the one printed is not
const known = new Set();
raw.forEach(e => e.heads.forEach(h => known.add(Lex.norm(h))));
let textFixed = 0;
raw.forEach(e => {
  e.text = e.text.replace(/[\u0C80-\u0CFF]+/g, w => {
    if (!/[ೈೌ]/.test(w) || known.has(Lex.norm(w))) return w;
    const c = w.replace(/ೈ/g, 'ೆ').replace(/ೌ/g, 'ೊ');
    if (known.has(Lex.norm(c))) { textFixed++; return c; }
    return w;
  });
});
const dict = new Map();
for (const { heads, text } of raw) {
  const hw = heads[0];
  if (heads.every(h => /^-|-$|\s/.test(h))) continue;  // endings and phrases are not looked up
  for (const k0 of new Set(heads.filter(h => !/^-|-$|\s/.test(h)))) {
    const k = Lex.norm(Lex.clean(k0));
    if (!k) continue;
    if (!dict.has(k)) dict.set(k, []);
    const list = dict.get(k);
    if (!list.some(e => e[1] === text)) list.push([hw, text]);
  }
}

// every word of the texts
const words = new Set();
for (const f of fs.readdirSync(path.join(ROOT, 'texts')).filter(x => /^KN-\d+\.txt$/.test(x))) {
  for (const t of fs.readFileSync(path.join(ROOT, 'texts', f), 'utf8').split(/\s+/)) {
    const w = Lex.clean(t);
    if (w) words.add(w);
  }
}
const used = new Set();
let exact = 0, stem = 0, none = 0;
for (const w of words) {
  const r = Lex.find(w, k => dict.has(k));
  if (!r) { none++; continue; }
  used.add(r.key);
  if (r.exact) exact++; else stem++;
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const keys = [...used].sort();
const shards = Array.from({ length: N }, () => ({}));
let usedLost = 0;
for (const k of keys) {
  const e = dict.get(k);
  if (e.some(x => x[1].includes('/?/'))) usedLost++;
  shards[Lex.shard(k, N)][k] = e;
}
fs.writeFileSync(path.join(OUT, 'keys.json'), JSON.stringify({ n: N, keys }));
shards.forEach((s, i) => fs.writeFileSync(path.join(OUT, i + '.json'), JSON.stringify(s)));
console.log(JSON.stringify({ entries: total, meaningsWithLostLetter: lost, headwordsFixed: fixed, wordsInMeaningsFixed: textFixed, headwords: dict.size, words: words.size,
  exact, stem, none, keptHeadwords: keys.length, keptWithLostLetter: usedLost }));
