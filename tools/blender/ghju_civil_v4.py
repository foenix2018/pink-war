# Pink Wars — GHJU, tenue civile « Tenue 0 — Planque » (veste de survêtement PW ouverte, t-shirt blanc,
# jogging cargo noir à liserés roses, baskets blanches et roses, montre), d'après la planche fournie le 9 décembre 2026.
#
#   python tools/blender/ghju_civil_v4.py            (bpy 5.x ; GHJU_V4_OUT=<glb> pour écrire ailleurs)
#
# Part de dist/assets/heroes/ghju-civil-v3.glb : squelette, corps, visage, 35 expressions et cheveux sont repris ; les
# anciens vêtements (pull moulant, leggings à genouillères, bottes) servent de gabarits puis sont retirés.
# - Les vêtements sont reconstruits sur les anciens maillages (mêmes emmanchures, même entrejambe), éloignés du corps
#   par une aisance mesurée, avec un tombé (le tissu ne suit pas les creux du corps) et des plis modelés.
# - Liserés, fermeture à glissière, logos « PW », poches, cordons et bord-côtes sont de vraies pièces 3D.
# - Les baskets reprennent la géométrie des baskets de LYLU (lylu-civil-v6.glb), mises à l'échelle du pied de GHJU.
# - Poids de peau : copiés du corps et des anciens vêtements (même squelette) ; aucune animation dans le fichier.
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

HERE = os.path.dirname(os.path.abspath(__file__))
HEROES = os.path.abspath(os.path.join(HERE, '../../dist/assets/heroes'))
SRC = os.path.join(HEROES, 'ghju-civil-v3.glb')
SHOE_SRC = os.path.join(HEROES, 'lylu-civil-v6.glb')
OUT = os.environ.get('GHJU_V4_OUT', os.path.join(HEROES, 'ghju-civil-v4.glb'))
PREVIEW = os.environ.get('GHJU_V4_PREVIEW', '')  # dossier : rendus de contrôle Cycles

PINK = (1.0, 0.10, 0.45)
INK = (0.018, 0.018, 0.022)


def log(*a):
    print('[ghju-v4]', *a, flush=True)


# ---------------------------------------------------------------- import
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
for o in list(bpy.context.scene.objects):
    if o.type == 'MESH' and not o.data.materials:
        bpy.data.objects.remove(o, do_unlink=True)  # sphère d'affichage des os créée par l'importeur
ARM = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
BODY = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
assert BODY.matrix_world == Matrix.Identity(4) and ARM.matrix_world == Matrix.Identity(4)


def bone(name, tail=False):
    b = ARM.data.bones[name]
    return Vector(b.tail_local if tail else b.head_local)


def activate(o):
    bpy.ops.object.mode_set(mode='OBJECT') if bpy.context.object and bpy.context.object.mode != 'OBJECT' else None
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
        names = {p.material_index for p in o.data.polygons}
        mat = o.data.materials[next(iter(names))].name if names else o.name
        parts[mat] = o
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
SHIRT0, PANTS0, PADS0 = PARTS['Fatigue shirt'], PARTS['Cargo pants'], PARTS['Cargo pants.001']
OLD = [PARTS[k] for k in ('Fatigue shirt', 'Cargo pants', 'Cargo pants.001', 'Shoes', 'Boot shafts')]
SKIN, HAIR = PARTS['Skin'], PARTS['Hair']


def world_bm(objs):
    bm = bmesh.new()
    for o in objs:
        m = o.data.copy()
        m.transform(o.matrix_world)
        bm.from_mesh(m)
        bpy.data.meshes.remove(m)
    return bm


# Surface « corps » de référence : peau + anciens vêtements moulants (le pull et le legging épousent le corps).
_bm = world_bm([SKIN, SHIRT0, PANTS0])
BODY_BVH = BVHTree.FromBMesh(_bm)
_bm.free()


def copy_object(src, name):
    o = src.copy()
    o.data = src.data.copy()
    o.name = name
    o.data.name = name
    bpy.context.scene.collection.objects.link(o)
    if o.data.shape_keys:
        o.shape_key_clear()
    return o


def dominant_groups(o):
    names = [g.name for g in o.vertex_groups]
    out = []
    for v in o.data.vertices:
        best, w = None, 0
        for g in v.groups:
            if g.weight > w:
                best, w = names[g.group], g.weight
        out.append(best or '')
    return out


def group_weight(o, v, names):
    idx = {o.vertex_groups[n].index for n in names if n in o.vertex_groups}
    return sum(g.weight for g in v.groups if g.group in idx)


ARMS = ['LeftArm', 'LeftForeArm', 'LeftHand', 'RightArm', 'RightForeArm', 'RightHand']
LEGS_L = ['LeftUpLeg', 'LeftLeg', 'LeftFoot']
LEGS_R = ['RightUpLeg', 'RightLeg', 'RightFoot']


def smooth_normals(o):
    me = o.data
    n = np.zeros((len(me.vertices), 3))
    for p in me.polygons:
        for vi in p.vertices:
            n[vi] += np.array(p.normal) * p.area
    n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    return n


def coords(o):
    a = np.zeros(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get('co', a)
    return a.reshape(-1, 3)


def set_coords(o, a):
    o.data.vertices.foreach_set('co', a.reshape(-1))
    o.data.update()


def neighbours(o):
    nb = [[] for _ in o.data.vertices]
    for e in o.data.edges:
        a, b = e.vertices
        nb[a].append(b)
        nb[b].append(a)
    return nb


def laplace(o, co, mask, it=4, k=.5, nb=None):
    nb = nb or neighbours(o)
    idx = np.nonzero(mask)[0]
    for _ in range(it):
        new = co.copy()
        for i in idx:
            if nb[i]:
                new[i] = co[i] * (1 - k) + co[nb[i]].mean(axis=0) * k
        co = new
    return co


def taubin(o, co, mask, it=20, lam=.5, mu=-.53, nb=None):
    """Lissage sans rétrécissement : efface les petits reliefs (tétons, coutures) et garde la forme."""
    nb = nb or neighbours(o)
    idx = np.nonzero(mask)[0]
    for _ in range(it):
        for k in (lam, mu):
            new = co.copy()
            for i in idx:
                if nb[i]:
                    new[i] = co[i] + k * (co[nb[i]].mean(axis=0) - co[i])
            co = new
    return co


def body_distance(p):
    hit = BODY_BVH.find_nearest(Vector(p))
    return (hit[0], hit[1], hit[3]) if hit[0] else (None, None, 1e9)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# Axe du tronc (centre des coupes du pull) en fonction de la hauteur.
def torso_axis(co, zs):
    out = []
    for z in zs:
        sel = co[np.abs(co[:, 2] - z) < .012]
        sel = sel[np.abs(sel[:, 0]) < .16]
        out.append((0.0, float(np.median(sel[:, 1])) if len(sel) else 0.0))
    return np.array(out)


def subdivide(o, cuts=1):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def weld(o, dist=2e-4):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=dist)
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def cut_front(o, halfwidth, zmin=0., zmax=9.):
    """Ouverture devant à bords nets : deux plans verticaux x = ±halfwidth, faces avant entre les deux supprimées."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    for sgn in (1, -1):
        front = [f for f in bm.faces if f.calc_center_median().y < axis_y(f.calc_center_median().z) and zmin < f.calc_center_median().z < zmax]
        geom = list({e for f in front for e in f.edges}) + front + list({v for f in front for v in f.verts})
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(sgn * halfwidth, 0, 0), plane_no=(1, 0, 0))
    kill = [f for f in bm.faces if abs(f.calc_center_median().x) < halfwidth and f.calc_center_median().y < axis_y(f.calc_center_median().z)
            and zmin < f.calc_center_median().z < zmax]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def cut_z(o, z, keep_above=True):
    """Ourlet net : coupe par le plan horizontal z, garde le dessus (ou le dessous)."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
    kill = [f for f in bm.faces if (f.calc_center_median().z < z) == keep_above]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def delete_faces(o, pred):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    kill = [f for f in bm.faces if pred(f)]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context='VERTS')
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def boundary_verts(o):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    out = {v.index for e in bm.edges if e.is_boundary for v in e.verts}
    bm.free()
    return out


def arm_weight(o):
    return np.array([group_weight(o, v, ARMS) for v in o.data.vertices])


def side_of_arm(co):
    return np.where(co[:, 0] > 0, 1, -1)


def arm_frame(side):
    p = 'Left' if side > 0 else 'Right'
    return bone(p + 'Arm'), bone(p + 'ForeArm'), bone(p + 'Hand')


def arm_param(p, side):
    """Position le long du bras : 0 épaule, 1 coude, 2 poignet ; distance à l'axe et axe local."""
    a, e, w = arm_frame(side)
    best = None
    for s, (u, v) in enumerate(((a, e), (e, w))):
        d = v - u
        t = max(0., min(1., (Vector(p) - u).dot(d) / d.length_squared))
        q = u + d * t
        r = (Vector(p) - q).length
        if best is None or r < best[1]:
            best = (s + t, r, q, d.normalized())
    return best


def hull_push(co, idx, slab=.012):
    if len(idx) == 0:
        return co
    z0, z1 = co[idx, 2].min(), co[idx, 2].max()
    for z in np.arange(z0, z1 + slab, slab):
        s = idx[np.abs(co[idx, 2] - z) <= slab * .75]
        if len(s) < 6:
            continue
        cx, cy = co[s, 0].mean(), co[s, 1].mean()
        ang = np.arctan2(co[s, 1] - cy, co[s, 0] - cx)
        rad = np.hypot(co[s, 0] - cx, co[s, 1] - cy)
        # rayon convexe par secteur de 10° : max des voisins (enveloppe lissée)
        nb = 36
        cell = ((ang + np.pi) / (2 * np.pi) * nb).astype(int) % nb
        rmax = np.zeros(nb)
        for c, r in zip(cell, rad):
            rmax[c] = max(rmax[c], r)
        filled = rmax.copy()
        for c in range(nb):
            if filled[c] == 0:
                filled[c] = max(rmax[(c - 1) % nb], rmax[(c + 1) % nb])
        # pont entre deux bosses (entre les seins, creux des reins) : interpolation des maxima voisins
        hullr = filled.copy()
        for c in range(nb):
            l, r = filled[(c - 1) % nb], filled[(c + 1) % nb]
            hullr[c] = max(filled[c], .5 * (l + r) * math.cos(math.pi / nb) * .995)
        for i, c, r, a in zip(s, cell, rad, ang):
            t = hullr[c]
            if r < t:
                k = (t - r) * .85
                co[i, 0] += math.cos(a) * k
                co[i, 1] += math.sin(a) * k
    return co


def smooth_field(o, base, moved, it=12, nb=None):
    """Applique un déplacement calculé par tranches, une fois lissé sur la surface (pas de marches ni de spirales)."""
    nb = nb or neighbours(o)
    d = moved - base
    for _ in range(it):
        new = d.copy()
        for i in range(len(d)):
            if nb[i]:
                new[i] = .5 * d[i] + .5 * d[nb[i]].mean(axis=0)
        d = new
    return base + d


def front_field(slope, step=.012, sigma=1.6):
    """Surface avant « tissu » du buste, échantillonnée sur une grille grossière du pull d'origine (les tétons et
    petits reliefs disparaissent), pontée horizontalement (enveloppe convexe) et tombant sous la poitrine."""
    src = coords(SHIRT0)
    src = src[(arm_weight(SHIRT0) < .3)]
    xs = np.arange(-.20, .2001, step)
    zs = np.arange(.86, 1.36, step)
    grid = np.full((len(zs), len(xs)), np.nan)
    for i, z in enumerate(zs):
        row = src[np.abs(src[:, 2] - z) < step * .75]
        for j, x in enumerate(xs):
            c = row[np.abs(row[:, 0] - x) < step * .75]
            c = c[c[:, 1] < axis_y(z)]
            if len(c):
                grid[i, j] = c[:, 1].min()
    # trous : valeur de la colonne voisine
    for i in range(len(zs)):
        r = grid[i]
        ok = ~np.isnan(r)
        if ok.sum() >= 2:
            grid[i] = np.interp(xs, xs[ok], r[ok])
    # rangées vides : valeur des rangées voisines (sinon les NaN se propagent au flou)
    for j in range(len(xs)):
        col = grid[:, j]
        ok = ~np.isnan(col)
        if ok.sum() >= 2:
            grid[:, j] = np.interp(zs, zs[ok], col[ok])
    grid = np.where(np.isnan(grid), np.nanmax(grid), grid)
    # membrane tendue devant le corps : flou répété, jamais en retrait du pull d'origine. Le volume du buste
    # reste, les reliefs de moins de ~4 cm (tétons, plis) sont recouverts au lieu d'être épousés.
    k = np.exp(-.5 * (np.arange(-4, 5) / sigma) ** 2)
    k /= k.sum()

    def blur(g):
        pad = np.pad(g, 4, mode='edge')
        g = np.array([[np.dot(pad[i + 4, j:j + 9], k) for j in range(g.shape[1])] for i in range(g.shape[0])])
        pad = np.pad(g, 4, mode='edge')
        return np.array([[np.dot(pad[i:i + 9, j + 4], k) for j in range(g.shape[1])] for i in range(g.shape[0])])
    body = grid.copy()
    for _ in range(30):
        grid = blur(np.minimum(grid, body))
    # pont horizontal : enveloppe convexe « avant » (y minimal) de chaque rangée
    for i in range(len(zs)):
        r = grid[i].copy()
        for a in range(len(xs)):
            for b in range(a + 2, len(xs)):
                t = (np.arange(a + 1, b) - a) / (b - a)
                line = r[a] + (r[b] - r[a]) * t
                r[a + 1:b] = np.minimum(r[a + 1:b], line)
        grid[i] = r
    # tombé : sous la poitrine, l'avant ne recule pas plus vite que `slope`
    for i in range(len(zs) - 2, -1, -1):
        if zs[i] < 1.19:
            grid[i] = np.minimum(grid[i], grid[i + 1] + slope * step)

    def f(x, z):
        i = np.clip((z - zs[0]) / step, 0, len(zs) - 1.001)
        j = np.clip((x - xs[0]) / step, 0, len(xs) - 1.001)
        i0, j0 = int(i), int(j)
        a, b = i - i0, j - j0
        return ((1 - a) * ((1 - b) * grid[i0, j0] + b * grid[i0, j0 + 1]) + a * ((1 - b) * grid[i0 + 1, j0] + b * grid[i0 + 1, j0 + 1]))
    return f


def apply_front(o, field, ease, xmax=.15, z0=.95, z1=1.29):
    co = coords(o)
    wa = arm_weight(o)
    for i in range(len(co)):
        x, y, z = co[i]
        if wa[i] > .35 or y > axis_y(z) or abs(x) > xmax + .03 or not (z0 - .03 < z < z1 + .03):
            continue
        w = (1 - smoothstep(xmax - .02, xmax + .03, abs(x))) * smoothstep(z0 - .03, z0 + .02, z) * (1 - smoothstep(z1 - .02, z1 + .03, z))
        target = field(x, z) - ease(z)
        if not np.isfinite(target):
            continue
        target = min(max(target, y - .035), y + .02)  # garde-fou : jamais plus de 3,5 cm de déplacement
        co[i, 1] = co[i, 1] * (1 - w) + target * w
    set_coords(o, co)


def hang(co, idx, front=True, slope=.28, z_top=1.17, xbin=.012):
    """Sous z_top, la face avant (ou arrière) ne recule pas plus vite que `slope` par mètre descendu."""
    if len(idx) == 0:
        return co
    sgn = -1 if front else 1
    pick = idx[(sgn * co[idx, 1] > 0) & (co[idx, 2] < z_top + .03)]
    order = pick[np.argsort(-co[pick, 2])]
    best = {}
    for i in order:
        b = int(round(co[i, 0] / xbin))
        y = co[i, 1] * sgn  # distance devant (front) ou derrière (dos), positive
        if b in best:
            yref, zref = best[b]
            lim = yref - slope * (zref - co[i, 2])
            if y < lim:
                co[i, 1] = lim * sgn
                y = lim
        if b not in best or y >= best[b][0] - slope * (best[b][1] - co[i, 2]):
            best[b] = (y, co[i, 2])
    return co


def offset_from_body(o, ease, mask=None, iters=2):
    """Écarte chaque sommet du corps de `ease(i, p)` mètres, le long de la normale lissée, en mesurant la vraie distance."""
    co = coords(o)
    n = smooth_normals(o)
    for i in range(len(co)):
        if mask is not None and not mask[i]:
            continue
        e = ease(i, co[i])
        if e is None:
            continue
        loc, nor, d = body_distance(co[i])
        base = co[i] if loc is None else np.array(loc)
        dirn = n[i] if loc is None else n[i]
        co[i] = base + dirn * e
    return co


def new_material(name, color, rough=.8, metal=0., sheen=0., double=False, alpha=None, spec=.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    m.use_backface_culling = not double
    return m


def set_material(o, mat, faces=None):
    if mat.name not in [m.name for m in o.data.materials]:
        o.data.materials.append(mat)
    k = [m.name for m in o.data.materials].index(mat.name)
    for p in o.data.polygons:
        if faces is None or faces(p):
            p.material_index = k


def axis_y(z):
    """Axe vertical du tronc de GHJU (milieu avant / dos des coupes du pull d'origine)."""
    zz = [.90, .98, 1.06, 1.14, 1.22, 1.30, 1.36]
    yy = [-.034, -.053, -.056, -.050, -.025, -.010, -.020]
    r = np.interp(z, zz, yy)
    return float(r) if np.ndim(r) == 0 else r


def extrude_ring(o, sel, steps):
    """Prolonge une bordure : chaque pas = (dz, échelle radiale autour de l'axe du tronc)."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    edges = [e for e in bm.edges if e.is_boundary and all(sel(v.co) for v in e.verts)]
    created = []
    for dz, scale in steps:
        res = bmesh.ops.extrude_edge_only(bm, edges=edges)
        verts = [g for g in res['geom'] if isinstance(g, bmesh.types.BMVert)]
        for v in verts:
            cy = axis_y(v.co.z)
            v.co.x *= scale
            v.co.y = cy + (v.co.y - cy) * scale
            v.co.z += dz
        edges = [g for g in res['geom'] if isinstance(g, bmesh.types.BMEdge) and g.is_boundary]
        created += verts
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()
    return created


def jacket_open_halfwidth(z):
    return float(np.interp(z, [.88, .96, 1.06, 1.16, 1.26, 1.33, 1.40], [.050, .052, .060, .074, .072, .060, .066]))


def normal_offset(o, ease, smooth_it=2):
    co = coords(o)
    n = smooth_normals(o)
    e = np.array([ease(i, co[i]) for i in range(len(co))])
    co = co + n * e[:, None]
    if smooth_it:
        co = laplace(o, co, np.ones(len(co), bool), it=smooth_it, k=.35)
    return co


def make_collider(objs, push=0.0, name='collider', keep=None):
    bm = world_bm(objs)
    if keep:
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f)], context='FACES')
    if push:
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
    o.hide_render = True
    return o


def vgroup(o, name, weights):
    g = o.vertex_groups.get(name) or o.vertex_groups.new(name=name)
    for i, w in enumerate(weights):
        if w > 0:
            g.add([i], float(min(1, w)), 'REPLACE')
    return g


def simulate(o, frames=30, pin=None, shrink=None, mass=.12, tension=45, bending=3., shrink_min=-.05, self_col=False):
    m = o.modifiers.new('cloth', 'CLOTH')
    s = m.settings
    s.quality = 10
    s.mass = mass
    s.tension_stiffness = s.compression_stiffness = tension
    s.shear_stiffness = tension * .4
    s.bending_stiffness = bending
    s.air_damping = 2.5
    if pin:
        s.vertex_group_mass = pin
        s.pin_stiffness = 60
    if shrink:
        # poids 0,5 = longueur au repos ; 0 = resserré de `shrink_min` ; 1 = allongé de `-shrink_min`
        s.vertex_group_shrink = shrink
        s.shrink_min = -shrink_min
        s.shrink_max = shrink_min
    m.collision_settings.distance_min = .003
    m.collision_settings.use_self_collision = self_col
    m.collision_settings.self_distance_min = .002
    m.point_cache.frame_start = 1
    m.point_cache.frame_end = frames
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, frames
    for f in range(1, frames + 1):
        sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    ev = o.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    o.modifiers.remove(m)
    old = o.data
    o.data = me
    bpy.data.meshes.remove(old)
    sc.frame_set(1)


def layer_over(o, unders, gap=.003, mask=None):
    """Passe finale : tout sommet de `o` situé sous (ou trop près de) une couche inférieure est ressorti de `gap`."""
    trees = []
    for u in unders:
        bm = world_bm([u])
        trees.append(BVHTree.FromBMesh(bm))
        bm.free()
    nb = neighbours(o)
    moved = 0
    for rnd in range(3):
        co = coords(o)
        push = np.zeros_like(co)
        for i in range(len(co)):
            if mask is not None and not mask(co[i]):
                continue
            for t in trees:
                loc, nor, _, d = t.find_nearest(Vector(co[i]), .05)
                if loc is None:
                    continue
                h = (Vector(co[i]) - loc).dot(nor)
                if h < gap:
                    p = np.array(nor) * (gap - h)
                    if np.linalg.norm(p) > np.linalg.norm(push[i]):
                        push[i] = p
        if rnd == 0:
            moved = int((np.linalg.norm(push, axis=1) > 0).sum())
        # champ de déplacement diffusé aux voisins : pas de pointes isolées
        for _ in range(4):
            new = push.copy()
            for i in range(len(co)):
                if nb[i]:
                    m = push[nb[i]].mean(axis=0)
                    if np.linalg.norm(m) > np.linalg.norm(new[i]) * .7:
                        new[i] = np.where(np.abs(m) > np.abs(new[i]), m * .85 + new[i] * .15, new[i])
            push = new
        set_coords(o, co + push)
    return moved


def plane_cut(o, point, normal, keep_positive=True, region=None):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    faces = [f for f in bm.faces if region is None or region(f.calc_center_median())]
    geom = list({v for f in faces for v in f.verts}) + list({e for f in faces for e in f.edges}) + faces
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=point, plane_no=normal)
    n, p = Vector(normal), Vector(point)
    kill = [f for f in bm.faces if (region is None or region(f.calc_center_median()))
            and ((f.calc_center_median() - p).dot(n) > 0) != keep_positive]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def extrude_boundary(o, sel, moves):
    """Prolonge la bordure choisie ; `moves` = fonctions co -> nouvelle co, une par rang."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    edges = [e for e in bm.edges if e.is_boundary and all(sel(v.co) for v in e.verts)]
    for move in moves:
        res = bmesh.ops.extrude_edge_only(bm, edges=edges)
        for v in (g for g in res['geom'] if isinstance(g, bmesh.types.BMVert)):
            v.co = Vector(move(v.co))
        edges = [g for g in res['geom'] if isinstance(g, bmesh.types.BMEdge) and g.is_boundary]
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def wrist_frame(side):
    a, e, w = arm_frame(side)
    d = (w - e).normalized()
    return e + (w - e) * .72, d, w


def build_jacket(collider):
    J = copy_object(SHIRT0, 'GHJU jacket')
    J.parent = None
    J.modifiers.clear()
    weld(J)
    subdivide(J, 1)
    co = coords(J)
    chest = (arm_weight(J) < .4) & (co[:, 2] > .98) & (co[:, 2] < 1.28)
    co = taubin(J, co, np.ones(len(co), bool), it=25)
    set_coords(J, taubin(J, co, chest, it=110))
    co = coords(J)
    wa = arm_weight(J)
    side = side_of_arm(co)
    tpar = np.array([arm_param(co[i], side[i])[0] if wa[i] > .05 else 0 for i in range(len(co))])

    def ease(i, p):
        torso = .013 + .008 * smoothstep(1.08, .95, p[2])
        sleeve = .010 - .003 * smoothstep(1.80, 1.92, tpar[i])
        return torso * (1 - wa[i]) + sleeve * wa[i]
    co = normal_offset(J, ease)
    # enveloppe convexe sous les aisselles seulement : au-dessus, elle gonflait le haut de l'épaule (marche à la jonction
    # de la manche quand le bras descend)
    torso = np.nonzero((wa < .2) & (co[:, 2] < 1.22))[0]
    base = co.copy()
    co = smooth_field(J, base, hull_push(co, torso), it=6)
    set_coords(J, co)
    apply_front(J, front_field(.14), lambda z: .019 + .006 * smoothstep(1.08, .95, z))
    # col montant au-dessus de l'encolure du pull
    extrude_ring(J, lambda c: c.z > 1.30 and abs(c.x) < .09, [(.026, 1.10), (.030, 1.06)])
    # bord-côte du bas : coupe nette à 93,5 cm puis bande de 4 cm légèrement resserrée
    cut_z(J, .935)

    def hem(step):
        def mv(c):
            cy = axis_y(c.z)
            return (c.x * .985, cy + (c.y - cy) * .985, c.z - .02)
        return mv
    extrude_boundary(J, lambda c: c.z < .937, [hem(0), hem(1)])
    # poignets : coupe perpendiculaire à l'avant-bras, puis bord-côte de 5,5 cm serré au poignet
    for side in (1, -1):
        cpt, d, w = wrist_frame(side)
        plane_cut(J, cpt, d, keep_positive=False, region=lambda c, side=side: c.x * side > .2)

        def cuff(k, side=side):
            cpt, d, w = wrist_frame(side)

            def mv(c):
                c = Vector(c) + d * .02
                t = (c - cpt).dot(d)
                q = cpt + d * t
                return q + (c - q) * (.93 if k == 0 else .97)
            return mv
        extrude_boundary(J, lambda c, side=side: c.x * side > .3 and abs((c - wrist_frame(side)[0]).dot(wrist_frame(side)[1])) < .012,
                         [cuff(0), cuff(1)])
    cut_front(J, .056)
    co = coords(J)
    wa = arm_weight(J)
    side = side_of_arm(co)
    tpar = np.array([arm_param(co[i], side[i])[0] if wa[i] > .05 else 0 for i in range(len(co))])
    pin = vgroup(J, 'pin', [max(1 - smoothstep(.25, .55, w), smoothstep(1.33, 1.36, c[2]), 1 - smoothstep(.05, .45, t),
                                (smoothstep(1.84, 1.90, t) if w > .5 else 0)) for c, t, w in zip(co, tpar, wa)])
    grow = vgroup(J, 'grow', [.5 + (.5 * smoothstep(1.45, 1.6, t) * (1 - smoothstep(1.78, 1.84, t)) if w > .5 else 0)
                              - .12 * (1 - smoothstep(.915, .94, c[2])) for c, t, w in zip(co, tpar, wa)])
    simulate(J, pin='pin', shrink='grow', shrink_min=.06, tension=80, bending=8.)
    jm = new_material('Track jacket', INK, rough=.62, double=True, spec=.32)
    rib = new_material('Jacket rib', (0.012, 0.012, 0.015), rough=.85, double=True)
    J.data.materials.clear()
    set_material(J, jm)
    co = coords(J)
    wa = arm_weight(J)
    side = side_of_arm(co)
    tp = [arm_param(co[i], side[i])[0] if wa[i] > .3 else 0 for i in range(len(co))]
    def in_cuff(v):
        side = 1 if co[v, 0] > 0 else -1
        cpt, d, w = wrist_frame(side)
        return abs(co[v, 0]) > .3 and (Vector(co[v]) - cpt).dot(d) > -.002
    set_material(J, rib, lambda p: all(co[v, 2] < .9365 for v in p.vertices) or all(in_cuff(v) for v in p.vertices))
    return J


def collar_base_z(th):
    """Base du col montant refait (θ en degrés autour du cou, 0 = devant)."""
    return 1.300 + .035 * float(smoothstep(50, 150, abs(th)))


def rebuild_collar(J):
    """Col montant refait après la simulation : le col extrudé avant la simulation se froissait aux coins avant (rayon
    qui saute de 4 à 10 cm entre 1,31 et 1,36 m) et donnait des éclats autour du cou. On retire le haut de la veste
    au-dessus d'une ligne de base (1,30 m devant, 1,335 m derrière) et on pose une bande paramétrique : couchée sur la
    veste à la base, elle se redresse à 1,3 cm du cou, rebord replié de 4 mm, extrémités fermées."""
    yc, _ = NECK_AXIS
    zb = collar_base_z

    def height(th):
        return .026 + .014 * float(smoothstep(60, 150, abs(th)))

    def theta(p):
        return math.degrees(math.atan2(p.x, yc - p.y))

    def rad(p):
        return math.hypot(p.x, p.y - yc)
    bm = bmesh.new()
    bm.from_mesh(J.data)
    kill = [f for f in bm.faces if (lambda c: rad(c) < .13 and c.z > zb(theta(c)) - .007)(f.calc_center_median())]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    # extrémités du col : bords de l'ouverture de la veste à la hauteur de la base
    front = [theta(v.co) for v in bm.verts if rad(v.co) < .13 and abs(v.co.z - zb(theta(v.co))) < .012]
    th_pos = min(t for t in front if t > 0) + 1.5
    th_neg = max(t for t in front if t < 0) - 1.5
    jt = BVHTree.FromBMesh(bm)
    sco = coords(SKIN)
    st = BVHTree.FromPolygons([Vector(p) for p in sco], [list(pl.vertices) for pl in SKIN.data.polygons])

    def reach(tree, th, z, default):
        o = Vector((0, yc, z))
        a = math.radians(th)
        loc = tree.ray_cast(o, Vector((math.sin(a), -math.cos(a), 0)), .3)[0]
        return (loc - o).length if loc is not None else default
    n = 64
    ths = [t if t <= 180 else t - 360 for t in np.linspace(th_pos, 360 + th_neg, n)]
    fr = [-.020, 0., .3, .55, .8, 1.]
    R = np.zeros((n, len(fr)))
    Z = np.zeros((n, len(fr)))
    for i, th in enumerate(ths):
        z0, H = zb(th), height(th)
        r_base = reach(jt, th, z0 - .008, .10) + .004
        for k, f in enumerate(fr):
            z = z0 + f if k < 2 else z0 + f * H
            Z[i, k] = z
            if k < 2:
                R[i, k] = reach(jt, th, min(z, z0 - .008), r_base - .004) + .004
                continue
            rn = reach(st, th, z, .05)
            r = r_base + (rn + .013 - r_base) * float(smoothstep(0, .016, f * H))
            R[i, k] = max(r, rn + .009)
    for _ in range(3):  # tour lissé (sans boucler : le col est ouvert devant)
        R[1:-1] = (R[:-2] + 2 * R[1:-1] + R[2:]) / 4
        Z[1:-1] = (Z[:-2] + 2 * Z[1:-1] + Z[2:]) / 4

    def pt(i, r, z):
        a = math.radians(ths[i])
        return (r * math.sin(a), yc - r * math.cos(a), z)
    mi = [m.name for m in J.data.materials].index('Track jacket')
    rows = []
    for i in range(n):
        prof = [pt(i, R[i, k], Z[i, k]) for k in range(len(fr))]
        prof.append(pt(i, R[i, -1] - .004, Z[i, -1] - .002))  # rebord replié
        prof += [pt(i, R[i, k] - .004, Z[i, k]) for k in range(len(fr) - 2, 0, -1)]
        rows.append([bm.verts.new(p) for p in prof])
    faces = []
    m = len(rows[0])
    for i in range(n - 1):
        for k in range(m - 1):
            faces.append(bm.faces.new((rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1])))
    half = len(fr)
    for i in (0, n - 1):  # extrémités fermées : chaque étage extérieur relié à son vis-à-vis intérieur
        for k in range(1, half - 1):
            a, b = rows[i][k], rows[i][k + 1]
            c, d = rows[i][m - k - 1], rows[i][m - k]
            faces.append(bm.faces.new((a, b, c, d) if i == 0 else (d, c, b, a)))
    for f in faces:
        f.material_index = mi
        f.smooth = True
    bm.normal_update()
    # la face extérieure regarde vers l'extérieur
    for i in range(n - 1):
        for k in range(m - 1):
            f = faces[i * (m - 1) + k]
            c = f.calc_center_median()
            out = Vector((c.x, c.y - yc, 0)).normalized()
            if (f.normal.dot(out) < 0) == (k < half - 1):
                f.normal_flip()
    bmesh.ops.triangulate(bm, faces=faces)
    bm.to_mesh(J.data)
    bm.free()
    J.data.update()
    log('col refait :', len(kill), 'faces retirées,', len(faces), 'quads, ouverture', round(th_neg, 1), round(th_pos, 1))


def rebuild_tee_neck(T, J):
    """Encolure du t-shirt refaite tout autour du cou : simulée, la bande de col n'apparaissait qu'en dents de scie
    entre le cou et le col, et sans elle on voyait l'intérieur sombre de la veste. On retire le haut du t-shirt et on
    pose un col rond côtelé serré sur le cou (1,5 mm), plus bas devant (1,305 m) que sur les côtés ; sa base rentre
    sous le t-shirt devant et descend sous la base du col de la veste sur les côtés et dans le dos."""
    yc, _ = NECK_AXIS
    zb = collar_base_z

    def theta(p):
        return math.degrees(math.atan2(p.x, yc - p.y))

    def rad(p):
        return math.hypot(p.x, p.y - yc)
    bm = bmesh.new()
    bm.from_mesh(T.data)
    tt = BVHTree.FromBMesh(bm)  # surface du t-shirt avant la coupe (base de la bande devant)
    kill = [f for f in bm.faces if (lambda c: rad(c) < .13 and c.z > zb(theta(c)) - .007)(f.calc_center_median())]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    jb = bmesh.new()
    jb.from_mesh(J.data)
    jt = BVHTree.FromBMesh(jb)
    jb.free()
    sco = coords(SKIN)
    st = BVHTree.FromPolygons([Vector(p) for p in sco], [list(pl.vertices) for pl in SKIN.data.polygons])

    def reach(tree, th, z, default):
        o = Vector((0, yc, z))
        a = math.radians(th)
        loc = tree.ray_cast(o, Vector((math.sin(a), -math.cos(a), 0)), .3)[0]
        return (loc - o).length if loc is not None else default
    n = 96
    ths = [float(t) for t in np.linspace(-180, 180, n, endpoint=False)]
    prof = []  # (rayon, z) par étage : haut serré sur le cou, côte repliée, puis descente sous le t-shirt / la veste
    for th in ths:
        z0 = zb(th)
        side = float(smoothstep(30, 48, abs(th)))
        zt = 1.305 + (max(z0 + .008, 1.316) - 1.305) * side
        rn_t = reach(st, th, zt, .055)
        rn_b = reach(st, th, min(zt - .006, z0 - .004), rn_t)
        r_front = reach(tt, th, z0 - .012, rn_b + .02) - .002
        r_side = reach(jt, th, z0 - .004, rn_b + .03) - .008  # juste sous la base du col, sans traverser la veste
        z_low = z0 - .012 + .006 * side
        # partout où la veste passe (côtés, revers), la bande reste dessous : sinon elle ressort en rayures
        r_low = min(r_front + (r_side - r_front) * side, reach(jt, th, z_low, 1.) - .006)
        r_low = max(r_low, rn_b + .010)
        prof.append([(rn_t + .0015, zt), (rn_t + .0045, zt - .0015), (rn_b + .006, min(zt - .008, z0 - .004)),
                     (r_low, z_low)])
    P = np.array(prof)
    for _ in range(3):  # tour lissé, fermé
        P = (np.roll(P, 1, 0) + 2 * P + np.roll(P, -1, 0)) / 4

    def pt(i, r, z):
        a = math.radians(ths[i])
        return (r * math.sin(a), yc - r * math.cos(a), z)
    rows = [[bm.verts.new(pt(i, r, z)) for r, z in P[i]] for i in range(n)]
    faces = []
    for i in range(n):
        j = (i + 1) % n
        for k in range(P.shape[1] - 1):
            f = bm.faces.new((rows[i][k], rows[j][k], rows[j][k + 1], rows[i][k + 1]))
            f.smooth = True
            faces.append(f)
    bm.normal_update()
    for f in faces:  # face visible : vers l'extérieur du cou et vers le haut
        c = f.calc_center_median()
        if f.normal.dot(Vector((c.x, c.y - yc, 0)).normalized() + Vector((0, 0, .5))) < 0:
            f.normal_flip()
    bmesh.ops.triangulate(bm, faces=faces)
    bm.to_mesh(T.data)
    bm.free()
    T.data.update()
    log('encolure du t-shirt refaite :', len(kill), 'faces retirées,', len(faces), 'quads')

def leg_axis(z, sgn):
    p = 'Left' if sgn > 0 else 'Right'
    pts = [bone(p + 'UpLeg'), bone(p + 'Leg'), bone(p + 'Foot')]
    zz = [q.z for q in pts][::-1]
    return float(np.interp(z, zz, [q.x for q in pts][::-1])), float(np.interp(z, zz, [q.y for q in pts][::-1]))


def extrude_leg_bottom(o, steps):
    bm = bmesh.new()
    bm.from_mesh(o.data)
    for sgn in (1, -1):
        edges = [e for e in bm.edges if e.is_boundary and all(v.co.z < .2 and v.co.x * sgn > 0 for v in e.verts)]
        for dz, scale in steps:
            res = bmesh.ops.extrude_edge_only(bm, edges=edges)
            verts = [g for g in res['geom'] if isinstance(g, bmesh.types.BMVert)]
            for v in verts:
                v.co.z += dz
                cx, cy = leg_axis(v.co.z, sgn)
                v.co.x = cx + (v.co.x - cx) * scale
                v.co.y = cy + (v.co.y - cy) * scale
            edges = [g for g in res['geom'] if isinstance(g, bmesh.types.BMEdge) and g.is_boundary]
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def build_pants():
    P = copy_object(PANTS0, 'GHJU joggers')
    P.parent = None
    P.modifiers.clear()
    weld(P)
    co = coords(P)
    set_coords(P, taubin(P, co, np.ones(len(co), bool), it=15))
    extrude_leg_bottom(P, [(-.022, .93), (-.030, .80)])
    subdivide(P, 1)
    co = coords(P)

    def ease(i, p):
        z = p[2]
        e = .0035 + .010 * smoothstep(.90, .78, z)           # ceinture élastique, puis aisance
        e += .007 * smoothstep(.62, .45, z)                      # genou et mollet plus amples
        e *= 1 - .75 * smoothstep(.17, .13, z)                   # bord-côte de cheville
        return e
    set_coords(P, normal_offset(P, ease))
    co = coords(P)
    pin = vgroup(P, 'pin', [max(smoothstep(.42, .56, c[2]), smoothstep(.135, .118, c[2])) for c in co])
    grow = vgroup(P, 'grow', [.5 + .5 * smoothstep(.36, .26, c[2]) * smoothstep(.13, .17, c[2]) + .25 * (1 - smoothstep(.15, .17, c[2]))
                              for c in co])
    simulate(P, pin='pin', shrink='grow', shrink_min=.06, tension=90, bending=4.)
    P.data.materials.clear()
    set_material(P, new_material('Cargo joggers', (0.016, 0.016, 0.019), rough=.92, double=True, spec=.22))
    co = coords(P)
    set_material(P, new_material('Jogger rib', (0.015, 0.015, 0.018), rough=.92, double=True),
                 lambda p: all(co[v, 2] < .138 for v in p.vertices) or all(co[v, 2] > .893 for v in p.vertices))
    return P


NECK_FRONT_DROP = .042  # profondeur de l'encolure ronde devant (planche : col rond sous la base du cou)


def neck_axis():
    """Centre (y) et demi-profondeur du cou, mesurés sur le bord bas de la peau."""
    co = coords(SKIN)
    ring = co[(co[:, 2] > 1.33) & (co[:, 2] < 1.352) & (np.abs(co[:, 0]) < .03)]  # sous le menton (1,36)
    yf, yb = float(ring[:, 1].min()), float(ring[:, 1].max())
    return (yf + yb) / 2, (yb - yf) / 2


def neckline_z(x, y):
    """Encolure du t-shirt : 1,338 dans le dos, plongeante devant (ellipse, comme un vrai col rond)."""
    yc, r = NECK_AXIS
    front = np.clip((yc - y) / r, 0, 1)  # 0 au milieu des côtés, 1 au creux du cou
    return 1.338 - NECK_FRONT_DROP * front ** 1.6


NECK_REJECT = [0]
NECK_CUT_Z = 1.348


def extend_neck_skin():
    """La peau d'origine s'arrête sous un col roulé (z ≈ 1,34) : on la prolonge vers le bas, plaquée sur le
    corps, pour que le col rond plongeant laisse voir le haut du sternum. Poids et morphes recopiés du bord, UV
    prolongées dans le sens du cou."""
    bm = bmesh.new()
    bm.from_mesh(SKIN.data)
    keys = list(bm.verts.layers.shape.values())
    # Le bord bas d'origine est dentelé (1,32 à 1,375 m) : prolongées depuis ces dents, les colonnes se recouvraient
    # (peau en double qui scintille en rectangles). On recoupe d'abord ce bord net, à hauteur constante, sur l'avant
    # et les côtés du cou ; la peau retirée sous la coupe est reconstruite par le prolongement, à la même place.
    zone = [f for f in bm.faces if all(abs(v.co.x) < .10 and 1.29 < v.co.z < 1.40 for v in f.verts)]
    zv = {v for f in zone for v in f.verts}
    ze = {e for f in zone for e in f.edges}
    bmesh.ops.bisect_plane(bm, geom=list(zv) + list(ze) + zone, plane_co=(0, 0, NECK_CUT_Z), plane_no=(0, 0, 1))
    low = [f for f in bm.faces if abs(f.calc_center_median().x) < .10 and 1.29 < f.calc_center_median().z < NECK_CUT_Z]
    bmesh.ops.delete(bm, geom=low, context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    log('cou : bord recoupé à', NECK_CUT_Z, '(', len(low), 'faces sous la coupe )')
    # bord BAS seulement, sous la coupe : au-dessus, les « bords » sont les coutures de texture (sommets dédoublés à
    # l'import glTF) ; prolongés vers le bas, ils doublaient la peau existante
    edges = [e for e in bm.edges if e.is_boundary and all(1.32 < v.co.z < NECK_CUT_Z + .003 for v in e.verts)
             and all(abs(v.co.x) < .09 for v in e.verts)
             and e.link_faces[0].calc_center_median().z > (e.verts[0].co.z + e.verts[1].co.z) / 2]
    ring = {v for e in edges for v in e.verts}
    log('cou : bord bas', len(ring), 'sommets')
    if os.environ.get('GHJU_V4_DEBUG_NECK'):
        yc_, _ = NECK_AXIS
        for v in sorted(ring, key=lambda v: math.atan2(v.co.x, yc_ - v.co.y)):
            log('  anneau', round(math.degrees(math.atan2(v.co.x, yc_ - v.co.y))), round(v.co.z, 3), round(v.co.y, 3))
    # Texture : sur la carte MakeHuman, le haut du torse se trouve juste sous le cou, dans l'île du corps (u < 0,6 ;
    # la tête a sa propre île à droite). Chaque colonne prolongée part de l'UV de son sommet dans l'île du corps et
    # descend tout droit dans la carte, à l'échelle texel/mètre mesurée sur l'anneau du cou. (Recopier l'UV du bord
    # étirait un texel en traînées ; extrapoler colonne par colonne donnait un patchwork et des taches de lèvres.)
    uvl = bm.loops.layers.uv.active
    orig_faces = set(bm.faces)

    def body_uv(v):
        uvs = [l[uvl].uv.copy() for l in v.link_loops if l.face in orig_faces and l[uvl].uv.x < .6]
        return sum(uvs, Vector((0, 0))) / len(uvs) if uvs else None
    root_uv = {v: body_uv(v) for v in ring}
    ratios = [((root_uv[a] - root_uv[b]).length / max((a.co - b.co).length, 1e-6))
              for e in edges for a, b in [e.verts] if root_uv[a] is not None and root_uv[b] is not None]
    texel = float(np.median(ratios)) if ratios else 0.
    steps = 4
    NECK_REJECT[0] = 0
    src = {v: v for v in ring}
    cur = edges
    for k in range(steps):
        res = bmesh.ops.extrude_edge_only(bm, edges=cur)
        nv = [g for g in res['geom'] if isinstance(g, bmesh.types.BMVert)]
        ne = [g for g in res['geom'] if isinstance(g, bmesh.types.BMEdge)]
        # chaque nouveau sommet descend de son parent (arête verticale reliant l'ancien bord)
        for v in nv:
            par = next(o for e in v.link_edges for o in [e.other_vert(v)] if o in src and o not in nv)
            root = src[par]
            src[v] = root
            depth = (NECK_FRONT_DROP + .016) * (k + 1) / steps
            yc, r = NECK_AXIS
            front = float(np.clip((yc - root.co.y) / r, 0, 1))
            dz = .016 * (k + 1) / steps + (depth - .016 * (k + 1) / steps) * front ** 1.6
            p = Vector((root.co.x, root.co.y, root.co.z - dz))
            # Recalage horizontal depuis l'axe du cou, à la hauteur visée : le plus proche voisin remontait parfois sur
            # la peau du cou existante (deux ou trois couches superposées, qui scintillent en rectangles).
            o = Vector((0, yc, p.z))
            d = Vector((p.x, p.y - yc, 0))
            loc = None
            if d.length > 1e-6:
                loc, nor, _, _ = BODY_BVH.ray_cast(o, d.normalized(), .25)
            if loc is not None:
                p = loc - d.normalized() * .0015
            else:
                NECK_REJECT[0] += 1
            v.co = p
            for L in keys:
                v[L] = p + (root[L] - root.co)
        cur = [e for e in ne if all(v in nv for v in e.verts)]
    for f in set(bm.faces) - orig_faces:
        for l in f.loops:
            root = src.get(l.vert)
            if root is not None and root_uv.get(root) is not None:
                l[uvl].uv = root_uv[root] - Vector((0, texel * (l.vert.co - root.co).length))
    log('cou : colonnes sans surface à recaler', NECK_REJECT[0])
    # une face prolongée posée sur une peau d'origine (à moins de 2,5 mm, même orientation) la doublerait : on la
    # retire, la peau d'origine est déjà là
    bm.verts.index_update()
    bm.normal_update()
    orig_bvh = BVHTree.FromPolygons([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in orig_faces])
    doubled = []
    for f in set(bm.faces) - orig_faces:
        c, n = f.calc_center_median(), f.normal
        loc, nor, _, dist = orig_bvh.find_nearest(c, .0025)
        if loc is not None and abs(nor.dot(n)) > .6:
            doubled.append(f)
    bmesh.ops.delete(bm, geom=doubled, context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    log('cou : faces prolongées qui doublaient la peau retirées', len(doubled))
    # même chose entre colonnes prolongées (là où le bord du cou plonge, deux bandes voisines se recouvrent)
    bm.verts.index_update()
    newf = [f for f in bm.faces if f not in orig_faces]
    nb = BVHTree.FromPolygons([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in newf])
    gone = set()
    for i, f in enumerate(newf):
        if f in gone:
            continue
        c, n = f.calc_center_median(), f.normal
        fv = set(f.verts)
        for sgn in (1, -1):
            loc, nor, j, d = nb.ray_cast(c + n * sgn * 1e-4, n * sgn, .0025)
            if j is not None and j != i and newf[j] not in gone and not (fv & set(newf[j].verts)) and abs(nor.dot(n)) > .6:
                gone.add(newf[j])
    bmesh.ops.delete(bm, geom=list(gone), context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    log('cou : faces prolongées superposées entre elles retirées', len(gone))
    log('cou : UV prolongées, échelle', round(texel, 3), 'UV/m,', sum(u is not None for u in root_uv.values()), 'colonnes')
    bm.normal_update()
    bm.to_mesh(SKIN.data)
    bm.free()
    SKIN.data.update()


def cut_neckline(o):
    """Coupe l'encolure le long de neckline_z (bissections successives puis tri des faces par leur centre)."""
    bm = bmesh.new()
    bm.from_mesh(o.data)
    yc, r = NECK_AXIS
    for t in np.linspace(0, 1, 9)[1:]:
        # plans inclinés tangents à la courbe : l'arête de coupe suit l'ellipse sans escalier
        y0 = yc - r * t
        z0 = neckline_z(0, y0)
        dzdy = -NECK_FRONT_DROP * 1.6 * t ** .6 / r
        n = Vector((0, -dzdy, 1)).normalized()
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, y0, z0), plane_no=n)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 1.338), plane_no=(0, 0, 1))
    kill = [f for f in bm.faces if (lambda c: c.z > neckline_z(c.x, c.y) + 1e-4)(f.calc_center_median())]
    log('encolure : axe', NECK_AXIS, 'faces retirées', len(kill))
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context='VERTS')
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()


def build_tee():
    Tt = copy_object(SHIRT0, 'GHJU tee')
    Tt.parent = None
    Tt.modifiers.clear()
    weld(Tt)
    co = coords(Tt)
    chest = (arm_weight(Tt) < .4) & (co[:, 2] > .98) & (co[:, 2] < 1.28)
    co = taubin(Tt, co, np.ones(len(co), bool), it=25)
    set_coords(Tt, taubin(Tt, co, chest, it=90))
    co = coords(Tt)
    wa = arm_weight(Tt)
    side = side_of_arm(co)
    tpar = [arm_param(co[i], side[i])[0] if wa[i] > .05 else 0 for i in range(len(co))]

    def neckline(x, y):
        # col rond à la base du cou : la peau s'arrête à z ≈ 1,333–1,342 (aucune peau sous le t-shirt)
        return 1.338
    delete_faces(Tt, lambda f: any(tpar[v.index] > .42 for v in f.verts))
    cut_neckline(Tt)  # col rond plongeant devant, coupe nette (bissections)
    cut_z(Tt, .922)
    subdivide(Tt, 1)
    co = coords(Tt)
    set_coords(Tt, normal_offset(Tt, lambda i, p: .0035 + .0085 * smoothstep(.99, .93, p[2]), smooth_it=3))
    co = coords(Tt)
    torso = np.nonzero(arm_weight(Tt) < .35)[0]
    base = co.copy()
    co = smooth_field(Tt, base, hull_push(co, torso), it=6)
    set_coords(Tt, co)
    apply_front(Tt, front_field(.30), lambda z: .004 + .007 * smoothstep(.99, .93, z), xmax=.13)
    # bande d'encolure côtelée, serrée sur le cou, qui recouvre le bord de la peau
    extrude_ring(Tt, lambda c: c.z > 1.28 and abs(c.x) < .12, [(.007, .93), (.007, .97)])
    layer_over(Tt, [SKIN], gap=.0025, mask=lambda c: c[2] > 1.28)
    Tt.data.materials.clear()
    set_material(Tt, new_material('Cotton tee', (0.86, 0.86, 0.87), rough=.95, double=False))
    return Tt


def tuck_under(o, cover, gap=.004, reach=.035, mask=None):
    """Range sous `cover` les sommets de `o` qui le traversent, seulement là où `cover` a une face au-dessus
    (projection dans la face : l'ouverture de la veste et ses bords libres ne sont pas concernés)."""
    bm = world_bm([cover])
    tree = BVHTree.FromBMesh(bm)
    bm.free()
    co = coords(o)
    moved = 0
    for i in range(len(co)):
        if mask is not None and not mask(co[i]):
            continue
        p = Vector(co[i])
        loc, nor, _, _ = tree.find_nearest(p, reach)
        if loc is None:
            continue
        d = p - loc
        h = d.dot(nor)
        if (d - nor * h).length > .0015 or h < -gap:
            continue
        co[i] = np.array(p - nor * (h + gap))
        moved += 1
    set_coords(o, co)
    return moved


def drop_hidden_skin(skin, covers, reach=.07):
    """Supprime la peau entièrement cachée sous les vêtements (elle traverserait le tissu en animation)."""
    trees = []
    for c in covers:
        bm = world_bm([c])
        trees.append(BVHTree.FromBMesh(bm))
        bm.free()
    co = coords(skin)
    hidden = np.zeros(len(co), bool)
    for i in range(len(co)):
        hidden[i] = any(t.find_nearest(Vector(co[i]), reach)[0] is not None for t in trees)
    before = len(skin.data.polygons)
    delete_faces(skin, lambda f: all(hidden[v.index] for v in f.verts) and f.calc_center_median().z < 1.30)
    return before - len(skin.data.polygons)


# Cache de mise au point (GHJU_V4_CACHE=fichier.blend) : la simulation des vêtements n'est refaite que si le
# fichier n'existe pas. Le fichier final se construit TOUJOURS sans cache.
CACHE = os.environ.get('GHJU_V4_CACHE')
# la peau n'est pas dans le cache : ses retouches se font dans les deux cas
NECK_AXIS = neck_axis()
extend_neck_skin()
if CACHE and os.path.exists(CACHE):
    with bpy.data.libraries.load(CACHE) as (src, dst):
        dst.objects = [n for n in src.objects if n in ('ghju tee', 'ghju joggers', 'ghju jacket')]
    for o in dst.objects:
        bpy.context.scene.collection.objects.link(o)
    TEE, PANTS, JACKET = (bpy.data.objects[n] for n in ('ghju tee', 'ghju joggers', 'ghju jacket'))
    log('vêtements repris du cache', CACHE)
    log('peau cachée sous le t-shirt retirée :', drop_hidden_skin(SKIN, [TEE], reach=.022), 'triangles')
else:
    COLLIDER = make_collider([SKIN, SHIRT0, PANTS0], push=.004)
    TEE = build_tee()
    if os.environ.get('GHJU_V4_STOP') == 'tee':
        _c = coords(TEE); _f = _c[(np.abs(_c[:, 0]) < .02) & (_c[:, 1] < -.03) & (_c[:, 2] > 1.2)]
        log('t-shirt devant z max', float(_f[:, 2].max()), 'y', float(_f[:, 1].min()), float(_f[:, 1].max()))
        raise SystemExit
    log('peau cachée sous le t-shirt retirée :', drop_hidden_skin(SKIN, [TEE], reach=.022), 'triangles')
    PANTS = build_pants()
    log('t-shirt ressorti du jogging :', layer_over(TEE, [PANTS], gap=.004, mask=lambda c: c[2] < 1.0))
    bpy.data.objects.remove(COLLIDER, do_unlink=True)
    ARM_SKIN = copy_object(SKIN, 'arm skin')
    _wa = arm_weight(ARM_SKIN)
    delete_faces(ARM_SKIN, lambda f: min(_wa[v.index] for v in f.verts) < .6)
    COLLIDER = make_collider([ARM_SKIN, TEE, PANTS], push=.005, name='collider jacket')
    bpy.data.objects.remove(ARM_SKIN, do_unlink=True)
    log('t-shirt', len(TEE.data.polygons), 'jogging', len(PANTS.data.polygons))
    JACKET = build_jacket(COLLIDER)
    log('veste ressortie :', layer_over(JACKET, [TEE, PANTS, SKIN], gap=.004))
    # le col rond et sa bande dépassaient du revers (jusqu'à 2 cm) : on les range sous la veste
    log('t-shirt rangé sous la veste :', tuck_under(TEE, JACKET, mask=lambda c: c[2] > 1.20))
    log('t-shirt ressorti de la peau :', layer_over(TEE, [SKIN], gap=.0015, mask=lambda c: c[2] > 1.20))
    log('veste', len(JACKET.data.vertices), 'sommets', len(JACKET.data.polygons), 'triangles')
    TEE.name, PANTS.name, JACKET.name = 'ghju tee', 'ghju joggers', 'ghju jacket'
    for o in [o for o in bpy.data.objects if o.name.startswith('collider')]:
        bpy.data.objects.remove(o, do_unlink=True)
    if CACHE:
        bpy.data.libraries.write(CACHE, {TEE, PANTS, JACKET}, fake_user=True)

rebuild_collar(JACKET)

# Le t-shirt n'est visible que par l'ouverture de la veste, de face : en simple face, l'intérieur blanc de son dos
# ne transparaît plus derrière le cou quand la tête tourne (cache compris).
for _m in TEE.data.materials:
    _m.use_backface_culling = True

# sous le col et les épaules de la veste, le t-shirt n'est jamais visible mais il la traverse quand les bras
# descendent (les deux couches ne se déforment pas exactement pareil) : on retire cette partie cachée, jusqu'au
# bord même de l'ouverture (avec 8 mm de marge, des éclats de la bande de col ressortaient encore aux revers) ;
# un triangle à cheval est jugé sur son centre
_tc = coords(TEE)
_nb = len(TEE.data.polygons)
def _hidden_tee(f):
    c = _tc[[v.index for v in f.verts]].mean(axis=0)
    # triangle à cheval sur le bord de l'ouverture : on juge sur son centre (sinon il reste en éclat sur le revers)
    return c[2] > 1.20 and abs(c[0]) > jacket_open_halfwidth(c[2]) - .006


delete_faces(TEE, _hidden_tee)
log('t-shirt caché sous le col retiré :', _nb - len(TEE.data.polygons), 'triangles')
# l'encolure refaite vient après cette coupe : sinon ses côtés, hors de l'ouverture, seraient retirés avec le reste
rebuild_tee_neck(TEE, JACKET)

# ---------------------------------------------------------------- cheveux : longueur épaules, ramenés en arrière
def restyle_hair(h, cut=1.42, end=1.30):
    """Les mèches gardent leur texture d'un bout à l'autre (pointes comprises) : on les raccourcit en compressant
    leur longueur sous la nuque, puis on resserre l'arrière (cheveux attachés lâchement, mèches sur les côtés)."""
    if h.data.shape_keys:
        h.shape_key_clear()
    co = coords(h)
    k = (cut - end) / (cut - co[:, 2].min())
    low = co[:, 2] < cut
    co[low, 2] = cut - (cut - co[low, 2]) * k
    back = co[:, 1] > axis_y(co[:, 2]) + .03
    g = smoothstep(cut, end, co[:, 2]) * back
    co[:, 0] *= 1 - .50 * g
    co[:, 1] += .012 * g
    # ramenés en arrière (planche « Tenue 0 ») : sous la mâchoire, les mèches des côtés passent derrière le cou au lieu
    # de s'écarter sur les épaules
    g2 = smoothstep(1.49, 1.36, co[:, 2])
    co[:, 0] *= 1 - .42 * g2
    co[:, 1] += .055 * g2
    # chignon bas et lâche : la queue se resserre vers la nuque au lieu de s'étaler en collerette sur le col
    g3 = smoothstep(1.43, 1.33, co[:, 2]) * back
    co[:, 0] *= 1 - .38 * g3
    co[:, 1] -= .012 * g3
    set_coords(h, co)
    return h


restyle_hair(HAIR)
log('cheveux : bas des mèches à', round(float(coords(HAIR)[:, 2].min()), 3), 'm')


# ---------------------------------------------------------------- baskets (géométrie des baskets de LYLU)
def import_sneakers():
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=SHOE_SRC)
    new = [o for o in bpy.data.objects if o not in before]
    arm = next(o for o in new if o.type == 'ARMATURE')
    body = next(o for o in new if o.type == 'MESH' and o.data.materials and len(o.data.materials) > 3)
    parts = separate_by_material(body)
    keep = {k: v for k, v in parts.items() if k.startswith('Sneaker')}
    for k, v in parts.items():
        if k not in keep:
            bpy.data.objects.remove(v, do_unlink=True)
    for o in [o for o in bpy.data.objects if o not in before and o.type == 'MESH' and not o.data.materials]:
        bpy.data.objects.remove(o, do_unlink=True)
    lb = {n: (Vector(arm.data.bones[n].head_local), Vector(arm.data.bones[n].tail_local)) for n in
          ('LeftFoot', 'LeftToeBase', 'RightFoot', 'RightToeBase')}
    shoes = []
    for name, o in keep.items():
        strip_unused_materials(o)
        if o.data.shape_keys:
            o.shape_key_clear()
        o.parent = None
        o.modifiers.clear()
        co = coords(o)
        for side, p in ((1, 'Left'), (-1, 'Right')):
            sel = co[:, 0] * side > 0
            a0, t0 = lb[p + 'Foot'][0], lb[p + 'ToeBase'][1]
            a1, t1 = bone(p + 'Foot'), bone(p + 'ToeBase', True)
            # repère pied : cheville -> bout du pied, au sol
            s = (t1 - a1).length / (t0 - a0).length
            d0 = (t0 - a0).normalized()
            d1 = (t1 - a1).normalized()
            rot = d0.rotation_difference(d1).to_matrix()
            src = co[sel] - np.array(a0)
            dst = (np.array(rot) @ src.T).T * s + np.array(a1)
            co[sel] = dst
        set_coords(o, co)
        o.name = 'GHJU ' + name
        if name == 'Sneaker leather.001':  # empiècements : rose PW (bleus chez LYLU)
            o.data.materials[0] = new_material('Shoe accent', PINK, rough=.5)
        else:
            # « Shoe … » : exclues des volumes d'entraînement (hero-athletic-shape.js) ; « Shoe outsole » = semelles
            o.data.materials[0].name = name.replace('Sneaker', 'Shoe')
        shoes.append(o)
    bpy.data.objects.remove(arm, do_unlink=True)
    # semelle posée au sol (z = 0), comme les anciennes chaussures
    zmin = min(coords(o)[:, 2].min() for o in shoes)
    for o in shoes:
        c = coords(o)
        c[:, 2] -= zmin
        set_coords(o, c)
    return shoes


SHOES = import_sneakers()
log('baskets :', [(o.name, len(o.data.polygons)) for o in SHOES])


# ---------------------------------------------------------------- détails en vraie géométrie
def bvh_of(o):
    bm = world_bm([o])
    t = BVHTree.FromBMesh(bm)
    bm.free()
    return t


def resample(pts, step=.006):
    pts = [Vector(p) for p in pts]
    out = [pts[0]]
    acc = 0.
    for a, b in zip(pts, pts[1:]):
        seg = (b - a).length
        if seg < 1e-9:
            continue
        t = step - acc
        while t <= seg:
            out.append(a + (b - a) * (t / seg))
            t += step
        acc = seg - (t - step)
    if (out[-1] - pts[-1]).length > step * .3:
        out.append(pts[-1])
    return out


def project_path(tree, pts, outward, reach=.09):
    """Pose chaque point sur la surface : rayon tiré de l'extérieur (point + outward) vers l'intérieur."""
    hits = []
    for p, n in zip(pts, outward):
        n = Vector(n).normalized()
        loc, nor, _, _ = tree.ray_cast(p + n * reach, -n, reach * 2)
        if loc is None:
            loc, nor, _, _ = tree.find_nearest(p)
        if nor.dot(n) < 0:
            nor = -nor
        hits.append((loc, nor))
    return hits


def ribbon(name, hits, width, lift, mat, offset=0., profile=(0., 1., 0.), close_ends=False):
    """Bande posée sur la surface (liseré, passepoil) ; `profile` = relief relatif au travers de la bande."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rows = []
    n = len(hits)
    for i, (p, nor) in enumerate(hits):
        a = hits[max(0, i - 1)][0]
        b = hits[min(n - 1, i + 1)][0]
        t = (b - a).normalized()
        side = nor.cross(t).normalized()
        row = []
        k = len(profile)
        for j, h in enumerate(profile):
            u = (j / (k - 1) - .5) * width + offset
            row.append(bm.verts.new(p + side * u + nor * (lift + h * width * .18)))
        rows.append(row)
    for r0, r1 in zip(rows, rows[1:]):
        for j in range(len(r0) - 1):
            bm.faces.new((r0[j], r0[j + 1], r1[j + 1], r1[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mat)
    for poly in o.data.polygons:
        poly.use_smooth = True
    return o


def arm_outer(side, t):
    """Ligne extérieure (dessus) du bras en pose A, paramètre t : 0 épaule, 1 coude, 2 poignet."""
    a, e, w = arm_frame(side)
    if t <= 1:
        q, d = a + (e - a) * t, (e - a).normalized()
    else:
        q, d = e + (w - e) * (t - 1), (w - e).normalized()
    up = Vector((0, 0, 1))
    u = (up - d * up.dot(d)).normalized()
    return q, u


PINK_MAT = new_material('PW pink', PINK, rough=.45)
WHITE_MAT = new_material('PW white', (.92, .92, .93), rough=.5)
ZIP_MAT = new_material('Zipper', (.08, .08, .09), rough=.35, metal=.6)
DETAILS = []


def jacket_details(J):
    tree = bvh_of(J)
    for side in (1, -1):
        cpt, d, w = wrist_frame(side)
        t_end = 1 + ((cpt - arm_frame(side)[1]).length / (w - arm_frame(side)[1]).length)
        neck = Vector((side * .072, axis_y(1.35) + .01, 1.352))
        sh_q, sh_u = arm_outer(side, 0)
        pts, outs = [neck], [Vector((0, 0, 1))]
        for k in range(1, 7):  # sur l'épaule, du col vers la tête de l'humérus
            f = k / 6
            p = neck.lerp(sh_q + sh_u * .03, f)
            pts.append(p)
            outs.append(Vector((0, 0, 1)).lerp(sh_u, f))
        for k in range(1, 61):
            t = t_end * k / 60
            q, u = arm_outer(side, t)
            pts.append(q + u * .03)
            outs.append(u)
        dense = resample(pts, .007)
        douts = [outs[min(len(outs) - 1, int(i * (len(outs) - 1) / max(1, len(dense) - 1)))] for i in range(len(dense))]
        hits = project_path(tree, dense, douts)
        for off in (-.0085, .0085):
            DETAILS.append(ribbon('jacket stripe', hits, .0055, .0012, PINK_MAT, offset=off))
    # passepoil rose + demi-glissière le long de l'ouverture
    co = coords(J)
    edge = sorted([i for i in boundary_verts(J) if co[i, 1] < axis_y(co[i, 2]) and abs(abs(co[i, 0]) - .056) < .004
                   and .89 < co[i, 2] < 1.40], key=lambda i: co[i, 2])
    for side in (1, -1):
        idx = [i for i in edge if co[i, 0] * side > 0]
        pts = resample([Vector(co[i]) for i in idx], .006)
        hits = project_path(tree, [p + Vector((side * .006, 0, 0)) for p in pts], [Vector((0, -1, 0))] * len(pts), reach=.03)
        DETAILS.append(ribbon('jacket piping', hits, .005, .0015, PINK_MAT, offset=0))
        zhits = [(Vector(p) + Vector((-side * .0035, 0, 0)), Vector((0, -1, 0))) for p in pts]
        DETAILS.append(ribbon('jacket zipper', zhits, .007, -.001, ZIP_MAT, profile=(0., .5, .5, 0.)))


def pants_details(P):
    tree = bvh_of(P)
    for side in (1, -1):
        pts, outs = [], []
        for z in np.linspace(.885, .15, 90):
            cx, cy = leg_axis(z, side) if z < .80 else (side * .145, axis_y(z))
            pts.append(Vector((cx + side * .16, cy - .005, z)))
            outs.append(Vector((side, -.12, 0)))
        hits = project_path(tree, resample(pts, .007), [Vector((side, -.12, 0))] * len(resample(pts, .007)), reach=.2)
        for off in (-.007, .007):
            DETAILS.append(ribbon('jogger stripe', hits, .0045, .0012, PINK_MAT, offset=off))


def patch(tree, center_fn, us, vs, offset_fn, name, mat, walls=True, lift=.0008):
    """Pièce rapportée (poche, rabat) : grille posée sur la surface, gonflée de offset_fn(u, v), avec ses flancs."""
    bm = bmesh.new()
    top, base = [], []
    for v in vs:
        rt, rb = [], []
        for u in us:
            origin, inward = center_fn(u, v)
            loc, nor, _, _ = tree.ray_cast(origin, inward, .4)
            if loc is None:
                loc, nor, _, _ = tree.find_nearest(origin)
            if nor.dot(inward) > 0:
                nor = -nor
            rt.append(bm.verts.new(loc + nor * (lift + offset_fn(u, v))))
            rb.append(bm.verts.new(loc + nor * lift))
        top.append(rt)
        base.append(rb)
    for a in range(len(vs) - 1):
        for b in range(len(us) - 1):
            bm.faces.new((top[a][b], top[a][b + 1], top[a + 1][b + 1], top[a + 1][b]))
    if walls:
        ring = [(0, b) for b in range(len(us))] + [(a, len(us) - 1) for a in range(1, len(vs))] + \
               [(len(vs) - 1, b) for b in range(len(us) - 2, -1, -1)] + [(a, 0) for a in range(len(vs) - 2, 0, -1)]
        for (a0, b0), (a1, b1) in zip(ring, ring[1:] + ring[:1]):
            bm.faces.new((base[a0][b0], base[a1][b1], top[a1][b1], top[a0][b0]))
    else:
        for row in base:
            for v in row:
                bm.verts.remove(v)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mat)
    for poly in o.data.polygons:
        poly.use_smooth = True
    return o


def cargo_pockets(P, pants_mat):
    tree = bvh_of(P)
    for side in (1, -1):
        def leg_dir(u, z, side=side):
            cx, cy = leg_axis(z, side)
            phi = math.radians(-18) + u / .085
            d = Vector((side * math.cos(phi), math.sin(phi), 0))
            return Vector((cx, cy, z)) + d * .3, -d
        us = np.linspace(-.075, .075, 13)
        # poche à soufflet
        vs = np.linspace(.44, .615, 14)
        bel = lambda u, v: .004 + .011 * math.cos(math.pi * u / .16) * math.sin(math.pi * (v - .43) / .2)
        DETAILS.append(patch(tree, lambda u, v: leg_dir(u, v), us, vs, bel, 'cargo pocket', pants_mat))
        # rabat, plus large, au-dessus
        vf = np.linspace(.585, .655, 6)
        DETAILS.append(patch(tree, lambda u, v: leg_dir(u * 1.08, v), us, vf,
                             lambda u, v: .017 + .002 * math.cos(math.pi * u / .17), 'pocket flap', pants_mat))
        # liseré rose sous le rabat et au bas de la poche
        hits = project_path(tree, [leg_dir(u, .5855)[0] + leg_dir(u, .5855)[1] * .3 for u in np.linspace(-.075, .075, 26)],
                            [-leg_dir(u, .5855)[1] for u in np.linspace(-.075, .075, 26)], reach=.1)
        DETAILS.append(ribbon('flap trim', [(p + n * .0185, n) for p, n in hits], .004, 0, PINK_MAT))
        hits = project_path(tree, [leg_dir(u, .45)[0] + leg_dir(u, .45)[1] * .3 for u in np.linspace(-.07, .07, 24)],
                            [-leg_dir(u, .45)[1] for u in np.linspace(-.07, .07, 24)], reach=.1)
        DETAILS.append(ribbon('pocket trim', [(p + n * .0085, n) for p, n in hits], .0045, 0, PINK_MAT))


def cord(name, pts, radius, mat, sides=6):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts):
        p.co = (*q, 1)
    cu.bevel_depth = radius
    cu.bevel_resolution = 1
    cu.use_fill_caps = True
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mat)
    activate(o)
    bpy.ops.object.convert(target='MESH')
    return o


def drawstrings(P):
    tree = bvh_of(P)
    for side in (1, -1):
        pts = []
        for k, z in enumerate(np.linspace(.918, .79, 14)):
            x = side * (.012 + .004 * math.sin(k * .7)) + side * .006 * (k / 13)
            loc, nor, _, _ = tree.ray_cast(Vector((x, -.4, z)), Vector((0, 1, 0)), .6)
            y = (loc.y if loc else -.13) - .004 - .002 * (k / 13)
            pts.append((x, y, z))
        DETAILS.append(cord('drawstring', pts, .0022, WHITE_MAT))
        end = Vector(pts[-1])
        DETAILS.append(cord('aglet', [end, end + Vector((0, -.0005, -.018))], .0028, ZIP_MAT))


def logo(text, tree, center, outward, up, size, mat, name, font='/usr/share/fonts/opentype/inter/Inter-ExtraBoldItalic.otf'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = text
    cu.font = bpy.data.fonts.load(font) if os.path.exists(font) else cu.font
    cu.size = size
    cu.align_x, cu.align_y = 'CENTER', 'CENTER'
    cu.resolution_u = 3
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    activate(o)
    bpy.ops.object.convert(target='MESH')
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    n = Vector(outward).normalized()
    up = (Vector(up) - n * Vector(up).dot(n)).normalized()
    right = up.cross(n)
    for v in bm.verts:
        p = Vector(center) + right * v.co.x + up * v.co.y
        loc, nor, _, _ = tree.ray_cast(p + n * .05, -n, .12)
        v.co = (loc if loc else p) + n * .0014
    bm.to_mesh(o.data)
    bm.free()
    o.data.materials.clear()
    o.data.materials.append(mat)
    return o


def watch():
    side = 1
    a, e, w = arm_frame(side)
    d = (w - e).normalized()
    q, u = arm_outer(side, 1.96)
    skin_tree = bvh_of(SKIN)
    # rayon du poignet mesuré sur la peau, dans 8 directions
    ref = u
    other = d.cross(ref).normalized()
    radii = []
    for k in range(16):
        ang = 2 * math.pi * k / 16
        dirn = ref * math.cos(ang) + other * math.sin(ang)
        loc, *_ = skin_tree.ray_cast(q + dirn * .08, -dirn, .1)
        radii.append(((loc - q).length if loc else .025, dirn))
    band = []
    for r, dirn in radii + radii[:1]:
        band.append(q + dirn * (r + .0025))
    strap = cord('watch strap', band, .0035, new_material('Watch strap', (.02, .02, .022), rough=.6))
    top = max(radii, key=lambda rd: rd[1].dot(ref))
    face_c = q + ref * (top[0] + .006)
    bpy.ops.mesh.primitive_cube_add(size=1, location=face_c)
    case = bpy.context.object
    case.name = 'watch case'
    case.scale = (.019, .016, .0055)
    case.rotation_euler = Matrix((d.cross(ref).normalized(), d, ref)).transposed().to_euler()
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bev = case.modifiers.new('bev', 'BEVEL')
    bev.width, bev.segments = .004, 3
    activate(case)
    bpy.ops.object.modifier_apply(modifier='bev')
    case.data.materials.append(new_material('Watch case', (.03, .03, .035), rough=.25, metal=.7))
    for poly in case.data.polygons:
        poly.use_smooth = True
    DETAILS.extend([strap, case])


# ---------------------------------------------------------------- pose des détails
def chest_logo(J):
    tree = bvh_of(J)
    z = 1.215
    x = .095  # poitrine GAUCHE du personnage (+x : il regarde vers -y)
    p = Vector((x, axis_y(z) - .2, z))
    loc, nor, *_ = tree.ray_cast(Vector((x, -.6, z)), Vector((0, 1, 0)), 1.)
    n = nor if nor is not None and nor.y < 0 else Vector((0, -1, 0))
    return logo('PW', tree, loc if loc else p, n, (0, 0, 1), .038, PINK_MAT, 'jacket logo')


def thigh_logo(P):
    tree = bvh_of(P)
    z = .74
    cx, cy = leg_axis(z, 1)
    d = Vector((math.sin(math.radians(28)), -math.cos(math.radians(28)), 0))
    loc, nor, *_ = tree.ray_cast(Vector((cx, cy, z)) + d * .3, -d, .4)
    return logo('PW', tree, loc if loc else Vector((cx, cy, z)), nor if nor is not None else d, (0, 0, 1), .045,
                WHITE_MAT, 'pants logo')


if os.environ.get('GHJU_V4_DETAILS', '1') == '1':
    JMAT = JACKET.data.materials[0]
    PMAT = next(m for m in PANTS.data.materials if m.name.startswith('Cargo joggers'))
    jacket_details(JACKET)
    pants_details(PANTS)
    cargo_pockets(PANTS, PMAT)
    drawstrings(PANTS)
    DETAILS.append(chest_logo(JACKET))
    DETAILS.append(thigh_logo(PANTS))
    watch()
    # mèches ressorties par-dessus la veste (elles passaient sous le col et dans le dos)
    log('mèches ressorties de la veste et du cou :', layer_over(HAIR, [JACKET, SKIN], gap=.006, mask=lambda c: c[2] < 1.49))
    log('détails :', len(DETAILS), 'pièces', sum(len(o.data.polygons) for o in DETAILS), 'faces')


# ---------------------------------------------------------------- poids de peau, assemblage, export
def smooth_weights(o, it, k=.5):
    """Moyenne des poids avec les voisins (`vertex_group_smooth` exige un mode d'édition)."""
    groups = list(o.vertex_groups)
    W = np.zeros((len(o.data.vertices), len(groups)))
    for v in o.data.vertices:
        for g in v.groups:
            W[v.index, g.group] = g.weight
    nb = neighbours(o)
    for _ in range(it):
        new = W.copy()
        for i, n in enumerate(nb):
            if n:
                new[i] = W[i] * (1 - k) + W[n].mean(axis=0) * k
        W = new
    for j, g in enumerate(groups):
        idx = np.nonzero(W[:, j] > 1e-4)[0]
        g.remove(list(range(len(o.data.vertices))))
        for i in idx:
            g.add([int(i)], float(W[i, j]), 'REPLACE')


def transfer_weights(dst, src, smooth=0):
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
    if smooth:
        # poids lissés sur le vêtement : pas de marche entre tronc et bras quand le bras descend
        smooth_weights(dst, smooth)
    bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
    bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)


def weight_source(objs, name):
    """Copie jointe des pièces d'origine (mêmes os) servant de référence pour les poids."""
    copies = []
    for o in objs:
        c = copy_object(o, name + ' part')
        c.parent = None
        c.modifiers.clear()
        copies.append(c)
    activate(copies[0])
    for c in copies:
        c.select_set(True)
    bpy.ops.object.join()
    src = bpy.context.object
    src.name = name
    src.hide_render = True
    return src


def blend_weights_from(dst, src, factor):
    """Mélange les poids de `dst` avec ceux du sommet le plus proche de `src` (factor(position) ∈ [0, 1])."""
    from mathutils.kdtree import KDTree
    sco = coords(src)
    kd = KDTree(len(sco))
    for i, p in enumerate(sco):
        kd.insert(Vector(p), i)
    kd.balance()
    names = sorted({g.name for g in dst.vertex_groups} | {g.name for g in src.vertex_groups})
    col = {n: j for j, n in enumerate(names)}

    def matrix(o):
        W = np.zeros((len(o.data.vertices), len(names)))
        gname = {g.index: g.name for g in o.vertex_groups}
        for v in o.data.vertices:
            for g in v.groups:
                W[v.index, col[gname[g.group]]] = g.weight
        return W
    Wd, Ws = matrix(dst), matrix(src)
    dco = coords(dst)
    for i, p in enumerate(dco):
        f = float(factor(p))
        if f > 0:
            Wd[i] = Wd[i] * (1 - f) + Ws[kd.find(Vector(p))[1]] * f
    for n in names:
        g = dst.vertex_groups.get(n) or dst.vertex_groups.new(name=n)
        g.remove(list(range(len(dco))))
        idx = np.nonzero(Wd[:, col[n]] > 1e-4)[0]
        for i in idx:
            g.add([int(i)], float(Wd[i, col[n]]), 'REPLACE')
    activate(dst)
    bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4)
    bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)


def assemble_and_export(garments, details):
    body_src = weight_source([SKIN, SHIRT0, PANTS0, PARTS['Boot shafts'], PARTS['Shoes']], 'weights body')
    for g in garments:
        transfer_weights(g, body_src, smooth=0 if g in SHOES else 6)
    # le col du t-shirt suit les revers de la veste (sinon il les traverse quand le buste pivote)
    blend_weights_from(TEE, JACKET, lambda p: smoothstep(1.20, 1.27, p[2]))
    # la peau prolongée sous l'encolure (extend_neck_skin) avait les poids du bord du cou : posée sur le haut du
    # torse, elle suivait la tête et perçait le col en dents de scie. Elle suit maintenant le t-shirt qui la borde.
    blend_weights_from(SKIN, TEE, lambda p: smoothstep(1.35, 1.32, p[2]) * float(abs(p[0]) < .13 and p[2] > 1.25))
    for d in details:
        # chaque détail prend les poids du vêtement le plus proche
        best = min(garments, key=lambda g: bvh_of(g).find_nearest(Vector(coords(d).mean(axis=0)))[3])
        transfer_weights(d, best)
    keep = [SKIN, HAIR] + [PARTS[k] for k in ('Mouth', 'Skin details', 'Eyes', 'Eyebrows', 'Eyelashes', 'Teeth', 'Tongue')]
    allp = keep + garments + details
    for o in allp:
        o.parent = None
        for m in list(o.modifiers):
            o.modifiers.remove(m)
        for poly in o.data.polygons:
            if o not in keep:
                poly.use_smooth = True
    activate(SKIN)
    for o in allp:
        o.select_set(True)
    bpy.ops.object.join()
    hero = bpy.context.object
    hero.name = 'ghju-civile-v4'
    hero.data.name = 'ghju-civile-v4'
    # fusion des matières identiques (un appel de dessin par matière)
    seen = {}
    for i, m in enumerate(hero.data.materials):
        seen.setdefault(m.name, i)
    hero.parent = ARM
    am = hero.modifiers.new('Armature', 'ARMATURE')
    am.object = ARM
    for o in list(bpy.context.scene.objects):
        if o not in (hero, ARM):
            bpy.data.objects.remove(o, do_unlink=True)
    log('héros :', len(hero.data.vertices), 'sommets', sum(len(p.vertices) - 2 for p in hero.data.polygons), 'triangles',
        len(hero.data.materials), 'matières', len(hero.data.shape_keys.key_blocks) if hero.data.shape_keys else 0, 'expressions')
    bpy.ops.object.select_all(action='DESELECT')
    hero.select_set(True)
    ARM.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_skins=True,
                              export_morph=True, export_morph_normal=False, export_animations=False,
                              export_apply=False, export_yup=True, export_image_format='AUTO')
    log('écrit', OUT, os.path.getsize(OUT), 'octets')
    return hero


if os.environ.get('GHJU_V4_EXPORT', '1') == '1':
    garments = [TEE, PANTS, JACKET] + SHOES
    assemble_and_export(garments, DETAILS)
