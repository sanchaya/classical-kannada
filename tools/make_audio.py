#!/usr/bin/env python3
"""Make read-aloud audio for the home page's lines from the classics (tools/lines-src.json).

Runs in the "Make read-aloud audio" GitHub Action, with the Kannada FastSpeech2 + HiFi-GAN
voice from https://github.com/smtiitm/Fastspeech2_HS (IIT Madras, CC BY 4.0) checked out in
--tts. Writes audio/<work id>/<paragraph>.mp3 and audio/index.json, which gives each file's
length and the time each line of the stanza starts, so the page can follow along.

  python tools/make_audio.py --tts ../fs2 [--voice female] [--only KN-0015/626]
"""
import argparse, json, os, re, subprocess, sys, tempfile, time, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RATE = 22050
GAP_LINE, GAP_HEAD, GAP_TAIL = 0.38, 0.15, 0.30
# Works whose verse lines are songs that end at whole words. In every other work a verse
# line can stop in the middle of a word (vritta, kanda, shatpadi), so the first word of the
# next line is read with the line before it.
WHOLE_LINES = {'KN-0131', 'KN-0134', 'KN-0159', 'KN-0177', 'KN-0178'}


def paras(wid):
    s = open(os.path.join(ROOT, 'texts', wid + '.txt'), encoding='utf-8').read().replace('\r\n', '\n').strip()
    return [p for p in re.split(r'\n\s*\n', s) if p.strip()]


def clean(line):
    s = line
    s = re.sub(r'[|॥।]+\s*[ಪ೦-೯0-9]*\s*[|॥।]*', ' ', s)   # verse numbers and refrain marks
    s = s.replace('ಱ', 'ರ').replace('ೞ', 'ಳ').replace('ಽ', '')
    s = s.replace('‌', '').replace('‍', '')
    s = re.sub(r'[!?.,;:"“”‘’()\[\]—–]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


_WORDS = None


def interior_words():
    """How often each word stands inside a line (not at its start or end) in all the texts.
    A word seen there is a whole word; a piece of a word split across two lines is not."""
    global _WORDS
    if _WORDS is None:
        from collections import Counter
        _WORDS = Counter()
        for f in os.listdir(os.path.join(ROOT, 'texts')):
            if not f.endswith('.txt'):
                continue
            for l in open(os.path.join(ROOT, 'texts', f), encoding='utf-8'):
                w = clean(l).split(' ')
                _WORDS.update(w[1:-1])
    return _WORDS


def split_word(a, b):
    """Does a verse line end in the middle of a word? a: its last word, b: the next line's first."""
    c = interior_words()
    return c[a] < 2 or c[b] < 2


def speech_lines(wid, text):
    """The stanza's lines as written, and the words to say for each."""
    raw = [l.strip() for l in text.split('\n') if l.strip()]
    said = [clean(l) for l in raw]
    for i in range(len(said) - 1):
        a, b = said[i], said[i + 1]
        if not a or not b:
            continue
        hyph = a.endswith('-')
        if hyph:
            a = a[:-1].rstrip()
        ends_verse = re.search(r'[|॥।]\s*[ಪ೦-೯0-9]*\s*[|॥।]?\s*$', raw[i])
        head, _, rest = b.partition(' ')
        if rest and (hyph or (wid not in WHOLE_LINES and not ends_verse and split_word(a.split(' ')[-1], head))):
            said[i] = a + head
            said[i + 1] = rest
        else:
            said[i] = a
    return raw, said


def load(tts, voice):
    sys.path.insert(0, tts)
    sys.path.insert(0, os.path.join(tts, 'hifigan'))
    os.chdir(tts)
    import torch, yaml
    from espnet2.bin.tts_inference import Text2Speech
    from models import Generator
    from env import AttrDict
    from text_preprocess_for_inference import TTSDurAlignPreprocessor
    vdir = os.path.join('vocoder', voice, 'dravidian', 'hifigan')
    h = AttrDict(json.load(open(os.path.join(vdir, 'config.json'))))
    gen = Generator(h)
    gen.load_state_dict(torch.load(os.path.join(vdir, 'generator'), map_location='cpu')['generator'])
    gen.eval(); gen.remove_weight_norm()
    mdir = os.path.join('kannada', voice, 'model')
    cfg = yaml.safe_load(open(os.path.join(mdir, 'config.yaml')))
    here = os.path.abspath(mdir)
    cfg['normalize_conf']['stats_file'] = os.path.join(here, 'feats_stats.npz')
    cfg['pitch_normalize_conf']['stats_file'] = os.path.join(here, 'pitch_stats.npz')
    cfg['energy_normalize_conf']['stats_file'] = os.path.join(here, 'energy_stats.npz')
    yaml.dump(cfg, open(os.path.join(mdir, 'config.yaml'), 'w'))
    t2s = Text2Speech(train_config=os.path.join(mdir, 'config.yaml'), model_file=os.path.join(mdir, 'model.pth'), device='cpu')
    pre = TTSDurAlignPreprocessor()

    def say(text, alpha):
        import numpy as np
        words, _ = pre.preprocess(text, 'kannada', voice)
        with torch.inference_mode():
            out = t2s(' '.join(words), decode_conf={'alpha': alpha})
            y = gen(out['feat_gen_denorm'].T.unsqueeze(0) * 2.3262).squeeze()
        return (y.clamp(-1, 1) * 32767).numpy().astype('int16')
    return say


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--tts', required=True)
    ap.add_argument('--voice', default='female')
    ap.add_argument('--alpha', type=float, default=1.1, help='speed: higher is slower')
    ap.add_argument('--only', default='')
    ap.add_argument('--force', action='store_true')
    a = ap.parse_args()
    tts = os.path.abspath(a.tts)
    import numpy as np
    src = json.load(open(os.path.join(ROOT, 'tools', 'lines-src.json'), encoding='utf-8'))
    idx_path = os.path.join(ROOT, 'audio', 'index.json')
    idx = json.load(open(idx_path, encoding='utf-8')) if os.path.exists(idx_path) else {}
    jobs = []
    for wid, t, _ in src:
        key = '%s/%d' % (wid, t)
        if a.only and key not in a.only.split(','):
            continue
        if key in idx and not a.force:
            continue
        p = paras(wid)[t - 1]
        if not re.search(r'[ಀ-೿]', p):
            continue
        jobs.append((key, wid, t, p))
    print('stanzas to make:', len(jobs), flush=True)
    if not jobs:
        return
    say = load(tts, a.voice)
    fails = []
    for n, (key, wid, t, p) in enumerate(jobs, 1):
        t0 = time.time()
        raw, said = speech_lines(wid, p)
        pcm, starts, pos = [np.zeros(int(GAP_HEAD * RATE), 'int16')], [], GAP_HEAD
        try:
            for i, s in enumerate(said):
                starts.append(round(pos, 2))
                if not s:
                    continue
                y = say(s, a.alpha)
                pcm.append(y); pos += len(y) / RATE
                gap = GAP_TAIL if i == len(said) - 1 else GAP_LINE
                pcm.append(np.zeros(int(gap * RATE), 'int16')); pos += gap
        except Exception as e:
            print('FAILED', key, repr(e), flush=True); fails.append(key); continue
        audio = np.concatenate(pcm)
        out = os.path.join(ROOT, 'audio', wid, '%d.mp3' % t)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
            w = wave.open(f.name, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
            w.writeframes(audio.tobytes()); w.close()
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-af', 'loudnorm=I=-18:TP=-1.5',
                            '-ar', '22050', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '40k', out], check=True)
            os.unlink(f.name)
        idx[key] = {'d': round(pos, 2), 's': starts, 'v': a.voice}
        print('%d/%d %s %.1fs audio in %.1fs: %s' % (n, len(jobs), key, pos, time.time() - t0, ' | '.join(said)), flush=True)
        json.dump(dict(sorted(idx.items())), open(idx_path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('done, failed:', fails)
    if fails and len(fails) == len(jobs):
        sys.exit(1)


if __name__ == '__main__':
    main()
