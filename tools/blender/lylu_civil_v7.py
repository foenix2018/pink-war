# LYLU civil V7 — tenue civile d'après la planche « LYLU · tenue civile AEGIS » (t-shirt gris chiné, jogging cargo
# anthracite à bas côtelés, baskets blanches à empiècements bleus, cheveux noirs en désordre, plus longs dessus).
#
# Part de dist/assets/heroes/lylu-civil-v6.glb : squelette, visage, 35 expressions, mains, baskets et t-shirt sont
# repris tels quels (le t-shirt est recoupé en jeu par dist/lylu-civil-fit.js ; seule sa matière change ici). Le
# pantalon moulant à sangles devient un jogging cargo : géométrie densifiée, aisance autour de l'axe des jambes,
# tassement au-dessus de la cheville par simulation de tissu de Blender, bord-côte, poches à soufflet et rabats.
# Comme sur le modèle d'origine, il n'y a pas de peau sous les vêtements : le pantalon EST la surface des jambes.
#
# Sortie (Blender) puis tampon de sommets partagé (exigé par lylu-civil-fit.js) :
#   python lylu_civil_v7.py                       (bpy en module, Blender 5.x)
#   python3 tools/glb_share_vertices.py <sortie Blender> dist/assets/heroes/lylu-civil-v7.glb
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
HEROES = os.path.normpath(os.path.join(HERE, '..', '..', 'dist', 'assets', 'heroes'))
SRC = os.path.join(HEROES, 'lylu-civil-v6.glb')
OUT = os.environ.get('LYLU_V7_OUT', os.path.join(HERE, 'lylu-civil-v7-blender.glb'))
CHARCOAL = (0.040, 0.041, 0.046)


def log(*a):
    print('[lylu-v7]', *a, flush=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
for o in list(bpy.context.scene.objects):
    if o.type == 'MESH' and not o.data.materials:
        bpy.data.objects.remove(o, do_unlink=True)
ARM = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
BODY = next(o for o in bpy.context.scene.objects if o.type == 'MESH')


def bone(name, tail=False):
    b = ARM.data.bones[name]
    return Vector(b.tail_local if tail else b.head_local)


def activate(o):
    if bpy.context.object and bpy.context.object.mode != 'OBJECT':
        bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def separate_by_material(obj):
    activate(obj)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.separate(type='MATERIAL')
    bpy.ops.object.mode_set(mode='OBJECT')
    parts = {}
    for o in bpy.context.selected_objects:
        used = {p.material_index for p in o.data.polygons}
        parts[o.data.materials[next(iter(used))].name] = o
    return parts


def strip_unused_materials(o):
    used = {p.material_index for p in o.data.polygons}
    activate(o)
    for i in reversed(range(len(o.data.materials))):
        if i not in used:
            o.active_material_index = i
            bpy.ops.object.material_slot_remove()


PARTS = separate_by_material(BODY)
for o in PARTS.values():
    strip_unused_materials(o)
log('parties :', sorted(PARTS))
PANTS0, STRAPS, TEE, RIB, HAIR, SKIN = (PARTS[k] for k in ('Techwear pants', 'Straps', 'Oversized tee', 'Tee rib', 'Hair', 'Skin'))


def coords(o):
    a = np.zeros(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get('co', a)
    return a.reshape(-1, 3)


def set_coords(o, a):
    o.data.vertices.foreach_set('co', np.asarray(a).reshape(-1))
    o.data.update()


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def neighbours(o):
    nb = [[] for _ in o.data.vertices]
    for e in o.data.edges:
        a, b = e.vertices
        nb[a].append(b)
        nb[b].append(a)
    return nb


def laplace(o, co, it=2, k=.35):
    nb = neighbours(o)
    for _ in range(it):
        new = co.copy()
        for i, n in enumerate(nb):
            if n:
                new[i] = co[i] * (1 - k) + co[n].mean(axis=0) * k
        co = new
    return co


def world_bm(objs):
    bm = bmesh.new()
    for o in objs:
        m = o.data.copy()
        m.transform(o.matrix_world)
        bm.from_mesh(m)
        bpy.data.meshes.remove(m)
    return bm


def bvh_of(o):
    bm = world_bm([o])
    t = BVHTree.FromBMesh(bm)
    bm.free()
    return t


def copy_object(src, name):
    o = src.copy()
    o.data = src.data.copy()
    o.name = o.data.name = name
    bpy.context.scene.collection.objects.link(o)
    if o.data.shape_keys:
        o.shape_key_clear()
    o.parent = None
    o.modifiers.clear()
    return o


def weld(o, dist=2e-4):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=dist)
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def subdivide(o, cuts=1):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def new_material(name, color, rough=.8, spec=.5, double=True, image=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = spec
    if image is not None:
        t = m.node_tree.nodes.new('ShaderNodeTexImage')
        t.image = image
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    m.use_backface_culling = not double
    return m


def group_weight(o, names):
    idx = {o.vertex_groups[n].index for n in names if n in o.vertex_groups}
    return np.array([sum(g.weight for g in v.groups if g.group in idx) for v in o.data.vertices])


def leg_axis(z, sgn):
    p = 'Left' if sgn > 0 else 'Right'
    pts = [bone(p + 'UpLeg'), bone(p + 'Leg'), bone(p + 'Foot')]
    zz = [q.z for q in pts][::-1]
    return float(np.interp(z, zz, [q.x for q in pts][::-1])), float(np.interp(z, zz, [q.y for q in pts][::-1]))


def vgroup(o, name, weights):
    g = o.vertex_groups.get(name) or o.vertex_groups.new(name=name)
    for i, w in enumerate(weights):
        if w > 0:
            g.add([i], float(min(1, w)), 'REPLACE')


def make_collider(objs, push, name='collider'):
    bm = world_bm(objs)
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * push
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.modifiers.new('col', 'COLLISION')
    o.collision.thickness_outer = .004
    o.collision.cloth_friction = 8
    return o


def simulate(o, frames=30, pin=None, shrink=None, mass=.15, tension=90, bending=5., shrink_min=.06):
    """Même réglage que le jogging de GHJU (tools/blender/ghju_civil_v4.py) : poids 0,5 du groupe `shrink` = longueur
    au repos, 1 = tissu allongé de `shrink_min` (il se tasse en plis)."""
    m = o.modifiers.new('cloth', 'CLOTH')
    s = m.settings
    s.quality = 10
    s.mass = mass
    s.tension_stiffness = s.compression_stiffness = tension
    s.shear_stiffness = tension * .4
    s.bending_stiffness = bending
    s.air_damping = 2.5
    s.vertex_group_mass = pin
    s.pin_stiffness = 60
    s.vertex_group_shrink = shrink
    s.shrink_min = -shrink_min
    s.shrink_max = shrink_min
    m.collision_settings.distance_min = .003
    m.point_cache.frame_start = 1
    m.point_cache.frame_end = frames
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, frames
    for f in range(1, frames + 1):
        sc.frame_set(f)
    ev = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = bpy.data.meshes.new_from_object(ev)
    o.modifiers.remove(m)
    old = o.data
    o.data = me
    bpy.data.meshes.remove(old)


# ---------------------------------------------------------------- jogging cargo
def leg_radial(co, i, sgn):
    cx, cy = leg_axis(co[i, 2], sgn)
    d = np.array([co[i, 0] - cx, co[i, 1] - cy, 0.])
    r = np.linalg.norm(d)
    return d / max(r, 1e-6), r


def build_joggers():
    P = copy_object(PANTS0, 'LYLU joggers')
    weld(P)
    subdivide(P, 1)
    co = coords(P)
    crotch = bone('LeftUpLeg').z - .10
    out = co.copy()
    for i in range(len(co)):
        z = co[i, 2]
        if z > crotch + .06:
            continue  # ceinture et hanches sous le t-shirt : inchangées (le recoupe du t-shirt s'y appuie)
        sgn = 1 if co[i, 0] > 0 else -1
        d, r = leg_radial(co, i, sgn)
        e = .019 * smoothstep(crotch + .06, crotch - .06, z)       # cuisse
        e += .010 * smoothstep(.62, .42, z)                          # genou et mollet plus amples
        e *= 1 - .9 * smoothstep(.215, .165, z)                      # bord-côte serré à la cheville
        front = max(0., -d[1])                                       # le tissu tombe devant le tibia
        out[i, :2] += d[:2] * e + np.array([0, -1]) * .004 * front * smoothstep(.62, .35, z) * smoothstep(.15, .22, z)
    set_coords(P, laplace(P, out, it=2))
    co = coords(P)
    collider = make_collider([PANTS0], push=.004)
    vgroup(P, 'pin', [max(smoothstep(.46, .58, c[2]), smoothstep(.165, .15, c[2])) for c in co])
    vgroup(P, 'grow', [.5 + .5 * smoothstep(.42, .30, c[2]) * smoothstep(.16, .21, c[2]) for c in co])
    simulate(P, pin='pin', shrink='grow', shrink_min=.10)
    bpy.data.objects.remove(collider, do_unlink=True)
    P.data.materials.clear()
    jog = new_material('Cargo joggers', CHARCOAL, rough=.9, spec=.25)
    rib = new_material('Jogger rib', (0.052, 0.053, 0.058), rough=.95, spec=.15)
    P.data.materials.append(jog)
    P.data.materials.append(rib)
    co = coords(P)
    for p in P.data.polygons:
        p.material_index = 1 if all(co[v, 2] < .165 for v in p.vertices) else 0
    return P, jog


def patch(tree, center_fn, us, vs, offset_fn, name, mat, lift=.0008):
    bm = bmesh.new()
    top, base = [], []
    for v in vs:
        rt, rb = [], []
        for u in us:
            origin, inward = center_fn(u, v)
            loc, nor, _, _ = tree.ray_cast(origin, inward, .5)
            if loc is None:
                loc, nor, _, _ = tree.find_nearest(origin)
            if nor.dot(inward) > 0:
                nor = -nor
            rt.append(bm.verts.new(loc + nor * (lift + offset_fn(u, v))))
            rb.append(bm.verts.new(loc + nor * lift))
        top.append(rt)
        base.append(rb)
    nu, nv = len(us), len(vs)
    for a in range(nv - 1):
        for b in range(nu - 1):
            bm.faces.new((top[a][b], top[a][b + 1], top[a + 1][b + 1], top[a + 1][b]))
    ring = [(0, b) for b in range(nu)] + [(a, nu - 1) for a in range(1, nv)] + \
           [(nv - 1, b) for b in range(nu - 2, -1, -1)] + [(a, 0) for a in range(nv - 2, 0, -1)]
    for (a0, b0), (a1, b1) in zip(ring, ring[1:] + ring[:1]):
        bm.faces.new((base[a0][b0], base[a1][b1], top[a1][b1], top[a0][b0]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mat)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def cargo_pockets(P, mat):
    tree = bvh_of(P)
    out = []
    for sgn in (1, -1):
        def leg_dir(u, z, sgn=sgn):
            cx, cy = leg_axis(z, sgn)
            phi = math.radians(-12) + u / .095
            d = Vector((sgn * math.cos(phi), math.sin(phi), 0))
            return Vector((cx, cy, z)) + d * .35, -d
        us = np.linspace(-.08, .08, 13)
        vs = np.linspace(.52, .70, 14)
        bel = lambda u, v: .004 + .012 * math.cos(math.pi * u / .17) * math.sin(math.pi * (v - .51) / .2)
        out.append(patch(tree, leg_dir, us, vs, bel, 'cargo pocket', mat))
        vf = np.linspace(.675, .745, 6)
        out.append(patch(tree, lambda u, v: leg_dir(u * 1.08, v), us, vf,
                         lambda u, v: .018 + .002 * math.cos(math.pi * u / .18), 'pocket flap', mat))
    return out


# ---------------------------------------------------------------- t-shirt gris chiné
def heather_image(name, base, size=512, seed=7):
    """Jersey chiné : fils clairs et foncés mêlés (bruit étiré dans le sens de la maille), sans motif répété visible."""
    rng = np.random.default_rng(seed)
    n = rng.normal(0, 1, (size, size))
    k = np.exp(-.5 * (np.arange(-6, 7) / 2.2) ** 2)
    k /= k.sum()
    streak = np.apply_along_axis(lambda r: np.convolve(np.r_[r[-6:], r, r[:6]], k, 'valid'), 0, n)  # fils verticaux
    fine = rng.normal(0, 1, (size, size))
    v = base + .022 * streak + .010 * fine
    v = np.clip(v, 0, 1)
    img = bpy.data.images.new(name, size, size, alpha=False)
    px = np.ones((size, size, 4), np.float32)
    px[..., 0] = px[..., 1] = v
    px[..., 2] = np.clip(v * 1.012, 0, 1)
    img.pixels.foreach_set(px.reshape(-1))
    img.file_format = 'PNG'
    img.pack()
    return img


def recolor(part, name, img, rough):
    old = part.data.materials[0]
    old.name = name + ' (v6)'  # libère le nom : la nouvelle matière garde exactement « Oversized tee » / « Tee rib »
    normal = next((n.image for n in old.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and n.image.name.endswith('_n.png')), None)
    m = new_material(name, (1, 1, 1), rough=rough, spec=.3, image=img)
    if normal is not None:
        nt = m.node_tree
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = normal
        t.image.colorspace_settings.name = 'Non-Color'
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(t.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], nt.nodes['Principled BSDF'].inputs['Normal'])
    part.data.materials[0] = m


recolor(TEE, 'Oversized tee', heather_image('lylu-tee-heather', .40), .92)
recolor(RIB, 'Tee rib', heather_image('lylu-rib-heather', .34, seed=11), .94)
assert TEE.data.materials[0].name == 'Oversized tee' and RIB.data.materials[0].name == 'Tee rib'  # lus par lylu-civil-fit.js


# ---------------------------------------------------------------- cheveux : plus de volume dessus, mèches en désordre
def tousle_hair(h):
    if h.data.shape_keys:
        h.shape_key_clear()
    co = coords(h)
    head = bone('Head')
    c = Vector((0, head.y + .005, 1.715))
    rng = np.random.default_rng(3)
    nb = neighbours(h)
    # bruit lissé par îlot : chaque mèche se soulève d'un bloc (pas de sommets épars)
    noise = rng.normal(0, 1, len(co))
    for _ in range(6):
        noise = np.array([noise[i] * .4 + (noise[n].mean() * .6 if n else noise[i] * .6) for i, n in enumerate(nb)])
    noise /= max(np.abs(noise).max(), 1e-6)
    out = co.copy()
    for i, p in enumerate(co):
        d = Vector(p) - c
        top = smoothstep(1.735, 1.80, p[2])                     # dessus du crâne
        front = smoothstep(-.06, -.12, p[1]) * smoothstep(1.74, 1.79, p[2])
        r = d.normalized()
        lift = .012 * top + .006 * top * noise[i] + .004 * front
        out[i] = np.array(p) + np.array(r) * lift + np.array([0, -.006, .004]) * front * (1 + noise[i])
    set_coords(h, out)


tousle_hair(HAIR)


# ---------------------------------------------------------------- assemblage
def transfer_weights(dst, src):
    activate(dst)
    for g in list(dst.vertex_groups):
        dst.vertex_groups.remove(g)
    m = dst.modifiers.new('weights', 'DATA_TRANSFER')
    m.object = src
    m.use_object_transform = True
    m.use_vert_data = True
    m.data_types_verts = {'VGROUP_WEIGHTS'}
    m.vert_mapping = 'POLYINTERP_NEAREST'
    m.layers_vgroup_select_src = 'ALL'
    m.layers_vgroup_select_dst = 'NAME'
    bpy.ops.object.datalayout_transfer(modifier=m.name)
    bpy.ops.object.modifier_apply(modifier=m.name)
    activate(dst)
    bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
    bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)


JOG, JOG_MAT = build_joggers()
POCKETS = cargo_pockets(JOG, JOG_MAT)
log('jogging', len(JOG.data.polygons), 'faces ; poches', sum(len(o.data.polygons) for o in POCKETS))
src = copy_object(PANTS0, 'weights legs')
transfer_weights(JOG, src)
for o in POCKETS:
    transfer_weights(o, JOG)
bpy.data.objects.remove(src, do_unlink=True)
keep = [o for k, o in PARTS.items() if k not in ('Techwear pants', 'Straps')]
for o in (PANTS0, STRAPS):
    bpy.data.objects.remove(o, do_unlink=True)
allp = keep + [JOG] + POCKETS
for o in allp:
    o.parent = None
    for m in list(o.modifiers):
        o.modifiers.remove(m)
for o in [JOG] + POCKETS:
    for p in o.data.polygons:
        p.use_smooth = True
activate(SKIN)
for o in allp:
    o.select_set(True)
bpy.ops.object.join()
hero = bpy.context.object
hero.name = hero.data.name = 'lylu-civil-v7'
hero.parent = ARM
am = hero.modifiers.new('Armature', 'ARMATURE')
am.object = ARM
for o in list(bpy.context.scene.objects):
    if o not in (hero, ARM):
        bpy.data.objects.remove(o, do_unlink=True)
log('héros :', len(hero.data.vertices), 'sommets', sum(len(p.vertices) - 2 for p in hero.data.polygons), 'triangles',
    [m.name for m in hero.data.materials])
bpy.ops.object.select_all(action='DESELECT')
hero.select_set(True)
ARM.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_skins=True, export_morph=True,
                          export_morph_normal=False, export_animations=False, export_apply=False, export_yup=True,
                          export_image_format='AUTO')
log('écrit', OUT, os.path.getsize(OUT), 'octets')
