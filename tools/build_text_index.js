#!/usr/bin/env node
/* Builds the full-text search index from texts/<ID>.txt.
   Writes texts/idx/meta.json, texts/idx/<shard>.json (words) and texts/c/<ID>-<k>.json (paragraphs for snippets).
   Run after adding or changing a text: node tools/build_text_index.js */
'use strict';
var fs = require('fs'), path = require('path');
var ROOT = path.join(__dirname, '..');
var KS = require(path.join(ROOT, 'js', 'search.js'));

var CHUNK = 40;          // paragraphs per snippet file
var src = fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8');
var DATA = JSON.parse(src.slice(src.indexOf('=') + 1).trim().replace(/;$/, ''));
var title = {};
DATA.rows.forEach(function (r) { title[r.id] = r.title_kannada || r.title_roman; });

function paras(txt) {
  return txt.replace(/\r\n/g, '\n').trim().split(/\n\s*\n/).filter(function (p) { return p.trim(); });
}
function words(p) {
  return p.replace(/^## /, '').split(/[\s।॥|.,;:!?()"'“”‘’\[\]\-–—…॥೦-೯0-9]+/).filter(Boolean);
}

var tdir = path.join(ROOT, 'texts'), idir = path.join(tdir, 'idx'), cdir = path.join(tdir, 'c');
[idir, cdir].forEach(function (d) {
  fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
});

var files = fs.readdirSync(tdir).filter(function (f) { return /^KN-\d{4}\.txt$/.test(f); }).sort();
var works = [], post = {};   // post[key] = { w: [p, p, ...] }
files.forEach(function (f, wi) {
  var id = f.slice(0, -4), ps = paras(fs.readFileSync(path.join(tdir, f), 'utf8'));
  works.push([id, title[id] || id, ps.length]);
  for (var k = 0; k * CHUNK < ps.length; k++) {
    fs.writeFileSync(path.join(cdir, id + '-' + k + '.json'), JSON.stringify(ps.slice(k * CHUNK, (k + 1) * CHUNK)));
  }
  ps.forEach(function (p, pi) {
    var seen = {};
    words(p).forEach(function (t) {
      var key = KS.loose(t).replace(/\s+/g, '');
      if (key.length < 2 || seen[key]) return;
      seen[key] = 1;
      var e = post[key] || (post[key] = {});
      (e[wi] || (e[wi] = [])).push(pi);
    });
  });
});

// Shard by the first two letters of the loose spelling.
var shards = {};
Object.keys(post).forEach(function (key) {
  var s = key.slice(0, 2);
  var parts = Object.keys(post[key]).map(function (wi) {
    var prev = 0;
    return wi + ':' + post[key][wi].map(function (p) { var d = p - prev; prev = p; return d.toString(36); }).join(',');
  });
  (shards[s] || (shards[s] = {}))[key] = parts.join(' ');
});
var total = 0;
Object.keys(shards).forEach(function (s) {
  var j = JSON.stringify(shards[s]); total += j.length;
  fs.writeFileSync(path.join(idir, s + '.json'), j);
});
// Every word once, for finding a word inside a compound (loaded only when a search needs it).
var all = Object.keys(post).sort().join(' ');
fs.writeFileSync(path.join(idir, 'words.json'), JSON.stringify(all));
fs.writeFileSync(path.join(idir, 'meta.json'), JSON.stringify({ chunk: CHUNK, works: works, shards: Object.keys(shards).sort() }));
console.log(works.length + ' texts, ' + Object.keys(post).length + ' words, ' + Object.keys(shards).length + ' shards, ' + (total / 1e6).toFixed(1) + ' MB index');
