#!/bin/sh
# usage: sh engine/build/cine.sh NODE_MODULES_PARENT (a folder with node_modules/three@0.170 and esbuild)
cd "$1" && npx esbuild "/home/user/animation-studio/reels-dec-2026/engine/build/cine-entry.js" --bundle --minify --format=iife --outfile="/home/user/animation-studio/reels-dec-2026/engine/three.cine.js"
