---
name: story-reel
description: 3D STORY REEL - use when the user says "reel bana", "reel banao", "ek reel", "3D reel", "story reel", "Segment Zero jaisi reel" or gives no topic and wants a reel. Finds a trending topic itself (YouTube/news trends), writes a 60 s Hindi story script in the Segment Zero story formula (scene-wise, with emotions), sends it and waits for the user's audio, then builds a stylised 3D story reel (own toon characters, low-poly world, one continuous camera with focus pulls, word captions, SFX, -14 LUFS) at that level or better. Lives in animation-studio (not Cinematic-skill2: user, 3 Dec 2026, "use repo ka use mat karna").
---

# 3D story reel (Segment Zero level, our own look)

User's order (3 Dec 2026): "bas ham bole ki reel banane ko, tu topic khoj le, aage script, script hamko de dena,
ham jab audio de denge to usi level ya usse badhiya level ka bana lena, aur kaise kaam karega save kar le".
Reference study: `research/segment-zero.md` (techniques only, never their characters, name or CTA card).

All rules of this repo's `CLAUDE.md` and the user's notes still apply: Hinglish replies, sourced
facts, neutral politics, no party flags or logos, free tools only, no Composio (Claude's own WebSearch / web-fetch),
**the user's audio is never cut, sped up or slowed, not even a retake: the reel is exactly as long as the audio** (user, 3 Dec 2026: "usko katna mat jitna der ka hai itna hi der ka bana reel"), credit every licence.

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
- ElevenLabs audio: no tests, no clean-up; only Whisper words.
- The user's own recording: keep the original; make a separate cleaned copy with ffmpeg (highpass 70 Hz, `afftdn`
  denoise, gentle EQ and de-ess, light compression), same length to the sample; before/after for the user.
- Word timing: local faster-whisper (`pip install faster-whisper`, model medium, word timestamps) or
  `reels-dec-2026/engine/align.py`; compare with the script, fact-check any new claim.

### 5. Build (no more approvals)
Engine: `reels-dec-2026/engine/` (three.js + canvas, `core.js` word-anchored scenes, `render.js` Playwright
frame capture, `gen_audio.py`, `align.py`). Copy it to `reels-dec-2026/<slug>/engine/` and extend it; Blender `bpy` for
hero models, exported as GLB.

**Our look ("Archive toons"), different from the reference.** Story reels are stylised on purpose (user, 3 Dec
2026: "waisi hi video banani hai"); realistic Blender 3D is for documentaries, not for these reels. Real named people are never drawn as toon likenesses: they stay generic
(back view, silhouette, a role badge such as "कप्तान"), with a real-photo ID card only where a photo licence allows.
| Part | Rule |
|---|---|
| Format | **1080×1920, 30 fps** (reference is 720p: we beat it), H.264 CRF 18 |
| Characters | Our own kit in `skills/story-reel/kit/` (build on the first reel, reuse after): round head with a small nose and visible ears, oval eyes with eyelids, thick brows; tapered body in era clothes (kurta, uniform, jersey) with separate arms (hands as mittens), short legs with shoes; toon shading (3-step ramp) + inverted-hull outline (dark brown, not black). 10 expressions via face texture swap (neutral, smile, laugh, angry, shock, sad, smug, sweat, sleepy, thinking). Simple rigs: walk, point, shrug, jump, sit, talk (mouth flap on Whisper words). Never the bean/pill body, round blank face or stick limbs of the reference |
| World | Low-poly, per film from CC0 kits (Kenney, Quaternius, Poly Pizza; licence in `assets/CREDITS.md`) or built in code; era-correct props |
| Light | warm key + cool rim, soft shadows, sky gradient, bloom only on the brightest bits, roughness ≥ 0.45; one dominant colour per film |
| Camera | **one continuous camera** per section along a spline (push, crane, orbit-stop); a **focus pull** in every shot (BokehPass), a hard cut only for a big time/place jump; something new every 2-4 s |
| Explaining | cutaways (cut the ground/wall open), exploded views, hologram replays, objects with faces for science, a map table for geography; facts written **on props** (newspaper, calendar, ticket, scoreboard, file stamp) |
| Captions | one word (or 2 short words) at a time, centre-low, bold Devanagari (Teko / Hind Bold), white with a soft dark shadow, from the Whisper words |
| Sound | an SFX on every action and camera whoosh (`/earshot`, `/real-sound`), music bed ducked under the voice, master **-14 LUFS integrated, -1 dBTP** |
| End | our own end card: the end question + "फ़ॉलो करें" (channel: The Real Archive). Never "COMMENT ZERO" or a copy of theirs |

**Order of work:** character kit / world → **1 still per scene** (look check with Read) → **animatic** at 540×960,
10 fps on the real audio → fix list → **final render** → sound mix → mux → checks.

### 6. Checks before sending
Contact sheet every 5 s (look at it), audio is the original length, captions on time (±3 frames), no text cut off
in the 9:16 safe area, no logo/flag/real-person likeness, loudness -14 LUFS, file plays (ffprobe), licences listed.

### 7. Deliver
Send the reel the moment it is ready (SendUserFile), then title / description / hashtags / sources / credits in
`reels-dec-2026/<slug>/DESCRIPTION.md`. Add a row to `reels-dec-2026/STYLE-LOG.md`. Commit and push to this session's branch of animation-studio.

## Time
First reel (character kit + world): about a day of work. After that a reel takes about 4-6 hours, render about 1 hour
on CPU.
