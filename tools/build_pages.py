#!/usr/bin/env python3
"""Build one static page per work, the works list, sitemap.xml and sw.js.

Usage: python3 tools/build_pages.py        (run from the repo root, after build_data.py)

Reads js/data.js. If texts/<ID>.txt exists (for example texts/KN-0046.txt),
its text goes on that work's page: UTF-8 plain text, stanzas or paragraphs
separated by a blank line, lines kept as written.
Writes works/<id-lowercase>/index.html, works/index.html, sitemap.xml, sw.js.
"""
import datetime, html, json, os, re, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://classicalkannada.org'
SUPPORT = 'https://sanchaya.org/support-us/'
NAME = 'ಅಭಿಜಾತ ಕನ್ನಡ ಸಂಚಯ'
TODAY = datetime.date.today().isoformat()
e = lambda s: html.escape(s or '', quote=True)


def load():
    s = open(os.path.join(ROOT, 'js', 'data.js'), encoding='utf-8').read()
    return json.loads(s[s.index('=') + 1:].rstrip().rstrip(';'))


def version():
    m = re.search(r'\?v=(\d+)', open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read())
    return m.group(1)


def slug(wid):
    return wid.lower()


def head(title, desc, path, v, ld=None, kind='website'):
    url = SITE + path
    out = ['<!doctype html>', '<html lang="kn">', '<head>', '<meta charset="utf-8">',
           '<meta name="viewport" content="width=device-width, initial-scale=1">',
           '<title>%s</title>' % e(title), '<meta name="description" content="%s">' % e(desc),
           '<link rel="canonical" href="%s">' % url,
           '<meta property="og:type" content="%s">' % kind, '<meta property="og:site_name" content="%s">' % NAME,
           '<meta property="og:title" content="%s">' % e(title), '<meta property="og:description" content="%s">' % e(desc),
           '<meta property="og:url" content="%s">' % url, '<meta property="og:image" content="%s/img/logo.png">' % SITE,
           '<meta name="twitter:card" content="summary">',
           '<meta name="theme-color" content="#fbf9f5">', '<link rel="manifest" href="/manifest.webmanifest">',
           '<link rel="icon" type="image/png" sizes="32x32" href="/img/ico/favicon-32x32.png">',
           '<link rel="apple-touch-icon" href="/img/ico/android-chrome-192x192.png">']
    for c in ('fonts', 'portal', 'site', 'page'):
        out.append('<link rel="stylesheet" href="/css/%s.css?v=%s">' % (c, v))
    if ld:
        out.append('<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False))
    out += ['</head>', '<body class="page">', '<a class="skip" href="#main">ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ</a>']
    return out


def topbar(cur):
    tabs = [('/#home', 'home', 'ಮುಖಪುಟ'), ('/#timeline', 'timeline', 'ಕಾಲರೇಖೆ'), ('/#map', 'map', 'ನಕ್ಷೆ'), ('/works/', 'works', 'ಕೃತಿಗಳು')]
    nav = ''.join('<a href="%s"%s>%s</a>' % (h, ' aria-current="page"' if k == cur else '', t) for h, k, t in tabs)
    return ['<div class="stick"><div class="stick-in"><header class="top"><div class="brand">'
            '<a class="logo" href="/" aria-label="ಮುಖಪುಟ"><img src="/img/logo.png" alt="ಸಂಚಯ" height="40"></a>'
            '<a class="projname" href="/">%s</a></div></header>' % NAME,
            '<nav class="tabs" aria-label="ವಿಭಾಗಗಳು">%s</nav></div></div>' % nav]


def foot(v):
    return ['<footer>',
            '<p class="about">ಅಭಿಜಾತ ಕನ್ನಡ ಅಥವಾ ಶಾಸ್ತ್ರೀಯ ಕನ್ನಡ ಸಾಹಿತ್ಯದ ಮುಖ್ಯ ಕೃತಿಗಳ ತಾಣ. Abhijata Kannada, also called Shastriya Kannada: the core portal of classical Kannada literary works.</p>',
            '<p class="credit">ಪರಿಕಲ್ಪನೆ ಮತ್ತು ಅಭಿವೃದ್ಧಿ / Ideation and development: Omshivaprakash H L</p>',
            '<p class="credit">ಪರವಾನಗಿ / License: <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener license">CC BY-SA 4.0</a></p>',
            '<p class="credit orglinks"><a href="https://sanchaya.org" target="_blank" rel="noopener">ಕನ್ನಡ ಸಂಚಯ</a> · <a href="https://sanchifoundation.org" target="_blank" rel="noopener">Sanchi Foundation</a></p>',
            '</footer>',
            supportbar(),
            '<script src="/js/pwa.js?v=%s"></script>' % v, '</body>', '</html>', '']


def supportbar():
    return ('<div class="supportbar" role="complementary" aria-label="ಬೆಂಬಲ">'
            '<span class="sb-msg">ಇದು ಸಮುದಾಯದ ಪ್ರಯತ್ನ. ನಿಮಗೆ ಸರಿ ಎನಿಸುವ ಯಾವುದೇ ರೀತಿಯಲ್ಲಿ ಬೆಂಬಲಿಸಿ.</span>'
            '<a class="sb-go" href="%s" target="_blank" rel="noopener">ಬೆಂಬಲಿಸಿ</a>'
            '<button type="button" class="sb-install" hidden>ಆ್ಯಪ್ ಆಗಿ ಸೇರಿಸಿ</button></div>' % SUPPORT)


def text_block(wid):
    p = os.path.join(ROOT, 'texts', wid + '.txt')
    if not os.path.exists(p):
        return []
    raw = open(p, encoding='utf-8').read().replace('\r\n', '\n').strip()
    paras = [x for x in re.split(r'\n\s*\n', raw) if x.strip()]
    body = ''.join('<p>%s</p>' % '<br>'.join(e(l) for l in x.split('\n')) for x in paras)
    return ['<section class="wtext" id="text" lang="kn"><h2>ಪಠ್ಯ</h2>%s</section>' % body]


def main():
    d = load(); v = version()
    cfg, rows, pl = d['cfg'], d['rows'], d['places']
    per = {p['value']: p for p in cfg['periods']}
    types = cfg.get('types', {})
    out_dir = os.path.join(ROOT, 'works')
    if os.path.isdir(out_dir):
        shutil.rmtree(out_dir)
    os.makedirs(out_dir)
    by_author, by_period = {}, {}
    for w in rows:
        if w['author_or_attribution']:
            by_author.setdefault(w['author_or_attribution'], []).append(w)
        by_period.setdefault(w['period'], []).append(w)
    title = lambda w: w['title_kannada'] or w['title_roman']
    link = lambda w: '<a href="/works/%s/">%s</a>' % (slug(w['id']), e(title(w)))

    for w in rows:
        p = per.get(w['period'], {'kn': w['period'], 'color': '#777'})
        kind = types.get(w['record_type'], w['record_type'])
        t = title(w)
        full = t + (' (%s)' % w['title_roman'] if w['title_roman'] and w['title_roman'] != t else '')
        bits = [x for x in (w['author_or_attribution'], w['composition_date'], w['genre']) if x]
        desc = '%s: %s · %s%s. ಅಭಿಜಾತ ಕನ್ನಡ ಕೃತಿ, a classical Kannada work.' % (full, kind, p['kn'], (' · ' + ' · '.join(bits)) if bits else '')
        path = '/works/%s/' % slug(w['id'])
        ld = {'@context': 'https://schema.org', '@type': 'CreativeWork', 'name': t, 'url': SITE + path,
              'inLanguage': 'kn', 'genre': w['genre'] or kind, 'isPartOf': {'@type': 'WebSite', 'name': NAME, 'url': SITE + '/'}}
        alt = [x for x in [w['title_roman'], w['alternate_titles']] if x and x != t]
        if alt: ld['alternateName'] = alt
        if w['author_or_attribution']: ld['author'] = {'@type': 'Person', 'name': w['author_or_attribution']}
        if w['composition_date']: ld['temporalCoverage'] = w['composition_date']
        h = head('%s | %s' % (full, NAME), desc, path, v, ld, 'article') + topbar('works')
        h.append('<main id="main" class="wpage" style="--era:%s">' % p['color'])
        h.append('<nav class="crumbs" aria-label="ದಾರಿ"><a href="/">ಮುಖಪುಟ</a> › <a href="/works/">ಕೃತಿಗಳು</a> › <a href="/works/#%s">%s</a></nav>' % (e(re.sub(r'\W+', '-', w['period']).strip('-').lower()), e(p['kn'])))
        h.append('<article class="work" data-id="%s">' % e(w['id']))
        h.append('<p class="kind">%s · %s</p>' % (e(kind), e(p['kn'])))
        h.append('<h1>%s</h1>' % e(t))
        if w['title_roman'] and w['title_roman'] != t: h.append('<p class="roman" lang="en">%s</p>' % e(w['title_roman']))
        if w['alternate_titles']: h.append('<p class="alt">%s</p>' % e(w['alternate_titles']))
        dl = []
        for lab, val in (('ಕವಿ', w['author_or_attribution']), ('ಕಾಲ', w['composition_date']), ('ಪ್ರಕಾರ', w['genre']),
                         ('ಭಾಷೆ', w['language'] if w['language'] and w['language'] != 'Kannada' else ''), ('ಸ್ಥಿತಿ', w['survival_status'])):
            if val: dl.append('<dt>%s</dt><dd lang="en">%s</dd>' % (lab, e(val)))
        places = [(pl['places'][k], kk, k) for k, kk in pl.get('works', {}).get(w['id'], []) if k in pl['places']]
        if places:
            dl.append('<dt>ಸ್ಥಳ</dt><dd>%s</dd>' % ', '.join('%s (%s)' % (e(x[0]['kn']), e(pl['kinds'][x[1]])) for x in places))
        h.append('<dl>%s</dl>' % ''.join(dl))
        if w['notes']: h.append('<p class="dnote" lang="en">%s</p>' % e(w['notes']))
        h += text_block(w['id'])
        h.append('<p class="rid" lang="en">%s</p>' % e(w['id']))
        h.append('</article>')
        same = [x for x in by_author.get(w['author_or_attribution'], []) if x is not w]
        if same:
            h.append('<section class="rel"><h2>ಇದೇ ಕವಿಯ ಇತರ ಕೃತಿಗಳು</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % link(x) for x in same))
        near = [x for x in by_period[w['period']] if x is not w and x not in same][:12]
        if near:
            h.append('<section class="rel"><h2>ಇದೇ ಕಾಲದ ಕೃತಿಗಳು</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % link(x) for x in near))
        h.append('</main>')
        h += foot(v)
        os.makedirs(os.path.join(out_dir, slug(w['id'])))
        open(os.path.join(out_dir, slug(w['id']), 'index.html'), 'w', encoding='utf-8').write('\n'.join(h))

    # works list, grouped by period
    h = head('ಎಲ್ಲ ಕೃತಿಗಳು | %s, Abhijata Kannada works list' % NAME,
             'ಅಭಿಜಾತ ಕನ್ನಡ, ಶಾಸ್ತ್ರೀಯ ಕನ್ನಡ ಸಾಹಿತ್ಯದ ಎಲ್ಲ ಕೃತಿಗಳ ಪಟ್ಟಿ, ಕಾಲದ ಪ್ರಕಾರ. All classical Kannada works on the portal, by period.',
             '/works/', v) + topbar('works')
    h.append('<main id="main" class="wpage"><h1>ಎಲ್ಲ ಕೃತಿಗಳು</h1><p class="tagline">%d ದಾಖಲೆಗಳು, ಕಾಲದ ಪ್ರಕಾರ</p>' % len(rows))
    for pv in cfg['periods']:
        ws = by_period.get(pv['value'], [])
        if not ws: continue
        aid = re.sub(r'\W+', '-', pv['value']).strip('-').lower()
        h.append('<section class="wl" id="%s" style="--era:%s"><h2>%s <small>%s</small></h2><ul>' % (e(aid), pv['color'], e(pv.get('name') or pv['kn']), e(pv.get('years', ''))))
        for w in ws:
            sub = ' · '.join(x for x in (w['author_or_attribution'], w['composition_date']) if x)
            h.append('<li>%s%s</li>' % (link(w), ' <span class="meta" lang="en">%s</span>' % e(sub) if sub else ''))
        h.append('</ul></section>')
    h.append('</main>')
    h += foot(v)
    open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write('\n'.join(h))

    # sitemap
    urls = ['/', '/works/'] + ['/works/%s/' % slug(w['id']) for w in rows]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += ['  <url><loc>%s%s</loc><lastmod>%s</lastmod></url>' % (SITE, u, TODAY) for u in urls]
    sm.append('</urlset>')
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(sm) + '\n')

    # service worker
    shell = ['/', '/works/', '/manifest.webmanifest', '/img/logo.png', '/img/ico/android-chrome-192x192.png',
             '/fonts/noto-sans-kannada-kannada.woff2', '/fonts/noto-sans-kannada-latin.woff2']
    shell += ['/css/%s.css?v=%s' % (c, v) for c in ('fonts', 'portal', 'site', 'page')]
    shell += ['/js/%s.js?v=%s' % (j, v) for j in ('search', 'data', 'app', 'pwa')]
    sw = open(os.path.join(ROOT, 'tools', 'sw.template.js'), encoding='utf-8').read()
    sw = sw.replace('__VERSION__', v).replace('__SHELL__', json.dumps(shell))
    open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8').write(sw)
    print('pages', len(rows), 'sitemap urls', len(urls), 'version', v)


if __name__ == '__main__':
    main()
