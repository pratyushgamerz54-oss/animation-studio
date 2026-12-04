# HANDOFF: animation-studio (read this first in the next session)

Last updated: 4 Dec 2026. Branch: `ccr-a27d882d-7hhjmx` (everything is committed and pushed).
YouTube channel: **THE REAL ARCHIVE** (@therealarchive_07): documentaries/explainers on geopolitics, science, space, mysteries.
The user writes in Hinglish (Hindi in Latin script). Reply the same way, short and clear.

---

## 1. What to do as soon as the next session starts
0. **From 4 Dec 2026 the user sends only a topic + voice-over.** Build the whole reel alone (no questions, no script
   approval), at Segment Zero quality, with agents, and cross-check the quality before sending
   (`skills/story-reel/SKILL.md`: "Default mode" and "The look"; `reels-dec-2026/engine/sz_check.py`).
   Unfinished job: **reel 8** = the 1950 World Cup reel remade at that level (`reels-dec-2026/reel8/`, shot list
   `reel8/SHOTS.md`, same voice as reel 7). Done: asset library (73 models), street/office/pitch sets, look stills
   (`reel8/lookdev_sets_v2.jpg`). Next: more detail props (asset agent), the other sets (map table, London 1948 rain,
   Helsinki 1952, empty office, dusk street), production agents for the 22 shots, SFX, render, qa.py + sz_check.py, send.
1. The 6 Dec-2026 reels are **DONE**: `reels-dec-2026/reelN/reelN.mp4` (9:16, length = voice, audio untouched). Ask the user for feedback / changes.
2. Reels use the new shared engine in `reels-dec-2026/engine/` (see section 3b), not the old per-page pipeline.

## 2. Proven pipeline (used for the last 3 videos)
Every video is a folder with:
- `index.html`: a 1080×1920 canvas. One "scene" per script line, with `draw(t, d)`, `sfx` cues and `tin` (transition type). It contains a `/*TIMING*/ … /*END TIMING*/` block that the voice-fit tool rewrites.
- `tools/fit_voice.py <voice.mp3>`: finds phrases by silence (`min_sil` 0.2–0.3 s), shortens pauses, speeds the voice up (`MAX_SPEED`, pitch kept), writes `voice_fitted.wav`, and syncs scene and caption times. Configure `LINES` (phrase indices per script line), `MID`, `END` and `CAPTIONED`.
  - When phrase counts are ambiguous, align phrases to lines with the DP trick: match line character counts against phrase durations (see the `naya-bharat` work).
- `node tools/render.js --cues-only`: exports `tools/sfx.json`.
- `python3 tools/gen_audio.py`: makes `music_sfx.wav` (score + SFX) and `final_mix.wav` (voice ducked over music).
- `node tools/render.js`: renders `video_only.mp4` with Playwright (about 6 min per 75 s).
- Final mux:
  `ffmpeg -i video_only.mp4 -i final_mix.wav -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart OUT.mp4`

Best templates to copy from:
- `india-manipulation/`: dark cinematic look (black, charcoal, muted red). Phone, algorithm eye, network race, evidence board, parliament silhouette, voting booth, rally/TV montage.
- `naya-bharat/`: same engine, gold/saffron palette. Real-photo helper `photoBg()`, photos embedded as base64 data URIs (needed because `file://` taints the canvas). Credits are in `assets/CREDITS.md`.
- `india-explained/`: investigative/newspaper look and procedural archival photos.

Shared building blocks inside those pages: `drawMap` (3D India relief map from datameet official boundary), `beam` pins, `clipping`, `polaroid`, `stamp`, `rope`, `pin`, `phoneBody`, `feed`, `isoBar`, `parliament`, `counterHead`, captions, and transitions (`zoomin`, `whip`, `glitch`, `flash`, `tear`, `burn`, `wipe`). The overlay adds grain and vignette.

## 3. Pending job: 6 trending reels (Dec 2026)
Scripts, titles, visuals, sources and hashtags are in `reels-dec-2026/SCRIPTS.md`.
Voices received so far, in `reels-dec-2026/voices/`. Phrase counts were measured with `min_sil=0.3`:

| Reel | Topic | Voice | Length | Phrases |
|---|---|---|---|---|
| 1 | Delimitation, 543→850 seats | reel1.mp3 | 62.9 s | 21 |
| 2 | GTA 6, $3.8 bn in 24 h | reel2.mp3 | 56.8 s | 19 |
| 3 | Iran war cost to India | reel3.mp3 | 58.3 s | 21 |
| 4 | US midterms → India | reel4.mp3 | 47.5 s | 19 |
| 5 | AI layoffs, 1.29 lakh | reel5.mp3 | 50.9 s | 21 |
| 6 | Gaganyaan G1 / Vyommitra | reel6.mp3 | 59.5 s | 21 |

These voices are already about 1 minute, so use little or no speed-up (`MAX_SPEED` ~1.05).
Plan: one folder per reel under `reels-dec-2026/reelN/`, built from the `india-manipulation` engine with new scenes per script line. Every script has 9 lines: line 6 is the 🔴 mid hook (no captions), and the last line is the question (no captions).
Use licensed real photos where useful (Wikimedia Commons with GODL-India, CC-BY, CC-BY-SA or PD), and add credits on screen and in `CREDITS.md`.
- Wikimedia rate-limits fast (429). Use the API sparingly, add delays, and download **thumbnails** (`/thumb/.../1280px-Name`), not originals.
- No game art or logos for GTA (copyright). No real party flags or channel logos.

## 3b. New engine (reels-dec-2026/engine/) — use this for future reels
- `core.js`: shared canvas+three.js engine. `REEL(cfg)` + `startPlayer(init)`; scenes anchor to spoken words (`at: 'phrase'`, `s.w('phrase')`), SFX cues can be phrases. Config: `noCap` (voice line idx without captions), `mid`, `climax` (scene idx), `images`.
- Steps per reel: Whisper (faster-whisper large-v3, audio decoded with ffmpeg) → `python3 engine/align.py N words.json` (writes `data/vo.js`) → write `reelN/scenes.js` + `index.html` from `engine/page.html` → `node engine/render.js reelN --stills a,b,c` to check → `node engine/render.js reelN` → `python3 engine/gen_audio.py reelN PRESET` (parliament/neon/tension/election/future/space) → ffmpeg mux (crf 24).
- Map data builder: `engine/build/geo.js` (world-atlas, us-atlas, @svg-maps/india CC BY 4.0).
- Intermediates (`video_only.mp4`, wavs, stills) are git-ignored; re-render to get them.

## 4. Skill repos the user asked for (ONLY these; do not add or use any other repo)
Cloned read-only in this session to `/home/user/pratyushgamerz54-oss/<repo>`:

| Repo | What it is |
|---|---|
| claude-animation-skill2 | `SKILL.md` "animation-direction": cinematographic 3D animation in Blender (+ references, scripts) |
| motion-skills | 56 motion-graphics skills, index of 19 packs (kinetic type, charts, explainers, Reels/TikTok, 3D/WebGL, b-roll) |
| awesome-claude-video-skills | Curated list of 589 video-skill repos with tests (README + data); a catalogue, not a skill |
| lemo-opuscar | Skill "lemo-opuscar": a short film made entirely in code, in library styles (`plugin/skills/lemo-opuscar/SKILL.md`, `DIRECTOR.md`, `TECHNIQUE.md`) |
| mg-styles-15 | 15 motion-design styles (flat vector, isometric, 3D render, collage, synthwave, HUD and more) with prompts in `prompts/` and source |
| gbro-collage-broll | Skill: editorial halftone paper-collage B-roll for ~5 s lines (`SKILL.md`, scripts) |

Do not install other repos the READMEs link to (for example the motion-skills packs or the explainroo/onetake repos) unless the user asks. The user said: no other repos.

**For the skills to auto-load in the next session**, the user must start the new session with these 6 repos selected (or add them to the "animation-studio" environment's Repositories list in claude.ai Settings). If they are not attached, clone them again read-only (they are public) and read each `SKILL.md` manually.

## 5. Environment notes
- Use the cloud environment **"animation-studio"**: its network allows commons.wikimedia.org, upload.wikimedia.org and polyhaven. The Default environment blocks Wikimedia.
- Composio (user's connector) works for news search (Serper) and the user's YouTube account. The YouTube API quota ran out once. Research cost about $0.01.
- GitHub push works on this branch.

## 6. Finished work in this repo
| Folder | Output |
|---|---|
| `bharat-documentary/` | First 16:9 Hindi motion-graphics doc (2.5 min) |
| `india-explained/` | "भारत की अंदरूनी चुनौतियाँ", 9:16, `india-explained-voice.mp4` (with ElevenLabs voice) |
| `india-manipulation/` | "आपका दिमाग़ किसके कंट्रोल में?", misinformation explainer, `dimag-kiske-control-mein.mp4` |
| `naya-bharat/` | "2014 के बाद नया भारत", `naya-bharat-2014.mp4` and `naya-bharat-2014-real-photos.mp4` |
| `reels-dec-2026/` | Scripts for 6 reels plus 5 voices (videos not made yet) |
| `the-last-10/character-design/` | CH02–CH10 character design sheets v01, parts SVGs, rig JSON (THE LAST 10 animation project; CH01 Aarav not redrawn) |

## 7. User preferences learned
- 9:16, about 60 s. Hook at the start, a mid hook, and end with a question plus "कमेंट में बताइए".
- Background changes with every line, no gaps, strong transitions, sound effects, Hindi captions synced to the voice.
- The user sends a voice (ElevenLabs) after getting the script. Always give a copy-paste VO block, plus a numbers-in-words version.
- Facts must be sourced. Political topics stay neutral (both sides, no party symbols).
- After each video, offer a title, description and hashtags.

## 3 Dec 2026: story reels
- User asked for Segment Zero-style 3D story reels; workflow in `skills/story-reel/SKILL.md`, study in `research/segment-zero.md`.
- First reel: `reels-dec-2026/1950-world-cup/` (evidence + script) → built as **`reels-dec-2026/reel7/`** from the user's 7 audio parts
  (`reel7/audio_parts/`, joined in order into `voice.wav`, 127.95 s, nothing cut; reel = 129.89 s with lead + end card).
- Reel 7 status (3 Dec 2026, end of session): scenes, world, toon kit, story music preset, description (`DESCRIPTIONS.md`),
  credits done and pushed. If `reel7/reel7.mp4` is not in the repo yet, finish it in this order (from `reels-dec-2026/`):
  1. `node engine/render.js reel7` (≈20-40 min) → `video_only.mp4`
  2. `python3 engine/gen_audio.py reel7 story` → `final_mix.wav`
  3. mux: `ffmpeg -y -i reel7/video_only.mp4 -i reel7/final_mix.wav -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 -movflags +faststart reel7/reel7.mp4`
  4. `python3 engine/qa.py reel7`, look at `reel7/qa/cuts.jpg` + `flags.jpg`, fix every issue, re-render
  5. send the reel to the user (SendUserFile), add a STYLE-LOG row, commit + push (`voice.wav`, `video_only.mp4`, wavs, `qa/` are git-ignored; `voice.wav` can be rebuilt from `audio_parts/` with ffmpeg concat).
- User's rules added 3 Dec 2026 (all in `skills/story-reel/SKILL.md`):
  - check before sending: no ghosting/blending (no crossfades between different shots), no flicker, no weird character moves (poses ease, objects never pop in mid-frame); `engine/qa.py` + a look at the frames.
  - big work → separate agents (research, script, production, SFX, QA); the main session directs and checks.
  - keep improving: after each reel add learnings to `reels-dec-2026/LEARNINGS.md` and fold fixes into the skill/engine.
- Audio rule: the reel is exactly as long as the user's audio; nothing is cut (no retakes removed either).
- Cinematic-skill2: everything this session added was reverted (commit 9a2037b on its main); do not use or change that repo.
