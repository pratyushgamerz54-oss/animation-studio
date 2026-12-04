#!/bin/bash
# Rebuilds the low-poly asset library in this folder from Sketchfab (CC0 / CC-BY models, see CREDITS.md).
# Needs: curl, python3, node + npm. Uses the Sketchfab API (api.sketchfab.com; auth via the network proxy or
# SKETCHFAB_TOKEN env var). Usage: bash fetch_assets.sh [only_this_file.glb ...]
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="${WORK:-${TMPDIR:-/tmp}/asset-lib-build}"
mkdir -p "$WORK/raw" "$WORK/npm"
if [ ! -x "$WORK/npm/node_modules/.bin/gltf-transform" ]; then
  (cd "$WORK/npm" && npm init -y >/dev/null && npm install --silent @gltf-transform/cli @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions >/dev/null)
fi
cp "$HERE/tools/extract.mjs" "$WORK/npm/extract.mjs"
GT="$WORK/npm/node_modules/.bin/gltf-transform"
AUTH=(); [ -n "${SKETCHFAB_TOKEN:-}" ] && AUTH=(-H "Authorization: Token $SKETCHFAB_TOKEN")

fetch() { # uid -> $WORK/raw/uid.glb (retries on rate limit)
  local u=$1 f="$WORK/raw/$1.glb" j url
  [ -s "$f" ] && return 0
  for t in 1 2 3 4 5 6 7 8 9 10; do
    j=$(curl -s "${AUTH[@]}" "https://api.sketchfab.com/v3/models/$u/download")
    url=$(printf '%s' "$j" | python3 -I -c "import json,sys;print(json.load(sys.stdin)['glb']['url'])" 2>/dev/null)
    [ -n "$url" ] && { curl -s -o "$f" "$url"; return 0; }
    echo "  waiting ($u): $(printf '%s' "$j" | head -c 80)"; sleep 20
  done
  return 1
}

# file | sketchfab uid | node spec for tools/extract.mjs ('*' = whole model) | optional max texture px (default 1024)
MANIFEST='
tree_round_1.glb|9e80530909f84da9bc226273974f75f1|Bush_01.1
tree_round_2.glb|e300d23818434acdad710fca71c9483f|Lowpoly_Tree_01
tree_round_3.glb|e300d23818434acdad710fca71c9483f|Lowpoly_Tree_13
tree_fruit_1.glb|e300d23818434acdad710fca71c9483f|Lowpoly_Tree_05
tree_poplar_1.glb|9e80530909f84da9bc226273974f75f1|Tree_05
tree_poplar_2.glb|e300d23818434acdad710fca71c9483f|Lowpoly_Tree_10
tree_pine_1.glb|9e80530909f84da9bc226273974f75f1|Tree_01.1
tree_pine_2.glb|9e80530909f84da9bc226273974f75f1|Tree_02.1
tree_pine_3.glb|e300d23818434acdad710fca71c9483f|Lowpoly_Tree_08
tree_autumn_1.glb|9e80530909f84da9bc226273974f75f1|Bush_01.2
tree_autumn_2.glb|9e80530909f84da9bc226273974f75f1|Tree_04.1
tree_autumn_3.glb|9e80530909f84da9bc226273974f75f1|Bush_01.3
tree_autumn_4.glb|9e80530909f84da9bc226273974f75f1|Tree_05.1
tree_bare_1.glb|9e80530909f84da9bc226273974f75f1|Tree_04.3
bush_1.glb|9e80530909f84da9bc226273974f75f1|Bush_02.1
bush_2.glb|9e80530909f84da9bc226273974f75f1|Bush_02
rocks_1.glb|9e80530909f84da9bc226273974f75f1|Stone_02
rocks_2.glb|9e80530909f84da9bc226273974f75f1|Stone_03
grass_1.glb|9e80530909f84da9bc226273974f75f1|Grass_02
grass_2.glb|9e80530909f84da9bc226273974f75f1|Grass_01
flowers_1.glb|9e80530909f84da9bc226273974f75f1|Flover_02
cloud_1.glb|1f7e39b63dea47bcaf6f888f34b02a80|Icosphere,Icosphere.001
cloud_2.glb|1f7e39b63dea47bcaf6f888f34b02a80|Icosphere.002,Icosphere.003,Icosphere.004,Icosphere.005,Icosphere.006,Icosphere.007,Icosphere.008,Icosphere.009
stadium_1.glb|5155a9a81eca4b95b39cce313350ca2f|*
pitch_1.glb|4648dead5e1f4c97bcef826e40e6cfbe|*
pitch_small_1.glb|77ffca674aa043eba81d283f26d015e2|*
bleachers_1.glb|6e0e88fa79c84ae082ef06908ca77650|*
bleachers_2.glb|4648dead5e1f4c97bcef826e40e6cfbe|Bleachers
stadium_seats_1.glb|6bbe4c85d2a4489dbe5918831be5d886|*
goal_1.glb|39ba53e66e9244b88b4e58dcc81fdf9f|*
ball_1.glb|259ba8af81484d19861fd5d70e9f5fcc|*
ball_vintage_1.glb|ac8438707f384414a8ef7de58ca17b9c|*
corner_flag_1.glb|8d52d2408ef84046bc0a0f6102ec41be|*
floodlight_1.glb|920292e13f6445db8c66cd62cdf13755|*
scoreboard_1.glb|a69de1385cde43cda5de7b40b4451694|*
desk_1.glb|4782e6b0caef4227a0039d7117d4858f|*
desk_2.glb|ea5bffad284d4e4284e39346a06d9a3c|*
table_1.glb|dad90085c5d34358a2c4badb8401c5d5|Cube_0
chair_1.glb|3f95ffdc194047ada2d9391828a5d234|*
chair_2.glb|dad90085c5d34358a2c4badb8401c5d5|Cube.011_15
filing_cabinet_1.glb|d217a4bbdfa2426eb32ebf3b1007a8c3|box
desk_3.glb|9ff054865d6242929bcc7ceee11fc01c|*
telephone_1.glb|752853264a444b1fb79638ea124a0129|*
typewriter_1.glb|7f53c16ce9e94644af896b93e8a73418|*
typewriter_2.glb|ba7e3adb6f814dfebb294863b3dad5a0|*
ceiling_fan_1.glb|70ddbe390b984db68cc46bbbc0a584f2|*
desk_lamp_1.glb|c4c277adfd2742e3a4550ef3b299b9a5|*
desk_lamp_2.glb|20c1eb59695742499bd7a4ef0eab9f8b|*
bookshelf_1.glb|09f1ccb41dd349d4b9b59a1d3810c139|*
bookshelf_2.glb|2e24c83d4d354f90abf93148ce57914d|*
wall_clock_1.glb|174a3fc826414bfc9693d9b00f43fe57|*
pendulum_clock_1.glb|8e920e8b129842718099a3f772cec024|*
window_1.glb|6851ada65b23464da79eb5468c1cee3d|Office_Window,Office_Window_Glass
door_1.glb|02e442c6d4a24df29624808d058f010a|Wooden Door_001,Wooden Doorframe_001
door_2.glb|02e442c6d4a24df29624808d058f010a|Wooden Door_005,Wooden Doorframe_005
paper_stack_1.glb|83810018e1a14cfcb93f2dce568e3856|*
town_house_1.glb|9095f8bcff1e4c9088ea98a306d5887d|Cube@0;0;0,Cube.002_Plate.001@0;2;0,Cube.002_Plate.012@0;4;0
town_house_2.glb|9095f8bcff1e4c9088ea98a306d5887d|Cube.002_Plate.005@0;0;0,Cube.002_Plate.007@0;2;0,Cube.002_Plate.006@0;4;0
town_shop_1.glb|9095f8bcff1e4c9088ea98a306d5887d|Building.013@0;0;0,Cube.002_Plate.002@0;2.3;0,Cube.002_Plate.012@0;4.3;0
town_cafe_1.glb|9095f8bcff1e4c9088ea98a306d5887d|Cube.019_Plate
street_lamp_1.glb|1173b0c4d9b0400bbeaafbee0e94ca59|polySurface68
street_lamp_2.glb|1173b0c4d9b0400bbeaafbee0e94ca59|polySurface88
street_lamp_3.glb|c466684e819a4428b6d8ed50537615e4|*
car_old_1.glb|244c92a049c141a993746a241355750b|*,!floor,!car
tram_1.glb|0a5a267ffc814be49592cab5bdcf5d92|*,!Plane001,!ground
steamship_1.glb|8c71f5ab59e84ac6baf16e22d96a2e45|*
airliner_prop_1.glb|8fae02999b384793b368e240161b4e99|*
globe_1.glb|762984f66eb34f9e9b04959a755d190d|*
globe_2.glb|aecef111255146418e63d84e99812edb|*
crates_1.glb|d2d61e6d61c047b8bc82d12f8a686db2|*
crate_1.glb|2a3ac54357bb4b92bfbc119111c09fd1|*
bench_1.glb|d9014318124c4013a3bd49cfd69e8b77|*
bench_2.glb|dad90085c5d34358a2c4badb8401c5d5|Cube.009_11
# --- detail props for the Segment Zero look (4 Dec 2026), textures max 512 px ---
sack_1.glb|a850530905a24d97bc4aa83353aba134|Bag_01|512
sacks_1.glb|a850530905a24d97bc4aa83353aba134|Bag_01@0;0;0,Bag_02@0.55;0;0.15,Bag_03@0.15;0;0.6|512
barrel_1.glb|a850530905a24d97bc4aa83353aba134|Barrel|512
barrel_2.glb|80c25af6364e446c88529d3c07728f9d|Barrel_Stylized_10|512
hand_cart_1.glb|a850530905a24d97bc4aa83353aba134|Cart|512
market_stall_1.glb|224de833ac6441f095d04df0074c1135|box:-12;-3;-4;4|512
market_stall_2.glb|224de833ac6441f095d04df0074c1135|box:-3;5;-4;4|512
market_stall_3.glb|224de833ac6441f095d04df0074c1135|box:5;12.5;-4;4|512
market_stall_4.glb|bbe61c6b328e419ead8e1a97492c4a86|Stall001|512
cardboard_box_1.glb|639d3910535b42a0a019211199aa5c7c|Cardboard_apple_close|512
clay_pots_1.glb|98d406188b0340b3a7fa47abfa225252|*|512
clay_pot_1.glb|98d406188b0340b3a7fa47abfa225252|OilBottleBigHalfHeight|512
planter_1.glb|967b4bf23fac4098993776fcfc2d3318|Pot_3|512
flower_pot_1.glb|967b4bf23fac4098993776fcfc2d3318|Pot_12|512
fence_wood_1.glb|80c25af6364e446c88529d3c07728f9d|box:3.5;4.6;-7.6;-3.4|512
fence_wood_2.glb|80c25af6364e446c88529d3c07728f9d|box:-0.6;0.6;-8.6;-3.4|512
fence_iron_1.glb|e6a110d7bbf5480aa5bb6be878bde8fb|*|512
signpost_1.glb|e440b93204c24a8481fb23265673afe7|Pointer|512
newspaper_1.glb|4fc14ea5129b4ea3b34a22844a6f1b3f|*|512
post_box_1.glb|7734db54cba144c9b5a7020bc341daf3|correos_green|512
post_box_2.glb|7734db54cba144c9b5a7020bc341daf3|correos_yellow|512
bus_old_1.glb|0390238f86c8436580ce6810db8164a9|*|512
bicycles_1.glb|fca3293dcac3417ebce7625f5261275c|*|512
power_pole_1.glb|7734db54cba144c9b5a7020bc341daf3|Cube.003|512
power_line_1.glb|7734db54cba144c9b5a7020bc341daf3|Cube.003,cable.001|512
brick_wall_1.glb|8b3eb0618fb64e818a48e7713828174a|*|512
stone_path_1.glb|a850530905a24d97bc4aa83353aba134|Stone_road|512
bookcase_full_1.glb|75aa9519195647d99cf1e2d4863dbe87|*|512
book_stack_1.glb|0ea43f7fdcb7411cb1123b987f297d41|*|512
folder_1.glb|ba725589a1074659a7007e596ccf40da|*|512
envelope_1.glb|05cf7039832b4def98bb3f35c52d0b50|*|512
rubber_stamp_1.glb|e50d90e18c7743a384fe6c129eb59268|*|512
calendar_1.glb|34dc9661bc38428a81685f2a3131582b|*|512
picture_frame_1.glb|3e6dc5d42e1a4e78a7bad4dac7754cb9|*|512
rug_1.glb|90e8651994e54ea2ab6afa442962595e|Vintage Rugs_005|512
rug_2.glb|90e8651994e54ea2ab6afa442962595e|Vintage Rugs_012|512
rug_3.glb|90e8651994e54ea2ab6afa442962595e|Vintage Rugs_018|512
wall_shelf_1.glb|36d03f7f080a4601ae7faed711c70f8c|Shelf_Wall_3|512
coat_stand_1.glb|321c50da4e884d528ca3082fa0c328ac|*|512
radio_old_1.glb|e2b64f5031fa45e8be661a89baeae3f0|*|512
inkwell_1.glb|45f2edb1e1f44a449850b9d8b771c939|*|512
lantern_1.glb|419ed247481e447095305cd99e8f4a63|lantern.001|512
plant_pot_1.glb|b8950690664342a497154a8ad2787566|*|512
plant_pot_2.glb|bc7f26baef2a45d18dbd9a5d6d2ec565|*|512
safe_1.glb|8f5ed6f1b2f0400f8630349e7b484a99|*|512
cash_stack_1.glb|4368d88ee80f453dbbdbf78784bc32ad|Cash  Stack2|512
coin_stack_1.glb|4368d88ee80f453dbbdbf78784bc32ad|Coin Stack2|512
coin_pile_1.glb|87f6623ee777473bb3f16de95f106527|PIRATE_PACK-CoinPile_Large|512
grandstand_1.glb|f47b51bcda6e449495795c66eb7089a9|*|512
locker_1.glb|3c2bea736afa481aa2e74a568655b831|*|512
umbrella_1.glb|8a3fb1f7fe9a483aa96b6f7b0969b7a4|*|512
turnstile_1.glb|12536f966f9048dcba7e33fa08d9d6b5|*|512
mountain_1.glb|dabda46f9be2416c93a4b584be17786b|*|512
cloud_3.glb|2298341e0585451e83aa2a363f5949bf|Mball.025_15|512
cloud_4.glb|2298341e0585451e83aa2a363f5949bf|Mball.015_10|512
cloud_5.glb|2298341e0585451e83aa2a363f5949bf|Mball.004_1|512
rocks_3.glb|7c60b4d1b8ab4187965f30c5e0212fc0|SM_Rocks_04|512
rocks_4.glb|7c60b4d1b8ab4187965f30c5e0212fc0|SM_Rocks_03|512
tree_autumn_5.glb|7d8a6d2a13314a7da9df586d225b0b61|Cylinder,Mball.011|512
tree_autumn_6.glb|7d8a6d2a13314a7da9df586d225b0b61|Cylinder.006,Mball.002|512
tree_round_4.glb|7d8a6d2a13314a7da9df586d225b0b61|Cylinder.002,Mball.001|512
tree_birch_1.glb|f0203eb84beb4d638d148e2116f5dbf7|*|512
grass_flowers_1.glb|9e80530909f84da9bc226273974f75f1|Grass_01@0;0;0,Flover_01@0.12;0;0.05,Flover_02@-0.12;0;0.08,Flover_03@0.02;0;-0.12,Grass_02@-0.08;0;-0.08,Flover_01.2@0.1;0;-0.1|512
paper_plane_1.glb|0967ab4a9c654a569a13ea1f8d9dca0c|*|512
rowboat_1.glb|87f6623ee777473bb3f16de95f106527|PIRATE_PACK-RowBoat|512
compass_1.glb|87f6623ee777473bb3f16de95f106527|PIRATE_PACK-Compass|512
veg_crates_1.glb|639d3910535b42a0a019211199aa5c7c|box:3.9;8.1;8.2;11.8|512
'
ONLY=" $* "
echo "$MANIFEST" | while IFS='|' read -r file uid spec tex; do
  [ -z "$file" ] && continue; [[ "$file" == \#* ]] && continue
  [ $# -gt 0 ] && [[ "$ONLY" != *" $file "* ]] && continue
  echo "== $file ($uid)"
  fetch "$uid" || { echo "  FAILED download $uid"; continue; }
  t="$WORK/tmp_$file"
  (cd "$WORK/npm" && node extract.mjs "$WORK/raw/$uid.glb" "$t" "$spec" 2>&1 | grep -v '^prune') || { echo "  FAILED extract"; continue; }
  "$GT" resize "$t" "$t" --width "${tex:-1024}" --height "${tex:-1024}" >/dev/null 2>&1
  "$GT" weld "$t" "$t" >/dev/null 2>&1
  "$GT" dedup "$t" "$t" >/dev/null 2>&1
  "$GT" prune "$t" "$HERE/$file" >/dev/null 2>&1 && rm -f "$t"
  echo "  -> $(du -k "$HERE/$file" | cut -f1) KB"
done
