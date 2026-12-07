#!/usr/bin/env bash
# Re-generates the premium SFX library used by engine/gen_audio.py.
# Source: ElevenLabs sound effects API (POST /v1/sound-generation), reached through the session's network proxy
# (the proxy injects the real key; "dummy" is replaced). Each line below = one generation (costs credits).
# Raw mp3s go to _raw/ (kept, so a re-run only fetches what is missing); then every file is converted to
# 48 kHz wav: one-shots -> mono, silence trimmed; beds (amb_*, rain, wind, crowd, groan, clock) -> stereo, untrimmed;
# all peak-normalised to -1 dBFS.
# Usage: bash assets/sfx/make_sfx.sh            (fetch missing + convert all)
#        FORCE=1 bash assets/sfx/make_sfx.sh    (re-fetch everything)
set -u
cd "$(dirname "$0")"
mkdir -p _raw
API=https://api.elevenlabs.io/v1/sound-generation
KEY=${ELEVEN_KEY:-dummy}

# name | seconds | prompt
LIST=$(cat <<'EOF'
whoosh_1|0.8|Soft cinematic air whoosh pass-by, smooth, short, transition swish, no music
whoosh_2|0.5|Fast sharp whoosh swipe, quick camera whip pan transition, clean
whoosh_3|1.2|Deep cinematic whoosh with low body, film trailer transition swoosh, clean
impact_small_1|0.8|Small soft cinematic impact hit, muted thud, short tail, trailer subtle accent
impact_small_2|0.7|Light punchy wooden thump hit, short, dry, cinematic accent
impact_1|1.6|Medium cinematic impact boom, punchy low hit with short reverb tail, trailer hit
impact_2|1.6|Cinematic orchestral hit with deep drum and low boom, medium size, short tail
impact_big_1|3.0|Huge cinematic trailer impact, massive deep boom with sub bass and long reverberant tail
impact_big_2|3.0|Epic big cinematic slam hit, low taiko drum and sub boom, long dark tail
stamp_2|0.8|Old metal hand rubber stamp pressed hard on paper on a wooden desk, single thump, close
paper_1|1.0|Old paper documents rustling, handling sheets of paper, close, quiet room
paper_2|0.8|Single page flip of an old book or file, crisp paper turn
paper_3|0.8|Sheet of paper sliding across a wooden desk, quick paper swipe
typewriter_1|2.0|Vintage 1950s mechanical typewriter typing fast, keys clacking, close
typewriter_2|2.0|Old manual typewriter typing a short line then carriage return bell ding
telegram_1|2.0|Vintage telegraph key tapping morse code, 1940s telegram office clicks
pin_1|0.5|Push pin pressed into a cork board map, small click, close
pin_2|0.5|Metal map pin stuck into paper on a board, tiny tap, close
token_1|0.5|Small wooden game token placed down on a wooden table, single tap
token_2|0.5|Wooden chess piece knocked down on a map table, short wooden click
coins_1|1.5|Handful of old metal coins dropped and jingling on a wooden counter
coins_2|1.2|Few coins clinking together in a hand, jingle, close
cash_1|1.5|Vintage mechanical cash register ring with bell ding and drawer opening
clock_1|4.0|Old wall clock ticking steadily in a quiet room, pendulum tick tock, close
clock_2|4.0|Antique mantel clock ticking slowly, warm wooden tick tock, quiet
swell_1|2.5|Cinematic orchestral string swell rising, soft crescendo into a hit, no drums
swell_2|2.5|Reverse cymbal and airy riser swell building up, cinematic transition
riser_1|3.0|Tense cinematic riser, rising tone building suspense, ends abruptly
braam_1|3.0|Deep cinematic brass braam, dark low horn blast, movie trailer
braam_2|3.0|Low distorted orchestral braam hit with rumble tail, dramatic trailer
crowd_1|5.0|1940s football stadium crowd cheering a goal, large crowd roar, vintage atmosphere
crowd_2|5.0|Big stadium crowd erupting in applause and cheers after a goal, outdoor
groan_1|3.0|Large football crowd groaning in disappointment after a missed chance, stadium
groan_2|3.0|Stadium crowd collective ooh and sigh of disappointment, outdoor
rain_1|10.0|Heavy rain pouring on a football stadium, rain on pitch and roof, steady downpour
wind_1|8.0|Cold wind blowing across an open field, gentle gusts, outdoor ambience
wind_2|8.0|Soft howling wind with gusts at dusk, lonely atmosphere
shutter_1|1.0|Vintage 1940s press camera shutter click and flash bulb pop
shutter_2|0.8|Old film camera shutter click and film advance lever wind
kick_1|0.6|Leather football kicked hard by a boot, single thump, outdoor
kick_2|0.6|Soccer ball kicked on grass, punchy close kick sound
whistle_1|1.2|Referee pea whistle one long blast, football match, outdoor
whistle_2|2.0|Referee whistle three short blasts, full time, stadium
door_1|1.5|Old wooden office door opening with a creak
door_2|1.2|Wooden door closing shut firmly, latch click, indoor
steps_1|3.0|Leather shoes footsteps walking on an old wooden floor, slow, indoor
steps_2|3.0|Football studs boots footsteps on a concrete locker room floor, walking
amb_street_1|20.0|1950s Indian city street ambience Calcutta, tram bell ringing, rickshaw horns, bicycle bells, distant crowd chatter
amb_street_2|20.0|Busy old Indian city street at evening, tram passing with bell, hawkers calling, distant traffic
amb_office_1|20.0|Quiet 1950s government office room tone, ceiling fan whirring, faint distant typing, papers
amb_stadium_1|20.0|Large outdoor football stadium crowd murmur and chatter before a match, vintage ambience
amb_stadium_2|20.0|Football stadium crowd ambience during a match, rhythmic chanting and murmur, distant
amb_dusk_1|20.0|Kids playing football at dusk in an Indian village field, distant children shouting, birds, ball kicks
amb_rain_1|20.0|Steady heavy rain ambience on an open stadium, rain on concrete and tin roof, distant thunder
EOF
)

# the first test generation (4 Dec) was a rubber stamp: keep it as stamp_1
[ -f _raw/test.mp3 ] && [ ! -f _raw/stamp_1.mp3 ] && mv _raw/test.mp3 _raw/stamp_1.mp3
[ -f _raw/stamp_1.mp3 ] || LIST="stamp_1|1.0|Heavy rubber stamp slammed onto a wooden desk, single hit, close, dry
$LIST"

n=0; fail=0
while IFS='|' read -r name secs prompt; do
  [ -z "$name" ] && continue
  out="_raw/$name.mp3"
  if [ -s "$out" ] && [ -z "${FORCE:-}" ]; then continue; fi
  body=$(python3 -c 'import json,sys; print(json.dumps({"text": sys.argv[1], "duration_seconds": float(sys.argv[2]), "prompt_influence": 0.5}))' "$prompt" "$secs")
  code=$(curl -sS -o "$out.part" -w '%{http_code}' -X POST "$API" -H "xi-api-key: $KEY" -H 'Content-Type: application/json' --data-binary "$body")
  if [ "$code" = 200 ]; then mv "$out.part" "$out"; n=$((n+1)); echo "ok   $name"
  else echo "FAIL $name http $code: $(head -c 300 "$out.part")"; rm -f "$out.part"; fail=$((fail+1)); fi
done <<< "$LIST"
echo "generated $n, failed $fail"

# convert: 48 kHz wav, trimmed (one-shots), peak -1 dBFS
python3 - <<'PY'
import glob, os, subprocess, numpy as np, wave
SR = 48000
BEDS = ('amb_', 'rain', 'wind', 'crowd', 'groan', 'clock')
for mp3 in sorted(glob.glob('_raw/*.mp3')):
    name = os.path.basename(mp3)[:-4]
    if name == 'test': continue
    stereo = name.startswith(BEDS)
    ch = 2 if stereo else 1
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-f', 's16le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, '<i2').astype(np.float64).reshape(-1, ch) / 32768
    if not stereo:      # trim silence (-50 dB) at both ends, 5 ms fade-in / 20 ms fade-out
        a = np.abs(x).max(1); thr = a.max() * 10 ** (-50 / 20); nz = np.where(a > thr)[0]
        if len(nz): x = x[max(0, nz[0] - int(.003 * SR)): nz[-1] + int(.02 * SR)]
        fi = min(len(x), int(.005 * SR)); x[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = min(len(x), int(.02 * SR)); x[len(x) - fo:] *= np.linspace(1, 0, fo)[:, None]
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (-1 / 20)
    with wave.open(name + '.wav', 'wb') as w:
        w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    print('wav ', name, ch, 'ch', round(len(x) / SR, 2), 's')
PY
