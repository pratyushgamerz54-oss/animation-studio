# CLAUDE.md

Read `HANDOFF.md` first: it has the full context, the video pipeline, the pending job (reel 8 in `reels-dec-2026/reel8/`, see "4 Dec 2026") and the user's preferences.

Rules from the user:
- Reply in Hinglish, short and clear.
- Only use these extra repos: pratyushgamerz54-oss/claude-animation-skill2, motion-skills, awesome-claude-video-skills, lemo-opuscar, mg-styles-15, gbro-collage-broll. Do not add or use any other repository or its files.
- Videos: 9:16, about 60 s, with hooks (start, middle, and an end question), sourced facts and neutral politics.
- Reels on request ("reel bana"): follow `skills/story-reel/SKILL.md`: find a trending topic, send the scene-wise Hindi script, wait for the user's audio, then make the stylised 3D story reel. Never cut, speed up or slow the user's audio, not even a retake: the reel is exactly as long as the audio.
- Do not use or change pratyushgamerz54-oss/Cinematic-skill2 (user, 3 Dec 2026).
- Before sending any reel: run `reels-dec-2026/engine/qa.py` and look at the frames; no ghosting, flicker or weird character moves (user, 3 Dec 2026).
- From 4 Dec 2026 the user sends only a topic + voice-over: build the whole reel alone (no questions, no script approval) at Segment Zero quality (textured, dense 3D world, 2D puppet characters: `skills/story-reel/SKILL.md` "Default mode" and "The look"), and before sending cross-check it with `reels-dec-2026/engine/sz_check.py` and by eye against `reels-dec-2026/research/sz_ref/`: same quality or better.
- Every story/script/voice-over text: write it with `skills/storytelling-engine/SKILL.md` (MASTER STORYTELLING ENGINE, user, 7 Dec 2026) and send only the narration-ready script (no shot lists or visual notes unless asked).
- Every reel: use agents (research, script, production, SFX, QA), in parallel where possible (user, 3 Dec 2026: "agent hi use karna"); keep improving the skill after every reel (`reels-dec-2026/LEARNINGS.md`).
