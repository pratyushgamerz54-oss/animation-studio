"""Aligns the script words of one reel to the Whisper word timings of its voice.
Usage: python3 engine/align.py N words_reelN.json   -> reelN/data/vo.js
The captions use the script spelling; times come from what was actually spoken (character-level match)."""
import json, os, re, sys, difflib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')

def script_lines(n):
    s = open(os.path.join(ROOT, 'SCRIPTS.md'), encoding='utf-8').read()
    part = s.split(f'## रील {n}:')[1]
    block = part.split('```')[1]
    return [l.strip() for l in block.strip().split('\n') if l.strip()]

DIG = {'०':'0','१':'1','२':'2','३':'3','४':'4','५':'5','६':'6','७':'7','८':'8','९':'9'}
def nchars(s):
    s = ''.join(DIG.get(c, c) for c in s)
    s = re.sub('[़ँंः्]', '', s)          # drop nukta, nasal marks, virama
    s = s.replace('ॉ', 'ो').replace('ऑ', 'ओ').replace('ण', 'न').replace('ड़', 'ड').replace('ढ़', 'ढ')
    return [c for c in s.lower() if re.match(r'[ऀ-ॿa-z0-9]', c)]

def main(n, wpath):
    lines = script_lines(n)
    if os.path.exists(os.path.join(ROOT, f'reel{n}', 'script_spoken.txt')):     # spoken wording overrides
        lines = [l.strip() for l in open(os.path.join(ROOT, f'reel{n}', 'script_spoken.txt'), encoding='utf-8') if l.strip()]
    segs = json.load(open(wpath, encoding='utf-8'))
    ww = [w for s in segs for w in s['words']]
    # whisper chars with times
    wc, wt = [], []
    for a, b, w in ww:
        cs = nchars(w)
        for k, c in enumerate(cs):
            wc.append(c); wt.append(a + (b - a) * (k + .5) / max(1, len(cs)))
    # script words with char spans
    words, sc, owner = [], [], []
    for li, l in enumerate(lines):
        for w in l.split():
            cs = nchars(w)
            words.append([w, None, None, li])
            for c in cs: sc.append(c); owner.append(len(words) - 1)
    sm = difflib.SequenceMatcher(None, sc, wc, autojunk=False)
    t_of = [None] * len(sc)
    for a, b, size in sm.get_matching_blocks():
        for k in range(size): t_of[a + k] = wt[b + k]
    # per word: first/last matched char time
    per = {}
    for i, t in enumerate(t_of):
        if t is None: continue
        o = owner[i]; per.setdefault(o, [t, t]); per[o][1] = t
    # snap to whisper word boundaries where possible
    def snap_start(t):
        best = min(ww, key=lambda w: abs((w[0] + w[1]) / 2 - t)); return best[0] if best[0] <= t + .05 else t
    def snap_end(t):
        best = min(ww, key=lambda w: abs((w[0] + w[1]) / 2 - t)); return best[1] if best[1] >= t - .05 else t
    for i, w in enumerate(words):
        if i in per: w[1], w[2] = round(snap_start(per[i][0]), 3), round(snap_end(per[i][1]), 3)
    # interpolate unmatched words
    known = [i for i, w in enumerate(words) if w[1] is not None]
    for i, w in enumerate(words):
        if w[1] is None:
            prv = max([k for k in known if k < i], default=None); nxt = min([k for k in known if k > i], default=None)
            a = words[prv][2] if prv is not None else 0; b = words[nxt][1] if nxt is not None else a + .5
            j0 = (prv if prv is not None else -1); span = (nxt if nxt is not None else len(words)) - j0
            w[1] = round(a + (b - a) * (i - j0 - 1) / span, 3); w[2] = round(a + (b - a) * (i - j0) / span, 3)
    # monotonic fix
    for i in range(1, len(words)):
        if words[i][1] < words[i - 1][1]: words[i][1] = words[i - 1][1]
        if words[i][2] < words[i][1]: words[i][2] = words[i][1] + .05
    miss = len(words) - len(known)
    os.makedirs(os.path.join(ROOT, f'reel{n}', 'data'), exist_ok=True)
    with open(os.path.join(ROOT, f'reel{n}', 'data', 'vo.js'), 'w', encoding='utf-8') as f:
        f.write('const VO = ' + json.dumps({'words': words, 'lines': lines}, ensure_ascii=False) + ';\n')
    print(f'reel{n}: {len(words)} words, {miss} interpolated, ratio {sm.ratio():.2f}, voice end {words[-1][2]}')
    for li in range(len(lines)):
        ws = [w for w in words if w[3] == li]; print(f'  line {li}: {ws[0][1]:6.2f}–{ws[-1][2]:6.2f}  {lines[li][:40]}')

if __name__ == '__main__': main(int(sys.argv[1]), sys.argv[2])
