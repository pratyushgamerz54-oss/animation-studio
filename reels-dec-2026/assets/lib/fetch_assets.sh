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

# file | sketchfab uid | node spec for tools/extract.mjs ('*' = whole model)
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
goal_2.glb|4648dead5e1f4c97bcef826e40e6cfbe|Soccer Goal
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
filing_cabinet_2.glb|9ff054865d6242929bcc7ceee11fc01c|*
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
'
ONLY=" $* "
echo "$MANIFEST" | while IFS='|' read -r file uid spec; do
  [ -z "$file" ] && continue
  [ $# -gt 0 ] && [[ "$ONLY" != *" $file "* ]] && continue
  echo "== $file ($uid)"
  fetch "$uid" || { echo "  FAILED download $uid"; continue; }
  t="$WORK/tmp_$file"
  (cd "$WORK/npm" && node extract.mjs "$WORK/raw/$uid.glb" "$t" "$spec" 2>&1 | grep -v '^prune') || { echo "  FAILED extract"; continue; }
  "$GT" resize "$t" "$t" --width 1024 --height 1024 >/dev/null 2>&1
  "$GT" weld "$t" "$t" >/dev/null 2>&1
  "$GT" dedup "$t" "$t" >/dev/null 2>&1
  "$GT" prune "$t" "$HERE/$file" >/dev/null 2>&1 && rm -f "$t"
  echo "  -> $(du -k "$HERE/$file" | cut -f1) KB"
done
