"""Recopie les animations d'un GLB dans un autre qui a le même squelette (os retrouvés par leur nom).

Le maillage, les matières et les expressions de la cible ne changent pas. Sert quand un héros civil est remodelé :
les captures de mouvement déjà recalées (`bake_civil_mocap.py`) sont gardées à l'identique.

Usage : python3 tools/glb_copy_animations.py source.glb cible.glb sortie.glb
"""
import json
import struct
import sys

SIZE = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def read(path):
    b = open(path, 'rb').read()
    n = struct.unpack_from('<I', b, 12)[0]
    return json.loads(b[20:20 + n]), b[20 + n + 8:]


def main(src, dst, out):
    a, abin = read(src)
    b, bbin = read(dst)
    names = {n.get('name'): i for i, n in enumerate(b['nodes'])}
    data = bytearray(bbin[:b['buffers'][0]['byteLength']])
    done = {}

    def accessor(i):
        if i in done:
            return done[i]
        c = dict(a['accessors'][i])
        view = a['bufferViews'][c['bufferView']]
        size = SIZE[c['componentType']] * NCOMP[c['type']]
        start, step = view.get('byteOffset', 0) + c.get('byteOffset', 0), view.get('byteStride', size)
        while len(data) % 4:
            data.append(0)
        b['bufferViews'].append({'buffer': 0, 'byteOffset': len(data), 'byteLength': size * c['count']})
        for k in range(c['count']):
            data.extend(abin[start + k * step:start + k * step + size])
        c.update(bufferView=len(b['bufferViews']) - 1, byteOffset=0)
        b['accessors'].append(c)
        done[i] = len(b['accessors']) - 1
        return done[i]

    b['animations'] = []
    for anim in a['animations']:
        channels = [{'sampler': c['sampler'], 'target': {'node': names[a['nodes'][c['target']['node']]['name']], 'path': c['target']['path']}}
                    for c in anim['channels']]
        samplers = [{**s, 'input': accessor(s['input']), 'output': accessor(s['output'])} for s in anim['samplers']]
        b['animations'].append({**anim, 'channels': channels, 'samplers': samplers})
    while len(data) % 4:
        data.append(0)
    b['buffers'] = [{'byteLength': len(data)}]
    text = json.dumps(b, separators=(',', ':'), ensure_ascii=False).encode()
    text += b' ' * (-len(text) % 4)
    with open(out, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(text) + len(data)))
        f.write(struct.pack('<I4s', len(text), b'JSON') + text + struct.pack('<I4s', len(data), b'BIN\0') + data)
    print(out, len(b['animations']), 'animations')


if __name__ == '__main__':
    main(*sys.argv[1:4])
