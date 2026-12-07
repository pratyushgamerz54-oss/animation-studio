# Earphone ke andar kya hota hai? — 10 s preview (treatment)

Director's note, 7 Dec 2026. This file is the single timeline that the 3D, motion-graphics and sound agents share.
Request (Director, verbatim): "ek 10 sec ka preview bana ke do ki tum earphone ke working ke bar me pura batao usme kya kay hota hai jaise kisi object ka hota hai na wo split karta hai alag alag phir smajha tha hai waisa hi ek preview do".

## Format
- Vertical 9:16 short, 1080 x 1920, 30 fps, exactly 300 frames (10.0 s).
- All 3D in Blender 5.3, Cycles, full quality (motion blur, denoise, enough samples that nothing flickers).
- Labels, captions and leader lines are composited afterwards in Remotion (Chromium shapes Devanagari correctly; Blender text does not).
- On-screen language: Hindi (Devanagari). No narration in this preview (the Director records the voice-overs); sound = SFX + light bed.

## The object (factually correct wired in-ear earphone, dynamic driver)
Parts, front (ear side) to back, all on one axis:
1. Silicone ear tip (soft, matte, slightly translucent grey-white).
2. Nozzle with a fine steel mesh filter (keeps wax out).
3. Front shell (glossy white plastic, slight clear-coat).
4. Dynamic driver, about 10 mm: thin PET diaphragm (translucent, faint iridescence, dome + surround rings) glued to
5. Voice coil (very thin copper wire wound on a tiny former), which sits in the gap of
6. Neodymium magnet + steel pole piece / top plate (chrome / nickel), held in
7. Driver frame (basket) with a small back vent.
8. Back shell (glossy white) with vent hole, 9. strain relief (rubber), 10. cable (two thin insulated copper conductors visible at the cut).
How it works (only these claims): the music arrives as an electrical signal (alternating current) through the cable → current in the voice coil sits in the magnet's field, so the coil is pushed back and forth → the diaphragm glued to it moves with it → it pushes the air in front of it → pressure waves = sound going into the ear canal. The diaphragm vibrates at the frequency of the sound: up to 20,000 times a second for the highest notes we can hear.

## Look (ours, not copied)
Dark graphite stage (matte slate-like surface fading to black), warm key from upper left, cool rim from behind, soft studio HDRI for reflections.
Accent colours: electric cyan for the signal, warm copper for the coil, white glow rings for air pressure. Shallow depth of field in the macro shots.
Real materials: no CG-clean plastic; micro-roughness variation, tiny dust/scratches on the shell, fine weave on the mesh, wire windings visible on the coil.

## Timeline (frames at 30 fps; frame 1 = 0.000 s)
| Beat | Frames | Picture (3D) | Overlay (post) | Sound |
|---|---|---|---|---|
| 1 Hook | 1–45 | Macro of the earphone lying on the slate, slow push-in + slight orbit, focus pulls from tip to shell. | Caption: "इसके अंदर क्या है?" (in at f6, out at f42) | Low room tone, soft tick on f1 |
| 2 Split | 46–135 | Earphone rises a little and splits along its axis in a staggered cascade (light parts move first and further, heavy magnet last; ease-out with a tiny overshoot and settle). Camera arcs to a 3/4 side view so every part reads. | Leader-line labels as each part settles: ईयर टिप (f70), डायाफ्राम (f88), वॉइस कॉइल (f100), चुंबक (f112); all four hold until f135 | Whoosh f46, small clicks as parts separate f52–f110 |
| 3 How it works | 136–255 | Camera glides in to the driver (diaphragm + coil + magnet) and the magnet/coil show a clean half-section cut. A cyan signal pulse runs along the cable into the coil (f140–f170); coil glows faintly; coil + diaphragm start vibrating (visible, exaggerated amplitude with motion blur, f170 onwards); translucent pressure rings leave the diaphragm towards camera (f185–f255). | Step captions, one at a time: "1. बिजली का सिग्नल" (f140–f178) → "2. कॉइल आगे-पीछे" (f178–f212) → "3. झिल्ली हवा को धकेलती है" (f212–f255) | Electric zap f140, rising hum under the vibration, airy pulse with each ring |
| 4 Payoff | 256–300 | Parts snap back together fast (f256–f272, satisfying snap), camera pulls back to a hero 3/4 shot, last ring of sound leaves the nozzle. | "= आवाज़" (f256–f272), then "1 सेकंड में 20,000 बार तक!" (f272–f300) | Snap on f272, ring tail out |

## Hand-off files
- 3D agent → `renders/frames/####.png` (scratch, not git), `renders/earphone_3d.mp4`, `track.json` (per frame 2D screen positions, 0–1, origin top-left, of each label's anchor point on its part, plus visibility), `blender/` scripts + final `.blend`.
- Post agent → `final/earphone_preview_10s.mp4` (1080x1920, 30 fps, H.264 + AAC, −14 LUFS integrated, true peak ≤ −1 dBTP).
- QA engine report → `qa/` (must pass before the Director sees it).
