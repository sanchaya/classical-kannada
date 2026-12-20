"""The Listen page, /listen/ and /en/listen/: every work with a recording, each with a play
button and its parts, for listening without the text. Called from build_pages.py once per
language. The recordings stay on the Internet Archive; audio/<work id>/index.json says where
(u) and which stanzas are recorded (r). The page plays them with js/listen.js.
"""
import hashlib, json, os, re

KD = str.maketrans('0123456789', '೦೧೨೩೪೫೬೭೮೯')


def recorded(root):
    out = {}
    adir = os.path.join(root, 'audio')
    for wid in sorted(os.listdir(adir)) if os.path.isdir(adir) else []:
        f = os.path.join(adir, wid, 'index.json')
        if re.match(r'KN-\d+$', wid) and os.path.exists(f):
            j = json.load(open(f, encoding='utf-8'))
            if j.get('u') and j.get('r'):
                out[wid] = j
    return out


def parts(root, wid, rec):
    """Sections of the text by its ## headings, as paragraph ranges, with how many are recorded."""
    s = open(os.path.join(root, 'texts', wid + '.txt'), encoding='utf-8').read().replace('\r\n', '\n').strip()
    ps = [p for p in re.split(r'\n\s*\n', s) if p.strip()]
    out, cur = [], None
    for t, p in enumerate(ps, 1):
        first = p.strip().split('\n')[0]
        if first.startswith('#'):
            name = re.sub(r'^#+\s*', '', first).strip()
            # A heading starts a new part only once the part has text, as in the reader.
            if cur is None or cur['body']:
                cur = {'t': name, 'a': t, 'b': t, 'body': 0}; out.append(cur)
            else:
                cur['t'] = name
        else:
            if cur is None:
                cur = {'t': '', 'a': t, 'b': t, 'body': 0}; out.append(cur)
            cur['body'] += 1
        cur['b'] = t
    keys = set(int(k.split('/')[1]) for k in rec['r'])
    for p in out:
        p['n'] = sum(1 for t in range(p['a'], p['b'] + 1) if t in keys)
    return [p for p in out if p['n']]


def page(bp, d, v):
    """bp is the build_pages module, for its page parts and the current language."""
    B, L, P, e = bp.B, bp.L, bp.pre(), bp.e
    kn = bp.LANG == 'kn'
    num = (lambda n: str(n).translate(KD)) if kn else str
    rows = {w['id']: w for w in d['rows']}
    recs = recorded(bp.ROOT)
    works = []
    for wid, rec in recs.items():
        w = rows.get(wid)
        if not w or not os.path.exists(os.path.join(bp.ROOT, 'texts', wid + '.txt')):
            continue
        ps = parts(bp.ROOT, wid, rec)
        if ps:
            works.append((w, rec, ps))
    if kn:
        ttl = 'ಕೇಳಿ: ಅಭಿಜಾತ ಕನ್ನಡ ಕೃತಿಗಳ ಧ್ವನಿಮುದ್ರಣ | ' + bp.NAME
        desc = 'ಅಭಿಜಾತ ಕನ್ನಡ, ಶಾಸ್ತ್ರೀಯ ಕನ್ನಡ ಕೃತಿಗಳನ್ನು ಓದಿ ಕೇಳಿಸುವ ಧ್ವನಿಮುದ್ರಣಗಳು, ಭಾಗ ಭಾಗವಾಗಿ. ಪಠ್ಯವಿಲ್ಲದೆಯೂ ಕೇಳಬಹುದು.'
    else:
        ttl = 'Listen: classical Kannada works read aloud | ' + bp.NAME_EN
        desc = 'Recordings of classical Kannada (Abhijata Kannada, Shastriya Kannada) works read aloud, part by part, to listen to without the text.'
    url = bp.SITE + P + '/listen/'
    ld = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'url': url, 'name': ttl, 'description': desc,
          'inLanguage': bp.LANG, 'license': bp.LICENSE, 'isPartOf': {'@type': 'WebSite', 'name': L(bp.NAME, bp.NAME_EN), 'url': bp.SITE + '/'}}
    h = bp.head(ttl, desc, '/listen/', v, ld) + bp.topbar('listen')
    h.insert(h.index('</head>'), '<link rel="stylesheet" href="/css/listen.css?v=%s">' % v)
    body = ['<main id="main" class="wpage lpage"><h1>%s</h1>' % B('ಕೇಳಿ', 'Listen'),
            '<p class="tagline">%s</p>' % B('ಕೃತಿಗಳನ್ನು ಕನ್ನಡ ಯಂತ್ರಧ್ವನಿಯಲ್ಲಿ ಓದಿ ಕೇಳಿಸಿದ ಧ್ವನಿಮುದ್ರಣಗಳು. ಓದುತ್ತಾ ಕೇಳಲು ಕೃತಿಯ ಪುಟದಲ್ಲಿ “ಇಲ್ಲೇ ಓದಿ” ತೆರೆಯಿರಿ.',
                                            'The works read aloud by a Kannada computer voice. To read along, open “Read here” on a work’s page.')]
    data = []
    if not works:
        body.append('<p>%s</p>' % B('ಧ್ವನಿಮುದ್ರಣಗಳು ಸಿದ್ಧವಾಗುತ್ತಿವೆ.', 'The recordings are being made.'))
    body.append('<ul class="lworks">')
    for i, (w, rec, ps) in enumerate(sorted(works, key=lambda x: x[0]['id'])):
        title = L(w['title_kannada'], w['title_roman'] or w['title_kannada'])
        by = L(w.get('author_kn') or w['author_or_attribution'], w['author_or_attribution'])
        total = sum(p['n'] for p in ps)
        data.append({'id': w['id'], 'u': rec['u'], 't': title, 'by': by,
                     'p': [[p['t'] or title, p['a'], p['b']] for p in ps]})
        meta = B('%s ಭಾಗಗಳು · %s ಪದ್ಯಗಳು' % (num(len(ps)), num(total)), '%d parts · %d stanzas' % (len(ps), total)) if len(ps) > 1 else \
            B('%s ಪದ್ಯಗಳು' % num(total), '%d stanzas' % total)
        body.append('<li class="lw" data-w="%d"><div class="lwh">'
                    '<button type="button" class="lplay" data-w="%d" data-p="0" aria-label="%s"><span aria-hidden="true">▶</span></button>'
                    '<div class="lwt"><a href="%s/works/%s/">%s</a><span class="meta">%s · %s</span></div></div>' % (
                        i, i, e(B('%s ಕೇಳಿ' % title, 'Play %s' % title)), P, w['id'].lower(), e(title), e(by), meta))
        if len(ps) > 1:
            body.append('<details><summary>%s</summary><ol class="lparts">' % B('ಭಾಗಗಳು', 'Parts'))
            for j, p in enumerate(ps):
                body.append('<li><button type="button" class="lpart" data-w="%d" data-p="%d"><span class="lpi" aria-hidden="true">▶</span>'
                            '<span class="lpt">%s</span><span class="meta">%s</span></button></li>' % (
                                i, j, e(p['t'] or title), B('%s ಪದ್ಯ' % num(p['n']), '%d' % p['n'])))
            body.append('</ol></details>')
        body.append('</li>')
    body.append('</ul>')
    body.append('<div class="lbar" hidden role="region" aria-label="%s"><div class="lnow"><span class="lnt"></span><span class="lnp meta"></span></div>'
                '<div class="lctl"><button type="button" class="lprev" aria-label="%s">⏮</button>'
                '<button type="button" class="lpp" aria-label="%s">▶</button>'
                '<button type="button" class="lnext" aria-label="%s">⏭</button>'
                '<button type="button" class="lrate" aria-label="%s">1×</button></div></div>' % (
                    B('ಈಗ ಕೇಳುತ್ತಿರುವುದು', 'Now playing'), B('ಹಿಂದಿನ ಪದ್ಯ', 'Previous stanza'), B('ಕೇಳಿ ಅಥವಾ ನಿಲ್ಲಿಸಿ', 'Play or pause'),
                    B('ಮುಂದಿನ ಪದ್ಯ', 'Next stanza'), B('ವೇಗ', 'Speed')))
    body.append('<script type="application/json" id="listen-data">%s</script>' % json.dumps(
        {'w': data, 'l': {'st': L('ಪದ್ಯ', 'Stanza'), 'err': L('ಈ ಧ್ವನಿಮುದ್ರಣ ಈಗ ಸಿಗುತ್ತಿಲ್ಲ. ಸ್ವಲ್ಪ ಹೊತ್ತಿನ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.', 'This recording can’t be reached right now. Try again in a little while.'),
                          'kn': kn}}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    body.append('<script src="/js/listen.js?v=%s" defer></script>' % v)
    body.append('</main>')
    out_dir = os.path.join(bp.ROOT, P.strip('/'), 'listen') if P else os.path.join(bp.ROOT, 'listen')
    os.makedirs(out_dir, exist_ok=True)
    open(os.path.join(out_dir, 'index.html'), 'w', encoding='utf-8').write('\n'.join(h + body + bp.foot(v)))
    return {P + '/listen/': hashlib.sha1('\n'.join(body).encode('utf-8')).hexdigest()}
