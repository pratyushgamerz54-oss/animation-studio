# Learnings from the reels (newest first)

## Reel 7: 1950 World Cup (3 Dec 2026)
- **Ghosting:** the `match` transition is a 0.4 s crossfade; between two different camera angles it shows two images at once. Story reels now use hard cuts or `whip`/`zoomin`; `qa.py` flags blended frames at cuts.
- **Jerky characters:** poses like `armR: t > x ? A : B` snapped in one frame. `TOON.person().pose()` now eases every rotation (~0.15 s, state per scene so transitions don't fight); pass `snap: true` only for an intended snap.
- **Popping:** a player switched visible in the middle of the frame. Objects enter from outside the frame or with a scale pop.
- `glitch` transitions read as flicker on story reels: not used.
- Word timing: ElevenLabs Scribe (through the proxy) is fast and accurate for Hindi; local faster-whisper took 10+ min for 19 s on CPU.
- The user's audio came in 7 parts: joined in order, nothing trimmed; the reel is voice + 0.25 s lead + end card.
- Framing: check stills for faces hidden behind props (the kid behind the telegram) and close cameras cutting labels.
