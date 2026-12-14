#!/usr/bin/env python3
"""Build one static page per work, the works list, sitemap.xml and sw.js.

Usage: python3 tools/build_pages.py        (run from the repo root, after build_data.py)

Reads js/data.js. If texts/<ID>.txt exists (for example texts/KN-0046.txt),
its text goes on that work's page: UTF-8 plain text, stanzas or paragraphs
separated by a blank line, lines kept as written.
Writes each page twice, one language each, so search engines see plain HTML:
Kannada at works/<id-lowercase>/ and works/, English at en/works/<id-lowercase>/ and en/works/.
The two are tied together with hreflang links. Also writes sitemap.xml (with hreflang
alternates), sw.js and tools/lastmod.json (the day each page's content last changed).
"""
import hashlib
import datetime, html, json, os, re, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://classicalkannada.org'
SUPPORT = 'https://sanchaya.org/support-us/'
NAME = 'ಅಭಿಜಾತ ಕನ್ನಡ ಸಂಚಯ'
NAME_EN = 'Classical Kannada Sanchaya'
TODAY = datetime.date.today().isoformat()
LICENSE = 'https://creativecommons.org/licenses/by-sa/4.0/'
e = lambda s: html.escape(s or '', quote=True)
LANG = 'kn'   # the language of the page being written


def B(kn, en):
    """The page's language only, escaped."""
    return e((kn or en) if LANG == 'kn' else (en or kn))


def L(kn, en):
    """The same, not escaped."""
    return (kn or en) if LANG == 'kn' else (en or kn)


def pre():
    return '' if LANG == 'kn' else '/en'


def load():
    s = open(os.path.join(ROOT, 'js', 'data.js'), encoding='utf-8').read()
    return json.loads(s[s.index('=') + 1:].rstrip().rstrip(';'))


def version():
    m = re.search(r'\?v=(\d+)', open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read())
    return m.group(1)


def slug(wid):
    return wid.lower()


def head(title, desc, path, v, ld=None, kind='website', image=None, alt=None):
    """path is the page's path without the language prefix, like /works/kn-0015/."""
    url = SITE + pre() + path
    loc, oloc = ('kn_IN', 'en_IN') if LANG == 'kn' else ('en_IN', 'kn_IN')
    # Link preview image, 1200x630, drawn by tools/build_og.py
    image = SITE + (image or L('/img/og.png', '/img/og-en.png'))
    alt = alt or L('ಸಂಚಯ ಲೋಗೋ, ಅಭಿಜಾತ ಕನ್ನಡ ಸಂಚಯ ಎಂಬ ಹೆಸರು ಮತ್ತು ಕನ್ನಡ ಸಾಹಿತ್ಯದ ಕಾಲಗಳ ಬಣ್ಣದ ಡಬ್ಬಿಗಳು',
                   'Sanchaya logo, the name Classical Kannada Sanchaya and coloured boxes for the periods of Kannada literature')
    out = ['<!doctype html>', '<html lang="%s" data-lang-fixed="%s">' % (LANG, LANG), '<head>', '<meta charset="utf-8">',
           '<meta name="viewport" content="width=device-width, initial-scale=1">',
           '<title>%s</title>' % e(title), '<meta name="description" content="%s">' % e(desc),
           '<link rel="canonical" href="%s">' % url,
           '<link rel="alternate" hreflang="kn" href="%s%s">' % (SITE, path),
           '<link rel="alternate" hreflang="en" href="%s/en%s">' % (SITE, path),
           '<link rel="alternate" hreflang="x-default" href="%s/en%s">' % (SITE, path),
           '<meta property="og:type" content="%s">' % kind, '<meta property="og:site_name" content="%s">' % L(NAME, NAME_EN),
           '<meta property="og:title" content="%s">' % e(title), '<meta property="og:description" content="%s">' % e(desc),
           '<meta property="og:url" content="%s">' % url, '<meta property="og:image" content="%s">' % image,
           '<meta property="og:image:type" content="image/png">', '<meta property="og:image:width" content="1200">',
           '<meta property="og:image:height" content="630">', '<meta property="og:image:alt" content="%s">' % e(alt),
           '<meta property="og:locale" content="%s">' % loc, '<meta property="og:locale:alternate" content="%s">' % oloc,
           '<meta name="twitter:card" content="summary_large_image">', '<meta name="twitter:image" content="%s">' % image,
           '<meta name="twitter:image:alt" content="%s">' % e(alt), '<meta name="twitter:title" content="%s">' % e(title),
           '<meta name="twitter:description" content="%s">' % e(desc),
           '<meta name="theme-color" content="#ffffff">', '<link rel="manifest" href="/manifest.webmanifest">',
           '<link rel="icon" type="image/png" sizes="32x32" href="/img/ico/favicon-32x32.png">',
           '<link rel="apple-touch-icon" href="/img/ico/android-chrome-192x192.png">']
    out.append('<script src="/js/i18n.js?v=%s"></script>' % v)
    if os.path.exists(os.path.join(ROOT, 'js', 'reader.js')):
        out.append('<script src="/js/reader.js?v=%s" defer></script>' % v)
    for c in ('fonts', 'portal', 'site', 'page'):
        out.append('<link rel="stylesheet" href="/css/%s.css?v=%s">' % (c, v))
    if ld:
        out.append('<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False).replace('</', '<\\/'))
    out += ['</head>', '<body class="page">', '<a class="skip" href="#main">%s</a>' % B('ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ', 'Skip to the main content')]
    return out


def topbar(cur):
    tabs = [('/#home', 'home', 'ಮುಖಪುಟ', 'Home'), ('/#timeline', 'timeline', 'ಕಾಲರೇಖೆ', 'Timeline'),
            ('/#map', 'map', 'ನಕ್ಷೆ', 'Map'), (pre() + '/works/', 'works', 'ಕೃತಿಗಳು', 'Works')]
    nav = ''.join('<a href="%s"%s>%s</a>' % (h, ' aria-current="page"' if k == cur else '', B(t, te)) for h, k, t, te in tabs)
    # Other Sanchaya projects: the full name on wide screens, a short one on phones.
    nav += '<a href="%s/sanchaya/"%s><span class="pn-full">%s</span><span class="pn-short">%s</span></a>' % (
        pre(), ' aria-current="page"' if cur == 'sanchaya' else '', B('ಸಂಚಯ ಯೋಜನೆಗಳು', 'Sanchaya projects'), B('ಯೋಜನೆಗಳು', 'Projects'))
    return ['<div class="stick"><div class="stick-in"><header class="top"><div class="brand">'
            '<a class="logo" href="/" aria-label="%s"><img src="/img/logo.png" alt="%s" height="40"></a>'
            '<a class="projname" href="/"><span class="pn-full">%s</span><span class="pn-short">%s</span></a></div></header>' % (B('ಮುಖಪುಟ', 'Home'), B('ಸಂಚಯ', 'Sanchaya'), B(NAME, NAME_EN), B('ಅಭಿಜಾತ ಕನ್ನಡ', 'Classical Kannada')),
            '<nav class="tabs" aria-label="%s">%s</nav>' % (B('ವಿಭಾಗಗಳು', 'Sections'), nav),
            '<nav class="langs" data-langs aria-label="%s"></nav></div></div>' % B('ಭಾಷೆ', 'Language')]


def foot(v):
    return ['<footer>',
            '<p class="about">%s</p>' % B('ಅಭಿಜಾತ ಕನ್ನಡ ಅಥವಾ ಶಾಸ್ತ್ರೀಯ ಕನ್ನಡ ಸಾಹಿತ್ಯದ ಮುಖ್ಯ ಕೃತಿಗಳ ತಾಣ.', 'Abhijata Kannada, also called Shastriya Kannada: the core portal of classical Kannada literary works.'),
            '<p class="credit">%s</p>' % B('ಪರಿಕಲ್ಪನೆ ಮತ್ತು ಅಭಿವೃದ್ಧಿ: ಓಂಶಿವಪ್ರಕಾಶ್ ಎಚ್ ಎಲ್', 'Ideation and development: Omshivaprakash H L'),
            '<p class="credit">' + B('ಪರವಾನಗಿ: ', 'License: ') + '<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener license">CC BY-SA 4.0</a></p>',
            '<p class="credit orglinks"><a href="https://sanchaya.org" target="_blank" rel="noopener">ಕನ್ನಡ ಸಂಚಯ</a> · <a href="https://sanchifoundation.org" target="_blank" rel="noopener">Sanchi Foundation</a></p>',
            '</footer>',
            supportbar(),
            '<script src="/js/pwa.js?v=%s"></script>' % v, '</body>', '</html>', '']


def supportbar():
    return ('<div class="supportbar" role="complementary" aria-label="%s">'
            '<span class="sb-msg">%s</span>'
            '<a class="sb-go" href="%s" target="_blank" rel="noopener">%s</a>'
            '<button type="button" class="sb-install" hidden>%s</button></div>') % (B('ಬೆಂಬಲ', 'Support'),
        B('ಇದು ಸಮುದಾಯದ ಪ್ರಯತ್ನ. ನಿಮಗೆ ಸರಿ ಎನಿಸುವ ಯಾವುದೇ ರೀತಿಯಲ್ಲಿ ಬೆಂಬಲಿಸಿ.', 'This is a community effort. Support it in any way that suits you.'),
        SUPPORT, B('ಬೆಂಬಲಿಸಿ', 'Support'), B('ಆ್ಯಪ್ ಆಗಿ ಸೇರಿಸಿ', 'Install the app'))


def extant(w):
    # Same grouping as statusGroup() in js/app.js: the catalogue says the text survives.
    return bool(re.match(r'^survives|fragmentary|partly preserved|unfinished', (w.get('survival_status') or '').lower()))


def text_ids():
    d = os.path.join(ROOT, 'texts')
    return sorted(f[:-4] for f in os.listdir(d) if f.endswith('.txt')) if os.path.isdir(d) else []


def text_block(wid):
    p = os.path.join(ROOT, 'texts', wid + '.txt')
    if not os.path.exists(p):
        return []
    raw = open(p, encoding='utf-8').read().replace('\r\n', '\n').strip()
    paras = [x for x in re.split(r'\n\s*\n', raw) if x.strip()]
    # Each block gets id="t<N>", counting from 1, headings included, so search can link to it.
    # A block that starts with "## " is a heading.
    body = []
    for n, x in enumerate(paras, 1):
        if x.startswith('## '):
            body.append('<h3 id="t%d">%s</h3>' % (n, e(x[3:].strip())))
        else:
            body.append('<p id="t%d">%s</p>' % (n, '<br>'.join(e(l) for l in x.split('\n'))))
    return ['<section class="wtext" id="text" lang="kn"><h2>%s</h2>%s</section>' % (B('ಪಠ್ಯ', 'Text'), ''.join(body))]


KD = str.maketrans('0123456789', '೦೧೨೩೪೫೬೭೮೯')


def build(d, v):
    """Write the work pages and the works list in LANG. Returns {path: content hash}."""
    global LANG
    cfg, rows, pl = d['cfg'], d['rows'], d['places']
    per = {p['value']: p for p in cfg['periods']}
    types = cfg.get('types', {})
    tr = cfg.get('i18n', {})
    per_en = tr.get('periods', {})
    types_en = tr.get('types', {})
    kinds_en = tr.get('kinds_en', {})
    pen = lambda pv, f, kn: (per_en.get(pv, {}).get(f) or kn)
    P = pre()
    out_dir = os.path.join(ROOT, P.strip('/'), 'works') if P else os.path.join(ROOT, 'works')
    if os.path.isdir(out_dir):
        shutil.rmtree(out_dir)
    os.makedirs(out_dir)
    hashes = {}
    by_author, by_period = {}, {}
    for w in rows:
        if w['author_or_attribution']:
            by_author.setdefault(w['author_or_attribution'], []).append(w)
        by_period.setdefault(w['period'], []).append(w)
    title_kn = lambda w: w['title_kannada'] or w['title_roman']
    title_en = lambda w: w['title_roman'] or w['title_kannada']
    title = lambda w: L(title_kn(w), title_en(w))
    link = lambda w: '<a href="%s/works/%s/">%s</a>' % (P, slug(w['id']), e(title(w)))
    kv = lambda w, en, kn: (w.get(kn) or w.get(en), w.get(en))
    anchor = lambda pv: re.sub(r'\W+', '-', pv).strip('-').lower()

    for w in rows:
        p = per.get(w['period'], {'kn': w['period'], 'color': '#777'})
        kind = L(types.get(w['record_type'], w['record_type']), types_en.get(w['record_type'], w['record_type']))
        t = title(w)
        other = w['title_roman'] if LANG == 'kn' else w['title_kannada']
        other = other if other and other != t else ''
        poet = L(w.get('author_kn') or w['author_or_attribution'], w['author_or_attribution'])
        date = L(w.get('date_kn') or w['composition_date'], w['composition_date'])
        genre = L(w.get('genre_kn') or w['genre'], w['genre'])
        plab = L(p['kn'], pen(w['period'], 'label', w['period']))
        pyears = L(p.get('years', ''), pen(w['period'], 'years', ''))
        period = plab + (' (%s)' % pyears if pyears and pyears not in plab else '')
        has_text = os.path.exists(os.path.join(ROOT, 'texts', w['id'] + '.txt'))
        path = '/works/%s/' % slug(w['id'])
        url = SITE + P + path
        if LANG == 'kn':
            ttl = t + (' (%s)' % other if other else '') + (' – %s' % poet if poet else '') + ' | ' + NAME
            bits = ['ಕವಿ: ' + poet if poet else '', 'ಕಾಲ: ' + date if date else '', 'ಕಾಲಘಟ್ಟ: ' + period, 'ಪ್ರಕಾರ: ' + genre if genre else '']
            desc = '%s%s, ಅಭಿಜಾತ ಕನ್ನಡ (ಶಾಸ್ತ್ರೀಯ ಕನ್ನಡ) %s. %s.%s' % (
                t, ' (%s)' % other if other else '', kind, ' · '.join(x for x in bits if x),
                ' ಪಠ್ಯ ಈ ಪುಟದಲ್ಲಿದೆ.' if has_text else '')
        else:
            ttl = t + (' (%s)' % other if other else '') + (' by %s' % poet if poet else '') + ' | ' + NAME_EN
            bits = ['Poet: ' + poet if poet else '', 'Date: ' + date if date else '', 'Period: ' + period, 'Genre: ' + genre if genre else '']
            desc = '%s%s, a classical Kannada (Abhijata Kannada) %s. %s.%s' % (
                t, ' (%s)' % other if other else '', kind.lower(), ' · '.join(x for x in bits if x),
                ' The text is on this page.' if has_text else '')
        work = {'@type': 'Book' if w['record_type'] == 'Work' else 'CreativeWork', '@id': SITE + path + '#work',
                'name': title_kn(w), 'inLanguage': 'kn', 'url': url}
        alt = [x for x in [w['title_roman'], w['alternate_titles']] if x and x != title_kn(w)]
        if alt: work['alternateName'] = alt
        if w['author_or_attribution']:
            work['author'] = {'@type': 'Person', 'name': w.get('author_kn') or w['author_or_attribution']}
            if w.get('author_kn') and w['author_kn'] != w['author_or_attribution']:
                work['author']['alternateName'] = w['author_or_attribution']
        if w['genre']: work['genre'] = genre
        if w['composition_date']:
            work['temporalCoverage'] = w['composition_date']
            m = re.fullmatch(r'(\d{3,4})', w['composition_date'].strip())
            if m: work['dateCreated'] = m.group(1).zfill(4)
        crumbs = [(B('ಮುಖಪುಟ', 'Home'), SITE + '/'), (B('ಕೃತಿಗಳು', 'Works'), SITE + P + '/works/'),
                  (e(plab), SITE + P + '/works/#' + anchor(w['period'])), (e(t), url)]
        ld = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'WebPage', '@id': url, 'url': url, 'name': ttl, 'description': desc, 'inLanguage': LANG,
             'license': LICENSE, 'isPartOf': {'@type': 'WebSite', 'name': L(NAME, NAME_EN), 'url': SITE + '/'},
             'about': {'@id': SITE + path + '#work'}, 'breadcrumb': {'@id': url + '#crumbs'}},
            work,
            {'@type': 'BreadcrumbList', '@id': url + '#crumbs', 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'name': html.unescape(n), 'item': u} for i, (n, u) in enumerate(crumbs)]}]}
        img = '/img/og/%s.png' % slug(w['id'])
        work['image'] = SITE + img
        poet_alt = L(w.get('author_kn') or w['author_or_attribution'], w['author_or_attribution'] or w.get('author_kn'))
        img_alt = '%s%s, %s' % (t, (' · ' + poet_alt) if poet_alt else '', L(NAME, NAME_EN))
        h = head(ttl, desc, path, v, ld, 'article', img, img_alt) + topbar('works')
        body = ['<main id="main" class="wpage" style="--era:%s">' % p['color']]
        body.append('<nav class="crumbs" aria-label="%s"><a href="/">%s</a> › <a href="%s/works/">%s</a> › <a href="%s/works/#%s">%s</a></nav>' % (
            B('ದಾರಿ', 'Breadcrumb'), crumbs[0][0], P, crumbs[1][0], P, e(anchor(w['period'])), crumbs[2][0]))
        body.append('<article class="work" data-id="%s">' % e(w['id']))
        body.append('<p class="kind">%s · %s</p>' % (e(kind), e(plab)))
        body.append('<h1>%s</h1>' % e(t))
        if other:
            body.append('<p class="roman" lang="%s">%s</p>' % ('en' if LANG == 'kn' else 'kn', e(other)))
        if w['alternate_titles']: body.append('<p class="alt">%s</p>' % e(w['alternate_titles']))
        dl = []
        for lab, val in ((('ಕವಿ', 'Poet'), kv(w, 'author_or_attribution', 'author_kn')), (('ಕಾಲ', 'Date'), kv(w, 'composition_date', 'date_kn')),
                         (('ಪ್ರಕಾರ', 'Genre'), kv(w, 'genre', 'genre_kn')),
                         (('ಭಾಷೆ', 'Language'), kv(w, 'language', 'language_kn') if w['language'] and w['language'] != 'Kannada' else ('', '')),
                         (('ಸ್ಥಿತಿ', 'Status'), ('', '') if has_text or extant(w) else kv(w, 'survival_status', 'status_kn'))):
            if val[1]: dl.append('<dt>%s</dt><dd>%s</dd>' % (B(*lab), B(*val)))
        # Status follows what a reader can do here: read the text on this page, or wait for it.
        if has_text:
            dl.append('<dt>%s</dt><dd><a href="#text">%s</a></dd>' % (B('ಸ್ಥಿತಿ', 'Status'), B('ಇಲ್ಲೇ ಓದಿ', 'Read here')))
        elif extant(w):
            dl.append('<dt>%s</dt><dd>%s</dd>' % (B('ಸ್ಥಿತಿ', 'Status'), B('ಪಠ್ಯ ಶೀಘ್ರದಲ್ಲಿ', 'Text coming soon')))
        dl.append('<dt>%s</dt><dd>%s</dd>' % (B('ಕಾಲಘಟ್ಟ', 'Period'), e(period)))
        places = [(pl['places'][k], kk, k) for k, kk in pl.get('works', {}).get(w['id'], []) if k in pl['places']]
        if places:
            dl.append('<dt>%s</dt><dd>%s</dd>' % (B('ಸ್ಥಳ', 'Places'), ', '.join(
                '%s (%s)' % (B(x[0]['kn'], x[0]['en']), B(pl['kinds'][x[1]], kinds_en.get(x[1]))) for x in places)))
        body.append('<dl>%s</dl>' % ''.join(dl))
        if w['notes']: body.append('<p class="dnote" lang="en">%s</p>' % e(w['notes']))
        body += text_block(w['id'])
        body.append('<p class="rid" lang="en">%s</p>' % e(w['id']))
        body.append('</article>')
        same = [x for x in by_author.get(w['author_or_attribution'], []) if x is not w]
        if same:
            body.append('<section class="rel"><h2>' + B('ಇದೇ ಕವಿಯ ಇತರ ಕೃತಿಗಳು', 'More by this poet') + '</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % link(x) for x in same))
        near = [x for x in by_period[w['period']] if x is not w and x not in same][:12]
        if near:
            body.append('<section class="rel"><h2>' + B('ಇದೇ ಕಾಲದ ಕೃತಿಗಳು', 'More from this period') + '</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % link(x) for x in near))
        body.append('</main>')
        hashes[P + path] = hashlib.sha1('\n'.join(body).encode('utf-8')).hexdigest()
        os.makedirs(os.path.join(out_dir, slug(w['id'])))
        open(os.path.join(out_dir, slug(w['id']), 'index.html'), 'w', encoding='utf-8').write('\n'.join(h + body + foot(v)))

    # works list, grouped by period
    n = len(rows)
    if LANG == 'kn':
        ttl = 'ಎಲ್ಲ ಕೃತಿಗಳು, ಕಾಲದ ಪ್ರಕಾರ | ' + NAME
        desc = 'ಅಭಿಜಾತ ಕನ್ನಡ, ಶಾಸ್ತ್ರೀಯ ಕನ್ನಡ ಸಾಹಿತ್ಯದ %s ಕೃತಿಗಳು ಮತ್ತು ದಾಖಲೆಗಳ ಪಟ್ಟಿ, ಕಾಲದ ಪ್ರಕಾರ: ಕವಿ, ಕಾಲ ಮತ್ತು ಪ್ರಕಾರದ ವಿವರಗಳೊಂದಿಗೆ.' % str(n).translate(KD)
    else:
        ttl = 'All classical Kannada works, by period | ' + NAME_EN
        desc = 'A list of %d classical Kannada (Abhijata Kannada, Shastriya Kannada) works and records, by period, with each poet, date and genre.' % n
    lurl = SITE + P + '/works/'
    ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'url': lurl, 'name': ttl, 'description': desc,
          'inLanguage': LANG, 'license': LICENSE, 'isPartOf': {'@type': 'WebSite', 'name': L(NAME, NAME_EN), 'url': SITE + '/'}}
    h = head(ttl, desc, '/works/', v, ld) + topbar('works')
    body = ['<main id="main" class="wpage"><h1>%s</h1><p class="tagline">%s</p>' % (
        B('ಎಲ್ಲ ಕೃತಿಗಳು', 'All works'), B('%s ದಾಖಲೆಗಳು, ಕಾಲದ ಪ್ರಕಾರ' % str(n).translate(KD), '%d records, by period' % n))]
    for pv in cfg['periods']:
        ws = by_period.get(pv['value'], [])
        if not ws: continue
        body.append('<section class="wl" id="%s" style="--era:%s"><h2>%s <small>%s</small></h2><ul>' % (
            e(anchor(pv['value'])), pv['color'], B(pv.get('name') or pv['kn'], pen(pv['value'], 'name', pv['value'])), B(pv.get('years', ''), pen(pv['value'], 'years', ''))))
        for w in ws:
            sub = ' · '.join(x for x in (L(w.get('author_kn') or w['author_or_attribution'], w['author_or_attribution']),
                                         L(w.get('date_kn') or w['composition_date'], w['composition_date'])) if x)
            body.append('<li>%s%s</li>' % (link(w), ' <span class="meta">%s</span>' % e(sub) if sub else ''))
        body.append('</ul></section>')
    body.append('</main>')
    hashes[P + '/works/'] = hashlib.sha1('\n'.join(body).encode('utf-8')).hexdigest()
    open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write('\n'.join(h + body + foot(v)))
    return hashes


def all_projects(v):
    """/sanchaya/ and /en/sanchaya/: every live Sanchaya project, grouped, from tools/sanchaya_all.json.
    Each opens in a new tab. Returns {path: content hash}."""
    src = os.path.join(ROOT, 'tools', 'sanchaya_all.json')
    if not os.path.exists(src):
        return {}
    groups = json.load(open(src, encoding='utf-8'))
    P = pre()
    num = lambda n: str(n).translate(KD) if LANG == 'kn' else '{:,}'.format(n)
    total = sum(len(g['items']) for g in groups)
    units = {'books': ('ಪುಸ್ತಕಗಳು', 'books'), 'issues': ('ಸಂಚಿಕೆಗಳು', 'issues')}
    if LANG == 'kn':
        ttl = 'ಎಲ್ಲ ಸಂಚಯ ಯೋಜನೆಗಳು | ' + NAME
        desc = 'ಕನ್ನಡ ಸಂಚಯದ %s ಯೋಜನೆಗಳು: ನಿಘಂಟು, ಅಕ್ಷರರೂಪ ಮತ್ತು ಭಾಷಾ ಉಪಕರಣಗಳು, ಸಾಹಿತಿಗಳ ಸಮಗ್ರ ಸಾಹಿತ್ಯ, ಪತ್ರಿಕೆಗಳು, ಸಂಸ್ಥೆಗಳ ಪುಸ್ತಕಗಳು, ರೇಡಿಯೋ ಮತ್ತು ಟಿವಿ.' % num(total)
    else:
        ttl = 'All Sanchaya projects | ' + NAME_EN
        desc = 'All %d Kannada Sanchaya projects: dictionaries, font and language tools, writers\' collected works, magazines, institutions\' books, radio and TV.' % total
    url = SITE + P + '/sanchaya/'
    ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'url': url, 'name': ttl, 'description': desc,
          'inLanguage': LANG, 'isPartOf': {'@type': 'WebSite', 'name': L(NAME, NAME_EN), 'url': SITE + '/'}}
    h = head(ttl, desc, '/sanchaya/', v, ld) + topbar('sanchaya')
    body = ['<main id="main" class="wpage spage"><h1>%s</h1><p class="tagline">%s</p>' % (
        B('ಎಲ್ಲ ಸಂಚಯ ಯೋಜನೆಗಳು', 'All Sanchaya projects'),
        B('ಕನ್ನಡ ಸಂಚಯದ %s ಯೋಜನೆಗಳು. ಪ್ರತಿಯೊಂದರ ಪರಿಚಯ ಓದಲು ಅದನ್ನು ತೆರೆಯಿರಿ.' % num(total),
          '%d Kannada Sanchaya projects. Open one to read what it is.' % total))]
    body.append('<nav class="sjump" aria-label="%s">%s</nav>' % (B('ವಿಭಾಗಗಳು', 'Sections'), ''.join(
        '<a href="#%s">%s</a>' % (g['id'], B(g['kn'], g['en'])) for g in groups)))
    cols = [p['color'] for p in load()['cfg']['periods']]
    for gi, g in enumerate(groups):
        body.append('<section class="wl sl" id="%s" style="--era:%s"><h2>%s <small>%s</small></h2><ul>' % (g['id'], cols[gi % len(cols)], B(g['kn'], g['en']), num(len(g['items']))))
        for it in g['items']:
            meta = [x for x in (B(it.get('dkn'), it.get('den')),) if x]
            if it.get('n') and g.get('unit'):
                u = units[g['unit']]
                meta.append('%s %s' % (num(it['n']), B(u[0], u[1])))
            host = re.sub(r'^https?://|/$', '', it['url'])
            fb = '/img/sp/%s.webp' % sp_slug(it['url'])
            body.append('<li><a class="scard" href="%s/sanchaya/%s/"><span class="st">'
                        '<img src="%s" data-fb="%s" onerror="this.onerror=null;this.src=this.dataset.fb" alt="" width="480" height="252" loading="lazy" decoding="async"></span>'
                        '<strong>%s</strong>%s<span class="sh">%s</span></a></li>' % (
                P, sp_slug(it['url']), e(it.get('img') or fb), fb, B(it['kn'], it['en']),
                '<span class="meta">%s</span>' % ' · '.join(meta) if meta else '', e(host)))
        body.append('</ul></section>')
    body.append('</main>')
    d = os.path.join(ROOT, P.strip('/'), 'sanchaya') if P else os.path.join(ROOT, 'sanchaya')
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write('\n'.join(h + body + foot(v)))
    hashes = {P + '/sanchaya/': hashlib.sha1('\n'.join(body).encode('utf-8')).hexdigest()}
    hashes.update(project_pages(v, groups, cols, d))
    return hashes


def sp_slug(url):
    """A project's page name, from its address: https://pada.sanchaya.net/ -> pada-sanchaya-net.
    Same as slug() in tools/build_og.py, which names its pictures the same way."""
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r'^https?://|/$', '', url).lower()).strip('-')


def project_pages(v, groups, cols, d):
    """/sanchaya/<slug>/ and /en/sanchaya/<slug>/: one page per Sanchaya project, with its intro
    from tools/sanchaya_intros.json (written only from what each project's own site or repo says),
    its picture, and a link out to the project. Returns {path: content hash}."""
    ip = os.path.join(ROOT, 'tools', 'sanchaya_intros.json')
    intros = json.load(open(ip, encoding='utf-8')) if os.path.exists(ip) else {}
    P = pre()
    num = lambda n: str(n).translate(KD) if LANG == 'kn' else '{:,}'.format(n)
    units = {'books': ('ಪುಸ್ತಕಗಳು', 'books'), 'issues': ('ಸಂಚಿಕೆಗಳು', 'issues')}
    listname = L('ಎಲ್ಲ ಸಂಚಯ ಯೋಜನೆಗಳು', 'All Sanchaya projects')
    hashes = {}
    # remove pages of projects no longer listed
    keep = {sp_slug(it['url']) for g in groups for it in g['items']}
    for f in os.listdir(d):
        if os.path.isdir(os.path.join(d, f)) and f not in keep:
            shutil.rmtree(os.path.join(d, f))
    for gi, g in enumerate(groups):
        for it in g['items']:
            s = sp_slug(it['url'])
            path = '/sanchaya/%s/' % s
            url = SITE + P + path
            name = L(it['kn'], it['en'])
            ir = intros.get(s, {})
            intro = L(ir.get('kn'), ir.get('en')) or L(it.get('dkn'), it.get('den'))
            line = L(it.get('dkn'), it.get('den'))
            host = re.sub(r'^https?://|/$', '', it['url'])
            count = ''
            if it.get('n') and g.get('unit'):
                u = units[g['unit']]
                count = '%s %s' % (num(it['n']), L(u[0], u[1]))
            if LANG == 'kn':
                ttl = '%s | ಸಂಚಯ ಯೋಜನೆಗಳು | %s' % (name, NAME)
            else:
                ttl = '%s | Sanchaya projects | %s' % (name, NAME_EN)
            desc = intro if len(intro) <= 300 else intro[:297].rsplit(' ', 1)[0] + '…'
            img = '/img/og-sp/%s.png' % s
            thing = {'@type': 'WebSite' if g['id'] in ('tools', 'media') else 'Collection', 'name': it['en'],
                     'alternateName': it['kn'], 'url': it['url'], 'description': intro,
                     'publisher': {'@type': 'Organization', 'name': 'Kannada Sanchaya', 'url': 'https://sanchaya.org'}}
            if it.get('n'): thing['collectionSize'] = it['n']
            if thing['@type'] == 'WebSite': thing.pop('collectionSize', None)
            ld = [{'@context': 'https://schema.org', '@type': 'WebPage', 'url': url, 'name': ttl, 'description': desc,
                   'inLanguage': LANG, 'about': thing, 'primaryImageOfPage': SITE + img,
                   'isPartOf': {'@type': 'WebSite', 'name': L(NAME, NAME_EN), 'url': SITE + '/'}},
                  {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
                      {'@type': 'ListItem', 'position': 1, 'name': L(NAME, NAME_EN), 'item': SITE + P + '/'},
                      {'@type': 'ListItem', 'position': 2, 'name': listname, 'item': SITE + P + '/sanchaya/'},
                      {'@type': 'ListItem', 'position': 3, 'name': name, 'item': url}]}]
            h = head(ttl, desc, path, v, ld, image=img,
                     alt=L('%s: ಸಂಚಯ ಯೋಜನೆ' % it['kn'], '%s: a Sanchaya project' % it['en'])) + topbar('sanchaya')
            fb = '/img/sp/%s.webp' % s
            body = ['<main id="main" class="wpage ppage" style="--era:%s">' % cols[gi % len(cols)],
                    '<nav class="crumbs" aria-label="%s"><a href="%s/">%s</a> › <a href="%s/sanchaya/">%s</a> › <span>%s</span></nav>' % (
                        B('ಎಲ್ಲಿದ್ದೀರಿ', 'Breadcrumb'), P, B('ಮುಖಪುಟ', 'Home'), P, e(listname), e(name)),
                    '<article class="work proj"><h1>%s</h1>' % e(name)]
            if line and line != intro:
                body.append('<p class="tagline">%s</p>' % e(line))
            body.append('<figure class="pfig"><img src="%s" data-fb="%s" onerror="this.onerror=null;this.src=this.dataset.fb" alt="%s" width="480" height="252" decoding="async"></figure>' % (
                e(it.get('img') or fb), fb, e(L('%s ಮುನ್ನೋಟ' % it['kn'], 'Preview of %s' % it['en']))))
            body.append('<p class="pintro">%s</p>' % e(intro))
            dl = ['<dt>%s</dt><dd><a href="%s/sanchaya/#%s">%s</a></dd>' % (B('ವಿಭಾಗ', 'Section'), P, g['id'], B(g['kn'], g['en']))]
            if count:
                dl.append('<dt>%s</dt><dd>%s</dd>' % (B('ಗಾತ್ರ', 'Size'), e(count)))
            dl.append('<dt>%s</dt><dd>%s</dd>' % (B('ತಾಣ', 'Site'), e(host)))
            body.append('<dl>%s</dl>' % ''.join(dl))
            body.append('<p class="pgo"><a class="btn" href="%s" target="_blank" rel="noopener">%s ↗<span class="sr">%s</span></a></p>' % (
                e(it['url']), B('%s ತೆರೆಯಿರಿ' % it['kn'], 'Open %s' % it['en']), B(' (ಹೊಸ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆಯುತ್ತದೆ)', ' (opens in a new tab)')))
            body.append('</article>')
            sib = [x for x in g['items'] if x is not it]
            if sib:
                body.append('<section class="rel"><h2>%s</h2><ul>%s</ul></section>' % (
                    B('ಇದೇ ವಿಭಾಗದ ಇತರ ಯೋಜನೆಗಳು', 'More in this section'),
                    ''.join('<li><a href="%s/sanchaya/%s/">%s</a></li>' % (P, sp_slug(x['url']), B(x['kn'], x['en'])) for x in sib)))
            body.append('<p class="pall2"><a href="%s/sanchaya/">%s →</a></p>' % (P, B('ಎಲ್ಲ ಸಂಚಯ ಯೋಜನೆಗಳು', 'All Sanchaya projects')))
            body.append('</main>')
            hashes[P + path] = hashlib.sha1('\n'.join(body).encode('utf-8')).hexdigest()
            os.makedirs(os.path.join(d, s), exist_ok=True)
            open(os.path.join(d, s, 'index.html'), 'w', encoding='utf-8').write('\n'.join(h + body + foot(v)))
    return hashes


def showcase():
    """The home page's link to the Sanchaya projects page, between <!--projects--> and <!--/projects--> in index.html."""
    allp = os.path.join(ROOT, 'tools', 'sanchaya_all.json')
    if not os.path.exists(allp):
        return
    n = sum(len(g['items']) for g in json.load(open(allp, encoding='utf-8')))
    block = ('<!--projects--><section class="projsec">'
             '<a class="projlink" href="/sanchaya/" data-l="kn"><span class="plt"><strong>ಸಂಚಯದ ಇತರ ಯೋಜನೆಗಳು</strong>'
             '<span>%s ಯೋಜನೆಗಳು: ನಿಘಂಟು ಮತ್ತು ಭಾಷಾ ಉಪಕರಣಗಳು, ಸಾಹಿತಿಗಳ ಸಂಚಯಗಳು, ಪತ್ರಿಕೆಗಳು ಮತ್ತು ಇನ್ನಷ್ಟು</span></span>'
             '<span class="pla" aria-hidden="true">→</span></a>'
             '<a class="projlink" href="/en/sanchaya/" data-l="en" lang="en"><span class="plt"><strong>More from Sanchaya</strong>'
             '<span>%d projects: dictionaries and language tools, writers\' collections, magazines and more</span></span>'
             '<span class="pla" aria-hidden="true">→</span></a></section><!--/projects-->') % (str(n).translate(KD), n)
    p = os.path.join(ROOT, 'index.html')
    s = open(p, encoding='utf-8').read()
    s2 = re.sub(r'<!--projects-->.*?<!--/projects-->', lambda m: block, s, flags=re.S)
    if s2 != s:
        open(p, 'w', encoding='utf-8').write(s2)


def main():
    global LANG
    d = load(); v = version()
    showcase()
    # Link preview images (img/og*.png). They need Pillow with raqm, fontTools and brotli;
    # where those are missing the old images stay and the pages still build.
    try:
        import build_og
        build_og.main()
    except ImportError as err:
        print('share images not redrawn (%s)' % err)
    rows = d['rows']
    hashes = {}
    for LANG in ('kn', 'en'):
        hashes.update(build(d, v))
        hashes.update(all_projects(v))
    LANG = 'kn'

    # The day each page's content last changed, so the sitemap's lastmod means something.
    lm_path = os.path.join(ROOT, 'tools', 'lastmod.json')
    old = json.load(open(lm_path, encoding='utf-8')) if os.path.exists(lm_path) else {}
    home = hashlib.sha1(open(os.path.join(ROOT, 'index.html'), 'rb').read().replace(v.encode(), b'') +
                        open(os.path.join(ROOT, 'js', 'data.js'), 'rb').read()).hexdigest()
    hashes['/'] = home
    lm = {}
    for k, hsh in hashes.items():
        o = old.get(k)
        lm[k] = o if o and o[0] == hsh else [hsh, TODAY]
    open(lm_path, 'w', encoding='utf-8').write('{\n' + ',\n'.join('%s: %s' % (json.dumps(k), json.dumps(lm[k])) for k in sorted(lm)) + '\n}\n')

    # sitemap: both languages of each page, each listing the other as an alternate
    paths = ['/works/', '/sanchaya/'] + ['/works/%s/' % slug(w['id']) for w in rows]
    allp = os.path.join(ROOT, 'tools', 'sanchaya_all.json')
    if os.path.exists(allp):
        paths += ['/sanchaya/%s/' % sp_slug(it['url']) for g in json.load(open(allp, encoding='utf-8')) for it in g['items']]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
          '  <url><loc>%s/</loc><lastmod>%s</lastmod></url>' % (SITE, lm['/'][1])]
    for u in paths:
        alts = ''.join('<xhtml:link rel="alternate" hreflang="%s" href="%s%s%s"/>' % (hl, SITE, pf, u)
                       for hl, pf in (('kn', ''), ('en', '/en'), ('x-default', '/en')))
        for pf in ('', '/en'):
            sm.append('  <url><loc>%s%s%s</loc><lastmod>%s</lastmod>%s</url>' % (SITE, pf, u, lm[pf + u][1], alts))
    sm.append('</urlset>')
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(sm) + '\n')

    # js/texts.js: which works have their text on the site, for the cards, filters and counts
    open(os.path.join(ROOT, 'js', 'texts.js'), 'w', encoding='utf-8').write(
        'window.CK_TEXTS=' + json.dumps({i: 1 for i in text_ids()}, separators=(',', ':')) + ';\n')

    # service worker
    shell = ['/', '/works/', '/en/works/', '/sanchaya/', '/en/sanchaya/', '/manifest.webmanifest', '/img/logo.png', '/img/ico/android-chrome-192x192.png',
             '/fonts/noto-sans-kannada-kannada.woff2', '/fonts/noto-sans-kannada-latin.woff2']
    shell += ['/css/%s.css?v=%s' % (c, v) for c in ('fonts', 'portal', 'site', 'page')]
    shell += ['/js/%s.js?v=%s' % (j, v) for j in ('i18n', 'search', 'data', 'texts', 'app', 'hscroll', 'pwa')]
    if os.path.exists(os.path.join(ROOT, 'js', 'fulltext.js')):
        shell.append('/js/fulltext.js?v=%s' % v)
    for f in ('js/reader.js', 'css/reader.css'):
        if os.path.exists(os.path.join(ROOT, f)):
            shell.append('/%s?v=%s' % (f, v))
    sw = open(os.path.join(ROOT, 'tools', 'sw.template.js'), encoding='utf-8').read()
    sw = sw.replace('__VERSION__', v).replace('__SHELL__', json.dumps(shell))
    open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8').write(sw)
    print('pages', len(rows), 'x 2 languages; sitemap urls', 1 + 2 * len(paths), 'version', v)


if __name__ == '__main__':
    main()
