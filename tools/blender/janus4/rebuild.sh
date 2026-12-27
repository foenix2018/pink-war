#!/usr/bin/env bash
# From the root of pink-war. Requires Blender 4.3, Node 22+ and gltfpack 1.3.
set -euo pipefail
export JANUS_RAW
JANUS_RAW=$(mktemp -d)
trap 'rm -r -- "$JANUS_RAW"' EXIT
destination=dist/assets/m04bis/blender
source_dir=tools/blender/janus4
mkdir -p "$destination"
for part in quai reacteur panorama services facades; do
  blender -b -t 2 --python-exit-code 1 -P "$source_dir/$part.py"
done
for tier in hd mobile; do
  node "$source_dir/extract.mjs" "$JANUS_RAW/$tier" "$tier"
  blender -b -t 2 --python-exit-code 1 -P "$source_dir/station.py" -- "$JANUS_RAW/$tier" "$JANUS_RAW/station-$tier.glb" --blend
  if [[ -n "${JANUS_SOURCE_DIR:-}" ]]; then
    mkdir -p "$JANUS_SOURCE_DIR"
    cp "$JANUS_RAW/station-$tier.blend" "$JANUS_SOURCE_DIR/"
  fi
done
if [[ -n "${JANUS_SOURCE_DIR:-}" ]]; then
  node --input-type=module -e "import {SEQUENCES} from './dist/m04bis-layout.js'; console.log(JSON.stringify(SEQUENCES))" > "$JANUS_RAW/views.json"
  blender -b -t 2 --python-exit-code 1 -P "$source_dir/assemble.py" -- "$JANUS_RAW" "$JANUS_SOURCE_DIR/JANUS.blend"
fi
# Float positions retain alignment between pieces which cross a sector boundary.
# -kv preserves metric UVs. -km keeps the unique surface slots J0…Jn.
for file in "$JANUS_RAW"/*.glb; do
  gltfpack -i "$file" -o "$destination/${file##*/}" -c -ce ext -kv -km -vpf -vp 16 -vtf -vt 16 -vnf -vn 12
done
node --test tests/m04-blender.test.mjs
