"""Builds reelN/music_sfx.wav (score + sound effects) and reelN/final_mix.wav (voice over a ducked bed).
Usage: python3 engine/gen_audio.py reel1 PRESET     presets: parliament, neon, tension, election, future, space, story, cinematic
The voice is the user's ElevenLabs file, used as it is (no speed change, no cleanup), placed LEAD s after the start.
SFX: if assets/sfx/<type>_<n>.wav (or .mp3) exist (ElevenLabs library, see assets/sfx/make_sfx.sh), a recorded variant is used
instead of the synthesized sound (variant = per-type occurrence count, deterministic); NO_SAMPLES=1 forces the synth.
Cues in tools/sfx.json: {"t": s, "type": name, "dur": s, optional "gain": x, "variant": n} or [t, type, dur(, gain)].
Beds: 'amb_street' 'amb_office' 'amb_stadium' 'amb_rain' 'amb_dusk' (+ rain, wind, crowd) loop to 'dur' with fades and
are ducked under the voice like the music. Env OUT=dir writes the wavs there instead of reelN/."""
import json, os, re, sys, subprocess, wave, numpy as np
SR = 44100; LEAD = 0.25
REEL = sys.argv[1]; PRESET = sys.argv[2]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', REEL)
OUTDIR = os.environ.get('OUT') or ROOT
TM = json.load(open(os.path.join(ROOT, 'tools', 'timing.json')))
DUR = float(TM['total']); N = int(SR * DUR); MID0, MID1 = TM['mid']; HOOK_END = TM['hookEnd']; END_START = TM['endStart']
rng = np.random.default_rng(7)
def tt(d): return np.arange(int(SR * d)) / SR
def band(n, lo, hi):
    X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)
def lp(x, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[f > hi] = 0; return np.fft.irfft(X, len(x))
def sweep(f0, f1, d):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def norm(x, p=1.0): return x / (np.abs(x).max() + 1e-9) * p
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def saw(f, t): return 2 * ((f * t) % 1) - 1

# ---------- effects ----------
def click(hi=True): t = tt(.012); return band(len(t), 2000 if hi else 300, 9000 if hi else 2500) * np.exp(-t * 400)
def impact(d=1.3, f0=95, f1=34, big=False):
    t = tt(d); sub = sweep(f0, f1, d) * np.exp(-t * (2.5 if big else 4)); nz = band(len(t), 40, 3000) * np.exp(-t * (14 if big else 24))
    return norm(sub + nz * .55)
def whoosh(d=.6):
    t = tt(d); n = len(t); lo = band(n, 200, 1400); hi = band(n, 1500, 7500); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2; x = t / d
    return norm((lo * (1 - x) + hi * x) * env)
def typewriter(d=1.0):
    out = np.zeros(int(SR * (d + .1))); p = 0.0
    while p < d:
        c = click() * (.6 + .4 * rng.random()); th = np.sin(2 * np.pi * 180 * tt(.02)) * np.exp(-tt(.02) * 200) * .5
        i = int(p * SR); out[i:i + len(c)] += c; out[i:i + len(th)] += th; p += .07 + rng.random() * .06
    return norm(out, .8)
def typing(d=1.0):
    out = np.zeros(int(SR * (d + .1))); p = 0.0
    while p < d:
        c = band(int(SR * .02), 1200, 6000) * np.exp(-tt(.02) * 260) * (.5 + .5 * rng.random()); i = int(p * SR); out[i:i + len(c)] += c; p += .05 + rng.random() * .09
    return norm(out, .6)
def shutter():
    o = np.zeros(int(SR * .2)); a = click(); o[:len(a)] += a; i = int(.06 * SR); o[i:i + len(a)] += a * .8
    n = band(int(SR * .05), 1000, 8000) * np.exp(-tt(.05) * 60); o[:len(n)] += n * .5; return norm(o)
def paper(d=.5): t = tt(d); am = np.abs(band(len(t), 5, 40)); return norm(band(len(t), 800, 6500) * am * np.sin(np.pi * t / d), .7)
def pin_(): t = tt(.06); o = np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 90) * .4; c = click(); o[:len(c)] += c; return norm(o, .6)
def stamp_(): t = tt(.35); th = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 16); nz = band(len(t), 100, 4000) * np.exp(-t * 40); return norm(th + nz * .6)
def blip(f=900): t = tt(.12); return np.sin(2 * np.pi * np.cumsum(np.linspace(f, f * 1.45, len(t))) / SR) * np.exp(-t * 30) * .5
def seq(fn, count, d):
    o = np.zeros(int(SR * (d + .4)))
    for k in range(count):
        s = fn(k); i = int(k * d / max(1, count) * SR); o[i:i + len(s)] += s[:len(o) - i]
    return o
def ticks(d):
    def one(k): b = blip(1800 + k * 40) * .15; c = click(); b[:len(c)] += c * .35; return b
    return seq(one, int(d / .08), d)
def tick1(hi=True):
    t = tt(.05); return norm(band(len(t), 2500 if hi else 1500, 8000) * np.exp(-t * 160) + np.sin(2 * np.pi * (3200 if hi else 2400) * t) * np.exp(-t * 120) * .5, .7)
def clock(d): return seq(lambda k: tick1(k % 2 == 0), max(1, int(d / .5)), d)
def rise(d):
    t = tt(d); env = (t / d) ** 2 * (1 - np.clip((t - d + .05) / .05, 0, 1)); return norm((sweep(150, 600, d) * .5 + band(len(t), 500, 6000) * .5) * env, .6)
def riser(d):
    t = tt(d); env = (t / d) ** 2.2; return norm((sweep(200, 1600, d) * .4 + sweep(203, 1620, d) * .4 + band(len(t), 400, 9000) * .6) * env, .9)
def swell(d=1.2):
    t = tt(d); env = (t / d) ** 3; return norm(band(len(t), 2000, 12000) * env + band(len(t), 100, 800) * env * .5, .7)
def glitch(d=.4):
    o = np.zeros(int(SR * d)); p = 0
    while p < len(o):
        L = int(SR * (.01 + rng.random() * .04)); f = rng.choice([110, 220, 440, 880, 1760, 3000])
        seg = np.sign(np.sin(2 * np.pi * f * np.arange(L) / SR)) if rng.random() > .4 else np.round(band(L, 200, 9000) * 4) / 4
        o[p:p + L] = seg[:len(o) - p] * (rng.random() > .25); p += L
    return norm(o, .45)
def heartbeat():
    o = np.zeros(int(SR * .6)); t = tt(.18); lub = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 22); o[:len(lub)] += lub
    i = int(.24 * SR); o[i:i + len(lub)] += np.sin(2 * np.pi * 48 * t) * np.exp(-t * 26) * .7; return norm(o)
def ping(): f = 2000 + rng.random() * 1400; t = tt(.35); return sum(np.sin(2 * np.pi * f * m * t) * a for m, a in [(1, 1), (2.76, .5), (5.4, .25)]) * np.exp(-t * 16) * .35
def coins(d): return seq(lambda k: ping(), max(2, int(d * 9)), d)
def beep(): t = tt(.14); return np.sin(2 * np.pi * 1000 * t) * np.clip(t * 200, 0, 1) * np.clip((.14 - t) * 200, 0, 1) * .45
def notif(): t = tt(.25); return (np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 18) + np.sin(2 * np.pi * 1980 * t) * np.exp(-t * 22) * .5) * .5
def pulse(d): return seq(lambda k: np.sin(2 * np.pi * 70 * tt(.18)) * np.exp(-tt(.18) * 20) * .8, max(2, int(d / .4)), d)
def braam():
    t = tt(2.2); x = sum(np.sign(np.sin(2 * np.pi * f * t)) * a for f, a in [(65.4, 1), (65.9, .8), (130.8, .4), (98, .5)])
    return norm(lp(x, 900) * np.minimum(1, t / .04) * np.exp(-t * 1.4))
def crowd(d): t = tt(d); am = .6 + .4 * np.abs(band(len(t), 1, 6)); return norm(band(len(t), 250, 2500) * am * np.clip(t / .3, 0, 1) * np.clip((d - t) / .4, 0, 1), .5)
def static(d=.35): t = tt(d); return band(len(t), 1500, 9000) * np.exp(-t * 8) * .5
def radio(d=1.2):
    t = tt(d); n = band(len(t), 300, 3200); am = (np.abs(band(len(t), 2, 9)) > .25).astype(float)
    am = np.convolve(am, np.ones(400) / 400, 'same'); voice = n * am * .6 + sweep(700, 1100, d) * .05
    o = voice * np.clip(t / .03, 0, 1); sq = static(.15); o[:len(sq)] += sq * 1.2; o[-len(sq):] += sq[::-1] * 1.0
    b = beep(); o[:len(b)] += b * .6; return norm(o, .6)
def rumble(d=3.0):
    t = tt(d); x = band(len(t), 20, 260) * (.6 + .4 * band(len(t), 1, 8)) + band(len(t), 200, 2500) * .25
    return norm(x * np.clip(t / .3, 0, 1) * np.clip((d - t) / .8, 0, 1), .9)
def ignite():
    t = tt(1.6); x = band(len(t), 40, 6000) * np.exp(-t * 2) + sweep(60, 30, 1.6) * np.exp(-t * 1.5); return norm(x)
def servo(d=.6):
    t = tt(d); f = 300 + 180 * np.sin(np.pi * t / d); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3 + band(len(t), 800, 3000) * .2
    return norm(lp(x, 2500) * np.sin(np.pi * t / d), .5)
def digital(d=.5): return seq(lambda k: blip(1400 + (k % 3) * 500) * .8, 5, d)
def holo(): t = tt(.6); return norm(sweep(2400, 600, .6) * np.exp(-t * 6) * .5 + sweep(2410, 610, .6) * np.exp(-t * 6) * .5, .5)
def sonar(): t = tt(1.5); return norm(np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 3) * (1 + .3 * np.sin(2 * np.pi * 6 * t)), .5)
def bassdrop(): t = tt(1.4); return norm(sweep(120, 28, 1.4) * np.exp(-t * 1.6))
def cash(): o = np.zeros(int(SR * .5)); c = coins(.25); o[:len(c)] += c[:len(o)]; b = ping(); o[int(.1 * SR):int(.1 * SR) + len(b)] += b * 1.4; return norm(o, .6)
def alarm(d=1.0): t = tt(d); return norm(np.sign(np.sin(2 * np.pi * np.where((t * 2) % 1 < .5, 880, 660) * t)) * .3 * np.clip((d - t) / .1, 0, 1), .4)
def wind(d):
    t = tt(d); am = .5 + .5 * np.sin(2 * np.pi * .35 * t + 1) * np.sin(2 * np.pi * .13 * t)
    return norm(band(len(t), 90, 900) * am * np.clip(t / .8, 0, 1) * np.clip((d - t) / .8, 0, 1), .45)
def timpani(): t = tt(1.6); return norm((np.sin(2 * np.pi * 73 * t) + .5 * np.sin(2 * np.pi * 110 * t)) * np.exp(-t * 3) + band(len(t), 60, 600) * np.exp(-t * 20) * .5)
FX = {'impact': lambda d: impact(), 'impact_big': lambda d: impact(2.2, 80, 28, True), 'impact_small': lambda d: impact(.6, 160, 60) * .7,
      'whoosh': lambda d: whoosh(), 'typewriter': typewriter, 'typing': typing, 'shutter': lambda d: shutter(), 'paper': lambda d: paper(),
      'pin': lambda d: pin_(), 'string': lambda d: whoosh(.3) * .5, 'stamp': lambda d: stamp_(), 'blips': lambda d: seq(lambda k: blip(800 + k * 120), 6, .7),
      'ticks': ticks, 'tick': lambda d: tick1(), 'clock': clock, 'rise': rise, 'riser': riser, 'swell': lambda d: swell(d or 1.2), 'glitch': lambda d: glitch(),
      'heartbeat': lambda d: heartbeat(), 'notif': lambda d: notif(), 'pulse': pulse, 'braam': lambda d: braam(), 'crowd': crowd, 'static': lambda d: static(),
      'coins': coins, 'beep': lambda d: beep(), 'radio': lambda d: radio(d or 1.2), 'rumble': lambda d: rumble(d or 3), 'ignite': lambda d: ignite(),
      'servo': lambda d: servo(d or .6), 'digital': lambda d: digital(), 'holo': lambda d: holo(), 'sonar': lambda d: sonar(), 'bassdrop': lambda d: bassdrop(),
      'cash': lambda d: cash(), 'alarm': lambda d: alarm(d or 1), 'wind': lambda d: wind(d or 3), 'timpani': lambda d: timpani()}
GAIN = {'notif': .35, 'pulse': .55, 'braam': .8, 'crowd': .35, 'static': .3, 'impact': .9, 'impact_big': 1.0, 'impact_small': .6, 'whoosh': .5, 'typewriter': .35, 'typing': .3,
        'shutter': .5, 'paper': .45, 'pin': .4, 'string': .35, 'stamp': .7, 'blips': .3, 'ticks': .25, 'tick': .35, 'clock': .4, 'rise': .35, 'riser': .55, 'swell': .45,
        'glitch': .45, 'heartbeat': .9, 'coins': .4, 'beep': .35, 'radio': .45, 'rumble': .9, 'ignite': .9, 'servo': .35, 'digital': .3, 'holo': .35, 'sonar': .35,
        'bassdrop': .8, 'cash': .45, 'alarm': .3, 'wind': .5, 'timpani': .8}

# new types (synth fallbacks, used only when assets/sfx has no file for them)
def fade(x, a=.3, b=.6): t = np.arange(len(x)) / SR; d = len(x) / SR; return x * np.clip(t / a, 0, 1) * np.clip((d - t) / b, 0, 1)
def rain(d): t = tt(d); return norm(fade(band(len(t), 1500, 9000) * (.7 + .3 * band(len(t), 20, 80)) + band(len(t), 150, 1200) * .4), .5)
def kick(): t = tt(.25); return norm(sweep(170, 60, .25) * np.exp(-t * 18) + band(len(t), 300, 3000) * np.exp(-t * 90) * .5)
def groan(d): t = tt(d); return norm(lp(crowd(d), 700) * np.exp(-t * .8) * (1 + .3 * sweep(3, 1, d)), .5)
def door(): t = tt(.9); cr = lp(np.sign(np.sin(2 * np.pi * np.cumsum(260 + 120 * np.sin(np.pi * t / .9)) / SR)), 1500) * np.sin(np.pi * t / .9) * .3; return norm(cr + np.pad(stamp_(), (int(.75 * SR), 0))[:len(t)] * .8)
def step1(): t = tt(.12); return np.sin(2 * np.pi * 90 * t) * np.exp(-t * 40) + band(len(t), 300, 4000) * np.exp(-t * 70) * .4
def steps(d): return norm(seq(lambda k: step1() * (.8 + .2 * (k % 2)), max(1, int(d / .5)), d), .7)
def whistle(d=.8): t = tt(d); return norm(np.sin(2 * np.pi * 2900 * t) * (.7 + .3 * np.sin(2 * np.pi * 32 * t)) * np.clip(t / .02, 0, 1) * np.clip((d - t) / .05, 0, 1), .5)
def token(): t = tt(.08); return norm(np.sin(2 * np.pi * 950 * t) * np.exp(-t * 70) + click(False) * .6, .6)
def telegram(d): return seq(lambda k: np.sin(2 * np.pi * 780 * tt(.05 if k % 3 else .15)) * .4, max(2, int(d / .12)), d)
def office(d): t = tt(d); return norm(fade(band(len(t), 60, 500) * .5 * (1 + .25 * np.sin(2 * np.pi * 4.2 * t)) + band(len(t), 500, 3000) * .08), .3)
FX.update({'rain': lambda d: rain(d or 6), 'kick': lambda d: kick(), 'groan': lambda d: groan(d or 2.5), 'door': lambda d: door(), 'steps': lambda d: steps(d or 2),
           'whistle': lambda d: whistle(), 'token': lambda d: token(), 'telegram': lambda d: telegram(d or 1.5),
           'amb_rain': lambda d: rain(d or 10), 'amb_street': lambda d: crowd(d or 10) * .6, 'amb_office': lambda d: office(d or 10),
           'amb_stadium': lambda d: crowd(d or 10), 'amb_dusk': lambda d: wind(d or 10) * .5 + crowd(d or 10) * .15})
GAIN.update({'rain': .45, 'kick': .6, 'groan': .4, 'door': .5, 'steps': .4, 'whistle': .35, 'token': .45, 'telegram': .3,
             'amb_rain': .4, 'amb_street': .35, 'amb_office': .3, 'amb_stadium': .35, 'amb_dusk': .3})

# ---------- recorded sample library (assets/sfx, ElevenLabs sound effects) ----------
SFXDIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sfx')
USE_SAMPLES = not os.environ.get('NO_SAMPLES')
ALIAS = {'amb_rain': ['amb_rain', 'rain'], 'rain': ['rain', 'amb_rain'], 'rise': ['riser'], 'riser': ['riser', 'swell'], 'telegraph': ['telegram']}
BEDS = ('rain', 'wind', 'crowd')                     # + every amb_*: looped to dur, faded, ducked under the voice
LOOPS = ('clock', 'typewriter', 'telegram', 'steps')  # one-shot bus, but trimmed / looped to dur when dur is given
RISES = ('swell', 'riser', 'rise')                    # cropped so the peak lands at t + dur, like the synth version
TARGET_DB = {'amb_': -24, 'rain': -22, 'kick': -15, 'groan': -19, 'door': -19, 'steps': -21, 'whistle': -18, 'token': -17, 'telegram': -21}
def is_bed(typ): return typ.startswith('amb_') or typ in BEDS
def variants(typ):
    if not USE_SAMPLES or not os.path.isdir(SFXDIR): return []
    for p in ALIAS.get(typ, [typ]):
        rx = re.compile(r'^' + re.escape(p) + r'_\d+\.(wav|mp3)$')
        fs = sorted(f for f in os.listdir(SFXDIR) if rx.match(f))
        wavs = [f for f in fs if f.endswith('.wav')]; fs = wavs or fs
        if fs: return [os.path.join(SFXDIR, f) for f in fs]
    return []
_cache = {}
def load(path):
    if path not in _cache:
        ch = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', path],
                                capture_output=True, text=True, check=True).stdout.strip() or 1)
        ch = 2 if ch >= 2 else 1
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 's16le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        _cache[path] = np.frombuffer(raw, '<i2').astype(np.float64).reshape(-1, ch) / 32768
    return _cache[path].copy()
def arms(x):        # loudness of the body of a sound: mean power of 50 ms frames within 20 dB of the loudest frame, dBFS
    m = x.mean(1) if x.ndim > 1 else x; F = int(.05 * SR); m = np.pad(m, (0, (-len(m)) % F)).reshape(-1, F); e = (m ** 2).mean(1)
    return 10 * np.log10(e[e >= e.max() * .01].mean() + 1e-12)
def loop_to(x, n, xf):    # tile x (frames, ch) to n frames with equal-power crossfades of xf frames
    xf = min(xf, len(x) // 3); out = x[:n].copy()
    while len(out) < n:
        a = np.sqrt(np.linspace(1, 0, xf))[:, None]; out[-xf:] = out[-xf:] * a + x[:xf] * a[::-1]; out = np.concatenate([out, x[xf:]])
    return out[:n]
def sample_fx(typ, k, d, force=None):
    """recorded variant for cue type typ (k-th cue of that type), shaped to dur d; None if the library has none."""
    vs = variants(typ)
    if not vs: return None
    x = load(vs[(force if force is not None else k) % len(vs)])
    if is_bed(typ) or (typ in LOOPS and d and d > .05):
        n = int(SR * (d or len(x) / SR)); off = int(len(x) * ((k * .37) % 1)) if is_bed(typ) and len(x) > 4 * SR else 0
        x = loop_to(np.concatenate([x[off:], x[:off]]), n, int(.5 * SR))
        fi = min(.6 if is_bed(typ) else .02, len(x) / SR / 4); fo = min(.8 if is_bed(typ) else .15, len(x) / SR / 3)
        tt_ = np.arange(len(x)) / SR; x = x * (np.clip(tt_ / max(fi, 1e-3), 0, 1) * np.clip((len(x) / SR - tt_) / max(fo, 1e-3), 0, 1))[:, None]
    elif typ in RISES and d and d > .05:
        pk = int(np.argmax(np.convolve(np.abs(x.mean(1)), np.ones(441) / 441, 'same'))); a = max(0, pk - int(d * SR))
        x = x[a:pk + int(.25 * SR)].copy(); fi = min(len(x), int(.15 * SR)); x[:fi] *= np.linspace(0, 1, fi)[:, None]
    # level: match the body loudness of the synthesized version (keeps the reel's loudness flow), else a fixed target
    ref = next((v for kk_, v in TARGET_DB.items() if typ.startswith(kk_)), None)
    if ref is None:
        try: ref = arms(FX[typ](d or .5))
        except Exception: ref = -20
    x = x * 10 ** ((ref - arms(x)) / 20); pk = np.abs(x).max()
    return x / pk if pk > 1 else x

# ---------- score ----------
t = np.arange(N) / SR
def pad_chords(CH, seglen=4.0, amp=.18, oct2=.03, det=.0015, wave_=np.sin):
    pad = np.zeros(N)
    for k in range(int(DUR / seglen) + 1):
        notes = CH[k % len(CH)]; c = k * seglen
        env = np.clip(1 - np.abs(t - (c + seglen / 2)) / (seglen / 2 + .6), 0, 1); env = np.sin(env * np.pi / 2) ** 2; idx = env > 0
        for m in notes:
            f = hz(m)
            for dd in (-det, 0, det): pad[idx] += wave_(2 * np.pi * f * (1 + dd) * t[idx]) * env[idx] * amp
            pad[idx] += np.sin(2 * np.pi * f * 2 * t[idx]) * env[idx] * oct2
    return pad
def drone(root=24): return sum(np.sin(2 * np.pi * hz(root) * n * t) / n for n in range(1, 8)) * .45 + np.sin(2 * np.pi * hz(root + 12) * t) * .3
def hits(times, fn, gain=1.):
    o = np.zeros(N)
    for b in times:
        i = int(b * SR); s = fn(); o[i:i + len(s)] += s[:max(0, N - i)] * gain
    return o
def grid(bpm, start, end, skip_mid=True, sub=1):
    b, beat, out_ = start, 60 / bpm / sub, []
    while b < end:
        if not (skip_mid and MID0 <= b < MID1): out_.append(b)
        b += beat
    return out_
kk = lambda: sweep(110, 42, .35) * np.exp(-tt(.35) * 9)
hh = lambda: band(int(SR * .03), 6000, 12000) * np.exp(-tt(.03) * 150)
def pluck(f, d=.6, bright=3.):
    pt = tt(d); return (saw(f, pt) * .6 + np.sin(2 * np.pi * f * pt)) * np.exp(-pt * bright)

if PRESET == 'parliament':          # deep bass, subtle ticking, slow brass-like swell
    CH = [[38, 45, 50, 53], [34, 41, 46, 50], [36, 43, 48, 52], [33, 40, 45, 49]]
    music = pad_chords(CH, 4, .16) * .9 + drone(26) * .6 + hits(grid(70, HOOK_END, END_START), kk, .8) + hits(grid(140, HOOK_END, END_START), lambda: tick1(True), .12)
elif PRESET == 'neon':              # synthwave: saw bass on 8ths, arps, gated pad
    CH = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]]
    music = pad_chords(CH, 4, .08, .02, .004, wave_=lambda x: 2 * ((x / (2 * np.pi)) % 1) - 1) * .5
    bass = np.zeros(N); arp = np.zeros(N)
    for b in grid(104, HOOK_END * .5, END_START + 2, sub=2):
        notes = CH[int(b / 4) % 4]; f = hz(notes[0] - 12); s = lp(saw(f, tt(.25)) * np.exp(-tt(.25) * 6), 900); i = int(b * SR); bass[i:i + len(s)] += s[:max(0, N - i)]
    for j, b in enumerate(grid(104, HOOK_END, END_START, sub=4)):
        notes = CH[int(b / 4) % 4]; f = hz(notes[j % 4] + 12); s = pluck(f, .3, 9) * .2; i = int(b * SR); arp[i:i + len(s)] += s[:max(0, N - i)]
    music = music + bass * .55 + arp * .5 + hits(grid(104, HOOK_END, END_START), kk, .9) + hits(grid(104, HOOK_END + 30 / 104, END_START), hh, .25)
elif PRESET == 'tension':           # low ambience, slow pulse, distant radio
    CH = [[36, 43, 48, 51], [37, 44, 49, 52], [34, 41, 46, 49], [36, 42, 48, 51]]
    music = pad_chords(CH, 5, .12, .01) * .8 + drone(24) * .7 + band(N, 40, 200) * .08 + hits(grid(60, HOOK_END, END_START), lambda: impact(.8, 70, 35) * .6, .6)
elif PRESET == 'election':          # clock ticking + cinematic pulses
    CH = [[40, 47, 52, 55], [36, 43, 48, 52], [38, 45, 50, 53], [35, 42, 47, 50]]
    music = pad_chords(CH, 4, .13) * .8 + drone(28) * .45 + hits(grid(60, 0, END_START, sub=2), lambda: tick1(True), .22) + hits(grid(90, HOOK_END, END_START), lambda: sweep(80, 40, .3) * np.exp(-tt(.3) * 10), .8)
elif PRESET == 'future':            # futuristic ambience, digital pulses, high arps
    CH = [[45, 52, 57, 64], [43, 50, 55, 62], [41, 48, 53, 60], [43, 50, 55, 59]]
    music = pad_chords(CH, 4, .1, .04, .003) * .8 + drone(33) * .35
    arp = np.zeros(N)
    for j, b in enumerate(grid(118, HOOK_END, END_START, sub=4)):
        notes = CH[int(b / 4) % 4]; s = np.sin(2 * np.pi * hz(notes[(j * 3) % 4] + 24) * tt(.12)) * np.exp(-tt(.12) * 30) * .25; i = int(b * SR); arp[i:i + len(s)] += s[:max(0, N - i)]
    music = music + arp + hits(grid(118, HOOK_END, END_START), lambda: sweep(90, 45, .25) * np.exp(-tt(.25) * 12), .7)
elif PRESET == 'space':             # atmospheric pad -> orchestral crescendo at the launch, resolves to major
    CL = TM.get('climax', [END_START - 14, END_START])
    CH = [[38, 45, 50, 57], [34, 41, 46, 53], [41, 48, 53, 57], [36, 43, 48, 55]]
    pad = pad_chords(CH, 5, .14, .03)
    brass = pad_chords([[50, 57, 62], [46, 53, 58], [53, 60, 65], [48, 55, 60]], 5, .06, .0, .003, wave_=lambda x: 2 * ((x / (2 * np.pi)) % 1) - 1)
    brass = lp(brass, 1800); cres = np.clip((t - CL[0]) / max(1, CL[1] - CL[0]), 0, 1) ** 1.6 * (t < CL[1] + 3)
    music = pad * .8 + drone(26) * .5 + brass * cres * 1.6 + hits(grid(76, CL[0], CL[1]), timpani, .5) + band(N, 30, 120) * .05
elif PRESET == 'story':             # warm storybook: soft pad, plucked arpeggio, light pulse; swells at the climax, sparse at the end
    CL = TM.get('climax', [END_START - 14, END_START])
    CH = [[43, 50, 55, 59], [40, 47, 52, 55], [36, 43, 48, 52], [38, 45, 50, 54]]
    music = pad_chords(CH, 4, .12, .02) * .8 + drone(31) * .3
    arp = np.zeros(N)
    for j, b in enumerate(grid(92, HOOK_END, END_START, sub=2)):
        notes = CH[int(b / 4) % 4]; s_ = pluck(hz(notes[(j * 2 + j // 4) % 4] + 12), .5, 6) * .22; i = int(b * SR); arp[i:i + len(s_)] += s_[:max(0, N - i)]
    cres = np.clip((t - CL[0]) / max(1, CL[1] - CL[0]), 0, 1) * (t < CL[1] + 2)
    music = music + lp(arp, 4000) * (1 - .6 * (t > CL[1] + 2)) + hits(grid(92, HOOK_END, CL[1]), kk, .55) + hits(grid(46, CL[0], CL[1]), timpani, .5) * 1 + pad_chords(CH, 4, .06) * cres * .8
elif PRESET == 'cinematic':         # warm film score: string ensemble (vibrato, slow bows) + celli, pizzicato ostinato,
    CL = TM.get('climax', [END_START - 14, END_START])   # soft frame drum + brushed shaker, timpani and high strings at the climax, hall reverb
    CH = [[47, 50, 54, 59], [43, 47, 50, 55], [45, 50, 54, 57], [45, 49, 52, 57]]   # Bm G D A (vi IV I V in D): bittersweet, hopeful
    BASS = [[35], [31], [38], [33]]; SEG = 4.0; BPM = 84
    def strings(CH, seglen, amp, up=0, voices=3, ov=.9):
        out = np.zeros(N)
        for k in range(int(DUR / seglen) + 1):
            c = k * seglen; a0 = max(0, int((c - ov) * SR)); a1 = min(N, int((c + seglen + ov) * SR))
            if a0 >= a1: continue
            tq = t[a0:a1]; env = np.sin(np.clip(1 - np.abs(tq - (c + seglen / 2)) / (seglen / 2 + ov), 0, 1) * np.pi / 2) ** 2
            for m in CH[k % len(CH)]:
                for vce in range(voices):     # detuned bows with their own vibrato rate: an ensemble, not one oscillator
                    f = hz(m + up) * (1 + (vce - (voices - 1) / 2) * .0035) * (1 + .0028 * np.sin(2 * np.pi * (4.6 + .7 * vce) * tq + vce * 1.7))
                    ph = np.cumsum(f) / SR + .31 * vce; out[a0:a1] += (2 * (ph % 1) - 1) * env * amp
        return out
    music = lp(strings(CH, SEG, .05), 2300) * .9 + lp(strings(BASS, SEG, .09, voices=2), 700) + drone(26) * .12
    def pizz(f):
        pt = tt(.5); return (np.sin(2 * np.pi * f * pt) + .35 * np.sin(4 * np.pi * f * pt) + .12 * np.sin(6 * np.pi * f * pt)) * np.exp(-pt * 9) * (1 - np.exp(-pt * 500))
    pz = np.zeros(N); PAT = [1, 0, 1, 1, 0, 1, 0, 1]
    for j, b in enumerate(grid(BPM, HOOK_END, CL[1], sub=2)):
        if not PAT[j % 8]: continue
        notes = CH[int(b / SEG) % 4]; s_ = pizz(hz(notes[(j * 3 + j // 8) % 4] + 12)) * .2; i = int(b * SR); pz[i:i + len(s_)] += s_[:max(0, N - i)]
    frame = lambda: sweep(95, 55, .45) * np.exp(-tt(.45) * 9) + band(int(SR * .45), 80, 500) * np.exp(-tt(.45) * 30) * .3
    shaker = lambda: band(int(SR * .07), 5000, 11000) * np.sin(np.pi * tt(.07) / .07) ** 2
    perc = hits(grid(BPM / 2, HOOK_END, CL[1]), frame, .5) + hits(grid(BPM, HOOK_END + 30 / BPM, CL[1], sub=1), shaker, .05) + hits(grid(BPM, HOOK_END, CL[1], sub=2), shaker, .025)
    cres = np.clip((t - CL[0]) / max(1, CL[1] - CL[0]), 0, 1) ** 1.5 * (t < CL[1] + 2.5)
    high = lp(strings(CH, SEG, .035, up=12), 3500) * cres * 1.3
    timp = hits(grid(BPM / 2, CL[0], CL[1]), timpani, .45) * np.clip((t - CL[0]) / max(1, CL[1] - CL[0]), .3, 1)
    music = music + pz * (1 - .7 * (t > CL[1] + 2)) + perc + high + timp
    irt_ = tt(2.4); ir_ = rng.standard_normal(len(irt_)) * np.exp(-irt_ * 2.6); ir_ = lp(ir_, 6000); ir_ /= np.sqrt((ir_ ** 2).sum())
    nfft = 1 << int(np.ceil(np.log2(N + len(ir_)))); music = music + np.fft.irfft(np.fft.rfft(music, nfft) * np.fft.rfft(ir_, nfft), nfft)[:N] * .45
else:
    raise SystemExit('unknown preset')
sec = np.ones(N); sec[(t >= MID0) & (t < MID1)] = .15
sec *= np.clip(t / 1.2, .35, 1); sec *= np.clip((DUR - t) / 2.5, 0, 1) ** .7
music = norm(music * (lambda x, K: (lambda c: (c[np.clip(np.arange(len(x)) + K - K // 2, 0, len(x))] - c[np.clip(np.arange(len(x)) - K // 2, 0, len(x))]) / K)(np.concatenate([[0], np.cumsum(x)])))(sec, 2205), .22)

# ---------- place effects ----------
L = np.zeros(N); R = np.zeros(N)        # synthesized one-shots (get the room reverb)
DL = np.zeros(N); DR = np.zeros(N)      # recorded one-shots (already have their own space: light reverb only)
AL = np.zeros(N); AR = np.zeros(N)      # beds / ambience (no reverb, ducked under the voice)
cues = json.load(open(os.path.join(ROOT, 'tools', 'sfx.json')))
cues = [c if isinstance(c, dict) else dict(zip(('t', 'type', 'dur', 'gain'), c)) for c in cues]
count = {}; used = {'sample': 0, 'synth': 0}; log = []
for c in cues:
    typ = c['type']
    if typ not in FX: print('unknown sfx', typ); continue
    k = count.get(typ, 0); count[typ] = k + 1
    i = int(c['t'] * SR)
    if i >= N or i < 0: continue
    g = GAIN[typ] * c.get('gain', 1); d = c.get('dur') or (None if is_bed(typ) else .5)
    if is_bed(typ) and not d: d = 8
    s = sample_fx(typ, k, d, c.get('variant'))
    if s is None:
        used['synth'] += 1; amb = typ.startswith('amb_'); x = FX[typ]((d if amb else c.get('dur')) or .5) * g; x = x[:N - i]; pan = .5 + (rng.random() - .5) * .5
        bl, br = (AL, AR) if amb else (L, R)      # legacy synth wind/crowd stay on the old bus: NO_SAMPLES=1 = the old mix
        bl[i:i + len(x)] += x * (1 - pan) * 1.4; br[i:i + len(x)] += x * pan * 1.4; log.append((c['t'], typ, len(x)))
        continue
    used['sample'] += 1; s = s[:N - i] * g; bl, br = (AL, AR) if is_bed(typ) else (DL, DR)
    if s.shape[1] == 1: pan = .5 + (rng.random() - .5) * .5; bl[i:i + len(s)] += s[:, 0] * (1 - pan) * 1.4; br[i:i + len(s)] += s[:, 0] * pan * 1.4
    else: bl[i:i + len(s)] += s[:, 0] * .7 * 1.4; br[i:i + len(s)] += s[:, 1] * .7 * 1.4
    log.append((c['t'], typ, len(s)))
print('sfx:', used['sample'], 'recorded,', used['synth'], 'synthesized')
def conv(a, ir):
    n = 1 << int(np.ceil(np.log2(len(a) + len(ir)))); return np.fft.irfft(np.fft.rfft(a, n) * np.fft.rfft(ir, n), n)[:len(a)]
irt = tt(1.4); irL = rng.standard_normal(len(irt)) * np.exp(-irt * 4.5); irR = rng.standard_normal(len(irt)) * np.exp(-irt * 4.5)
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
L = L + conv(L, irL) * .35 + DL + conv(DL, irL) * .1; R = R + conv(R, irR) * .35 + DR + conv(DR, irR) * .1
def write(path, st):
    st = np.tanh(st * 1.3) / np.tanh(1.3); st = st / np.abs(st).max() * .89
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
    print('wrote', path)
musL, musR = music, np.roll(music, 220)
write(os.path.join(OUTDIR, 'music_sfx.wav'), np.stack([musL + L + AL, musR + R + AR], 1))
vo_src = os.path.join(ROOT, 'voice.mp3')
if not os.path.exists(vo_src): vo_src = os.path.join(ROOT, 'voice.wav')   # the user's parts joined as they are
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', vo_src, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
v = np.frombuffer(raw, '<i2').astype(np.float64) / 32768
v = np.concatenate([np.zeros(int(LEAD * SR)), v]); v = np.pad(v, (0, max(0, N - len(v))))[:N]; v = v / (np.abs(v).max() + 1e-9) * .9
K = int(.25 * SR); cs = np.concatenate([[0], np.cumsum(np.abs(v))]); idx = np.arange(N); lo = np.clip(idx - K // 2, 0, N); hi = np.clip(idx + K - K // 2, 0, N); env = (cs[hi] - cs[lo]) / K; env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
duck = 1 - .55 * env
bedL, bedR = musL * duck * .75 + L * .55 + AL * duck * .55, musR * duck * .75 + R * .55 + AR * duck * .55
write(os.path.join(OUTDIR, 'final_mix.wav'), np.stack([v + bedL, v + bedR], 1))
print(len(cues), 'cues')
# ---------- loudness-flow report (before the final limiter; dB relative to the voice while it speaks) ----------
F = int(.05 * SR); nF = N // F
def fdb(x): return 10 * np.log10((x[:nF * F].reshape(nF, F) ** 2).mean(1) + 1e-12)
ve = fdb(v); talk = ve > ve.max() - 30; gap = ~talk & (np.arange(nF) * F / SR > LEAD + .3); vref = 10 * np.log10((10 ** (ve[talk] / 10)).mean())
def avg(e, m): return 10 * np.log10((10 ** (e[m] / 10)).mean() + 1e-12) - vref if m.any() else float('nan')
mus_e = fdb(musL * duck * .75); fx_e = fdb((L + R) / 2 * .55); amb_e = fdb((AL + AR) / 2 * duck * .55); bed_e = fdb((bedL + bedR) / 2)
print('flow  music: talk %.1f / gaps %.1f dB   sfx: talk %.1f / gaps %.1f   beds: talk %.1f / gaps %.1f   whole bed under voice %.1f dB' % (
    avg(mus_e, talk), avg(mus_e, gap), avg(fx_e, talk), avg(fx_e, gap), avg(amb_e, talk), avg(amb_e, gap), avg(bed_e, talk)))
loud = []
for t0, typ, n in log:     # each cue: its peak 50 ms frame vs the voice level in the same window
    a = int(t0 * SR) // F; b = min(nF, a + max(1, n // F)); pkd = fx_e[a:b].max() if not typ.startswith('amb_') and typ not in BEDS else amb_e[a:b].max()
    vv = ve[a:b][talk[a:b]]; vl = 10 * np.log10((10 ** (vv / 10)).mean()) if len(vv) else None
    if vl is not None and pkd > vl + 3: loud.append('%s@%.1f +%.0fdB' % (typ, t0, pkd - vl))
print('cues louder than the voice they sit on (>+3 dB):', ', '.join(loud) or 'none')
