#!/bin/sh
set -eu
dest="${PW_M17_RUNOFF:-dist/assets/m17/runoff}"
mkdir -p "$dest"
temp="$(mktemp -d)"
trap 'rm -rf "$temp"' EXIT
PW_JANUS_OUTPUT="$temp" blender -b --threads 2 --python-exit-code 1 -P tools/pink-wars/build_m17_runoff.py
gzip -9n -c "$temp/vesper17-storm-grate.glb" > "$dest/street-drain.glb.gz"
gzip -9n -c "$temp/vesper17-downspout.glb" > "$dest/wall-downspout.glb.gz"
