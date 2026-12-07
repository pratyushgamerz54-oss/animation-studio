# Explainer studio: the agent team

Director's order (7 Dec 2026): "apna work agent me divide karo, har kaam ke liye alag agent".
Claude stays the director-agent: it writes the treatment, briefs each agent, checks every hand-off and delivers. Each job below runs as its own subagent; independent jobs run in parallel.

| Agent | Job | Reads | Writes |
|---|---|---|---|
| Story | Script with the Master Storytelling Engine (`.claude/skills/master-storytelling/`), scene-wise with emotions, humanized; facts checked. Only the script unless more is asked. | topic, research notes | `projects/<slug>/SCRIPT.md` |
| Research | Facts and sources for the topic; reference study of how a thing is shown (see `research/`). | topic | `projects/<slug>/research.md` |
| Setup | Blender, MPFB + MakeHuman assets, Remotion, ffmpeg in a fresh container (`setup/setup_explainer.sh`). | — | `setup/` |
| 3D | Blender (bpy) modelling, MPFB humans, rigging, animation, Cycles render, label tracking export. | `TREATMENT.md` | `projects/<slug>/blender/`, `track.json`, `renders/` |
| Motion graphics | Remotion overlays: leader labels, step captions, punch lines (Devanagari), safe areas. | `TREATMENT.md`, `track.json`, 3D render | `post/`, composition per project |
| Sound | SFX (earshot), bed, voice-over clean-up, mix to −14 LUFS / −1 dBTP. | `TREATMENT.md`, voice-over | `projects/<slug>/sound/` |
| QA | `qa/scene_lint.py` before every render, `qa/vqa.py` on every preview and final; FAIL blocks delivery. | `.blend`, MP4 | `projects/<slug>/qa/` |

Order: story (+ research) → Director approves script → voice-over arrives → treatment (timeline in frames) → 3D ∥ motion graphics ∥ sound → QA → Director review.
Hand-offs are files, never chat: the treatment's timeline is the single source of frame numbers for 3D, overlays and sound.
