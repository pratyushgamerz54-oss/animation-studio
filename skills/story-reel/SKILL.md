---
name: story-reel
description: 3D STORY REEL - use when the user says "reel bana", "reel banao", "ek reel", "3D reel", "story reel", "Segment Zero jaisi reel", gives a topic and/or a voice-over audio for a reel, or gives no topic and wants a reel. With topic + voice-over: build the whole reel alone, no questions, and send it finished. Finds a trending topic itself (YouTube/news trends), writes a 60 s Hindi story script in the Segment Zero story formula (scene-wise, with emotions), sends it and waits for the user's audio, then builds a stylised 3D story reel (own toon characters, low-poly world, one continuous camera with focus pulls, word captions, SFX, -14 LUFS) at that level or better. Lives in animation-studio (not Cinematic-skill2: user, 3 Dec 2026, "use repo ka use mat karna").
---

# 3D story reel (Segment Zero level, our own look)

## Default mode from now on: topic + voice-over in, finished reel out (user, 4 Dec 2026)
User: "agali baar se aise hi kaam karna hai kyuki mai agali baar sirf topic aur voice over dunga ... aage apne se reel
banke aani chiye ... ek dam us channel jaisa output ... ek baar cross check bhi kar lena hai ki quality us channel jaisa
ya usse jyada hai na". So when the user sends a **topic and a voice-over** (one file or parts):
1. Do **not** ask anything and do not send a script for approval: the voice-over is the script. Start the agents at once.
2. Audio (step 4 below): join parts, never cut; Scribe word timing → `data/vo.js`.
3. Research agent: facts of the topic from the voice-over, with sources (`evidence.md`); flag anything wrong in the audio
   to the user in one line (do not change the audio).
4. Director: the shot list (`SHOTS.md`) on the voice timing, the sets list; asset agent if the world needs new models.
5. Production agents (split the shots in 2), SFX agent, edit agent, QA agent, as in the team table.
6. Checks: `engine/qa.py` **and** the Segment Zero cross-check `engine/sz_check.py` (step 6). Send only when both pass
   and I have looked at the frames next to the reference sheet.
7. Send the reel with a 3-line note: what was checked, the SZ check numbers, sources file.
Without a voice-over (only "reel bana" or a topic): the old flow below (topic → script → wait for the audio).
SFX: default ElevenLabs sound effects (connected through the proxy, `POST https://api.elevenlabs.io/v1/sound-generation`)
plus `gen_audio.py`; if the user uploads Epidemic Sound files, use those first.

## The look: Segment Zero level ("ek dam us channel jaisa", user 4 Dec 2026)
Studied from 13 of their reels (frames: `reels-dec-2026/research/sz_ref/sheet*.jpg`, numbers: `metrics.json`; objects and environments: `reels-dec-2026/research/segment-zero-objects.md`, user 7 Dec 2026: "jo jo object wo use karta hai waisa hi lena hai"). Their
quality comes from five things; every reel must have all five:
1. **Every surface textured**: brick footpaths, wood planks, tiled floors, plaster walls, cobbles (`CINE.TEX.*` +
   `CINE.texMat`), never a plain flat colour on a big surface.
2. **Dense clutter**: many small props in every shot (crates, benches, pots, posters, signboards, books, files, bushes,
   grass clumps), filled shelves; the world looks lived in. Library: `reels-dec-2026/assets/lib` (catalog.json).
3. **Depth**: a second row of buildings/trees behind, far low-poly hills (`CINE.hills()`), white 3D clouds
   (`CINE.cloud()`), saturated blue sky, haze only far away.
4. **Light**: strong warm sun with soft shadows, bright saturated grade (exposure ~1.2, sat ~1.2, grain ≤ .003),
   depth of field on the background only (subject sharp).
5. **Camera**: every scene opens wide (character small in a full world), then moves in; one move per shot.
Characters: **2D paper-cutout puppets** (`engine/puppet.js`, our own design: skin-toned round heads with hair, big ink
eyes, era clothes) standing in the 3D world, always turned to the camera, casting shadows (like the reference fits its
2D characters into 3D, but not their white bean/stick design). Engine: `engine/three.cine.js` + `engine/cine.js` +
`engine/puppet.js`; example **`reels-dec-2026/reel8/`** (`world.js` sets with `WD.use(name)`, `look.html` for stills of
camera presets). The old `toon.js` 3D-cel look (reel 7) is no longer the standard.

User's order (3 Dec 2026): "bas ham bole ki reel banane ko, tu topic khoj le, aage script, script hamko de dena,
ham jab audio de denge to usi level ya usse badhiya level ka bana lena, aur kaise kaam karega save kar le".
Reference study: `research/segment-zero.md` (techniques only, never their characters, name or CTA card).

All rules of this repo's `CLAUDE.md` and the user's notes still apply: Hinglish replies, sourced
facts, neutral politics, no party flags or logos, free tools only, no Composio (Claude's own WebSearch / web-fetch),
**the user's audio is never cut, sped up or slowed, not even a retake: the reel is exactly as long as the audio** (user, 3 Dec 2026: "usko katna mat jitna der ka hai itna hi der ka bana reel"), credit every licence.

## Team: split the work into agents when it is big
User (3 Dec 2026): "kaam jyada ho rha hai to alag alag agent bana lo, script ke liye alag, research ke liye alag,
production ke liye alag, sfx ke liye alag". The main session stays the **director**: it decides, merges and checks.
When a step is big, hand it to a subagent (Agent tool, run in background, give it the exact files and rules):
| Agent | Gets | Returns |
|---|---|---|
| **research** | topic shortlist, the story test, this skill's evidence rules | `evidence.md` with sources and status |
| **script** | `evidence.md`, the formula below, user's style | `Voice-over/script.md`, scene-wise with emotions |
| **production** (one per block of scenes if needed) | `world.js` / `toon.js` API, line timings, the shot list | `scenes.js` part + stills it checked |
| **edit** | stills/renders, `timing.json`, captions, the rules below | pacing (something new every 2-4 s), cut points on the words, transitions (no crossfades), caption timing and spelling, mux + loudness |
| **sfx / music** | `tools/sfx.json`, `timing.json`, `gen_audio.py` | new SFX / preset, `final_mix.wav` |
| **qa** | the finished mp4 and `engine/qa.py` | the fix list (see step 6) |
**Always use the agents (user, 3 Dec 2026: "agali baar se agent hi use karna taki itna time na lage")**: every reel runs research, script, production (split the shots across 2 agents when there are many), SFX and QA as subagents in the background, in parallel where they don't depend on each other (e.g. SFX preset while production renders). Only tiny fixes stay in the main session.
Never two agents editing the same file at once.
So the reel stays one piece: every agent gets the same rules (this skill, the look table, `toon.js` API), each agent owns
its own files only (production A: shots 1-11, production B: shots 12-22, SFX: `gen_audio.py`), the director merges,
renders stills of every shot and checks the joins, and QA must pass before sending.

## The flow (only one stop: the script)

### 1. Topic (do it yourself, don't ask)
1. Search what is trending now (WebSearch, `extended` for fresh data): "YouTube trending India <month year>",
   trendoday.com daily lists, YouTube year-end/weekly trends, this week's India + world news.
2. Filter with the **story test**. A topic passes only if it has all five:
   - an absurd or surprising true moment for the first 3 seconds;
   - a person or side who doubts / mocks / blocks (the "rival");
   - a twist ("lekin kahani aur ajeeb hai");
   - a real explanation (science, history, money, rules) that can be shown in 3D;
   - an ironic payoff or callback.
   Best: an evergreen weird-true story hooked to a trend (trend = FIFA → 1950 India World Cup story).
   Avoid: active court cases, communal topics, party politics as the story, anything that needs real people's
   faces or copyrighted footage to work.
3. Check `reels-dec-2026/STYLE-LOG.md` so the topic and look differ from the last reels.
4. Pick one; mention 2 backups in one line.

### 2. Evidence sheet → `reels-dec-2026/<slug>/evidence.md`
Every fact with 1-2 sources (URL), status Verified / Disputed / Unverified, and where sources disagree. Numbers that
differ between sources are said as "करीब / अंदाज़न" or left out. No fact without a source.

### 3. Script (the one stop) → `reels-dec-2026/<slug>/Voice-over/script.md`
**Write it with `skills/storytelling-engine/SKILL.md` (MASTER STORYTELLING ENGINE, user, 7 Dec 2026: "agli baar se story
likhna use karke ... bas story hi script").** It wins over the older formula below where they differ: send the user
only the narration-ready Hindi script (dialogue where it fits), no 3D visual notes, no scene-wise camera/animation notes;
the shot list stays our own internal file (`SHOTS.md`). Sources stay in `evidence.md`.
- Hindi, spoken style, **150-170 words** (~60 s; the audio decides the final length).
- Formula (from the reference study):
  1. **Hook 0-5 s**: drop into the strange moment. No "नमस्कार", no "आज हम बात करेंगे".
  2. **Setup**: how it happened, quick and a little funny.
  3. **Rival / myth**: who doubted, or the popular wrong story.
  4. **Mid hook (~25 s)**: "लेकिन असली कहानी इससे भी अजीब है…"
  5. **Reveal**: "दरअसल…" the real reason, with one everyday analogy (exam, kitchen, cricket, school).
  6. **Payoff**: ironic callback, the fact speaks for itself.
  7. **End question** for comments.
- Scene-wise format: each scene's heading (name + time), **emotion**, lines with `/` (short pause), `//` (long
  pause) and **bold** stress. Plus a 3D visual note per scene (one line) so the user can feel it.
- Run `/hindi-humanizer`; show a short old → new list.
- Send with: topic + why it is trending (sources), title idea. Then **stop and wait for the audio**.

### 4. Audio arrives
- Several parts (scene1.mp3, script2.mp3, …): join them in order with ffmpeg concat into `voice.wav`, nothing trimmed.
  Keep the originals in `reelN/audio_parts/`.
- ElevenLabs audio: no tests, no clean-up; only the words.
- The user's own recording: keep the original; make a separate cleaned copy with ffmpeg (highpass 70 Hz, `afftdn`
  denoise, gentle EQ and de-ess, light compression), same length to the sample; before/after for the user.
- Word timing: **ElevenLabs Scribe** through the proxy (`POST https://api.elevenlabs.io/v1/speech-to-text`, header
  `xi-api-key: dummy`, `model_id=scribe_v1`, `language_code=hin`, `timestamps_granularity=word`): fast and good Hindi.
  Then write `data/vo.js` (Latin words in Devanagari, nuktas fixed). Fallback: local faster-whisper (very slow on CPU) (`pip install faster-whisper`, model medium, word timestamps) or
  `reels-dec-2026/engine/align.py`; compare with the script, fact-check any new claim.

### 5. Build (no more approvals)
Engine: `reels-dec-2026/engine/` (three.js + canvas, `core.js` word-anchored scenes, `render.js` Playwright
frame capture, `gen_audio.py`, `align.py`, `qa.py`) and the toon kit **`engine/toon.js`** (`TOON.person()` with 11
expressions and poses, `M()` outlined toon meshes, `canvasPlane()` props with text, `drawDOF()` focus layers, `rain()`).
A reel is `reels-dec-2026/reelN/` with `index.html`, `world.js` (sets, built once in `buildWorld()`), `scenes.js`
(shots anchored to spoken phrases with `at`, `s.w('phrase')` for timing inside a shot), `data/vo.js`.
Example to copy: **`reels-dec-2026/reel7/`** (1950 World Cup). Check stills with
`node engine/render.js reelN --stills 6,10.5,...` and look at them before the full render.

**Our look ("Archive toons"), different from the reference.** Story reels are stylised on purpose (user, 3 Dec
2026: "waisi hi video banani hai"); realistic Blender 3D is for documentaries, not for these reels. Real named people are never drawn as toon likenesses: they stay generic
(back view, silhouette, a role badge such as "कप्तान"), with a real-photo ID card only where a photo licence allows.
| Part | Rule |
|---|---|
| Format | **1080×1920, 30 fps** (reference is 720p: we beat it), H.264 CRF 18 |
| Characters | Our own kit in `reels-dec-2026/engine/toon.js` (reuse and extend it): round head with a small nose and visible ears, oval eyes with eyelids, thick brows; tapered body in era clothes (kurta, uniform, jersey) with separate arms (hands as mittens), short legs with shoes; toon shading (3-step ramp) + inverted-hull outline (dark brown, not black). 10 expressions via face texture swap (neutral, smile, laugh, angry, shock, sad, smug, sweat, sleepy, thinking). Simple rigs: walk, point, shrug, jump, sit, talk (mouth flap on Whisper words). Never the bean/pill body, round blank face or stick limbs of the reference |
| World | Low-poly, per film from CC0 kits (Kenney, Quaternius, Poly Pizza; licence in `assets/CREDITS.md`) or built in code; era-correct props |
| Light | warm key + cool rim, soft shadows, sky gradient, bloom only on the brightest bits, roughness ≥ 0.45; one dominant colour per film |
| Transitions | **only opaque transitions** (a see-through mix of two shots = ghosting): hard `cut`, `whip` (opaque smear), `iris`, `tear`. Never `match`, `zoomin`, `lens`, `burn`, `zoomout`, `glitch` on story reels |
| Movement | no limb, head or object may jump in one frame: `person.pose()` eases every rotation (~0.15 s), objects enter from outside the frame or with a scale pop, never just appear in the middle; walk → stop eases out |
| Camera | **one continuous camera** per section along a spline (push, crane, orbit-stop); a **focus pull** in every shot (BokehPass), a hard cut only for a big time/place jump; something new every 2-4 s |
| Explaining | cutaways (cut the ground/wall open), exploded views, hologram replays, objects with faces for science, a map table for geography; facts written **on props** (newspaper, calendar, ticket, scoreboard, file stamp) |
| Captions | one word (or 2 short words) at a time, centre-low, bold Devanagari (Teko / Hind Bold), white with a soft dark shadow, from the Whisper words |
| Sound | an SFX on every action and camera whoosh (`/earshot`, `/real-sound`), music bed ducked under the voice, master **-14 LUFS integrated, -1 dBTP** |
| End | our own end card: the end question + "फ़ॉलो करें" (channel: The Real Archive). Never "COMMENT ZERO" or a copy of theirs |

**Order of work:** character kit / world → **1 still per scene** (look check with Read) → **animatic** at 540×960,
10 fps on the real audio → fix list → **final render** → sound mix → mux → checks.

### 6. Checks before sending (never send before these pass)
User (3 Dec 2026): "ghosting, blending, flickering aur character koi ajeeb harkat nhi na karega... ye check kar ke hi bhejna".
1. `python3 engine/qa.py reelN` on the final mp4. It finds one-frame **flicker**/pops, **jumps** inside a shot (snapping
   limbs, popping objects, camera jerks), **ghosting** at cuts, black and frozen frames, length vs voice, loudness
   and true peak. It writes `reelN/qa/report.txt`, `cuts.jpg` (frames around every cut) and `flags.jpg`.
2. Look at `cuts.jpg` and `flags.jpg` yourself (Read). Every "issue" is fixed and re-rendered (`render.js --from/--to`
   for a part is fine for testing); a "check" note is fine only if it is an intended hit (stamp, impact).
3. Also look: a contact sheet every 5 s; characters face the right way, feet on the ground, no limb through the body or
   a prop, nothing cut off in the 9:16 safe area, captions on time (±3 frames), Devanagari spelling (nuktas),
   no logo/flag/real-person likeness, licences listed.
4. Audio is the original length (the voice is never cut), loudness -14 LUFS, -1 dBTP, file plays (ffprobe).
5. **Segment Zero cross-check** (user, 4 Dec 2026: "cross check bhi kar lena ki quality us channel jaisa ya usse jyada hai"):
   `python3 engine/sz_check.py reelN` measures colourfulness, detail (textures/clutter), brightness, contrast and
   sharpness against the reference numbers (`research/sz_ref/metrics.json`); colour, detail and sharpness must reach at
   least the reference median. Then look at `reelN/qa/sz_check.txt` and `sz_side.jpg` (our frames above the reference
   sheet) by eye: world density, textures, models, light, character fit. Not as good → fix the weak sets and re-render.
   Do the same check on the set stills before production starts (make a short mp4 from the stills and run it).
Tell the user in one line what was checked when sending, with the SZ check result.

### 7. Deliver
Send the reel the moment it is ready (SendUserFile), then title / description / hashtags / sources / credits in
`reels-dec-2026/<slug>/DESCRIPTION.md`. Add a row to `reels-dec-2026/STYLE-LOG.md`. Commit and push to this session's branch of animation-studio.

## Time
First reel (character kit + world): about a day of work. After that a reel takes about 4-6 hours, render about 1 hour
on CPU.

## Keep improving (user, 3 Dec 2026: "time time change karte rehna taki aur badhiya work kar ske")
After every reel, add what was learned to `reels-dec-2026/LEARNINGS.md` (what went wrong, the fix, a better trick),
and fold real improvements into this skill, `engine/toon.js`, `engine/qa.py` or `gen_audio.py`, so the next reel starts
from the better version. Commit and push them with the reel.
