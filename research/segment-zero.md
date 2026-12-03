# Segment Zero: reverse-engineering report (3 Dec 2026)

Channel: @segmentzerostories (Instagram), 13 reels, 4,634 followers.
Maine sabhi 13 videos download karke dekhe (frames, cuts, audio loudness) aur 6 ka transcript padha.
Unka apna "process" page (codedshorts.com/segment-zero) bhi padha.

## 1. Woh kya use karte hain (unke apne shabdon mein)
- **Koi AI video generator nahi.** Claude **three.js** code likhta hai 3D scenes ke liye, aur **Remotion** code edit ke liye.
- Voice: **ElevenLabs** (English, story-teller tone).
- Ek paid Claude skill bechte hain (`/sz-start`, `/sz-niche`, story, voice, visuals).
  - Usmein ready asset library hai: tanks, trains, ships, planes, castles, lab, newsroom, 87 characters, 76 materials, 42 skies.
- Workflow: pehle **still** banta hai, phir voice pe timed **rough animatic**, phir final.
  - Har preview se pehle ek checklist review hota hai.
  - Kai rounds "ye galat hai, theek karo" wale feedback ke.
- Timing: pehla Short ~1 hafta, uske baad har Short 4–8 ghante.

## 2. Look (frames se jo dikha)
| Cheez | Kya dikha |
|---|---|
| Format | 720×1280, 30 fps, 53–64 s |
| Characters | Simple "pill/bean" body, round sar, stick haath-pair, mota black outline, cartoon chehra (sweat drop, gussa, `Zzz`). 3D scene mein 2D-feel wale characters |
| Duniya | Low-poly 3D: pedh, ghaas, tanks, lab shelves, camp huts. Soft shadows, warm golden light, halka bloom, depth of field (blur peeche) |
| Rang | Warm (peela, orange, hara). Har video ka ek dominant colour (Nobel = sona/orange, tunnel = ret-peela, AI = neela/safed) |
| Explainers | **Cutaway** (zameen kaat ke tunnel dikhana), science ko character bana dena (HNO₃/HCl gusse wale gole, sone ke atoms soye hue), hologram (neela transparent tank), dollhouse cross-section (AI lab ki manzilein) |
| Props pe text | Label, calendar ("MAY 1945"), sign ("SHUTDOWN", "PULL PLUG"), jar label ("AQUA REGIA HCl:HNO₃ 3:1"). Facts screen pe props ke through, alag text-card nahi |
| Captions | Ek-ek shabd, beech mein, safed bold (Montserrat-type) + kaala shadow. Word-level sync |
| Watermark | "© SEGMENT ZERO" chhota, faint |
| Ending | Last 2–3 s: "COMMENT **ZERO** – How to make this style of 3D Reels" card (lead magnet) |

## 3. Camera aur editing
- **Ek continuous camera**: hedgehog wale (646K) video mein poore 64 s mein sirf **1 hard cut** (48.3 s pe).
  - Baaki sab camera move hai: push-in, pan, crane, focus pull.
  - Scene change bhi camera ke move se hota hai, cut se nahi.
- Doosre videos mein 9–50 "soft" scene change mile (light badalna, whip, dissolve).
- Har shot mein **focus pull** (rack focus): foreground blur → subject sharp.
- Har 2–4 s pe kuch naya hota hai: naya action, zoom, ya sound.

## 4. Script formula (6 transcripts se)
1. **Hook (0–3 s):** seedha ek ajeeb pal mein. Jaise "He dissolved two Nobel medals in acid…". On-screen line bhi: "no way they did that at the end 😱".
2. **Rival/doubter:** koi character mazaak udata hai (officer, boss).
3. **Escalation:** "But it gets weirder…" (mid hook, ~25–30 s).
4. **Reveal:** "You see, …" se asli science/history samjhana.
5. **Desi-type analogy:** toy jack, barf hatana, bachche ka kamra saaf karna.
6. **Payoff:** ironic callback ("Sorry, it's just a hedgehog").
7. 140–160 shabd, ~60 s, ek hi narrator, past tense story.

## 5. Sound
- Music + har action pe SFX (whoosh, clank, sparkle).
- Loudness mapa: **−14.1 LUFS integrated**, LRA ~1.5 LU (YouTube/Insta standard, bahut compressed).
  - Hamara mix abhi ~−16 dB mean hai, yani thoda aur loud kar sakte hain.

## 6. Growth trick
- Caption: "Comment ZERO and I'll send you how this 3D animation was made" → comments badhte hain → algorithm push.
- Bio mein paid skill ka link.
- Ek viral (1.6M) ke baad baaki 3K–650K. Matlab topic choice hi sabse bada factor hai.

## 7. Hum kaise banayenge (free tools, hamara engine)
Hamare paas pehle se `reels-dec-2026/engine/` hai (three.js + canvas, Playwright render, word-anchored scenes, ElevenLabs voice, synth audio). Isi ko upgrade karna hai:

| Step | Kya karna | Tool |
|---|---|---|
| 1. Topic | "Ajeeb par sach" kahani (history/science/India). Sourced, neutral | Web search + sources list |
| 2. Script | Upar wala 7-step formula, Hindi/Hinglish, 140–160 shabd, start + mid hook + end question | Claude |
| 3. Voice | Ek fixed storyteller voice | ElevenLabs (connected) |
| 4. Align | Word timestamps | hamara `align.py` |
| 5. Character kit | Ek baar banana: bean body + round head + outline (three.js toon material + inverted-hull outline), 8–10 expressions (texture swap), simple walk/point/jump rigs | three.js code, ya Blender (free) se low-poly export glTF |
| 6. Asset library | Low-poly props: pedh, ghar, gaadi, lab, map table, desk. CC0 se le lo | Poly Pizza / Kenney / Quaternius (CC0), Sketchfab CC-BY (connected, credit dena) |
| 7. Still → animatic → final | Pehle har scene ka 1 still render karke dekhna, phir low-res animatic voice ke saath, phir full render | `render.js` |
| 8. Camera | Ek continuous spline camera + focus pull (three.js `BokehPass`), cut kam | engine mein `camPath()` helper |
| 9. Look | Warm key + cool rim light, soft shadow, halka bloom, roughness ≥ 0.45 (hyperframes 3D rules) | three.js postprocessing |
| 10. Explainers | Cutaway, hologram, science-characters, props pe facts | scenes.js |
| 11. Captions | Word-by-word bold centre caption | engine (already) |
| 12. Sound | SFX per action, music duck, **−14 LUFS** pe master. Audio speed ya cut nahi | earshot (922 SFX designs, free) + `gen_audio.py` + ffmpeg `loudnorm` |
| 13. Publish | Title/desc/hashtags + sources + credits + comment-keyword CTA | DESCRIPTIONS.md |

**Time ka andaza:** character kit + library pehli baar 1–2 din. Uske baad har reel ~4–6 ghante (render CPU pe ~1 ghanta).

## 8. Kya copy NAHI karna
- Unke characters, naam "Segment Zero", "COMMENT ZERO" card ya unka exact look copy nahi karenge.
- Apna character design banayenge (alag shape/rang, jaise hamara "The Real Archive" style).
- Sirf technique seekhni hai: three.js + continuous camera + toon characters + story formula.
