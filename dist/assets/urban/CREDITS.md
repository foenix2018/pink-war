# Urban pavement albedo grades

These three sRGB diffuse maps are colour grades of existing CC0 scans.
Height/normal and roughness channels are not converted or replaced.
- Asphalt 03 and Concrete Floor: `../cc0/LICENSE.md`, `../cc0/sources.json`.
- Pavement 05: `../cc0-m17/LICENSE.md`.
- Reproducible conversion: `tools/grade-urban-albedo.py`.

`rlh-worn-asphalt-fine.webp` is separate from the CC0 scans above. It is the
original worn-asphalt material of Red Line Heat’s taxiways and links to the
runway (`foenix2018/-red-line-heat`, `js/legacy-09.js`, `asphaltTex`), rendered
with a reproducible seed. The 1024 px texture represents a 20 × 20 m patch.
The grain, exposed aggregate, wheel tracks, shrinkage cracks and repairs come
from the original generator; no painted runway graphics are included.
For Pink Wars the high-contrast bright chips are subdued and sized down,
while the tracks, asphalt repairs, shrinkage cracks and 20 m scale are preserved.
