/* Reel 8 — वर्ल्ड कप का टिकट, जो भारत ने लौटा दिया (1950), Segment Zero-level remake.
   Shots 0-8 live in scenes_a.js (SA), shots 9-21 in scenes_b.js (SB): one production agent each. Same voice/timing as reel 7. */
const S8 = [...(typeof SA !== 'undefined' ? SA : []), ...(typeof SB !== 'undefined' ? SB : [])];
REEL({scenes: S8, file: 8, tag: 'STORY', accent: '#c7372f', capBox: 'rgba(0,0,0,0)', capMax: 2, capLen: 12, capSize: 76, capY: 1500, tail: 1.8, mid: [8], climax: [16, 16]});
startPlayer(() => buildWorld());
