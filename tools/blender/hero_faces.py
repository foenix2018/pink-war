# Pink Wars — vrais visages de GHJU et LYLU sous la visière translucide de la tenue 6 « Ultimate Carbon ».
#
#   python tools/blender/hero_faces.py            (ONLY=ghju ou ONLY=lylu pour un seul héros)
#
# Les visages viennent des modèles du jeu (tenues civiles de la planque : ghju-civil-v3.glb, lylu-civil-v5.glb), en
# pose de repos. Seul l'avant de la tête est gardé (yeux, sourcils, joues, nez, bouche, menton), puis placé dans le repère
# du casque (glTF : y en haut depuis l'anneau du col, face vers +z ; Blender : z en haut, face vers -y) avec un jeu mesuré
# par lancer de rayons contre la visière fermée. Un demi-masque moulé sur le visage couvre le nez et la bouche, avec deux
# cartouches filtrantes et un clapet, et une cagoule couvre front, tempes et mâchoire : seul le regard reste visible.
# Produit dans dist/assets/heroes/ :
#   face_<héros>.pwm               visage + demi-masque, repère du casque (un primitive par matière)
#   face_ghju_{skin,eyes}.jpg, face_ghju_{brows,lashes}.png   textures d'origine de GHJU, recadrées sur le visage
import bpy, bmesh, math, os, sys, json, struct, io
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, '../../dist/assets/heroes'))
HEROES = {
    'ghju': dict(glb='ghju-civil-v3.glb', decimate=1.0,
                 keep={'Skin': 'face_skin', 'Eyes': 'face_eyes', 'Eyebrows': 'face_brows', 'Eyelashes': 'face_lashes'},
                 textures={'face_skin': ('face_ghju_skin.jpg', 512, True), 'face_eyes': ('face_ghju_eyes.jpg', 256, False),
                           'face_brows': ('face_ghju_brows.png', 256, False), 'face_lashes': ('face_ghju_lashes.png', 128, False)}),
    'lylu': dict(glb='lylu-civil-v5.glb', decimate=.32,
                 keep={'Skin / warm neutral': 'face_skin', 'Sclera': 'face_sclera', 'Pupil': 'face_pupil', 'Blue iris': 'face_iris',
                       'Iris radial blue': 'face_iris', 'Iris limbal ring': 'face_limbal', 'Brows': 'face_brows'},
                 textures={}),
}
# Fit inside the helmet (Blender frame of helmet_*.glb, metres): eyes 3.5 cm under the top edge of GHJU's visor.
EYE_HEIGHT = .126
CLEAR_FACE, CLEAR_MASK = .009, .004      # minimum gap to the visor, measured along the view axis
MASK_OFFSET, MASK_THICK = .0065, .0028
HOOD_OFFSET = .0022


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def glb_images(path):
    """Raw image bytes of a GLB, by material name (base colour)."""
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); blob = b[20 + n + 8:]
    out = {}
    for m in j['materials']:
        t = m.get('pbrMetallicRoughness', {}).get('baseColorTexture')
        if t is None: continue
        img = j['images'][j['textures'][t['index']]['source']]; bv = j['bufferViews'][img['bufferView']]
        out[m['name']] = blob[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    return out


def visor_bvh(hero):
    """Closed visor and helmet shell of the hero's own outfit helmet. LYLU's visor is articulated: it is measured at the
    end of Visiere_Fermeture, the pose it keeps while the outfit is worn. GHJU's inner skin right behind the visor
    ('Sous-coque' closing the opening) is hidden in the game at outfit 6, so it does not count as shell here."""
    bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, 'helmet_' + hero + '.glb'))
    pivot = bpy.data.objects.get('Visiere - articulation')
    if pivot and pivot.animation_data:
        act = bpy.data.actions['Visiere_Fermeture']
        for t in list(pivot.animation_data.nla_tracks): pivot.animation_data.nla_tracks.remove(t)
        pivot.animation_data.action = act
        if hasattr(pivot.animation_data, 'action_suitable_slots') and act.slots: pivot.animation_data.action_slot = act.slots[0]
        bpy.context.scene.frame_set(int(act.frame_range[1]))
    bpy.context.view_layer.update()
    visor, shell = [], []
    for o in bpy.data.objects:
        if o.type != 'MESH': continue
        mw = o.matrix_world
        for p in o.data.polygons:
            tri = [mw @ o.data.vertices[v].co for v in p.vertices]
            mat = o.data.materials[p.material_index].name
            if mat == 'Sous-coque' and behind_visor_skin(tri): continue
            (visor if mat == 'Visiere opaque' else shell).append(tri)
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    def bvh(polys):
        verts, faces = [], []
        for tri in polys:
            faces.append([len(verts) + k for k in range(len(tri))]); verts += [tuple(v) for v in tri]
        return BVHTree.FromPolygons(verts, faces)
    vz = [v.z for t in visor for v in t]
    return bvh(visor), bvh(shell), max(vz)


# Inner skin of the opening behind GHJU's visor (Blender frame): front half of the head, inside the visor outline.
# The same test runs in dist/hero-helmets.js (glTF frame: x, z, -y) to hide it at outfit 6.
OPENING = dict(front=-.06, x=.118, zmin=.008, zmax=.158)


def behind_visor_skin(tri):
    c = sum(tri, Vector()) / len(tri)
    return c.y < OPENING['front'] and abs(c.x) < OPENING['x'] and OPENING['zmin'] < c.z < OPENING['zmax']


def civil_face(hero, spec):
    """Front of the head of the game model, rest pose, materials renamed, UVs kept."""
    bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, spec['glb']))
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); arm.data.pose_position = 'REST'
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            for k in o.data.shape_keys.key_blocks: k.value = 0
    bpy.context.view_layer.update(); deps = bpy.context.evaluated_depsgraph_get()
    src = [o for o in bpy.data.objects if o.type == 'MESH' and any(m and m.name in spec['keep'] for m in o.data.materials)]
    bm = bmesh.new(); names = []
    for o in src:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(deps), preserve_all_data_layers=True, depsgraph=deps)
        me.transform(o.matrix_world)
        part = bmesh.new(); part.from_mesh(me)
        uv = part.loops.layers.uv.active
        remap = {}
        for i, m in enumerate(me.materials):
            if m and m.name in spec['keep']:
                target = spec['keep'][m.name]
                if target not in names: names.append(target)
                remap[i] = names.index(target)
        kill = [f for f in part.faces if f.material_index not in remap]
        bmesh.ops.delete(part, geom=kill, context='FACES')
        for f in part.faces: f.material_index = remap[f.material_index]
        # merge into the common bmesh with its UVs
        tmp = bpy.data.meshes.new('tmp'); part.to_mesh(tmp); part.free()
        if tmp.uv_layers: tmp.uv_layers[0].name = 'UVMap'
        bm.from_mesh(tmp); bpy.data.meshes.remove(tmp); bpy.data.meshes.remove(me)
    eyes = [v.co.copy() for f in bm.faces if names[f.material_index] in ('face_eyes', 'face_sclera') for v in f.verts]
    E = sum(eyes, Vector()) / len(eyes)
    # Keep the front of the face: from just under the chin to the brow line, cheeks to the temples.
    def inside(c):
        return E.z - .118 < c.z < E.z + .040 and abs(c.x) < .082 and c.y < E.y + .068
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(inside(v.co) for v in f.verts)], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    return bm, names, E


def to_object(bm, name, names):
    me = bpy.data.meshes.new(name); bm.to_mesh(me)
    for n in names: me.materials.append(bpy.data.materials.get(n) or bpy.data.materials.new(n))
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    for p in me.polygons: p.use_smooth = True
    return ob


def decimate(ob, ratio):
    if ratio >= 1: return
    mod = ob.modifiers.new('d', 'DECIMATE'); mod.ratio = ratio; mod.use_collapse_triangulate = True
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier=mod.name)


def half_mask(face_bvh, bm_face, names, E):
    """Respirator half mask moulded on the face: nose bridge to under the chin, cheek to cheek."""
    skin = names.index('face_skin')
    def region(c):
        top = E.z - .015 - .42 * abs(c.x)
        return c.z < top and abs(c.x) < .066 and c.y < E.y + .040
    bm = bmesh.new(); vmap = {}
    for f in bm_face.faces:
        if f.material_index != skin or not all(region(v.co) for v in f.verts): continue
        vs = []
        for v in f.verts:
            if v not in vmap: vmap[v] = bm.verts.new(v.co.copy())
            vs.append(vmap[v])
        try: bm.faces.new(vs)
        except ValueError: pass
    bm.verts.ensure_lookup_table(); bm.normal_update()
    # Keep the largest connected piece only.
    seen, best = set(), []
    for f in bm.faces:
        if f in seen: continue
        stack, comp = [f], []
        while stack:
            g = stack.pop()
            if g in seen: continue
            seen.add(g); comp.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h not in seen: stack.append(h)
        if len(comp) > len(best): best = comp
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f not in set(best)], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bm.normal_update()
    # Inflate, then relax into a smooth moulded shell that never sinks under the skin (nose, lips, chin).
    for v in bm.verts: v.co += v.normal * MASK_OFFSET
    for it in range(40):
        new = {}
        for v in bm.verts:
            nb = [e.other_vert(v).co for e in v.link_edges]
            avg = sum(nb, Vector()) / len(nb)
            w = .25 if v.is_boundary else .6
            new[v] = v.co.lerp(avg, w)
        for v, c in new.items():
            hit = face_bvh.find_nearest(c)
            if hit[0] is not None:
                d = c - hit[0]; n = hit[1]
                if d.dot(n) < MASK_OFFSET: c = hit[0] + n * MASK_OFFSET
            v.co = c
    bm.normal_update()
    # Shell thickness: an inner skin along the vertex normals and a rim on the border (bmesh solidify spikes at the
    # sharp border corners, so the shell is built by hand with a constant offset).
    outer = list(bm.verts); inner = {v: bm.verts.new(v.co - v.normal * MASK_THICK) for v in outer}
    border = [e for e in bm.edges if e.is_boundary]
    for f in list(bm.faces):
        try: bm.faces.new([inner[v] for v in reversed(f.verts)])
        except ValueError: pass
    for e in border:
        f = e.link_faces[0]; a, b = e.verts
        loop = next(l for l in f.loops if l.edge == e)
        if loop.vert is not a: a, b = b, a
        try: bm.faces.new((b, a, inner[a], inner[b]))
        except ValueError: pass
    bm.normal_update()
    return bm


def in_window(c, E):
    """Opening of the balaclava: the eye band, brows included."""
    return abs(c.x) < .066 - 120 * max(0, c.z - E.z) ** 2 and E.z - .052 < c.z < E.z + .027


def balaclava(face_bvh, bm_face, names, E):
    """Dark fabric hood moulded on the skin around the eye band: forehead, temples, cheeks and jaw. It covers the cut
    edges of the face so that only the gaze shows between the hood and the half mask."""
    skin = names.index('face_skin')
    bm = bmesh.new(); vmap = {}
    for f in bm_face.faces:
        if f.material_index != skin or all(in_window(v.co, E) for v in f.verts): continue
        vs = []
        for v in f.verts:
            if v not in vmap: vmap[v] = bm.verts.new(v.co.copy())
            vs.append(vmap[v])
        try: bm.faces.new(vs)
        except ValueError: pass
    bm.normal_update()
    for v in bm.verts: v.co += v.normal * HOOD_OFFSET
    for it in range(12):
        new = {}
        for v in bm.verts:
            nb = [e.other_vert(v).co for e in v.link_edges]
            if not nb: continue
            new[v] = v.co.lerp(sum(nb, Vector()) / len(nb), .2 if v.is_boundary else .5)
        for v, c in new.items():
            hit = face_bvh.find_nearest(c)
            if hit[0] is not None and (c - hit[0]).dot(hit[1]) < HOOD_OFFSET: c = hit[0] + hit[1] * HOOD_OFFSET
            v.co = c
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bm.normal_update()
    for f in bm.faces: f.material_index = 0
    return bm


def cylinder(bm, centre, axis, radius, depth, segs=20, mat=0, cap=True):
    axis = axis.normalized(); a = axis.orthogonal().normalized(); b = axis.cross(a)
    ring0, ring1 = [], []
    for k in range(segs):
        t = 2 * math.pi * k / segs; d = a * math.cos(t) + b * math.sin(t)
        ring0.append(bm.verts.new(centre + d * radius)); ring1.append(bm.verts.new(centre + d * radius + axis * depth))
    for k in range(segs):
        f = bm.faces.new((ring0[k], ring0[(k + 1) % segs], ring1[(k + 1) % segs], ring1[k])); f.material_index = mat
    if cap:
        f = bm.faces.new(ring1); f.material_index = mat
    return ring1


def details(bm_mask, mask_bvh, E, M):
    """Two filter cartridges at the cheeks and a central exhale valve, sitting on the mask surface."""
    for side in (-1, 1):
        probe = Vector((side * .043, E.y - .2, E.z - .072))
        hit = mask_bvh.ray_cast(probe, Vector((0, 1, 0)))
        if hit[0] is None: continue
        n = hit[1].normalized(); n = (n + Vector((side * .35, -.25, 0))).normalized()
        base = hit[0] - n * .002
        ring = cylinder(bm_mask, base, n, .0135, .0085, mat=M['mask_filter'])
        # lit ring on the cartridge front (the accent colour of the hero)
        cylinder(bm_mask, base + n * .0086, n, .0137, .0011, mat=M['mask_glow'], cap=False)
        cylinder(bm_mask, base + n * .0088, n, .0085, .0016, mat=M['mask_shell'])
    hit = mask_bvh.ray_cast(Vector((0, E.y - .2, E.z - .086)), Vector((0, 1, 0)))
    if hit[0] is not None:
        n = hit[1].normalized(); cylinder(bm_mask, hit[0] - n * .002, n, .0105, .0062, segs=6, mat=M['mask_filter'])


def write_pwm(path, prims):
    """PWM1 read by dist/blender-models.js parsePWM: game frame (x, z, -y) from Blender, smooth normals, UV0."""
    allp = np.concatenate([p['pos'] for p in prims]); lo, hi = allp.min(0), allp.max(0); span = np.maximum(hi - lo, 1e-6)
    parts, head, cursor = [], [], 0
    def push(raw):
        nonlocal cursor
        pad = (-len(raw)) % 4; parts.append(raw + bytes(pad)); o = cursor; cursor += len(raw) + pad; return o
    for p in prims:
        q = np.round((p['pos'] - lo) / span * 65534 - 32767).astype(np.int16)
        nn = np.zeros((len(p['nor']), 4), np.int8); nn[:, :3] = np.round(np.clip(p['nor'], -1, 1) * 127)
        uv1 = np.zeros((len(p['pos']), 2), np.uint16)
        uv0 = p['uv'].astype(np.float32).copy(); uv0[:, 1] = 1 - uv0[:, 1]
        ii = p['idx'].astype(np.uint16 if len(p['pos']) < 65536 else np.uint32)
        head.append({'material': p['material'], 'vertices': len(p['pos']), 'indices': len(ii), 'index32': len(p['pos']) >= 65536,
                     'position': push(q.tobytes()), 'normal': push(nn.tobytes()), 'uv1': push(uv1.tobytes()), 'uv0': push(uv0.tobytes()),
                     'index': push(ii.tobytes())})
    meta = json.dumps({'format': 'PWM1', 'min': lo.tolist(), 'max': hi.tolist(), 'primitives': head}).encode(); meta += b' ' * ((-len(meta)) % 4)
    with open(path, 'wb') as f: f.write(b'PWM1' + struct.pack('<I', len(meta)) + meta + b''.join(parts))


def mesh_prims(ob):
    deps = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(deps); me = ev.to_mesh(); me.calc_loop_triangles()
    uvl = me.uv_layers.get('UVMap'); by = {}
    for tri in me.loop_triangles:
        arr = by.setdefault(me.materials[tri.material_index].name, ([], {}))
        for li in tri.loops:
            v = me.vertices[me.loops[li].vertex_index].co; n = me.corner_normals[li].vector
            uv = tuple(uvl.data[li].uv) if uvl else (0.0, 0.0)
            key = (round(v.x, 6), round(v.y, 6), round(v.z, 6), round(n.x, 3), round(n.y, 3), round(n.z, 3), round(uv[0], 5), round(uv[1], 5))
            if key not in arr[1]: arr[1][key] = len(arr[1])
            arr[0].append(arr[1][key])
    prims = []
    for mat, (idx, uniq) in by.items():
        keys = sorted(uniq, key=uniq.get)
        pos = np.array([(k[0], k[2], -k[1]) for k in keys], np.float32); nor = np.array([(k[3], k[5], -k[4]) for k in keys], np.float32)
        uv = np.array([(k[6], k[7]) for k in keys], np.float32)
        prims.append({'material': mat, 'pos': pos, 'nor': nor, 'uv': uv, 'idx': np.array(idx)})
    ev.to_mesh_clear(); return prims


def crop_skin(ob, names, img_bytes, out_name, size):
    """Crop the original skin texture to the UV island of the kept face and remap its UVs (same pixels, 512²)."""
    from PIL import Image
    me = ob.data; uvl = me.uv_layers['UVMap']; skin = names.index('face_skin')
    loops = [li for p in me.polygons if p.material_index == skin for li in p.loop_indices]
    us = np.array([uvl.data[li].uv[:] for li in loops]); (u0, v0), (u1, v1) = us.min(0) - .004, us.max(0) + .004
    im = Image.open(io.BytesIO(img_bytes)).convert('RGB'); W, H = im.size
    box = (int(u0 * W), int((1 - v1) * H), int(math.ceil(u1 * W)), int(math.ceil((1 - v0) * H)))
    u0, u1, v1, v0 = box[0] / W, box[2] / W, 1 - box[1] / H, 1 - box[3] / H
    im.crop(box).resize((size, size), Image.LANCZOS).save(os.path.join(OUT, out_name), quality=86, optimize=True)
    for li in loops:
        u, v = uvl.data[li].uv; uvl.data[li].uv = ((u - u0) / (u1 - u0), (v - v0) / (v1 - v0))


def build(hero, spec, visor, shell, visor_top):
    names_mask = ['mask_shell', 'mask_filter', 'mask_glow']
    bm, names, E = civil_face(hero, spec)
    face = to_object(bm, 'face_' + hero, names); bm.free()
    decimate(face, spec['decimate'])
    # Place: eye centre on the axis, EYE_HEIGHT above the neck ring; depth settled below against the visor.
    face.data.transform(__import__('mathutils').Matrix.Translation(Vector((-E.x, 0, EYE_HEIGHT - E.z))))
    E = Vector((0, E.y, EYE_HEIGHT))
    fbm = bmesh.new(); fbm.from_mesh(face.data); fbm.normal_update()
    face_bvh = BVHTree.FromBMesh(fbm)
    mbm = half_mask(face_bvh, fbm, names, E)
    M = {n: i for i, n in enumerate(names_mask)}
    for f in mbm.faces: f.material_index = M['mask_shell']
    mask_bvh = BVHTree.FromBMesh(mbm)
    details(mbm, mask_bvh, E, M)
    hbm = balaclava(face_bvh, fbm, names, E)
    hood = to_object(hbm, 'hood_' + hero, ['face_hood']); hbm.free()
    # Skin entirely under the hood or the mask is never seen: only the eye band is kept.
    skin = names.index('face_skin'); keep = bmesh.new(); keep.from_mesh(face.data)
    bmesh.ops.delete(keep, geom=[f for f in keep.faces if f.material_index == skin and not any(in_window(v.co, E) for v in f.verts)], context='FACES')
    bmesh.ops.delete(keep, geom=[v for v in keep.verts if not v.link_faces], context='VERTS')
    keep.to_mesh(face.data); keep.free()
    hood.data.uv_layers.new(name='UVMap')
    mask = to_object(mbm, 'mask_' + hero, names_mask); mbm.free(); fbm.free()
    for p in mask.data.polygons: p.use_smooth = p.material_index != M['mask_filter']
    mask.data.uv_layers.new(name='UVMap')
    # Depth: the whole face (and its mask) slides along the view axis until the visor clears it everywhere.
    need, limit = -1.0, None
    for ob, clear in ((face, CLEAR_FACE), (mask, CLEAR_MASK), (hood, CLEAR_MASK)):
        for v in ob.data.vertices:
            c = v.co
            if c.z > visor_top - .002: continue
            hit = visor.ray_cast(c + Vector((0, .3, 0)), Vector((0, -1, 0)))
            if hit[0] is None: continue
            gap = c.y - hit[0].y          # visor is further toward -y
            if clear - gap > need: need, limit = clear - gap, (ob.name, tuple(round(x, 3) for x in c))
        # brow and forehead: stay inside the helmet shell
    for ob in (face, mask, hood):
        for v in ob.data.vertices:
            if v.co.z > visor_top - .002:
                hit = shell.ray_cast(v.co + Vector((0, need, 0)), Vector((0, -1, 0)))
                if hit[0] is not None and hit[3] < .004: need, limit = need + .004 - hit[3], ('coque', ob.name, tuple(round(x, 3) for x in v.co))
    shift = Vector((0, need, 0))
    for ob in (face, mask, hood): ob.data.transform(__import__('mathutils').Matrix.Translation(shift))
    # Textures (GHJU): the original pixels of the game model, cropped to the face.
    if spec['textures']:
        imgs = glb_images(os.path.join(OUT, spec['glb'])); src = {v: k for k, v in spec['keep'].items()}
        for mat, (fname, size, crop) in spec['textures'].items():
            raw = imgs[src[mat]]
            if crop: crop_skin(face, names, raw, fname, size)
            else:
                from PIL import Image
                im = Image.open(io.BytesIO(raw)); im = im.convert('RGBA' if fname.endswith('.png') else 'RGB').resize((size, size), Image.LANCZOS)
                im.save(os.path.join(OUT, fname), **({'optimize': True} if fname.endswith('.png') else {'quality': 88, 'optimize': True}))
    prims = mesh_prims(face) + mesh_prims(hood) + mesh_prims(mask)
    write_pwm(os.path.join(OUT, 'face_' + hero + '.pwm'), prims)
    tris = {p['material']: len(p['idx']) // 3 for p in prims}
    print(hero, 'eyes', tuple(round(v, 3) for v in (E + shift)), 'shift', round(need, 4), 'limit', limit, 'triangles', sum(tris.values()), tris)


if __name__ == '__main__':
    only = os.environ.get('ONLY')
    for hero, spec in HEROES.items():
        if only and hero != only: continue
        reset(); visor, shell, top = visor_bvh(hero); build(hero, spec, visor, shell, top)
