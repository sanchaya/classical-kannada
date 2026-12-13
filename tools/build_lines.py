#!/usr/bin/env python3
"""Write js/lines.js: the home page's lines from the classics.
tools/lines-src.json lists [work id, paragraph number, English gloss]; the stanza is copied
exactly from texts/<id>.txt (paragraphs split by blank lines, headings counted), so the
reader's #t<n> anchor points at the same stanza."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def paras(wid):
    s = open(os.path.join(ROOT, 'texts', wid + '.txt'), encoding='utf-8').read().replace('\r\n', '\n').strip()
    return [p for p in re.split(r'\n\s*\n', s) if p.strip()]

out = []
for wid, t, gloss in json.load(open(os.path.join(ROOT, 'tools', 'lines-src.json'), encoding='utf-8')):
    p = paras(wid)[t - 1]
    assert not p.startswith('## '), (wid, t)
    x = '\n'.join(l.strip() for l in p.split('\n'))
    e = {'w': wid, 't': t, 'x': x, 'g': gloss}
    if not re.search(r'[ಀ-೿]', x): e['l'] = 'en'
    out.append(e)
tpl = open(os.path.join(ROOT, 'tools', 'lines.template.js'), encoding='utf-8').read()
js = tpl.replace('__LINES__', json.dumps(out, ensure_ascii=False, separators=(',', ':')))
open(os.path.join(ROOT, 'js', 'lines.js'), 'w', encoding='utf-8').write(js)
print('lines', len(out), 'bytes', len(js.encode('utf-8')))
