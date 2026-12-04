"""Quality check for a finished reel, run before sending it to the user.
Usage (from reels-dec-2026/):  python3 engine/qa.py reel7 [video.mp4]
Checks: one-frame flicker / pops, sudden jumps inside a shot (limb or object snapping, camera jerk), black frames,
long frozen stretches, ghosting (frames that look like a mix of the shots on both sides of a cut), duration = voice + lead,
loudness (-14 LUFS, true peak <= -1 dBTP). Writes reelN/qa/report.txt and reelN/qa/cuts.jpg (frames around every cut)
and reelN/qa/flags.jpg (frames it flagged) for a visual check. Exit code 1 if something must be fixed."""
import json, os, subprocess, sys, numpy as np
REEL = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', REEL)
VID = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, REEL + '.mp4')
if not os.path.exists(VID): VID = os.path.join(ROOT, 'video_only.mp4')
QA = os.path.join(ROOT, 'qa'); os.makedirs(QA, exist_ok=True)
TM = json.load(open(os.path.join(ROOT, 'tools', 'timing.json'))); FPS = 30; w, h = 108, 192
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', VID, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32); n = len(F)
G = F.mean(3); lum = G.mean((1, 2))
d = np.r_[0, np.abs(np.diff(G, axis=0)).mean((1, 2))]            # change from the previous frame
d2 = np.r_[0, np.abs(G[2:] - G[:-2]).mean((1, 2)), 0]             # change between the two neighbours
cuts = [int(round(s[0] * FPS)) for s in TM['scenes'][1:]]
near_cut = np.zeros(n, bool)
for c in cuts: near_cut[max(0, c - 9):c + 10] = True   # transition window (whip/iris take ~0.5 s); ghosting is checked there separately
med = np.array([np.median(d[max(1, i - 15):i + 16]) for i in range(n)]) + .4
issues, notes, flags = [], [], []
def tc(i): return f'{i / FPS:6.2f}s (f{i})'
# 1) flicker / one-frame pop: frame differs from both neighbours, but the neighbours match each other
for i in range(1, n - 1):
    if near_cut[i]: continue
    if d[i] > 3.0 and d[i + 1] > 3.0 and d2[i] < .35 * min(d[i], d[i + 1]): issues.append(f'FLICKER  {tc(i)}  frame differs from both neighbours ({d[i]:.1f}/{d[i+1]:.1f}, neighbours {d2[i]:.1f})'); flags.append(i)
# 2) sudden jump inside a shot (something snapping in one frame)
for i in range(1, n):
    if near_cut[i] or i in flags: continue
    if d[i] > 25 and d[i + 1 if i + 1 < n else i] < max(4.0, 2 * med[i]): notes.append(f'cut      {tc(i)}  hard cut inside a shot (fine if planned)'); flags.append(i)
    elif d[i] > max(9.0, 5 * med[i]): issues.append(f'JUMP     {tc(i)}  change {d[i]:.1f} vs usual {med[i]:.1f} (snap or pop?)'); flags.append(i)
    elif d[i] > max(5.0, 3.5 * med[i]): notes.append(f'check    {tc(i)}  change {d[i]:.1f} vs usual {med[i]:.1f} (intended hit/stamp?)'); flags.append(i)
# 3) ghosting at cuts: a frame that is closer to the 50/50 mix of the frames 3 before and 3 after than to either of them
for c in cuts:
    a, b = max(0, c - 9), min(n - 1, c + 9)
    for i in range(a + 1, b):
        A, B = G[a], G[b]; mix = (A + B) / 2
        da, db, dm = [np.abs(G[i] - X).mean() for X in (A, B, mix)]
        if np.abs(A - B).mean() > 8 and dm < .6 * min(da, db): issues.append(f'GHOST    {tc(i)}  looks like two shots blended (mix {dm:.1f} vs {da:.1f}/{db:.1f})'); flags.append(i); break
# 4) black frames, 5) frozen stretches
blk = np.where(lum < 6)[0]
if len(blk): issues.append(f'BLACK    {len(blk)} frames, first at {tc(blk[0])}')
run = 0
for i in range(1, n):
    run = run + 1 if d[i] < .05 else 0
    if run == int(1.5 * FPS): notes.append(f'frozen   {tc(i - run)}  no movement for 1.5 s+ (fine for an end card only)')
# 6) duration and loudness
probe = lambda f, s: subprocess.run(['ffprobe', '-v', 'error', '-select_streams', s, '-show_entries', 'stream=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip()
vd = n / FPS; notes.append(f'video    {vd:.2f}s, timing total {TM["total"]:.2f}s')
if abs(vd - TM['total']) > .1: issues.append(f'LENGTH   video {vd:.2f}s != planned {TM["total"]:.2f}s')
for vo in ('voice.wav', 'voice.mp3'):
    p = os.path.join(ROOT, vo)
    if os.path.exists(p):
        vl = float(probe(p, 'a:0') or 0); notes.append(f'voice    {vl:.2f}s ({vo}); needs video >= {vl + .25:.2f}s')
        if vd < vl + .25 - .05: issues.append(f'CUT VOICE  video {vd:.2f}s is shorter than voice+lead {vl + .25:.2f}s')
        break
if probe(VID, 'a:0'):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', VID, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    summ = out[out.rfind('Summary:'):]; I = float(summ.split('I:')[1].split('LUFS')[0]); TP = float(summ.split('Peak:')[1].split('dBFS')[0])
    notes.append(f'loudness {I:.1f} LUFS, true peak {TP:.1f} dBTP')
    if abs(I + 14) > 1: issues.append(f'LOUDNESS {I:.1f} LUFS (target -14)')
    if TP > -.9: issues.append(f'PEAK     {TP:.1f} dBTP (max -1)')
    ad = float(probe(VID, 'a:0') or 0)
    if ad < vd - .2: issues.append(f'AUDIO    audio stream {ad:.2f}s shorter than video {vd:.2f}s')
else: notes.append('no audio stream (video_only check)')
# sheets for a human look
def sheet(idx, path, cols=8):
    if not idx: return
    rows = []; S = [subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{i / FPS:.3f}', '-i', VID, '-frames:v', '1', '-vf', 'scale=180:320', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout for i in idx]
    S = [np.frombuffer(s, np.uint8).reshape(320, 180, 3) if len(s) == 320 * 180 * 3 else np.zeros((320, 180, 3), np.uint8) for s in S]
    while len(S) % cols: S.append(np.zeros((320, 180, 3), np.uint8))
    img = np.vstack([np.hstack(S[r:r + cols]) for r in range(0, len(S), cols)])
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{img.shape[1]}x{img.shape[0]}', '-i', '-', path], input=img.tobytes())
sheet([j for c in cuts for j in (c - 2, c, c + 2) if 0 <= j < n], os.path.join(QA, 'cuts.jpg'), 9)
sheet(sorted(set(j for i in flags[:24] for j in (i - 1, i, i + 1) if 0 <= j < n)), os.path.join(QA, 'flags.jpg'), 9)
rep = [f'QA {REEL}: {os.path.basename(VID)}, {n} frames', f'{len(issues)} issue(s) to fix, {len(notes)} note(s)', ''] + issues + [''] + notes
open(os.path.join(QA, 'report.txt'), 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep))
sys.exit(1 if issues else 0)
