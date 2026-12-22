P=../bpyenv/venv/bin/python;R=../../..
$P s4.py 2>&1 | grep -E "^tête|^héros|Error"; python3 -I $R/tools/glb_share_vertices.py v8-blender.glb v8-s.glb; python3 -I $R/tools/glb_copy_animations.py $R/dist/assets/heroes/lylu-civil-v7.glb v8-s.glb $R/dist/assets/heroes/lylu-civil-v8.glb
gzip -9 -n -c speech-v8.glb > $R/dist/assets/m20-epilogue/lylu-epilogue-speech-v2.glb.gz; stat -c %s speech-v8.glb
