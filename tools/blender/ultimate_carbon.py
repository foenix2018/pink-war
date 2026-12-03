# Pink Wars — tenue 6 « Ultimate Carbon » de GHJU et LYLU, d'après l'illustration fournie (unité Shadow dans la serre).
#
#   python tools/blender/ultimate_carbon.py          (ONLY=uc_arm_R pour ne refaire qu'une pièce)
#
# Repère du squelette en pose de liaison (mètres, y en haut, face vers -z, droite du héros +x), comme heroes_assets.py.
# Chaque plaque est une lame découpée sur un cylindre autour de l'os, PROJETÉE sur l'armure réelle du jeu en pose de
# liaison (tools/blender/ref/shadow_armour_bind.obj.gz) avec un décalage, puis épaissie et chanfreinée : elles épousent
# exactement le corps et se recouvrent en écailles (la lame du dessus est la plus éloignée de l'armure).
# Produit dans dist/assets/heroes/ un fichier par os porteur :
#   uc_chest (Spine2)   plastron en trois rangs fendus, gorgerin segmenté, dossière, sangles et deux poches de poitrine ;
#   uc_abdomen (Spine1) écailles abdominales et porte-chargeurs ;
#   uc_arm_R / _L       épaulières à trois lames, insigne en chevron et « SHADOW UNIT » en relief, bandeau lumineux ;
#   uc_forearm_R / _L   canons d'avant-bras segmentés, manchette ;
#   uc_thigh_R / _L     cuissards, poche de cuisse et sangles ;
#   uc_shin_R / _L      genouillères et grèves segmentées ;
#   uc_carbon_{diff,nor,rough}.jpg  carbone sergé usé : rayures, éclats, salissures et zones mouillées (24 cm de côté).
import bpy, bmesh, math, os, sys, gzip, tempfile
import numpy as np
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from m04_assets import G, finish  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, '../../dist/assets/heroes'))
os.makedirs(OUT, exist_ok=True)

# Bind pose of the game's rig (relevé sur rlh-firefighter-data, voir tests).
BONES = {
    'Spine': (0, 1.135, .005), 'Spine1': (0, 1.262, .011), 'Spine2': (0, 1.407, .018), 'Neck': (0, 1.57, .026),
    'RightArm': (.173, 1.492, .015), 'RightForeArm': (.267, 1.258, .043), 'RightHand': (.322, 1.005, -.03),
    'RightUpLeg': (.105, .966, -.005), 'RightLeg': (.113, .55, -.025), 'RightFoot': (.14, .149, -.001),
}
def bone(name, side):
    """Right-side bone, mirrored for the left (x → -x)."""
    x, y, z = BONES[name]
    return Vector((x * side, y, z))

# ---------------------------------------------------------------- weathered carbon texture (numpy, periodic)
def periodic_noise(w, h, cx, cy, rng):
    g = rng.random((cy, cx)).astype(np.float32)
    ys, xs = np.linspace(0, cy, h, endpoint=False), np.linspace(0, cx, w, endpoint=False)
    y0, x0 = np.floor(ys).astype(int), np.floor(xs).astype(int); fy, fx = ys - y0, xs - x0
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    a = g[y0 % cy][:, x0 % cx]; b = g[y0 % cy][:, (x0 + 1) % cx]; c = g[(y0 + 1) % cy][:, x0 % cx]; d = g[(y0 + 1) % cy][:, (x0 + 1) % cx]
    top = a + (b - a) * fx[None, :]; bot = c + (d - c) * fx[None, :]
    return top + (bot - top) * fy[:, None]

def fbm(w, h, base, octaves, rng):
    out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0.0
    for o in range(octaves):
        out += amp * periodic_noise(w, h, max(1, int(base * 2 ** o)), max(1, int(base * 2 ** o)), rng); tot += amp; amp *= .5
    return out / tot

def carbon_textures():
    from PIL import Image, ImageDraw
    N = 1024; rng = np.random.default_rng(1717)
    yy, xx = np.mgrid[0:N, 0:N]
    # 2×2 twill: 64 tows across the 24 cm tile, each tow shaded like a fibre bundle.
    tow = N // 64; u = (xx // tow); v = (yy // tow); fu = (xx % tow) / tow; fv = (yy % tow) / tow
    over = ((u + v) // 2 % 2) == 0
    bundle = np.where(over, np.sin(np.pi * fu), np.sin(np.pi * fv)) ** .7
    sheen = np.where(over, .55 + .45 * np.sin(np.pi * fv), .55 + .45 * np.sin(np.pi * fu))
    weave = bundle * sheen
    grime = fbm(N, N, 4, 5, rng); patches = fbm(N, N, 3, 4, rng); speck = fbm(N, N, 64, 2, rng)
    # Scratches and chips: many short strokes, a few long gouges, edge-like scuffs.
    scr = Image.new('L', (N, N), 0); d = ImageDraw.Draw(scr)
    for i in range(900):
        x, y = rng.random(2) * N; ang = rng.normal(.4, .9); L = rng.gamma(2, 9)
        d.line([(x, y), (x + math.cos(ang) * L, y + math.sin(ang) * L)], fill=int(90 + 120 * rng.random()), width=1)
    for i in range(60):
        x, y = rng.random(2) * N; ang = rng.random() * math.pi; L = rng.gamma(3, 30)
        d.line([(x, y), (x + math.cos(ang) * L, y + math.sin(ang) * L)], fill=230, width=int(1 + 2 * rng.random()))
    for i in range(140):
        x, y = rng.random(2) * N; r = rng.gamma(1.5, 2.2)
        d.ellipse([x - r, y - r * .7, x + r, y + r * .7], fill=255)
    s = np.asarray(scr, np.float32) / 255
    s = np.maximum(s, np.roll(s, 1, 0) * .5)
    wet = np.clip((patches - .52) * 5, 0, 1)
    albedo = 16 + 18 * weave + 8 * speck - 9 * grime + 62 * s * (1 - .5 * wet)
    albedo = albedo * (1 - .25 * wet)
    rgb = np.stack([albedo * .98, albedo, albedo * 1.06], -1)
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'uc_carbon_diff.jpg'), quality=88)
    rough = 150 - 60 * sheen * bundle + 70 * s + 40 * grime - 110 * wet
    Image.fromarray(np.clip(rough, 25, 255).astype(np.uint8)).save(os.path.join(OUT, 'uc_carbon_rough.jpg'), quality=88)
    height = weave * 1.0 - s * 2.4 + grime * .8
    gx = np.roll(height, -1, 1) - np.roll(height, 1, 1); gy = np.roll(height, -1, 0) - np.roll(height, 1, 0)
    n = np.stack([-gx * .9, gy * .9, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).save(os.path.join(OUT, 'uc_carbon_nor.jpg'), quality=90)
    print('carbon textures')

# ---------------------------------------------------------------- reference body and lames
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tmp = os.path.join(tempfile.gettempdir(), 'shadow_armour_bind.obj')
    with gzip.open(os.path.join(HERE, 'ref/shadow_armour_bind.obj.gz')) as src, open(tmp, 'wb') as dst: dst.write(src.read())
    bpy.ops.wm.obj_import(filepath=tmp); body = bpy.context.selected_objects[0]; body.name = 'reference'
    bpy.context.view_layer.objects.active = body; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # The helmet is not a carrier: remove it so the gorget wraps the neck ring, not the visor.
    bm = bmesh.new(); bm.from_mesh(body.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 1.62], context='VERTS'); bm.to_mesh(body.data); bm.free()
    return body

class Frame:
    """Cylindrical frame around a limb: angle 0 = outward (lateral), +90° = front (-z), -90° = back."""
    def __init__(self, origin, tip, side):
        self.o = Vector(origin); self.u = (Vector(tip) - Vector(origin)).normalized()
        front = Vector((0, 0, -1)); w = front - self.u * front.dot(self.u); self.w = w.normalized()
        lat = Vector((side, 0, 0)); s = lat - self.u * lat.dot(self.u) - self.w * lat.dot(self.w); self.s = s.normalized()
    def at(self, a, h, r):
        return self.o + self.u * h + (self.s * math.cos(a) + self.w * math.sin(a)) * r

_TREE = {}
def tree(body):
    from mathutils.bvhtree import BVHTree
    if body.name not in _TREE:
        _TREE.clear(); _TREE[body.name] = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())
    return _TREE[body.name]

def envelope(body, frame, a, h, rmax):
    """Outermost armour surface within rmax along the ray from the limb axis (None when the ray finds nothing)."""
    t = tree(body); o = G(*(frame.o + frame.u * h)); d = (G(*frame.at(a, h, 1.0)) - o).normalized()
    best = None; start = o.copy(); travelled = 0.0
    for _ in range(24):
        hit, n, i, dist = t.ray_cast(start, d, rmax - travelled)
        if hit is None: break
        travelled += dist + 1e-4; best = travelled; start = hit + d * 1e-4
        if travelled >= rmax: break
    return best

def surface(frame, a0, a1, h0, h1, r=.3, nu=12, nv=4, taper=0.0, body=None, off=.01, rmax=.25, fallback=None):
    """Lame on the armour envelope: radius measured by rays from the axis, smoothed, then lifted by `off`."""
    rows = []
    for j in range(nv + 1):
        t = j / nv; row = []
        for i in range(nu + 1):
            k = i / nu; aa = a0 + (a1 - a0) * k; mid = (a0 + a1) / 2; aa = mid + (aa - mid) * (1 - taper * t)
            hh = h0 + (h1 - h0) * t; row.append([aa, hh, envelope(body, frame, aa, hh, rmax) if body else None])
        rows.append(row)
    found = [c[2] for row in rows for c in row if c[2] is not None]
    base = sorted(found)[len(found) // 2] if found else (fallback or r)
    R = [[c[2] if c[2] is not None else base for c in row] for row in rows]
    # Reject spikes (a ray slipping through a gap), then relax twice.
    R = [[max(base * .75, min(base * 1.35, v)) for v in row] for row in R]
    for _ in range(3):
        S = [row[:] for row in R]
        for j in range(len(R)):
            for i in range(len(R[0])):
                acc = R[j][i] * 2; n = 2
                for dj, di in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    jj, ii = j + dj, i + di
                    if 0 <= jj < len(R) and 0 <= ii < len(R[0]): acc += R[jj][ii]; n += 1
                S[j][i] = acc / n
        R = S
    bm = bmesh.new(); grid = []
    for j, row in enumerate(rows):
        grid.append([bm.verts.new(G(*frame.at(c[0], c[1], R[j][i] + off))) for i, c in enumerate(row)])
    for j in range(nv):
        for i in range(nu):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def shell(name, bm, mat, body, off, thick, bevel=.0025, smooth=True, outward_check=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    # Normals of the lame must face away from the limb axis before thickening outward.
    if outward_check is not None:
        c = G(*outward_check); bmm = bmesh.new(); bmm.from_mesh(me)
        flip = sum(1 for f in bmm.faces if (f.calc_center_median() - c).dot(f.normal) < 0) > len(bmm.faces) / 2
        if flip: bmesh.ops.reverse_faces(bmm, faces=bmm.faces)
        bmm.to_mesh(me); bmm.free()
    so = ob.modifiers.new('thick', 'SOLIDIFY'); so.thickness = thick; so.offset = 1; so.use_even_offset = False; so.use_rim = True
    if bevel:
        bv = ob.modifiers.new('chamfer', 'BEVEL'); bv.width = bevel; bv.segments = 1; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(35); bv.use_clamp_overlap = True
    bpy.context.view_layer.objects.active = ob
    for m in list(ob.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    m = bpy.data.materials.get(mat) or bpy.data.materials.new(mat); ob.data.materials.append(m)
    return ob

RMAX = {'torso': .27, 'neck': .17, 'arm': .19, 'forearm': .11, 'thigh': .15, 'shin': .13}

def lame(parts, frame, body, a0, a1, h0, h1, off, thick, mat='uc_carbon', r=.3, nu=12, nv=4, taper=0.0, bevel=.0025, rmax=None):
    rmax = rmax or getattr(frame, 'rmax', .25)
    parts.append(shell('lame', surface(frame, a0, a1, h0, h1, r, nu, nv, taper, body, off, rmax), mat, body, off, thick, bevel, outward_check=frame.o + frame.u * ((h0 + h1) / 2)))

def strip(parts, frame, body, a0, a1, h0, h1, off, mat='uc_glow', nu=10, rmax=None):
    """Thin raised line (lighting strip): one segment deep, lifted just above the lame it runs on."""
    rmax = rmax or getattr(frame, 'rmax', .25)
    parts.append(shell('strip', surface(frame, a0, a1, h0, h1, .3, nu, 1, 0.0, body, off, rmax), mat, body, off, .0016, 0, smooth=False, outward_check=frame.o + frame.u * ((h0 + h1) / 2)))

def surface_point(body, frame, a, h, extra=0.0):
    """Point of the armour envelope seen from the limb axis and its outward (radial) direction, in Blender coords."""
    r = envelope(body, frame, a, h, getattr(frame, 'rmax', .25)) or .12
    o = G(*(frame.o + frame.u * h)); d = (G(*frame.at(a, h, 1.0)) - o).normalized()
    return o + d * (r + extra), d

def boxmesh(parts, center, size, normal, up, mat, bevel=.004):
    """Bevelled box oriented by an outward normal (Blender coords): pouches, buckles, mag carriers."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    n = normal.normalized(); u = (up - n * up.dot(n)).normalized(); x = u.cross(n)
    for v in bm.verts: v.co = center + x * v.co.x + u * v.co.y + n * v.co.z
    me = bpy.data.meshes.new('box'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('box', me); bpy.context.scene.collection.objects.link(ob)
    if bevel:
        bv = ob.modifiers.new('b', 'BEVEL'); bv.width = bevel; bv.segments = 2; bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier='b')
    m = bpy.data.materials.get(mat) or bpy.data.materials.new(mat); ob.data.materials.append(m); parts.append(ob); return ob

def pouch(parts, center, normal, up, w, h, d):
    """Flapped pouch: body, flap, press stud."""
    n = normal.normalized(); u = (up - n * up.dot(n)).normalized()
    boxmesh(parts, center, (w, h, d), n, u, 'uc_pouch', .006)
    boxmesh(parts, center + u * (h * .32) + n * (d * .5 + .002), (w * 1.04, h * .42, .006), n, u, 'uc_pouch', .002)
    boxmesh(parts, center + u * (h * .16) + n * (d * .5 + .006), (.012, .012, .004), n, u, 'uc_metal', .001)

def emblem(parts, point, normal, up, scale=1.0, text=True):
    """Shadow Unit insignia: twin swept chevrons, then SHADOW / UNIT embossed below."""
    n = normal.normalized(); u = (up - n * up.dot(n)).normalized(); x = u.cross(n)
    def flat(points, mat, lift):
        bm = bmesh.new(); vs = [bm.verts.new(point + (x * px + u * py) * scale + n * lift) for px, py in points]
        f = bm.faces.new(vs); res = bmesh.ops.extrude_face_region(bm, geom=[f])
        for v in [e for e in res['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co += n * .0018
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new('emblem'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('emblem', me); bpy.context.scene.collection.objects.link(ob)
        m = bpy.data.materials.get(mat) or bpy.data.materials.new(mat); ob.data.materials.append(m); parts.append(ob)
    # Two chevrons swept like wings, pointing down (the key art's Shadow Unit mark).
    for s in (-1, 1):
        flat([(0, -.012), (s * .030, .010), (s * .036, .004), (s * .006, -.020)], 'uc_emblem', .0006)
        flat([(0, -.002), (s * .026, .018), (s * .031, .013), (s * .005, -.010)], 'uc_emblem', .0006)
    if not text: return
    for line, dy in (('SHADOW', -.034), ('UNIT', -.047)):
        bpy.ops.object.text_add(); t = bpy.context.active_object; t.data.body = line; t.data.align_x = 'CENTER'; t.data.size = .0115 * scale; t.data.extrude = .0008
        bpy.ops.object.convert(target='MESH'); me = t.data
        for v in me.vertices:
            p = Vector(v.co); v.co = point + x * p.x + u * (p.y + dy * scale) + n * (p.z + .0012)
        t.location = (0, 0, 0); t.rotation_euler = (0, 0, 0); t.scale = (1, 1, 1)
        me.materials.clear(); m = bpy.data.materials.get('uc_emblem') or bpy.data.materials.new('uc_emblem'); me.materials.append(m); parts.append(t)

def export(name, parts, ao=512, samples=24):
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); ob = bpy.context.view_layer.objects.active; ob.name = name
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(ob.data); bm.free()
    for p in ob.data.polygons: p.use_smooth = False
    ref = bpy.data.objects.get('reference')
    if ref: ref.hide_render = False  # the body occludes the inner faces of the plates in the baked AO
    finish(ob, name, ao, samples, OUT, ao_distance=.08, floor=False)
    # The runtime batches every piece per shared material (hero-ultimate-carbon.js): no per-piece occlusion map.
    aofile = os.path.join(OUT, name + '_ao.jpg')
    if os.path.exists(aofile): os.remove(aofile)

# ---------------------------------------------------------------- pieces
def chest():
    body = reset(); P = []
    f = Frame((0, 1.10, .02), (0, 1.60, .02), 1); f.rmax = RMAX['torso']
    F = math.pi / 2
    # Three split rows, the top one outermost: segmented cuirass.
    for side in (-1, 1):
        lo, hi = (F + .05, F + 1.02) if side > 0 else (F - 1.02, F - .05)
        lame(P, f, body, lo, hi, .262, .372, .017, .011)
        lo, hi = (F + .05, F + .92) if side > 0 else (F - .92, F - .05)
        lame(P, f, body, lo, hi, .195, .275, .013, .010)
        lo, hi = (F + .05, F + .80) if side > 0 else (F - .80, F - .05)
        lame(P, f, body, lo, hi, .135, .205, .010, .009)
        # Glowing slashes along the lower edge of the pectoral plate and the flank (pink GHJU, blue LYLU at runtime).
        a0, a1 = (F + .18, F + .80) if side > 0 else (F - .80, F - .18)
        strip(P, f, body, a0, a1, .268, .274, .0295)
        strip(P, f, body, (F + .86 if side > 0 else F - .90), (F + .90 if side > 0 else F - .86), .205, .268, .025)
    # Central keel between the halves.
    lame(P, f, body, F - .06, F + .06, .14, .372, .021, .008, mat='uc_edge', nu=2, nv=6)
    # Gorget: three overlapping rings around the neck.
    g = Frame((0, 1.46, .02), (0, 1.62, .02), 1); g.rmax = RMAX['neck']
    for k, (h0, h1, off) in enumerate(((.035, .075, .016), (.065, .100, .012), (.090, .118, .009))):
        lame(P, g, body, -math.pi * .95, math.pi * .95, h0, h1, off, .008, nu=24, nv=2)
    # Back plate in two rows (under the cloak).
    lame(P, f, body, -F - .78, -F + .78, .27, .37, .014, .010, nu=14)
    lame(P, f, body, -F - .70, -F + .70, .17, .275, .011, .010, nu=14)
    # Webbing straps from the shoulders to the waist, two chest pouches on them.
    for side in (-1, 1):
        a = F + side * .58
        lame(P, f, body, a - .07, a + .07, .10, .40, .033, .004, mat='uc_strap', nu=2, nv=10, bevel=0)
        pt, n = surface_point(body, f, a, .21, .048)
        pouch(P, pt, n, Vector((0, 0, 1)), .060, .075, .034)
    export('uc_chest', P)

def abdomen():
    body = reset(); P = []
    f = Frame((0, 1.05, .02), (0, 1.45, .02), 1); f.rmax = RMAX['torso']; F = math.pi / 2
    for side in (-1, 1):
        for k, (h0, h1, off) in enumerate(((.115, .160, .016), (.075, .120, .013), (.035, .080, .010))):
            lo, hi = (F + .04, F + .72) if side > 0 else (F - .72, F - .04)
            lame(P, f, body, lo, hi, h0, h1, off, .008, nu=10, nv=2)
    # Magazine carriers on the left of the stomach (key art).
    for k in range(3):
        pt, n = surface_point(body, f, F - .32 + k * .21, .03, .036)
        boxmesh(P, pt, (.040, .070, .026), n, Vector((0, 0, 1)), 'uc_pouch', .005)
        boxmesh(P, pt + Vector((0, 0, .028)) + n * .010, (.042, .020, .010), n, Vector((0, 0, 1)), 'uc_strap', .002)
    export('uc_abdomen', P)

def arm(side):
    body = reset(); P = []; tag = 'R' if side > 0 else 'L'
    f = Frame(bone('RightArm', side), bone('RightForeArm', side), side); f.rmax = RMAX['arm']
    # Three-lame pauldron: the cap is outermost and runs over the top of the shoulder (negative h = above the joint).
    lame(P, f, body, -1.55, 1.55, -.085, .055, .026, .013, nu=16, nv=5, taper=.15)
    lame(P, f, body, -1.40, 1.40, .040, .105, .020, .011, nu=14, nv=3)
    lame(P, f, body, -1.25, 1.25, .092, .150, .014, .010, nu=14, nv=3)
    # Lighting band across the second lame (LYLU's blue band, GHJU's pink one) and edge line on the cap.
    strip(P, f, body, -1.05, 1.05, .066, .080, .0335)
    strip(P, f, body, -1.45, -.95, .040, .048, .0405); strip(P, f, body, .95, 1.45, .040, .048, .0405)
    # Insignia on the outer face of the cap.
    pt, n = surface_point(body, f, 0, -.012, .040)
    emblem(P, pt, n, G(*(-f.u)) - G(0, 0, 0), scale=1.0)
    # Bicep plate under the pauldron.
    lame(P, f, body, -.9, 1.1, .150, .215, .009, .008, nu=10, nv=2)
    export('uc_arm_' + tag, P)

def forearm(side):
    body = reset(); P = []; tag = 'R' if side > 0 else 'L'
    f = Frame(bone('RightForeArm', side), bone('RightHand', side), side); f.rmax = RMAX['forearm']
    for k, (h0, h1, off) in enumerate(((.030, .095, .016), (.085, .155, .013), (.145, .215, .010))):
        lame(P, f, body, -1.55, 1.75, h0, h1, off, .009, nu=12, nv=2)
    strip(P, f, body, -.06, .06, .035, .205, .0275)
    lame(P, f, body, -math.pi, math.pi, .215, .245, .007, .007, mat='uc_edge', nu=20, nv=1)
    export('uc_forearm_' + tag, P)

def thigh(side):
    body = reset(); P = []; tag = 'R' if side > 0 else 'L'
    f = Frame(bone('RightUpLeg', side), bone('RightLeg', side), side); f.rmax = RMAX['thigh']
    lame(P, f, body, -.35, 1.95, .075, .205, .017, .010, nu=14, nv=3)
    lame(P, f, body, -.25, 1.85, .190, .310, .012, .010, nu=14, nv=3)
    strip(P, f, body, .55, .62, .085, .30, .029)
    # Drop-leg pouch on the outer thigh with its two straps.
    for h in (.165, .285):
        lame(P, f, body, -math.pi, math.pi, h, h + .018, .031, .003, mat='uc_strap', nu=24, nv=1, bevel=0)
    pt, n = surface_point(body, f, -.05, .235, .055)
    pouch(P, pt, n, G(*(-f.u)) - G(0, 0, 0), .085, .110, .045)
    export('uc_thigh_' + tag, P)

def shin(side):
    body = reset(); P = []; tag = 'R' if side > 0 else 'L'
    f = Frame(bone('RightLeg', side), bone('RightFoot', side), side); f.rmax = RMAX['shin']; F = math.pi / 2
    # Knee cap in two lames over the joint, then segmented greave.
    lame(P, f, body, F - 1.05, F + 1.05, -.055, .040, .020, .012, nu=10, nv=4, taper=.1)
    lame(P, f, body, F - .95, F + .95, .030, .075, .015, .010, nu=10, nv=2)
    for k, (h0, h1, off) in enumerate(((.085, .175, .014), (.165, .255, .012), (.245, .330, .010))):
        lame(P, f, body, F - .95, F + .95, h0, h1, off, .009, nu=10, nv=2)
    strip(P, f, body, F - .05, F + .05, .09, .32, .0245)
    export('uc_shin_' + tag, P)

PIECES = {'uc_chest': chest, 'uc_abdomen': abdomen,
          'uc_arm_R': lambda: arm(1), 'uc_arm_L': lambda: arm(-1),
          'uc_forearm_R': lambda: forearm(1), 'uc_forearm_L': lambda: forearm(-1),
          'uc_thigh_R': lambda: thigh(1), 'uc_thigh_L': lambda: thigh(-1),
          'uc_shin_R': lambda: shin(1), 'uc_shin_L': lambda: shin(-1)}

if __name__ == '__main__':
    only = os.environ.get('ONLY')
    if not only or only == 'textures': carbon_textures()
    for name, fn in PIECES.items():
        if only and only not in (name, 'all') and not name.startswith(only): continue
        fn()
