# Segment Zero: environments and objects (study, 7 Dec 2026)

User (7 Dec 2026): "uska model dekh, exact waisa hi quality wala environment dekh, environment me sab kuch dekh, aur
objects ... jo jo wo use karta hai ... waisa hi lena hai". Source: 78 + 18 full-res frames of 13 of their reels
(`research/sz_ref/sheet*.jpg`). Techniques and object types only; never their characters, name or end card.

## How their models look (the thing to match)
- **Proportions are realistic**, not toy-like: houses have real storey heights, window frames, sills, gutters, doors
  with steps; cars, buses, trains and tanks look like real vehicles simplified (low-poly with bevels), not rounded toys.
- **Detail density per object is high**: a steam engine has pistons, rods, brass bands, lamps, cowcatcher, rivets; a
  station has a sign board, lamps, benches, crates, a fence; a lab shelf has 20 bottles with labels.
- **Textures**: flat-shaded colour atlas plus a light painted detail (wood grain on planks, brick pattern with mortar,
  paving patterns, wallpaper, tiles). No photo textures, no bare single colours on big surfaces.
- **Trees**: dense crowns made of many small leaf clusters (not one blob or a teardrop), in groups and whole forests on
  hills; autumn mixes (orange, red, yellow, green); birch and pine where it fits; tall trunks in parks.
- Looks like the Synty POLYGON style (City/Town/Western/War/Snow packs). That is our impression, not confirmed. Those packs are paid. Following the user's free-tools rule we
  use free CC0/CC-BY models of the same style from Sketchfab (asset agents), and code-built parts.

## Environments seen and their objects
| Environment | Objects |
|---|---|
| European town / city | gabled brick row houses (canal-house style), town hall with clock tower, shop fronts with awnings and signs, traffic lights on gantries, road signs, zebra crossings, red bike lanes, road markings, herringbone brick plaza, bollards, street lamps, trees in planters, modern cars, taxis, buses, bicycles, people with placards |
| Railway | detailed steam locomotives (blue/green/red with brass), coal wagons, passenger coaches, rails with sleepers on gravel ballast, wooden station with name board, signal posts, autumn forests on hills, distant mountains in haze, dry grass patches, steam/smoke particles |
| War (WWII/Winter War) | tanks, anti-tank hedgehogs, trenches with plank walls, sandbags, striped guard booth, barrier gate, birch trees, autumn fields, farm houses, snow forests, log cabins, rifles, newspapers |
| Snow | snow-covered pines and cars, snowy roofs, snow plough train, falling snow, footprints, frosty blue light |
| Interiors | lab shelves full of labelled bottles and jars, wall calendars with dates, wooden plank floors, checkerboard floors, wallpaper, framed portraits, full bookshelves, palace doors, kitchen cabinets and kettle, bedroom with bed and toys, server racks with ceiling lights, office with chalkboard and desk, arcade cabinet |
| Night city | skyscrapers with lit windows, neon signs, cafe with umbrellas, wet reflective street |
| Big picture | stylised Earth globe with clouds, grid boards, maps on tables |

## Facts on props and small UI
Text lives on objects: jar labels, calendars (MAR 1944), newspapers (headline), signs (SHUTDOWN), scoreboards, results
boards, parcels. Small clean UI chips appear sometimes (a progress graph "HILL 1-2-3", pills "1 TON", "$0", a check
badge). Captions: one or two words, white, bold, centre.

## Light and camera
Golden-hour warm key with long shadows and pink/blue sky, or bright noon; soft haze in the distance; bloom on lamps and
windows; depth of field; motion blur on fast whips; particles (steam, smoke, snow, dust). Wide establishing shots, low
ground-level angles next to characters, top-down for maps, fast whip moves between places.

## What this means for our worlds (checklist for every set)
1. Realistic-proportion buildings and vehicles with real details (windows, frames, signs), not toy shapes.
2. Trees as dense multi-cluster crowns, in groups/forests; background hills covered in trees.
3. Every big surface textured (CINE.TEX): paving, brick, planks, wallpaper, ballast.
4. Street furniture: signs, lamps, bollards, road markings, crossings, posters, planters, benches, bikes.
5. Era props carrying the facts (calendar, newspaper, scoreboard, ticket, stamp).
6. Particles where they fit (steam, dust, rain, snow) and motion blur on whips.
7. Check the set stills next to `research/sz_ref/sheet*.jpg` and with `engine/sz_check.py` before production.
