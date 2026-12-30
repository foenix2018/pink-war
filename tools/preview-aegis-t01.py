"""Construit une visionneuse autonome avec le véhicule articulé, puis le banc amovible."""
from pathlib import Path
from base64 import b64encode
import sys
from json import dumps
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
assets=Path(sys.argv[1])
def b64(p):return b64encode(p.read_bytes()).decode()
files={'vehicle':assets/'AEGIS-T01.glb.gz','bay':assets/'Banc-T01.glb.gz','three':dist/'vendor/three.module.min.js','core':dist/'vendor/three.core.min.js','gltf':dist/'vendor/s19-gltf-loader.js','bench':dist/'aegis-t01.js','rd':dist/'aegis-rd-layout.js'}
html=(root/'tools/aegis-t01.html').read_text().replace('/*ASSETS*/null',dumps({k:b64(v)for k,v in files.items()}))
html=html.replace('/*LICENCE*/',(dist/'vendor/LICENSE.three.txt').read_text())
(assets/'AEGIS-T01.html').write_text(html)
