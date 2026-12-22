set -e; cd .; PY=../bpyenv/venv/bin/python; R=../../..
$PY -W ignore s9.py 2>&1 | grep "héros\|Error"
python3 -I $R/tools/glb_share_vertices.py v9-blender.glb v9-s.glb
python3 -I $R/tools/glb_copy_animations.py $R/dist/assets/heroes/lylu-civil-v7.glb v9-s.glb $R/dist/assets/heroes/lylu-civil-v9.glb
ls -la $R/dist/assets/heroes/lylu-civil-v9.glb
