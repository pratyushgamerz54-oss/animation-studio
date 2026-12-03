# CLAUDE.md

Read `HANDOFF.md` first: it has the full context, the video pipeline, the pending job (reel 7 in `reels-dec-2026/reel7/`, see "3 Dec 2026: story reels") and the user's preferences.

Rules from the user:
- Reply in Hinglish, short and clear.
- Only use these extra repos: pratyushgamerz54-oss/claude-animation-skill2, motion-skills, awesome-claude-video-skills, lemo-opuscar, mg-styles-15, gbro-collage-broll. Do not add or use any other repository or its files.
- Videos: 9:16, about 60 s, with hooks (start, middle, and an end question), sourced facts and neutral politics.
- Reels on request ("reel bana"): follow `skills/story-reel/SKILL.md`: find a trending topic, send the scene-wise Hindi script, wait for the user's audio, then make the stylised 3D story reel. Never cut, speed up or slow the user's audio, not even a retake: the reel is exactly as long as the audio.
- Do not use or change pratyushgamerz54-oss/Cinematic-skill2 (user, 3 Dec 2026).
- Before sending any reel: run `reels-dec-2026/engine/qa.py` and look at the frames; no ghosting, flicker or weird character moves (user, 3 Dec 2026).
- Every reel: use agents (research, script, production, SFX, QA), in parallel where possible (user, 3 Dec 2026: "agent hi use karna"); keep improving the skill after every reel (`reels-dec-2026/LEARNINGS.md`).
