#!/usr/bin/env python3
"""Versions « téléphone » des corps humains : textures embarquées réduites de moitié (min. 256 px).

Usage : python3 -I tools/lite-humans.py            (lit dist/assets/humans/*.glb, écrit dist/assets/humans/lite/)
Seules les images changent (même maillage, mêmes matériaux, mêmes noms) ; human-actor.js choisit le dossier.
Chaque corps pesait 15 à 31 Mo de mémoire GPU de textures ; avec 14 variantes (chapitre 13) Safari iPhone plantait.
"""
import io, json, struct, sys, glob, os
from PIL import Image

SRC = 'dist/assets/humans'; OUT = SRC + '/lite'
def target(w, h):
    s = max(256, min(w, h) // 2) if max(w, h) >= 512 else max(128, min(w, h))
    # puissance de deux la plus proche (WebGL2 accepte le reste, mais les mipmaps sont plus sûrs)
    p = 128
    while p * 2 <= s: p *= 2
    return (p if abs(p * 2 - s) > abs(p - s) else p * 2) if p * 2 <= max(w, h) else p

def convert(path, out):
    d = open(path, 'rb').read()
    magic, ver, total = struct.unpack('<4sII', d[:12])
    jlen, jtype = struct.unpack('<I4s', d[12:20]); j = json.loads(d[20:20 + jlen])
    o = 20 + jlen; blen, btype = struct.unpack('<I4s', d[o:o + 8]); b = d[o + 8:o + 8 + blen]
    views = j['bufferViews']; repl = {}
    for im in j.get('images', []):
        bv = views[im['bufferView']]; raw = b[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        img = Image.open(io.BytesIO(raw)); img.load()
        w, h = img.size; t = target(w, h)
        if t >= max(w, h): continue
        img = img.resize((t, t) if w == h else (max(1, w * t // max(w, h)), max(1, h * t // max(w, h))), Image.LANCZOS)
        buf = io.BytesIO(); mime = im.get('mimeType', 'image/png')
        if 'jpeg' in mime: img.convert('RGB').save(buf, 'JPEG', quality=86, optimize=True)
        else: img.save(buf, 'PNG', optimize=True)
        repl[im['bufferView']] = buf.getvalue()
    new = bytearray(); offs = []
    for i, bv in enumerate(views):
        data = repl.get(i) or b[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        while len(new) % 4: new.append(0)
        offs.append((len(new), len(data))); new += data
    for bv, (off, ln) in zip(views, offs): bv['byteOffset'] = off; bv['byteLength'] = ln
    while len(new) % 4: new.append(0)
    j['buffers'][0]['byteLength'] = len(new)
    js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    glb = struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(new)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(new), b'BIN\x00') + bytes(new)
    os.makedirs(os.path.dirname(out), exist_ok=True); open(out, 'wb').write(glb)
    return len(d) // 1024, len(glb) // 1024, len(repl)

if __name__ == '__main__':
    for p in sorted(glob.glob(SRC + '/*.glb')):
        if os.path.basename(p) == 'human-clips.glb': continue
        a, c, n = convert(p, OUT + '/' + os.path.basename(p))
        print(os.path.basename(p).ljust(14), a, 'Ko ->', c, 'Ko ;', n, 'images réduites')
