"""Réunit les primitives du premier maillage d'un GLB sur UN SEUL jeu de sommets partagé.

L'exporteur glTF de Blender écrit un tampon de sommets par matière. Les héros civils de la planque
(fichiers Ara 3D Gen d'origine) ont un tampon unique partagé par toutes les matières, et
`dist/lylu-civil-fit.js` en dépend : il regroupe t-shirt, pantalon et peau par attribut de position
commun pour garder l'ordre des couches. Cet outil refait cette structure :

- POSITION, NORMAL, TEXCOORD_0, JOINTS_0, WEIGHTS_0 concaténés (un accesseur chacun) ;
- indices de chaque primitive décalés vers le tampon commun ;
- cibles de morphose (expressions) concaténées et réécrites en accesseurs creux (seuls les sommets
  qui bougent sont stockés), comme dans les fichiers d'origine.

Usage : python3 tools/glb_share_vertices.py entrée.glb sortie.glb
"""
import json
import struct
import sys

import numpy as np

COMP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
ATTRS = ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')


def read_glb(path):
    b = open(path, 'rb').read()
    assert b[:4] == b'glTF'
    jlen = struct.unpack_from('<I', b, 12)[0]
    js = json.loads(b[20:20 + jlen])
    off = 20 + jlen
    blen = struct.unpack_from('<I', b, off)[0]
    return js, bytearray(b[off + 8:off + 8 + blen])


def view_bytes(js, binary, vi):
    v = js['bufferViews'][vi]
    o = v.get('byteOffset', 0)
    return binary[o:o + v['byteLength']], v.get('byteStride')


def read_accessor(js, binary, ai):
    a = js['accessors'][ai]
    n, dt = NCOMP[a['type']], COMP[a['componentType']]
    if 'bufferView' in a:
        raw, stride = view_bytes(js, binary, a['bufferView'])
        item = n * np.dtype(dt).itemsize
        start = a.get('byteOffset', 0)
        if stride and stride != item:
            rows = [np.frombuffer(raw, dt, n, start + k * stride) for k in range(a['count'])]
            out = np.array(rows, dt)
        else:
            out = np.frombuffer(raw, dt, a['count'] * n, start).reshape(a['count'], n).copy()
    else:
        out = np.zeros((a['count'], n), dt)
    if 'sparse' in a:
        s = a['sparse']
        iraw, _ = view_bytes(js, binary, s['indices']['bufferView'])
        idx = np.frombuffer(iraw, COMP[s['indices']['componentType']], s['count'], s['indices'].get('byteOffset', 0))
        vraw, _ = view_bytes(js, binary, s['values']['bufferView'])
        val = np.frombuffer(vraw, dt, s['count'] * n, s['values'].get('byteOffset', 0)).reshape(s['count'], n)
        out[idx.astype(np.int64)] = val
    if a.get('normalized') and dt is not np.float32:
        pass  # gardé tel quel (poids normalisés en entiers : recopiés sans conversion)
    return out


class Writer:
    def __init__(self):
        self.bin = bytearray()
        self.views = []
        self.accessors = []

    def view(self, data, target=None):
        while len(self.bin) % 4:
            self.bin.append(0)
        v = {'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(data)}
        if target:
            v['target'] = target
        self.bin += data
        self.views.append(v)
        return len(self.views) - 1

    def accessor(self, arr, gltf_type, comp, target=None, minmax=False, normalized=False):
        arr = np.ascontiguousarray(arr)
        a = {'bufferView': self.view(arr.tobytes(), target), 'componentType': comp, 'count': int(arr.shape[0]),
             'type': gltf_type}
        if normalized:
            a['normalized'] = True
        if minmax:
            a['min'] = [float(x) for x in arr.min(axis=0)]
            a['max'] = [float(x) for x in arr.max(axis=0)]
        self.accessors.append(a)
        return len(self.accessors) - 1

    def sparse_vec3(self, arr, count):
        nz = np.nonzero(np.any(np.abs(arr) > 1e-9, axis=1))[0].astype(np.uint32)
        a = {'componentType': 5126, 'count': count, 'type': 'VEC3',
             'min': [float(x) for x in (arr.min(axis=0) if len(arr) else [0, 0, 0])],
             'max': [float(x) for x in (arr.max(axis=0) if len(arr) else [0, 0, 0])]}
        if len(nz):
            a['sparse'] = {'count': int(len(nz)),
                           'indices': {'bufferView': self.view(nz.tobytes()), 'componentType': 5125},
                           'values': {'bufferView': self.view(np.ascontiguousarray(arr[nz], np.float32).tobytes())}}
        self.accessors.append(a)
        return len(self.accessors) - 1


def share(js, binary):
    mesh = js['meshes'][0]
    prims = mesh['primitives']
    acc = js['accessors']
    meta = {}
    parts = {k: [] for k in ATTRS}
    ntargets = len(prims[0].get('targets', []))
    targets = [[] for _ in range(ntargets)]
    indices, base = [], 0
    for p in prims:
        cnt = acc[p['attributes']['POSITION']]['count']
        for k in ATTRS:
            if k in p['attributes']:
                a = acc[p['attributes'][k]]
                meta[k] = (a['type'], a['componentType'], a.get('normalized', False))
                parts[k].append(read_accessor(js, binary, p['attributes'][k]))
            else:
                parts[k].append(None)
        for t in range(ntargets):
            targets[t].append(read_accessor(js, binary, p['targets'][t]['POSITION']).astype(np.float32))
        indices.append(read_accessor(js, binary, p['indices']).reshape(-1).astype(np.uint32) + base)
        base += cnt
    w = Writer()
    # données hors maillage (matrices de liaison, images, animations) : recopiées
    keep_views = {}

    def copy_view(vi):
        if vi not in keep_views:
            raw, stride = view_bytes(js, binary, vi)
            nv = w.view(bytes(raw))
            if stride:
                w.views[nv]['byteStride'] = stride
            keep_views[vi] = nv
        return keep_views[vi]

    def copy_accessor(ai):
        a = dict(acc[ai])
        if 'bufferView' in a:
            a['bufferView'] = copy_view(a['bufferView'])
        if 'sparse' in a:
            s = json.loads(json.dumps(a['sparse']))
            s['indices']['bufferView'] = copy_view(s['indices']['bufferView'])
            s['values']['bufferView'] = copy_view(s['values']['bufferView'])
            a['sparse'] = s
        w.accessors.append(a)
        return len(w.accessors) - 1

    for skin in js.get('skins', []):
        if 'inverseBindMatrices' in skin:
            skin['inverseBindMatrices'] = copy_accessor(skin['inverseBindMatrices'])
    for anim in js.get('animations', []):
        for smp in anim['samplers']:
            smp['input'] = copy_accessor(smp['input'])
            smp['output'] = copy_accessor(smp['output'])
    for img in js.get('images', []):
        if 'bufferView' in img:
            img['bufferView'] = copy_view(img['bufferView'])
    # attributs partagés
    shared = {}
    for k in ATTRS:
        if k not in meta:
            continue
        gtype, comp, norm = meta[k]
        n = NCOMP[gtype]
        cols = [x if x is not None else np.zeros((acc[p['attributes']['POSITION']]['count'], n), COMP[comp])
                for x, p in zip(parts[k], prims)]
        data = np.concatenate(cols).astype(COMP[comp])
        shared[k] = w.accessor(data, gtype, comp, target=34962, minmax=(k == 'POSITION'), normalized=norm)
    shared_targets = [w.sparse_vec3(np.concatenate(t), base) for t in targets]
    for p, ind in zip(prims, indices):
        p['attributes'] = dict(shared)
        p['indices'] = w.accessor(ind, 'SCALAR', 5125, target=34963)
        if ntargets:
            p['targets'] = [{'POSITION': ta} for ta in shared_targets]
    js['accessors'] = w.accessors
    js['bufferViews'] = w.views
    js['buffers'] = [{'byteLength': len(w.bin)}]
    return js, w.bin


def write_glb(path, js, binary):
    jb = json.dumps(js, separators=(',', ':')).encode()
    jb += b' ' * ((4 - len(jb) % 4) % 4)
    binary = bytes(binary) + b'\0' * ((4 - len(binary) % 4) % 4)
    total = 12 + 8 + len(jb) + 8 + len(binary)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(jb), 0x4E4F534A) + jb)
        f.write(struct.pack('<II', len(binary), 0x004E4942) + binary)


if __name__ == '__main__':
    src, dst = sys.argv[1:3]
    js, binary = read_glb(src)
    if len({p['attributes']['POSITION'] for p in js['meshes'][0]['primitives']}) == 1:
        sys.exit('déjà partagé : rien à faire')
    js, binary = share(js, binary)
    write_glb(dst, js, binary)
    p = js['meshes'][0]['primitives']
    print('primitives', len(p), 'sommets partagés', js['accessors'][p[0]['attributes']['POSITION']]['count'],
          'octets', 12 + 16 + len(json.dumps(js)) + len(binary))
