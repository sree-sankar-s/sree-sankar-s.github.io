#!/bin/sh
# 1. the 3D picture   2. every page
cd "$(dirname "$0")" && cp stage.js /home/claude/work/fonts/stage-src.js && (cd /home/claude/work/fonts && npx esbuild stage-src.js --bundle --minify --format=iife --global-name=STAGE --outfile=/home/claude/options/layers/stage.min.js --log-level=error) && node build.mjs "$@"
