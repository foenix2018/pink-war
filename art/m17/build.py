"""Niveau 17 · construction d'une zone et export GLB.

Usage : python art/m17/build.py <zone 1-9> <dossier .blend>   (bpy en module, Blender 5.x)
Sorties : dist/assets/m17/zone-<n>.glb.gz, dist/assets/m17/zone-<n>.json (collisions, lumières),
          <dossier>/zone-<n>.blend (scène éditable).
"""
import gzip, json, math, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit
from kit import Frame, Geo
import zones

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'dist/assets/m17'
DATA = Path(__file__).resolve().parent / 'data'


def publish():
    """Module des zones construites : tailles, collisions (y du jeu), lumières, emprises."""
    zs = []
    for f in sorted(DATA.glob('zone-*.json'), key=lambda p: int(p.stem.split('-')[1])):
        m = json.loads(f.read_text())
        n = m['zone']
        (cx, cz), (fx, fz) = zones.SECTORS[n]
        zs.append({'zone': n, 'sector': 'sector-%d' % (n - 1), 'center': [cx, cz], 'forward': [fx, fz],
                   'exit': zones.EXITS[n], 'link': round(zones.link_len(n), 2), 'bytes': m['bytes'], 'triangles': m['triangles'],
                   'lights': m['lights'], 'colliders': m['colliders']})
    body = json.dumps(zs, ensure_ascii=False, separators=(',', ':'))
    js = ('// Généré par art/m17/build.py — ne pas modifier à la main.\n'
          '// Zones Blender du niveau 17 : poids exact du GLB, collisions (y relatif à la dalle), lumières.\n'
          'export const ZONES=' + body + ';\n')
    (ROOT / 'dist/m17-zones-data.js').write_text(js)


def export(n, blend_dir, make=None, prefix="zone", publish_manifest=True):
    import bpy
    g = Geo(seed=170 + n)
    (make if make is not None else zones.BUILD[n])(g)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    mats = {}
    tris = 0
    for name, (verts, faces, uvs) in sorted(g.buckets.items()):
        if not faces:
            continue
        col, rough, metal, emit = kit.MATERIALS[name]
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        p = m.node_tree.nodes.get('Principled BSDF')
        p.inputs['Base Color'].default_value = (*col, 1)
        p.inputs['Roughness'].default_value = rough
        p.inputs['Metallic'].default_value = metal
        if emit:
            p.inputs['Emission Color'].default_value = (*col, 1)
            p.inputs['Emission Strength'].default_value = emit
        # jeu (x, y, z) → Blender (x, -z, y)
        bv = [(x, -z, y) for x, y, z in verts]
        mesh = bpy.data.meshes.new('Z%d_%s' % (n, name))
        mesh.from_pydata(bv, [], faces)
        uv = mesh.uv_layers.new(name='UVMap')
        for poly in mesh.polygons:
            for li in poly.loop_indices:
                vi = mesh.loops[li].vertex_index
                uv.data[li].uv = uvs[vi]
        mesh.validate(clean_customdata=False)
        mesh.update()
        mesh.materials.append(m)
        o = bpy.data.objects.new('Z%d_%s' % (n, name), mesh)
        scene.collection.objects.link(o)
        tris += sum(len(f) - 2 for f in faces)
    blend_dir = Path(blend_dir)
    blend_dir.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    glb = blend_dir / ('%s-%d.glb' % (prefix,n))
    bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB', export_animations=False,
                              export_materials='EXPORT', export_normals=True, export_tangents=False,
                              export_yup=True, export_apply=False)
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_dir / ('%s-%d.blend' % (prefix,n))), compress=True)
    raw = glb.read_bytes()
    (OUT / ('%s-%d.glb.gz' % (prefix,n))).write_bytes(gzip.compress(raw, 9, mtime=0))
    meta = {'zone': n, 'bytes': len(raw), 'triangles': tris, 'materials': len(g.buckets),
            'colliders': g.colliders, 'lights': g.lights}
    DATA.mkdir(parents=True, exist_ok=True)
    if publish_manifest:
        (DATA / ('zone-%d.json' % n)).write_text(json.dumps(meta, ensure_ascii=False, separators=(',', ':')))
        publish()
    print('zone', n, 'triangles', tris, 'matériaux', len(g.buckets), 'octets', len(raw),
          'gz', (OUT / ('%s-%d.glb.gz' % (prefix,n))).stat().st_size, 'collisions', len(g.colliders))
    return meta


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    export(int(args[0]), args[1] if len(args) > 1 else '/tmp/m17-blend')
