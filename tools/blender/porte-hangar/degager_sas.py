"""Retire du double sas (hangar-sas.glb.gz) les parois de roche tendues en travers du passage des véhicules.

Deux plaques de 17,4 x 7 m fermaient le couloir à z = 55,25 et z = 66,55 (repère du hangar) : on ne voyait ni la porte
extérieure depuis le hangar, ni le hangar depuis le sas. Les sommets restent en place ; seuls ces triangles sont annulés.
Usage : python degager_sas.py   (sans effet si le modèle est déjà dégagé)
"""
import gzip, json, struct
from pathlib import Path
import numpy as np

F = Path(__file__).resolve().parents[3] / 'dist/assets/aegis-rd/hangar-sas.glb.gz'
GAUCHE, DROITE, Z = -14.1, 3.3, (55.25, 66.55)
TYPES = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32, 5122: np.int16}

b = bytearray(gzip.open(F).read())
n = struct.unpack('<I', b[12:16])[0]
j = json.loads(b[20:20 + n]); D = 28 + n
vue = lambda i: (j['accessors'][i], j['bufferViews'][j['accessors'][i]['bufferView']])
total = 0
for nd in j['nodes']:
    if 'mesh' not in nd: continue
    assert not nd.get('children') and 'matrix' not in nd and not nd.get('rotation')
    for p in j['meshes'][nd['mesh']]['primitives']:
        if not j['materials'][p['material']]['name'].startswith('Schiste'): continue
        a, v = vue(p['attributes']['POSITION']); d = np.dtype(TYPES[a['componentType']])
        pas = v.get('byteStride') or d.itemsize * 3; o = D + v.get('byteOffset', 0) + a.get('byteOffset', 0)
        X = np.array([np.frombuffer(b, d, 3, o + k * pas) for k in range(a['count'])], float)
        if a.get('normalized'): X /= np.iinfo(d).max
        X = X * nd.get('scale', [1, 1, 1]) + nd.get('translation', [0, 0, 0])
        a, v = vue(p['indices']); d = np.dtype(TYPES[a['componentType']]); o = D + v.get('byteOffset', 0) + a.get('byteOffset', 0)
        I = np.frombuffer(b, d, a['count'], o).reshape(-1, 3).copy(); T = X[I]
        plaque = np.zeros(len(I), bool)
        for z in Z:
            plaque |= (abs(T[:, :, 2] - z) < .03).all(1) & ((abs(T[:, :, 0] - GAUCHE) < .03) | (abs(T[:, :, 0] - DROITE) < .03)).all(1) & (T[:, :, 1].max(1) < 6.6)
        plaque &= (I[:, 0] != I[:, 1])
        total += int(plaque.sum()); I[plaque] = I[plaque][:, :1]
        b[o:o + I.nbytes] = I.tobytes()
print('triangles retirés du passage :', total)
if total:
    F.write_bytes(gzip.compress(bytes(b), 9, mtime=0))
