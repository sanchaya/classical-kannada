#!/usr/bin/env python3
"""Draws the link-preview (share) images, 1200x630 PNG.

img/og.png       site image, Kannada first
img/og-en.png    site image, English first
img/og/<id>.png  one image per work: title, poet and period colour

Needs Pillow with raqm (for Kannada shaping), fontTools and brotli
(to read the site's own woff2 fonts). Run from anywhere:
    python3 tools/build_og.py          # everything
    python3 tools/build_og.py --site   # only the two site images
"""
import io
import json
import os
import re
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1200, 630
INK, MUTED, LINE = (34, 34, 34), (102, 102, 102), (226, 226, 226)
PERIOD_EN = ['5th–9th c.', '850–1100', '1100–1400', '1400–1600', '1600–1800', 'Studies']
KN_RE = re.compile('[ಀ-೿‌‍।॥]')

_tmp = tempfile.mkdtemp(prefix='ogfonts-')
_cache = {}


def ttf(rel):
    out = os.path.join(_tmp, os.path.basename(rel) + '.ttf')
    if not os.path.exists(out):
        f = TTFont(os.path.join(ROOT, rel))
        f.flavor = None
        f.save(out)
    return out


def font(script, size, weight):
    """script 'kn' or 'la'; weight 400 or 700 (sans, variable)."""
    key = (script, size, weight)
    if key not in _cache:
        # The Latin part of the site's Kannada font has no bold, so Latin text uses
        # Noto Sans (SIL Open Font License), kept in tools/og-fonts.
        rel = 'fonts/noto-sans-kannada-kannada.woff2' if script == 'kn' else 'tools/og-fonts/noto-sans-latin.woff2'
        f = ImageFont.truetype(ttf(rel), size, layout_engine=ImageFont.Layout.RAQM)
        try:
            f.set_variation_by_axes([weight])
        except Exception:
            pass
        _cache[key] = f
    return _cache[key]


def runs(text):
    out, cur, kind = [], '', None
    for ch in text:
        k = 'kn' if KN_RE.match(ch) else ('sp' if ch == ' ' else 'la')
        if k == 'sp':
            k = kind or 'la'
        if kind is not None and k != kind:
            out.append((kind, cur))
            cur = ''
        kind, cur = k, cur + ch
    if cur:
        out.append((kind, cur))
    return out


def width(text, size, weight):
    return sum(font(s, size, weight).getlength(t) for s, t in runs(text))


def draw_text(d, x, y, text, size, weight=400, fill=INK):
    """y is the baseline."""
    for s, t in runs(text):
        f = font(s, size, weight)
        d.text((x, y), t, font=f, fill=fill, anchor='ls')
        x += f.getlength(t)
    return x


def wrap(text, size, weight, maxw, lines=2):
    words, out, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if width(t, size, weight) <= maxw or not cur:
            cur = t
        else:
            out.append(cur)
            cur = w
    if cur:
        out.append(cur)
    return out if len(out) <= lines else None


def fit(text, sizes, weight, maxw, lines=2):
    for s in sizes:
        r = wrap(text, s, weight, maxw, lines)
        if r and all(width(l, s, weight) <= maxw for l in r):
            return s, r
    s = sizes[-1]
    r = wrap(text, s, weight, maxw, 99)
    r = r[:lines]
    while width(r[-1] + '…', s, weight) > maxw and ' ' in r[-1]:
        r[-1] = r[-1].rsplit(' ', 1)[0]
    r[-1] += '…'
    return s, r


def hexrgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def logo(h):
    im = Image.open(os.path.join(ROOT, 'img', 'logo.png')).convert('RGBA')
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)


def save(im, rel):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im = im.convert('P', palette=Image.ADAPTIVE, colors=128)
    im.save(path, optimize=True)


def site(periods, en):
    im = Image.new('RGB', (W, H), 'white')
    d = ImageDraw.Draw(im)
    lg = logo(76)
    im.paste(lg, (72, 56), lg)
    kn_name, en_name = 'ಅಭಿಜಾತ ಕನ್ನಡ ಸಂಚಯ', 'Classical Kannada Sanchaya'
    kn_tag = 'ಹಲ್ಮಿಡಿಯ ಕಲ್ಲಿನಿಂದ ಹರಿದಾಸರ ಹಾಡಿನವರೆಗೆ, ಒಂದೇ ಹುಡುಕಾಟದಲ್ಲಿ'
    en_tag = 'From the Halmidi stone to the songs of the Haridasas, in one search'
    if en:
        draw_text(d, 72, 262, en_name, 72, 700)
        draw_text(d, 72, 326, kn_name, 42, 700, MUTED)
        draw_text(d, 72, 392, en_tag, 30, 400, MUTED)
    else:
        draw_text(d, 72, 268, kn_name, 84, 700)
        draw_text(d, 72, 330, en_name, 40, 400, MUTED)
        draw_text(d, 72, 396, kn_tag, 30, 400, MUTED)
    gap, x0, y0, bh = 14, 72, 450, 86
    bw = (W - 2 * x0 - gap * 5) / 6
    for i, p in enumerate(periods):
        x = x0 + i * (bw + gap)
        d.rounded_rectangle((x, y0, x + bw, y0 + bh), 12, fill=hexrgb(p['color']))
        lab = PERIOD_EN[i] if en else p['years']
        s = 22
        while width(lab, s, 700) > bw - 20 and s > 14:
            s -= 1
        draw_text(d, x + (bw - width(lab, s, 700)) / 2, y0 + bh / 2 + s * 0.36, lab, s, 700, (255, 255, 255))
    url = 'classicalkannada.org'
    draw_text(d, W - 72 - width(url, 26, 700), 590, url, 26, 700, INK)
    note = 'A community effort · CC BY-SA 4.0' if en else 'ಸಮುದಾಯದ ಕೊಡುಗೆ · CC BY-SA 4.0'
    draw_text(d, 72, 590, note, 22, 400, MUTED)
    save(im, 'img/og-en.png' if en else 'img/og.png')


def work(w, period, has_text):
    im = Image.new('RGB', (W, H), 'white')
    d = ImageDraw.Draw(im)
    col = hexrgb(period['color'])
    d.rectangle((0, 0, 28, H), fill=col)
    lg = logo(54)
    im.paste(lg, (80, 48), lg)
    nm = 'ಅಭಿಜಾತ ಕನ್ನಡ ಸಂಚಯ · Classical Kannada Sanchaya'
    s = 24
    draw_text(d, W - 72 - width(nm, s, 700), 86, nm, s, 700, MUTED)
    d.line((80, 128, W - 72, 128), fill=LINE, width=2)
    maxw = W - 80 - 72
    kn = (w.get('title_kannada') or '').strip()
    ro = (w.get('title_roman') or '').strip()
    # y is a baseline. Kannada vowel signs and conjuncts reach far below it.
    y = 150
    if kn:
        ks, kl = fit(kn, [88, 80, 72, 64, 58], 700, maxw)
        for i, l in enumerate(kl):
            y += ks * (1.05 if i == 0 else 1.45)
            draw_text(d, 80, y, l, ks, 700)
        y += ks * 0.42
    if ro and ro != kn:
        rs, rl = fit(ro, [42, 38, 34, 30], 400, maxw)
        for l in rl:
            y += rs * 1.3
            draw_text(d, 80, y, l, rs, 400, MUTED)
    pk = (w.get('author_kn') or '').strip()
    pe = (w.get('author_or_attribution') or '').strip()
    poet = ' · '.join(p for p in (pk, pe) if p)
    if poet:
        ps, pl = fit(poet, [32, 30, 28, 26], 700, maxw, 1)
        y += 22 + ps * 1.2
        assert y < 530, w['id']
        draw_text(d, 80, y, pl[0], ps, 700, INK)
    lab = '%s · %s' % (period['years'], PERIOD_EN[period['i']])
    lw = width(lab, 24, 700) + 36
    d.rounded_rectangle((80, 548, 80 + lw, 594), 23, fill=col)
    draw_text(d, 98, 580, lab, 24, 700, (255, 255, 255))
    if has_text:
        rt = 'ಇಲ್ಲೇ ಓದಿ · Read here'
        rx = 80 + lw + 16
        rw = width(rt, 24, 700) + 36
        d.rounded_rectangle((rx, 548, rx + rw, 594), 23, outline=(30, 120, 60), width=3)
        draw_text(d, rx + 18, 580, rt, 24, 700, (30, 120, 60))
    url = 'classicalkannada.org'
    draw_text(d, W - 72 - width(url, 26, 700), 582, url, 26, 700, INK)
    save(im, 'img/og/%s.png' % w['id'].lower())


def project(pr, color):
    """Preview card for another Sanchaya project that has no preview image of its own."""
    im = Image.new('RGB', (W, H), 'white')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 28, H), fill=color)
    lg = logo(64)
    im.paste(lg, (80, 56), lg)
    maxw = W - 80 - 72
    ks, kl = fit(pr['kn'], [104, 92, 84, 76, 70], 700, maxw, 1)
    if kl[0].endswith('…'):
        ks, kl = fit(pr['kn'], [72, 64, 58], 700, maxw, 2)
    y = 170
    for i, l in enumerate(kl):
        y += ks * (1.05 if i == 0 else 1.45)
        draw_text(d, 80, y, l, ks, 700)
    y += ks * 0.42 + 46
    draw_text(d, 80, y, pr['en'], 46, 400, MUTED)
    ds, dl = fit(pr['dkn'], [32, 30, 28], 400, maxw, 1 if len(kl) > 1 else 2)
    y += 24
    for l in dl:
        y += ds * 1.5
        draw_text(d, 80, y, l, ds, 400, INK)
    host = re.sub(r'^https?://|/$', '', pr['url'])
    draw_text(d, W - 72 - width(host, 26, 700), 582, host, 26, 700, INK)
    save(im, 'img/projects/%s.png' % pr['id'])


def projects(periods):
    path = os.path.join(ROOT, 'tools', 'projects.json')
    if not os.path.exists(path):
        return
    for i, pr in enumerate(json.load(open(path, encoding='utf-8'))):
        project(pr, hexrgb(periods[i % (len(periods) - 1)]['color']))


def slug(url):
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r'^https?://|/$', '', url).lower()).strip('-')


def sthumb(it, color):
    """Small card for the all-projects page (/sanchaya/), for projects without a picture of their own,
    and as the fallback when that picture fails to load. 480x252 WebP in img/sp/."""
    im = Image.new('RGB', (W, H), 'white')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 40, H), fill=color)
    lg = logo(84)
    im.paste(lg, (96, 64), lg)
    maxw = W - 96 - 72
    ks, kl = fit(it['kn'], [132, 116, 104, 92], 700, maxw, 1)
    if kl[0].endswith('…'):
        ks, kl = fit(it['kn'], [96, 84, 76], 700, maxw, 2)
    y = 220
    for i, l in enumerate(kl):
        y += ks * (1.0 if i == 0 else 1.4)
        draw_text(d, 96, y, l, ks, 700)
    if len(kl) == 1:
        y += ks * 0.4 + 70
        es, el = fit(it['en'], [64, 56, 50], 400, maxw, 1)
        draw_text(d, 96, y, el[0], es, 400, MUTED)
    out = os.path.join(ROOT, 'img', 'sp', slug(it['url']) + '.webp')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im.resize((480, 252), Image.LANCZOS).save(out, 'WEBP', quality=80, method=6)


def sthumbs(periods):
    path = os.path.join(ROOT, 'tools', 'sanchaya_all.json')
    if not os.path.exists(path):
        return
    for gi, g in enumerate(json.load(open(path, encoding='utf-8'))):
        c = hexrgb(periods[gi % len(periods)]['color'])
        for it in g['items']:
            sthumb(it, c)


def main():
    s = open(os.path.join(ROOT, 'js', 'data.js'), encoding='utf-8').read()
    data = json.loads(s[s.index('=') + 1:].rstrip().rstrip(';'))
    periods = data['cfg']['periods']
    site(periods, False)
    site(periods, True)
    projects(periods)
    sthumbs(periods)
    if '--site' in sys.argv:
        return
    by = {}
    for i, p in enumerate(periods):
        by[p['value']] = dict(p, i=i)
    tdir = os.path.join(ROOT, 'texts')
    texts = {f[:-4] for f in os.listdir(tdir) if f.endswith('.txt')} if os.path.isdir(tdir) else set()
    keep = set()
    for w in data['rows']:
        p = by.get(w.get('period')) or dict(periods[-1], i=len(periods) - 1)
        work(w, p, w['id'] in texts)
        keep.add(w['id'].lower() + '.png')
    odir = os.path.join(ROOT, 'img', 'og')
    for f in os.listdir(odir):
        if f not in keep:
            os.remove(os.path.join(odir, f))
    print('share images: 2 site, %d works' % len(keep))


if __name__ == '__main__':
    main()
