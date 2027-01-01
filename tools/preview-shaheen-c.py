"""Crée le fichier HTML autonome. --install met aussi à jour l'export WebGL."""
from argparse import ArgumentParser
from base64 import b64encode
from json import dumps
from pathlib import Path
import gzip
import re
from shutil import copyfile

parser = ArgumentParser(description=__doc__)
parser.add_argument('assets', type=Path, help='Répertoire de sortie de Blender')
parser.add_argument('--install', action='store_true', help='Installer le modèle dans dist')
args = parser.parse_args()
dist = Path(__file__).resolve().parents[1] / 'dist'
template = dist / 'shaheen-c.html'
files = {
    'vehicle': args.assets / 'Shaheen-C.glb.gz',
    'instruments': dist / 'shaheen-c-instruments.js',
    'stand': dist / 'shaheen-c-stand.js',
    'pulse': dist / 'audio/kenney/lance.wav',
    'three': dist / 'vendor/three.module.min.js',
    'core': dist / 'vendor/three.core.min.js',
    'gltf': dist / 'vendor/s19-gltf-loader.js',
}
html = template.read_text()
if args.install:
    size = len(gzip.decompress(files['vehicle'].read_bytes()))
    html, count = re.subn(r'expectedBytes:\d+', f'expectedBytes:{size}', html)
    if count != 1:
        raise ValueError('Taille de la ressource introuvable dans la page de présentation')
    copyfile(files['vehicle'], dist / 'assets/aegis-rd/shaheen-c.glb.gz')
    template.write_text(html)
data = {k: b64encode(p.read_bytes()).decode() for k, p in files.items()}
html = html.replace('/*ASSETS*/null', dumps(data))
html = html.replace('/*LICENCE*/', (dist / 'vendor/LICENSE.three.txt').read_text())
(args.assets / 'Shaheen-C.html').write_text(html)
