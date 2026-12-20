#!/usr/bin/env python3
"""Whole works read aloud, kept on the Internet Archive: one item per work, one mp3 per
stanza or passage (0001.mp3, 0002.mp3 ... by paragraph), and the timings in index/*.json.
The portal keeps only audio/<work id>/index.json, which says where the files are.

Used by .github/workflows/audio-works.yml. Upload keys come from the IA_ACCESS_KEY and
IA_SECRET_KEY repository secrets.

  audio_ia.py plan  --works KN-0131,KN-0134 --size 30000   (empty --works: every text)
  audio_ia.py items --works '["KN-0131"]'
  audio_ia.py fetch --work KN-0131 --from 1 --to 238 --dir out
  audio_ia.py push  --work KN-0131 --from 1 --to 238 --dir out
  audio_ia.py merge --parts parts/ --works '["KN-0131"]'
"""
import argparse, glob, json, os, re, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from make_audio import paras, work_tags  # noqa: E402

KN = re.compile(r'[ಀ-೿]')
SITE = 'https://classicalkannada.org'


def ident(wid):
    return 'abhijata-kannada-%s-audio' % wid.lower()


def part_name(a, b):
    return 'index/%04d-%04d.json' % (a, b)


def all_works():
    return sorted(f[:-4] for f in os.listdir(os.path.join(ROOT, 'texts')) if re.match(r'KN-\d+\.txt$', f))


def session():
    import internetarchive
    k, s = os.environ.get('IA_ACCESS_KEY', ''), os.environ.get('IA_SECRET_KEY', '')
    if not k or not s:
        sys.exit('IA_ACCESS_KEY and IA_SECRET_KEY are not set')
    return internetarchive.get_session(config={'s3': {'access': k, 'secret': s}})


def plan(a):
    works = [w.strip().upper() for w in a.works.split(',') if w.strip()] or all_works()
    chunks = []
    for w in works:
        ps = paras(w)
        start, size = 1, 0
        for t, p in enumerate(ps, 1):
            size += len(KN.findall(p))
            if size >= a.size or t == len(ps):
                chunks.append({'w': w, 'a': start, 'b': t, 'n': '%s-%04d' % (w, start)})
                start, size = t + 1, 0
    print('chunks=' + json.dumps(chunks))
    print('works=' + json.dumps(works))
    print('%d works, %d chunks' % (len(works), len(chunks)), file=sys.stderr)


def items(a):
    ses = session()
    for w in json.loads(a.works):
        t = work_tags(w)
        it = ses.get_item(ident(w))
        page = '%s/works/%s/' % (SITE, w.lower())
        md = {
            'mediatype': 'audio',
            'collection': 'opensource_audio',
            'title': '%s – read aloud' % t['album'],
            'creator': t['artist'],
            'language': 'kan',
            'subject': ['Kannada', 'classical Kannada', 'ಅಭಿಜಾತ ಕನ್ನಡ', 'audiobook', 'read aloud'] +
                       [g.strip() for g in t['genre'].split(';') if g.strip()],
            'licenseurl': 'https://creativecommons.org/licenses/by-sa/4.0/',
            'description': (
                '<p>%s, read aloud in full by a computer voice: one file for each stanza, passage or heading, '
                'in the order of the text on <a href="%s">%s</a>.</p>'
                '<p>%s, ಪೂರ್ಣ ಪಠ್ಯ, ಗಣಕ ಧ್ವನಿಯಲ್ಲಿ. ಪ್ರತಿ ಪದ್ಯಕ್ಕೂ ಒಂದು ಕಡತ, <a href="%s">ಅಭಿಜಾತ ಕನ್ನಡ ಸಂಚಯ</a>ದ ಪಠ್ಯದ ಕ್ರಮದಲ್ಲಿ.</p>'
                '<p>Part of Abhijata Kannada Sanchaya (classicalkannada.org). The text is in the public domain. '
                'Voice: Kannada text-to-speech model Fastspeech2_HS from IIT Madras, CC BY 4.0. '
                'These recordings are shared under CC BY-SA 4.0. A computer voice can mispronounce words '
                'or run two words together.</p>') % (t['album'], page, page, t['kn'] or t['album'], page),
            'source': page,
        }
        if t['date']:
            md['coverage'] = t['date']
        cover = os.path.join(ROOT, 'img', 'og', '%s.png' % w.lower())
        files = {'cover.png': cover} if os.path.exists(cover) else {}
        if not it.exists:
            print('making', it.identifier, flush=True)
            if not files:
                files = {'README.txt': _readme(w)}
            r = it.upload(files, metadata=md, retries=10, retries_sleep=30, checksum=True, queue_derive=False)
            for x in r:
                x.raise_for_status()
        else:
            print('updating', it.identifier, flush=True)
            r = it.modify_metadata(md)
            if r.status_code not in (200, 400):   # 400: nothing changed
                print(r.status_code, r.text[:300])


def _readme(w):
    p = os.path.join(os.environ.get('RUNNER_TEMP', '/tmp'), 'README-%s.txt' % w)
    open(p, 'w', encoding='utf-8').write('%s/works/%s/\n' % (SITE, w.lower()))
    return p


def fetch(a):
    url = 'https://archive.org/download/%s/%s' % (ident(a.work), part_name(a.a, a.b))
    os.makedirs(a.dir, exist_ok=True)
    try:
        data = urllib.request.urlopen(url, timeout=60).read()
        json.loads(data)
        open(os.path.join(a.dir, 'index.json'), 'wb').write(data)
        print('found earlier timings:', url)
    except Exception as e:
        print('no earlier timings (%s)' % e)


def md5(path):
    import hashlib
    h = hashlib.md5()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def push(a):
    ses = session()
    it = ses.get_item(ident(a.work))
    idx = json.load(open(os.path.join(a.dir, 'index.json'), encoding='utf-8'))
    files = {}
    for k in idx:
        t = int(k.split('/')[1])
        f = os.path.join(a.dir, '%04d.mp3' % t)
        if os.path.exists(f):
            files['%04d.mp3' % t] = f
    files[part_name(a.a, a.b)] = os.path.join(a.dir, 'index.json')
    print('uploading %d files to %s' % (len(files), it.identifier), flush=True)
    have = {f.get('name'): f.get('md5') for f in (it.files or [])}
    # two files at a time (the archive takes one item's files in turn), and wait and try again when the archive is slow, so a busy
    # moment does not throw away a part that took most of an hour to record
    names = [n for n in sorted(files) if not (have.get(n) and have[n] == md5(files[n]))]
    mp3s = [n for n in names if not n.endswith('.json')]

    import threading
    local = threading.local()

    def one(n):
        if not hasattr(local, 'item'):   # a connection of its own for each worker
            local.item = session().get_item(it.identifier)
        item = local.item
        for k in range(8):
            try:
                rs = item.upload({n: files[n]}, retries=10, retries_sleep=30, checksum=False,
                                 queue_derive=False, request_kwargs={'timeout': 600})
                for r in rs:
                    if r is not None and hasattr(r, 'raise_for_status'):
                        r.raise_for_status()
                return None
            except Exception as e:
                wait = min(600, 30 * 2 ** k)
                print('  %s: %r, trying again in %ds' % (n, e, wait), flush=True)
                time.sleep(wait)
        return n

    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(2) as pool:
        left = [n for n in pool.map(one, mp3s) if n]
    if not left:   # the timings go last, and only when every recording is there
        left = [n for n in names if n.endswith('.json') and one(n)]
    print('not uploaded:', left, flush=True)
    if left:
        sys.exit(1)


def merge(a):
    works = json.loads(a.works)
    for w in works:
        out = os.path.join(ROOT, 'audio', w, 'index.json')
        cur = json.load(open(out, encoding='utf-8')) if os.path.exists(out) else {}
        rec = dict(cur.get('r', {}))
        try:   # timings already on the Internet Archive, from this run or earlier ones
            meta = json.load(urllib.request.urlopen('https://archive.org/metadata/%s/files' % ident(w), timeout=60))
            for x in meta.get('result', []):
                if re.match(r'index/\d+-\d+\.json$', x.get('name', '')):
                    u = 'https://archive.org/download/%s/%s' % (ident(w), x['name'])
                    rec.update(json.load(urllib.request.urlopen(u, timeout=60)))
        except Exception as e:
            print('could not read timings from the Internet Archive for', w, e)
        for f in glob.glob(os.path.join(a.parts, '**', 'index.json'), recursive=True):
            d = json.load(open(f, encoding='utf-8'))
            rec.update({k: v for k, v in d.items() if k.startswith(w + '/')})
        if not rec:
            continue
        os.makedirs(os.path.dirname(out), exist_ok=True)
        keys = sorted(rec, key=lambda k: int(k.split('/')[1]))
        slim = {k: {x: y for x, y in rec[k].items() if x != 'v'} for k in keys}   # the reader needs d and s only
        json.dump({'u': 'https://archive.org/download/%s/' % ident(w), 'r': slim},
                  open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(w, len(rec), 'recordings')
    if a.derive:
        ses = session()
        for w in works:
            try:
                ses.get_item(ident(w)).derive()
            except Exception as e:
                print('derive', w, e)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['plan', 'items', 'fetch', 'push', 'merge'])
    ap.add_argument('--works', default='')
    ap.add_argument('--work', default='')
    ap.add_argument('--from', dest='a', type=int, default=1)
    ap.add_argument('--to', dest='b', type=int, default=0)
    ap.add_argument('--dir', default='')
    ap.add_argument('--parts', default='')
    ap.add_argument('--size', type=int, default=30000)
    ap.add_argument('--derive', action='store_true')
    a = ap.parse_args()
    globals()[a.cmd](a)


if __name__ == '__main__':
    main()
