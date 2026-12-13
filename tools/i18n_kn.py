"""Kannada forms of the catalogue's English date, genre and status fields (used by build_data.py)."""
import re

KD = str.maketrans('0123456789', '೦೧೨೩೪೫೬೭೮೯')
QUAL = {'(traditional)': '(ಸಾಂಪ್ರದಾಯಿಕ)', '(conventional)': '(ರೂಢಿಯ ಕಾಲ)', '(approx.)': '(ಅಂದಾಜು)',
        '(catalogue date)': '(ಸೂಚಿಯ ಕಾಲ)', '(disputed)': '(ವಿವಾದಿತ)', '(sources differ)': '(ಆಕರಗಳಲ್ಲಿ ಭಿನ್ನ)',
        '(sources vary)': '(ಆಕರಗಳಲ್ಲಿ ಭಿನ್ನ)', '(reported)': '(ವರದಿಯಂತೆ)', '(uncertain)': '(ಖಚಿತವಿಲ್ಲ)',
        '(date uncertain)': '(ಕಾಲ ಖಚಿತವಿಲ್ಲ)'}
WHOLE = {'Attested c. 850': 'ಸು. 850ರಲ್ಲಿ ಉಲ್ಲೇಖಿತ', 'Before c. 850': 'ಸು. 850ಕ್ಕಿಂತ ಮೊದಲು',
         'Early medieval': 'ಆರಂಭಿಕ ಮಧ್ಯಕಾಲ', 'Medieval': 'ಮಧ್ಯಕಾಲ',
         'Mainly 12th century onward': 'ಮುಖ್ಯವಾಗಿ 12ನೇ ಶತಮಾನದಿಂದ ಮುಂದೆ',
         '15th–17th century recension history': '15ನೇ–17ನೇ ಶತಮಾನದ ಪಾಠಪರಂಪರೆ',
         '16th–early 18th century': '16ನೇ ಶತಮಾನ–18ನೇ ಶತಮಾನದ ಆರಂಭ',
         'Late 12th–early 13th century': '12ನೇ ಶತಮಾನದ ಕೊನೆ–13ನೇ ಶತಮಾನದ ಆರಂಭ',
         'Late 17th–early 18th century': '17ನೇ ಶತಮಾನದ ಕೊನೆ–18ನೇ ಶತಮಾನದ ಆರಂಭ',
         'Late 18th–early 19th century': '18ನೇ ಶತಮಾನದ ಕೊನೆ–19ನೇ ಶತಮಾನದ ಆರಂಭ'}
PART = {'Early': 'ಆರಂಭ', 'Late': 'ಕೊನೆ', 'Mid-': 'ಮಧ್ಯ'}


def date_kn(s):
    if not s:
        return ''
    qual = ''
    m = re.search(r'\s*(\([^)]*\))\s*$', s)
    if m and m.group(1) in QUAL:
        qual, s = ' ' + QUAL[m.group(1)], s[:m.start()]
    if s in WHOLE:
        out = WHOLE[s]
    else:
        ce = s.endswith(' CE')
        if ce:
            s = s[:-3]
        m = re.match(r'^(Early|Late|Mid-) ?(\d+)(?:st|nd|rd|th) century$', s)
        if m:
            out = '%sನೇ ಶತಮಾನದ %s' % (m.group(2), PART[m.group(1)])
        else:
            out = re.sub(r'(\d+)(?:st|nd|rd|th)', r'\1ನೇ', s)
            out = out.replace(' century', ' ಶತಮಾನ').replace('c. ', 'ಸು. ').replace(' or ', ' ಅಥವಾ ')
        if ce:
            out = 'ಕ್ರಿ.ಶ. ' + out
    return (out + qual).translate(KD)


def genre_kn(g, words):
    if not g:
        return ''
    if g in words:
        return words[g]
    parts = [p.strip() for p in g.split(';')]
    if all(p in words for p in parts):
        return '; '.join(words[p] for p in parts)
    return ''
