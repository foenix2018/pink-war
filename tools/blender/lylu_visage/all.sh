P=../bpyenv/venv/bin/python
$P s2.py 2>&1 | grep -E "Error|error"; $P tex.py >/dev/null && $P paint.py 2>&1 | grep -E "Error"; $P strands.py; $P hair.py head2.blend head3.blend 2>&1 | grep -E "Error|triangles"
