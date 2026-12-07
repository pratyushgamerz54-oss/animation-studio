# Learnings from the reels (newest first)

## Reel 8 look-dev: Segment Zero level (4 Dec 2026)
- What makes their look (from 78 frames of 13 reels): textured surfaces everywhere, dense clutter, depth layers (second row, hills, 3D clouds), strong warm sun + saturated grade, wide → close camera. Plain-colour walls/roads and empty footpaths read as "cheap" at once.
- Characters: the user wants **2D** characters fitted into the 3D world (like theirs), our own design: `puppet.js` paper-cutout puppets, yawed to camera, with shadows. 3D cel characters were rejected.
- Assets: Sketchfab API through the proxy works (CC-BY/CC0, credits in assets/lib/CREDITS.md); kenney / poly.pizza / quaternius are blocked here. Plain GLTFLoader: no draco/meshopt files.
- Bokeh blurred the ink outline shells: `bokeh.materialDepth.side = DoubleSide`. Dense sky-dome clouds turned the sky white: use 3D `CINE.cloud()` instead; clouds need high emissive or they go grey.
- Near-side trees/houses between the camera and the street blocked every shot: keep the camera side open (trees far behind the camera only).
- Measured check: `engine/sz_check.py` (reel 7 scored below the reference on colour, detail, sharpness; reel 8 sets pass colour/detail, sharpness still low → less DOF on subjects, less grain).

## Reel 7: 1950 World Cup (3 Dec 2026)
- **Ghosting:** the `match` transition is a 0.4 s crossfade; between two different camera angles it shows two images at once. Story reels now use hard cuts or `whip`/`zoomin`; `qa.py` flags blended frames at cuts.
- **Hidden ghosting in transitions:** `zoomin`, `lens` and `burn` blend both shots, and the old `whip` drew 5 see-through copies of both shots. `qa.py` did not catch the whip copies; the `cuts.jpg` sheet did. `whip` is now opaque (each shot drawn once, smeared along the move). Rule: every transition must be opaque; always look at `cuts.jpg`.
- Fixing a few seconds: render only those windows (`render.js --from/--to`) and splice them into `video_only.mp4` by frame number (ffmpeg trim + concat), instead of a 45-min full render.
- Size: CRF 18 gave 516 MB for 130 s (grain/blur is costly). Final delivery: CRF 20 with `-maxrate 16M -bufsize 32M`.
- **Jerky characters:** poses like `armR: t > x ? A : B` snapped in one frame. `TOON.person().pose()` now eases every rotation (~0.15 s, state per scene so transitions don't fight); pass `snap: true` only for an intended snap.
- **Popping:** a player switched visible in the middle of the frame. Objects enter from outside the frame or with a scale pop.
- `glitch` transitions read as flicker on story reels: not used.
- Word timing: ElevenLabs Scribe (through the proxy) is fast and accurate for Hindi; local faster-whisper took 10+ min for 19 s on CPU.
- The user's audio came in 7 parts: joined in order, nothing trimmed; the reel is voice + 0.25 s lead + end card.
- Framing: check stills for faces hidden behind props (the kid behind the telegram) and close cameras cutting labels.
- 9:16 at fov 34 is only ~2 m wide at 6 m: interior wide shots need fov ~58 or a camera inside the room (rooms have no front wall; a camera outside sees sky past the ceiling).
- India on any map: full official outline (all of J&K and Ladakh); check map labels of neighbours don't print over India (user, 7 Dec 2026).
- Map detail score rose only when names/symbols were printed on the land itself (one canvas in map coordinates across all land pieces), not by tiling a generic texture.
