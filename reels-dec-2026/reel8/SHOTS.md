# Reel 8: 1950 World Cup, cinematic remake (shot list)

Same voice and timing as reel 7 (`data/vo.js`, 7 parts joined, 127.95 s, never cut). Same facts (`../1950-world-cup/evidence.md`).
Look: "cinematic diorama" (engine/cine.js): rich low-poly world from `assets/lib`, sun + soft shadows, haze, true DOF,
bloom, warm grade, 2D-look ink characters. Rules:
- Every scene opens WIDE (establishing: the character small in a big, full world), then the camera moves in. One
  continuous move per shot, focus pull to the subject. Something new every 2-4 s.
- Facts live on props (telegram, calendar, scoreboard, ticket, bill, poster). No 2D cards, chapter pills or stamps on
  screen. Only the word captions (white, plain) and a tiny "प्रतीकात्मक 3D" note.
- Characters act the story (walk, point, react). Faces change with the voice. No pose snaps (pose() eases).
- Only opaque transitions: hard cut, `whip`. Time/place jumps use a cut on the word.
- Generic people only; the 1948 captain is a back/side view with an armband.

| # | Voice (from `at`) | Set | Shot |
|---|---|---|---|
| 0 | सोचिए… मौक़ा मिल जाए | Calcutta street 1950 → office | Crane down from rooftops/trees over a tram street to an office window; push through the window to the desk: a telegram lands, the official reads it, eyes go wide at "वर्ल्ड कप" |
| 1 | लेकिन हैरानी… मना कर दिया | office | Low angle: official stamps the telegram WITHDRAWN at "मना"; fan turns, papers lift |
| 2 | और वो देश था भारत | map room | Top-down over a big 3D map table (ocean, continents as raised wood), dive to the India token as it rises |
| 3 | साल था 1950 | office wall | Wall calendar flips to JUNE 1950 (pages fly) |
| 4 | वर्ल्ड कप होने वाला था ब्राज़ील… ग्रुप | map table | Camera glides India → Brazil; Brazil flag-less token (green/yellow ring) pops; group tokens glow |
| 5 | धीरे-धीरे… टिकट मिल गया | map table | Burma, Philippines, Indonesia tokens tip over one by one; a little paper plane flies the arc to Brazil; a printed ticket slides onto the table |
| 6 | लेकिन… कहानी आपने शायद सुनी होगी | storybook pitch (sepia warm, sun) | Wide village pitch with trees; a barefoot player juggling; an official in a coat walks in with a box |
| 7 | कहा जाता है… नंगे पैर | same | Box opens: boots; player crosses arms, shakes head; close on bare bandaged feet in grass |
| 8 | सुनने में… सच्चाई कुछ और थी | same | Freeze-feel: colour drains to grey at "सच्चाई", camera pulls back fast (mid hook) |
| 9 | दरअसल 1948 के लंदन ओलंपिक… नंगे पैर | London 1948 stadium, rain, overcast | Wide rainy stadium, umbrellas in stands; Indian team walks out barefoot; low shot of feet splashing |
| 10 | फ़्रांस… कड़ी टक्कर | same | Match: dribble, tackles in rain; scoreboard ends FRANCE 2-1 INDIA |
| 11 | कप्तान… बूट बॉल नहीं | same | Captain (armband) side view laughs, points at feet; teammates laugh; quote painted on a stadium banner "IT'S FOOTBALL, NOT BOOTBALL" |
| 12 | तो फिर सवाल… क्यों नहीं गई? | office (day) | Slow push on the worried official; clock ticking |
| 13 | सबसे बड़ी… एक लाख रुपए | office | A bill falls onto the desk "≈ ₹1,00,000 (अनुमान)"; coins/notes stack; official sweats |
| 14 | मदद की पेशकश… फ़ैसला नहीं | office | Clerk brings a letter; files pile up, clock spins, official shakes head |
| 15 | टीम की तैयारी… अहमियत | office wall | Olympic poster glows; the "WORLD CUP BRAZIL 1950" note falls off the wall |
| 16 | 1952 का हेलसिंकी… 10-1 | Helsinki 1952 stadium, bright, pines | Wide sunny stadium with pines; scoreboard counts to YUGOSLAVIA 10-1 INDIA; Indian players' heads drop |
| 17 | इसके बाद… जूते… गंभीरता | locker room / bench | A box of boots opens on a bench; a player laces up; another walks in wearing boots |
| 18 | लेकिन एक बात आज भी रह गई | office, years later | Dusty empty office, sun beam, dust |
| 19 | जूते तो आ गए… वापस नहीं आया | same | Boots on the desk next to the old telegram; slow push; light fades |
| 20 | आपको क्या लगता है… कब खेलेगी? | same | A kid in a jersey picks up the telegram, looks at camera |
| 21 | अपनी राय कमेंट में | street at dusk | Kid walks out to a street pitch where children play football; end question on a chalkboard + "फ़ॉलो करें" |

## Notes for production (director, 4 Dec 2026)
- Map set (`sets/map.js`, `WD.P.map`): cameras in the set agent report (wide (2.4,2.9,305.4)→(-0.4,1,299); India close (0.62,1.32,300.42)→(0.66,0.98,299.85); Brazil close (-0.86,1.3,300.82)→(-0.96,0.98,300.25)). India is drawn with its full official outline (all of J&K and Ladakh, user 7 Dec 2026); the whole of India may be framed.
- Wide map shot is a bit dark: exposure ~1.35 there.
- Stadium sets (`sets/stadium.js`): WD.P.london {ind[5], fra[4], ball, setScore, tick(t) — call every frame for rain, banner, officials}, WD.P.helsinki {ind, yug, ball, setScore, tower}, WD.P.locker {box{root, lid (rotation.x -1.95 open)}, boots[10], players[2] (0 barefoot, 1 boots), bench, lockers}. Cameras: London wide (608,9,30)→(598,5,-27), mid (603,2.6,13)→(601,1.6,0), feet (600.4,.22,5.6)→(599.6,.3,3), scoreboard (586,3.2,-12)→(578,3.6,-25); Helsinki wide (914,7,34)→(886,14,-40), mid (903,2.6,13)→(901,1.6,0), scoreboard (919,3.4,-13)→(926,5,-28); locker wide (1202.4,1.9,3.3)→(1199.4,1.15,-1.6) at fov 58 (reset to 34), mid (1200.6,1.5,3.2)→(1199.6,.9,.3), box (1200.45,1.55,2.1)→(1199.6,.5,.45). Puppets in the locker set stay at x > -1.5 (sun beam).
