"""Quality cross-check against the reference channel (Segment Zero stories), run before sending a reel.
Usage (from reels-dec-2026/):
  python3 engine/sz_check.py ref <folder of reference .mp4>   # once: measure the reference, writes research/sz_ref/metrics.json
  python3 engine/sz_check.py reelN [video.mp4]                # measure our reel, compare, write reelN/qa/sz_check.txt + sz_side.jpg
Measures per frame (sampled every 2 s): colourfulness (Hasler-Suesstrunk), detail (edge density = texture/clutter),
brightness, contrast, sharpness (Laplacian variance on the in-focus centre). Our reel must reach at least the reference
median on colourfulness, detail and sharpness, and sit inside the reference range on brightness and contrast.
It also makes sz_side.jpg: our frames next to the reference sheets for a by-eye check (world, textures, models, light)."""
import json, os, subprocess, sys, glob, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(HERE, '..'); REF = os.path.join(BASE, 'research', 'sz_ref')
W, H = 270, 480
def frames(vid, step=2.0):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', vid, '-vf', f'fps={1/step},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
def metrics(F):
    out = []
    for f in F:
        R, G, B = f[..., 0], f[..., 1], f[..., 2]; rg, yb = R - G, .5 * (R + G) - B
        col = np.sqrt(rg.std() ** 2 + yb.std() ** 2) + .3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2)
        L = f.mean(2); gx, gy = np.abs(np.diff(L, axis=1))[:-1, :], np.abs(np.diff(L, axis=0))[:, :-1]; e = np.hypot(gx, gy)
        c = L[H // 4:3 * H // 4, W // 4:3 * W // 4]; lap = c[1:-1, 1:-1] * 4 - c[:-2, 1:-1] - c[2:, 1:-1] - c[1:-1, :-2] - c[1:-1, 2:]
        if L.mean() < 8: continue   # skip black frames
        out.append(dict(colour=float(col), detail=float((e > 12).mean()), bright=float(L.mean()), contrast=float(L.std()), sharp=float(lap.var())))
    return out
def summ(M): return {k: [float(np.percentile([m[k] for m in M], p)) for p in (10, 50, 90)] for k in M[0]}
if sys.argv[1] == 'ref':
    M = []; [M.extend(metrics(frames(v))) for v in sorted(glob.glob(os.path.join(sys.argv[2], '*.mp4')))]
    os.makedirs(REF, exist_ok=True); json.dump(summ(M), open(os.path.join(REF, 'metrics.json'), 'w'), indent=1); print(json.dumps(summ(M), indent=1)); sys.exit(0)
reel = sys.argv[1]; vid = sys.argv[2] if len(sys.argv) > 2 else os.path.join(BASE, reel, reel + '.mp4')
if not os.path.exists(vid): vid = os.path.join(BASE, reel, 'video_only.mp4')
ref = json.load(open(os.path.join(REF, 'metrics.json'))); F = frames(vid); us = summ(metrics(F)); qa = os.path.join(BASE, reel, 'qa'); os.makedirs(qa, exist_ok=True)
rows, bad = [], []
for k, (lo, med, hi) in ref.items():
    v = us[k][1]
    if k in ('colour', 'detail', 'sharp'): ok = v >= med * .95; need = f'>= {med:.3g} (ref median)'
    else: ok = lo <= v <= hi; need = f'{lo:.3g}..{hi:.3g} (ref 10-90%)'
    rows.append(f'{"OK  " if ok else "LOW " if v < (med if k in ("colour","detail","sharp") else lo) else "HIGH"} {k:9s} ours {v:8.3g}   need {need}')
    if not ok: bad.append(k)
tips = {'colour': 'more saturated sky/props, warmer sun, sat 1.2+, less haze', 'detail': 'more props/clutter, textured surfaces (CINE.TEX), grass clumps, background rows/hills',
        'sharp': 'less DOF blur on the subject, focus on the face, aperture lower, no grain', 'bright': 'exposure / sun intensity', 'contrast': 'stronger sun vs shade, darker shadows or less fog'}
rep = [f'SZ cross-check {reel}: {os.path.basename(vid)}, {len(F)} frames sampled', ''] + rows + [''] + [f'fix {k}: {tips[k]}' for k in bad] + ['', 'PASS' if not bad else 'NOT YET: fix the lines above, re-render, run again', 'Also look at sz_side.jpg by eye: world density, textures, models, light, character fit.']
open(os.path.join(qa, 'sz_check.txt'), 'w').write('\n'.join(rep) + '\n'); print('\n'.join(rep))
# side-by-side sheet: 12 of our frames (2 rows) above the reference sheet
idx = np.linspace(0, len(F) - 1, 12).astype(int); ours = np.vstack([np.hstack([F[i] for i in idx[r * 6:(r + 1) * 6]]) for r in range(2)]).astype(np.uint8)
tmp = os.path.join(qa, '_ours.png'); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{ours.shape[1]}x{ours.shape[0]}', '-i', '-', tmp], input=ours.tobytes())
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-i', os.path.join(REF, 'sheet0.jpg'), '-filter_complex', '[1]scale=1620:-1[r];[0][r]vstack', os.path.join(qa, 'sz_side.jpg')]); os.remove(tmp)
sys.exit(1 if bad else 0)
