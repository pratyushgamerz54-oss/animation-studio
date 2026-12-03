# THE LAST 10 — Character design proposals CH02–CH10 (v01)

These are proposals, not final designs. CH01 Aarav's approved design is not redrawn here; it is the series style reference
(cinematic 2D, 7-head stylised proportions, clean line art, expressive faces, one-step cel shading with light from the top-left).
Prologue and Day 1 were not touched.

| ID | Name | Age | Role | Personality | Silhouette hook |
|---|---|---|---|---|---|
| CH02 | Dr. Meera | 32 | Scientist | Logical, intelligent | Bob + glasses, teal blazer |
| CH03 | Kabir | 28 | Engineer | Sarcastic, practical | Messy brown hair, grey hoodie, tool belt |
| CH04 | Zoya | 24 | Medical student | Caring, brave | Long high ponytail, red jacket, stethoscope |
| CH05 | Ryan | 30 | Former astronaut | Calm, observant | Neat hair, blue flight jacket with patches |
| CH06 | Ananya | 26 | Journalist | Curious, determined | Wavy hair, brown jacket, camera |
| CH07 | Dev | 35 | Survival expert | Tough, responsible | Beard, olive jacket, backpack + rope |
| CH08 | Ishaan | 19 | Tech expert | Smart, impulsive | Curly hair, headphones, black hoodie |
| CH09 | Sara | 27 | Geologist | Understands Earth's geological structures | Tied hair (low bun), beige jacket, rock hammer |
| CH10 | Vikram | 42 | Security chief | Disciplined, protective | Salt-and-pepper hair, dark uniform |

## Each character folder
- `CHxx_Name_design_sheet_v01.png`: turnaround (front, 3/4, side, back), 6 expressions, 4 hand gestures,
  outfit and accessory callouts, colour palette (base and cel-shadow hex), separated parts with pivots, mouth chart (9 shapes).
- `parts/*.svg`: separated animation layers (hair back/front, head, eyes, brow, mouth, torso, pelvis, upper arm, forearm,
  hand, thigh, shin, foot, accessories).
- `CHxx_Name_rig_v01.json`: part list with pivot points and bounding boxes (1 head = 100 units, feet at y = 0).

`CAST_lineup_CH02-CH10_v01.png` shows relative heights on the shared 7-head grid, with an empty CH01 slot.

## Regenerating
`sheets.html` draws every sheet live from `tools/rig.js` (shared rig) and `tools/characters.js` (canon + outfits).
`node tools/export.js` re-exports everything and never overwrites: it writes the next free `_vNN` file name.

## Design choices that go beyond the written canon (please confirm)
- Skin tones, eye colours, trouser and shoe colours, and secondary accessories (Meera's lanyard and data pad,
  Ryan's dog tag and mission patch, Dev's rope and radio, Sara's hand lens, Vikram's earpiece, radio and torch) are proposals.
- Ryan's name tag reads only "RYAN" because no surname is in the canon.
- Vikram's duty belt has no firearm.
- Relative heights: Vikram and Dev tallest; Zoya and Meera shortest.
- The style follows the written description of Aarav's direction; no Aarav artwork was available to compare against.
