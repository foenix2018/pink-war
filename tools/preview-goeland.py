"""Génère la visionneuse hors ligne du Shaheen à partir de son export Blender."""
from pathlib import Path
from base64 import b64encode
import sys
from json import dumps
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
assets=Path(sys.argv[1])
def b64(p):return b64encode(p.read_bytes()).decode()
files={'vehicle':assets/'Goeland.glb.gz','three':dist/'vendor/three.module.min.js','core':dist/'vendor/three.core.min.js','gltf':dist/'vendor/s19-gltf-loader.js','rig':dist/'goeland.js'}
html=(root/'tools/goeland.html').read_text().replace('/*ASSETS*/null',dumps({k:b64(v)for k,v in files.items()}))
html=html.replace('/*LICENCE*/',(dist/'vendor/LICENSE.three.txt').read_text())
(assets/'Goeland.html').write_text(html)
