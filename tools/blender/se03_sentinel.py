"""SE-03 SENTINEL : unité lourde de suppression d'ORDRE, d'après la planche « SENTINELLE_S-03 » (4,40 m).

Usage : python tools/blender/se03_sentinel.py  (bpy en module)  ->  dist/assets/enemies/se03-sentinel.glb

Silhouette : torse hexagonal à plaque frontale « SE-03 » + logo, tête à optique centrale (bleu repos / rouge attaque),
deux pods lance-missiles 2 x 2 tubes sur les épaules, deux blocs-canons à double tube, jambes à vérins chromés,
pieds chenillés (24 patins animés, galets, poulies), module dorsal lumineux (point faible), usure du métal.
Squelette rigide (nœuds) et 6 clips : Idle, Move_Tracked, Fire_Cannons, Fire_Missiles, Hit, Shutdown.
Repère de travail = repère du jeu : x latéral, y haut, z avant (le visuel est tourné de pi dans le jeu).
"""
import bpy, bmesh, math, pathlib, sys, tempfile
import numpy as np
from mathutils import Vector, Matrix, Euler

REPO = pathlib.Path(__file__).resolve().parents[2]
OUT = REPO / 'dist/assets/enemies/se03-sentinel.glb'
FPS = 30
rng = np.random.default_rng(303)

# ---------------------------------------------------------------- scène vide
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = FPS

def B(p):
    """Repère du jeu (x, y haut, z avant) -> Blender (x, -z, y) : l'exporteur glTF refait (x, y, z)."""
    return Vector((p[0], -p[2], p[1]))

# ---------------------------------------------------------------- textures (numpy)
TEX = pathlib.Path(tempfile.mkdtemp(prefix='se03-'))

def periodic_noise(n, scale, seed):
    r = np.random.default_rng(seed)
    f = np.fft.fft2(r.standard_normal((n, n)))
    k = np.fft.fftfreq(n)[:, None] ** 2 + np.fft.fftfreq(n)[None, :] ** 2
    f *= np.exp(-k * (n / scale) ** 2)
    a = np.real(np.fft.ifft2(f))
    return (a - a.mean()) / (a.std() + 1e-9)

def scratches(n, count, seed, length=(20, 160)):
    r = np.random.default_rng(seed)
    img = np.zeros((n, n), np.float32)
    for _ in range(count):
        x, y = r.uniform(0, n, 2); ang = r.uniform(0, math.pi); L = r.uniform(*length)
        # rayures surtout dans deux directions (manutention, frottement de chenille)
        if r.random() < .6: ang = r.choice([.15, 1.42]) + r.normal(0, .12)
        steps = int(L); w = r.uniform(.4, 1.0)
        xs = (x + np.cos(ang) * np.arange(steps)).astype(int) % n
        ys = (y + np.sin(ang) * np.arange(steps)).astype(int) % n
        img[ys, xs] = np.maximum(img[ys, xs], w)
    return img

def save_rgb(arr, name, quality=90):
    from PIL import Image
    p = TEX / name
    Image.fromarray(np.clip(arr * 255, 0, 255).astype(np.uint8)).save(p, quality=quality)
    return p

def make_textures(n=1024):
    big = periodic_noise(n, 9, 1); mid = periodic_noise(n, 40, 2); fine = periodic_noise(n, 180, 3)
    grime = np.clip(periodic_noise(n, 14, 4) * .6 + .1, 0, 1) ** 1.6
    rust = np.clip(periodic_noise(n, 70, 5) - 1.9, 0, 1) * 1.6
    scr = scratches(n, 900, 6); scr_big = scratches(n, 90, 7, (120, 420))
    chips = np.clip(periodic_noise(n, 110, 8) - 2.0, 0, 1) * 3
    lum = .60 + .035 * big + .022 * mid + .010 * fine
    lum = lum * (1 - .22 * grime) + .20 * scr + .10 * scr_big - .10 * chips
    albedo = np.stack([lum, lum * 1.005, lum * 1.02], -1)
    rust_c = np.array([.33, .19, .11])
    albedo = albedo * (1 - rust[..., None]) + rust_c * rust[..., None]
    albedo = np.clip(albedo, 0, 1)
    rough = np.clip(.52 + .18 * grime + .05 * fine - .25 * scr - .10 * scr_big + .25 * rust, .18, .95)
    metal = np.clip(.66 - .45 * rust - .15 * grime, 0, 1)
    orm = np.stack([np.clip(1 - .35 * chips, 0, 1), rough, metal], -1)
    height = .18 * mid + .05 * fine - 1.4 * scr - .7 * scr_big - .25 * chips
    gy, gx = np.gradient(height)
    nrm = np.stack([-gx * 1.2, -gy * 1.2, np.ones_like(gx)], -1)
    nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
    paths = dict(albedo=save_rgb(albedo, 'se03_albedo.jpg', 88), orm=save_rgb(orm, 'se03_orm.jpg', 88),
                 normal=save_rgb(nrm * .5 + .5, 'se03_normal.jpg', 92))
    # Bandes de danger jaune / noir usées (avant des chenilles).
    m = 256; yy, xx = np.mgrid[0:m // 4, 0:m]
    band = ((xx + yy) // 16) % 2 == 0
    col = np.where(band[..., None], np.array([.86, .66, .08]), np.array([.05, .05, .05]))
    wear = np.clip(periodic_noise(m, 20, 9)[:m // 4] - 1.2, 0, 1)
    col = col * (1 - wear[..., None]) + np.array([.42, .42, .42]) * wear[..., None]
    paths['hazard'] = save_rgb(col, 'se03_hazard.jpg', 88)
    return paths

T = make_textures()

def image(path):
    img = bpy.data.images.load(str(path)); img.pack(); return img

IMG = {k: image(v) for k, v in T.items()}
IMG['orm'].colorspace_settings.name = 'Non-Color'
IMG['normal'].colorspace_settings.name = 'Non-Color'

# ---------------------------------------------------------------- matériaux
MATS = {}

def material(name, color, metal=.85, rough=.5, textured=True, emission=None, strength=0.0, tex='albedo'):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Metallic'].default_value = metal; bsdf.inputs['Roughness'].default_value = rough
    if textured:
        uv_tex = nt.nodes.new('ShaderNodeTexImage'); uv_tex.image = IMG[tex]
        mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        nt.links.new(uv_tex.outputs['Color'], mix.inputs['A']); mix.inputs['B'].default_value = (*color, 1)
        nt.links.new(mix.outputs['Result'], bsdf.inputs['Base Color'])
        if tex == 'albedo':
            orm = nt.nodes.new('ShaderNodeTexImage'); orm.image = IMG['orm']
            sep = nt.nodes.new('ShaderNodeSeparateColor')
            nt.links.new(orm.outputs['Color'], sep.inputs['Color'])
            nt.links.new(sep.outputs['Green'], bsdf.inputs['Roughness'])
            nt.links.new(sep.outputs['Blue'], bsdf.inputs['Metallic'])
            nm = nt.nodes.new('ShaderNodeTexImage'); nm.image = IMG['normal']
            nmap = nt.nodes.new('ShaderNodeNormalMap'); nmap.inputs['Strength'].default_value = .6
            nt.links.new(nm.outputs['Color'], nmap.inputs['Color']); nt.links.new(nmap.outputs['Normal'], bsdf.inputs['Normal'])
    else:
        bsdf.inputs['Base Color'].default_value = (*color, 1)
    if emission:
        bsdf.inputs['Emission Color'].default_value = (*emission, 1)
        bsdf.inputs['Emission Strength'].default_value = strength
    MATS[name] = m
    return m

def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)

material('SE03_Armure', srgb('#d6d6d2'))                    # tôle grise usée, rayée
material('SE03_ArmureSombre', srgb('#8a8c90'), rough=.55)    # sous-couches, cadres
material('SE03_Meca', srgb('#5d6066'), metal=.9, rough=.45)   # articulations, carters
material('SE03_Chrome', srgb('#d7dade'), metal=1, rough=.16, textured=False)
material('SE03_Noir', srgb('#141518'), metal=.3, rough=.8, textured=False)
material('SE03_Chenille', srgb('#5a5b5d'), metal=.9, rough=.62)
material('SE03_Canon', srgb('#55575b'), metal=.95, rough=.38)
material('SE03_Peinture', srgb('#ebe6dc'), metal=0, rough=.72, textured=False)
material('SE03_Danger', (1, 1, 1), metal=.2, rough=.7, tex='hazard')
material('SE03_Rouge', srgb('#2a0508'), metal=0, rough=.4, textured=False, emission=(1.0, .012, .10), strength=2.1)
material('SE03_Dorsal', srgb('#2a0d04'), metal=0, rough=.4, textured=False, emission=(1.0, .16, .03), strength=2.0)
# L'optique : le jeu recolore ce matériau (bleu en veille, ambre en recherche, rouge à l'attaque).
material('SE03_Optique', srgb('#06213a'), metal=0, rough=.15, textured=False, emission=(.02, .30, 1.0), strength=1.6)
material('SE03_Verre', srgb('#0b1218'), metal=.2, rough=.08, textured=False)

# ---------------------------------------------------------------- géométrie
PARTS = {}      # nom de pièce -> liste d'objets à fusionner

def finish(obj, part, mat):
    if obj.data.materials: obj.data.materials[0] = MATS[mat]
    else: obj.data.materials.append(MATS[mat])
    PARTS.setdefault(part, []).append(obj)
    return obj

def bm_to_obj(bm, name):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); return o

def place(o, loc, rot=(0, 0, 0)):
    """loc et rot (degrés, autour des axes du jeu x, y, z) dans le repère du jeu."""
    rx, ry, rz = (math.radians(a) for a in rot)
    # axes jeu -> Blender : x->x, y->z, z->-y
    o.rotation_mode = 'XYZ'
    m = Matrix.Translation(B(loc)) @ (Matrix.Rotation(rz, 4, Vector((0, -1, 0))) @ Matrix.Rotation(ry, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X'))
    o.matrix_world = m
    return o

def plate(part, mat, size, loc, rot=(0, 0, 0), bevel=.035, panel=0.0, rivets=0, name='plaque'):
    """Bloc d'armure chanfreiné (facettes de la planche), rainure de panneau et rivets sur la face avant."""
    w, h, d = size
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)        # Blender : x, y(-avant), z(haut)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, w * .3, h * .3, d * .3), segments=1, affect='EDGES', profile=.5)
    if panel > 0:
        big = [f for f in bm.faces if f.calc_area() > panel]
        if big:
            res = bmesh.ops.inset_individual(bm, faces=big, thickness=min(w, h, d) * .07, depth=-.006)
    o = bm_to_obj(bm, name)
    place(o, loc, rot)
    finish(o, part, mat)
    if rivets:
        for sx in (-1, 1):
            for i in range(rivets):
                t = (i + .5) / rivets
                rivet(part, o, (sx * (w / 2 - .045), -h / 2 + .05 + t * (h - .1), d / 2 + .004))
    return o

def rivet(part, parent, local):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.013, radius2=.009, depth=.012)
    o = bm_to_obj(bm, 'rivet')
    # rivet orienté vers +z (jeu) = -y Blender
    o.matrix_world = parent.matrix_world @ Matrix.Translation(B(local)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    finish(o, part, 'SE03_Meca')

def prism(part, mat, pts, z0, z1, loc=(0, 0, 0), rot=(0, 0, 0), bevel=.03, name='prisme'):
    """Polygone (x, y du jeu) extrudé de z0 à z1 (avant), arêtes chanfreinées."""
    bm = bmesh.new()
    vs = [bm.verts.new((x, -z0, y)) for x, y in pts]
    f = bm.faces.new(vs)
    if f.normal.y < 0: f.normal_flip()
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    top = [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, -(z1 - z0), 0), verts=top)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=1, affect='EDGES', profile=.5)
    o = bm_to_obj(bm, name); place(o, loc, rot); return finish(o, part, mat)

def cyl(part, mat, r, length, loc, axis='z', rot=(0, 0, 0), seg=20, r2=None, bevel=.0, name='cyl'):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=length)
    if bevel: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if not e.is_wire and abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6], offset=bevel, segments=1, affect='EDGES')
    o = bm_to_obj(bm, name)
    # cône Blender le long de z Blender (= y jeu). Ramène l'axe voulu.
    base = {'y': Matrix.Identity(4), 'z': Matrix.Rotation(math.pi / 2, 4, 'X'), 'x': Matrix.Rotation(math.pi / 2, 4, 'Y')}[axis]
    place(o, loc, rot); o.matrix_world = o.matrix_world @ base
    return finish(o, part, mat)

def rod(part, mat, a, b, r, seg=14, name='vérin'):
    a, b = B(a), B(b); d = b - a
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length)
    o = bm_to_obj(bm, name)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    o.matrix_world = Matrix.Translation((a + b) / 2) @ q.to_matrix().to_4x4()
    return finish(o, part, mat)

def piston(part, a, b, r=.045):
    """Vérin hydraulique : corps sombre + tige chrome + bagues."""
    a, b = Vector(a), Vector(b); m = a.lerp(b, .55)
    rod(part, 'SE03_Meca', tuple(a), tuple(m), r * 1.35)
    rod(part, 'SE03_Chrome', tuple(m), tuple(b), r * .72)
    for p in (a, b):
        cyl(part, 'SE03_Meca', r * 1.5, r * 1.6, tuple(p), axis='x', seg=12)

def text_mesh(part, txt, loc, height, rot=(0, 0, 0), mat='SE03_Peinture', font='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf', depth=.004):
    cu = bpy.data.curves.new('txt', 'FONT'); cu.body = txt
    try: cu.font = bpy.data.fonts.load(font)
    except Exception: pass
    cu.size = height; cu.extrude = depth; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = 1.06
    o = bpy.data.objects.new('txt', cu); scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.convert(target='MESH'); o.select_set(False)
    # le texte est dans le plan XY de Blender, face +Z : on le relève face à l'avant (-Y Blender).
    o.matrix_world = Matrix.Identity(4)
    place(o, loc, rot); o.matrix_world = o.matrix_world @ Matrix.Rotation(math.pi / 2, 4, 'X')
    return finish(o, part, mat)

def logo(part, loc, size, rot=(0, 0, 0)):
    """Emblème d'ORDRE (planche) : bandeau ailé à encoche, deux crochets obliques, pointe centrale."""
    U = lambda pts: [((x - .5) * size, (.43 - y) * size) for x, y in pts]
    pieces = [
        [(0, 0), (.42, 0), (.5, .07), (.58, 0), (1, 0), (.9, .13), (.58, .13), (.5, .21), (.42, .13), (.1, .13)],
        [(.13, .19), (.40, .19), (.37, .28), (.27, .28), (.42, .66), (.39, .76)],
        [(.87, .19), (.60, .19), (.63, .28), (.73, .28), (.58, .66), (.61, .76)],
        [(.45, .27), (.55, .27), (.55, .70), (.5, .86), (.45, .70)],
    ]
    for p in pieces:
        pts = U(p)
        if len(pts) > 3:
            area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
            if area < 0: pts = pts[::-1]
        prism(part, 'SE03_Peinture', pts, 0, .004, loc=loc, rot=rot, bevel=0, name='logo')

def glow(part, size, loc, rot=(0, 0, 0), mat='SE03_Rouge'):
    """Fente lumineuse : cadre sombre en retrait + barre émissive."""
    w, h, d = size
    plate(part, 'SE03_Noir', (w + .03, h + .03, d), loc, rot, bevel=.006, name='fente')
    o = plate(part, mat, (w, h, d + .01), loc, rot, bevel=.004, name='lueur')
    return o

# ================================================================ PIÈCES
L, R = -1, 1
SIDES = (L, R)

# ---- Pieds chenillés -------------------------------------------------
# Proportions relevées sur la planche (4,40 m) : chenille 1,7 m de long, 0,78 m de haut, bloc-canon plus massif que la cuisse.
TRACK_X = .64; TRACK_W = .60; LINK_T = .05; Y0 = .045; A = .50
# Poulies et galets : rotations bouclées sur un nombre entier de rayons (6) pendant Move_Tracked.
CLIP_MOVE = 1.6; SLOTS = 18; LINKS = 26
r_path = .25
for _ in range(8):
    P = 4 * A + 2 * math.pi * r_path; pitch = P / LINKS; dist = SLOTS * pitch
    r_idler = dist / (12 * math.pi / 3); r_road = dist / (21 * math.pi / 3)
    r_path = r_idler + .045
P = 4 * A + 2 * math.pi * r_path; pitch = P / LINKS; dist = SLOTS * pitch
YC = Y0 + r_path                     # centre des poulies
TOP = Y0 + 2 * r_path

def loop_point(s):
    """Point du circuit de chenille (z, y) et angle de la tangente, s en mètres."""
    s %= P
    seg = [2 * A, math.pi * r_path, 2 * A, math.pi * r_path]
    # 0 : brin bas de l'avant vers l'arrière ; 1 : demi-tour arrière ; 2 : brin haut vers l'avant ; 3 : demi-tour avant
    if s < seg[0]: return (A - s, Y0, math.pi)
    s -= seg[0]
    if s < seg[1]:
        a = s / r_path; return (-A - r_path * math.sin(a), YC - r_path * math.cos(a), math.pi + a)
    s -= seg[1]
    if s < seg[2]: return (-A + s, TOP, 2 * math.pi)
    s -= seg[2]
    a = s / r_path; return (A + r_path * math.sin(a), YC + r_path * math.cos(a), 2 * math.pi + a)

def build_foot(side):
    part = f'Foot_{"L" if side < 0 else "R"}'
    x = side * TRACK_X
    # Carter supérieur, jupes latérales, nez incliné à bandes de danger, poupe.
    plate(part, 'SE03_Armure', (.72, .26, 1.30), (x, TOP + .15, -.04), bevel=.06, panel=.14, rivets=4, name='carter')
    plate(part, 'SE03_ArmureSombre', (.64, .10, 1.50), (x, TOP + .02, -.03), bevel=.03, name='longeron')
    for sx in (-1, 1):
        plate(part, 'SE03_Armure', (.05, .30, 1.10), (x + sx * (TRACK_W / 2 + .05), YC + .10, -.04), bevel=.02, panel=.06, rivets=2, name='jupe')
    plate(part, 'SE03_Armure', (.72, .26, .40), (x, TOP + .06, .74), rot=(42, 0, 0), bevel=.04, name='nez')
    prism(part, 'SE03_Danger', [(-.31, -.075), (.31, -.075), (.31, .075), (-.31, .075)], 0, .008, loc=(x, TOP + .10, .835), rot=(-48, 0, 0), bevel=0, name='danger')
    plate(part, 'SE03_Armure', (.70, .22, .30), (x, TOP + .05, -.80), rot=(-36, 0, 0), bevel=.04, name='poupe')
    prism(part, 'SE03_Danger', [(-.30, -.05), (.30, -.05), (.30, .05), (-.30, .05)], 0, .008, loc=(x, TOP + .08, -.90), rot=(-36 + 180, 0, 0), bevel=0, name='danger arrière')
    # Cheville : bloc d'appui, rotule et flasques.
    plate(part, 'SE03_Meca', (.42, .22, .52), (x, TOP + .36, 0), bevel=.05, name='cheville')
    cyl(part, 'SE03_Meca', .15, .50, (x, TOP + .42, 0), axis='x', seg=24, name='rotule')
    for sx in (-1, 1):
        cyl(part, 'SE03_ArmureSombre', .10, .035, (x + sx * .27, TOP + .42, 0), axis='x', seg=20)

def wheel(name, part, r, width, center, spokes=6):
    """Galet / poulie : jante, moyeu, rayons (symétrie d'ordre 6 pour boucler l'animation)."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=28, radius1=r, radius2=r, depth=width)
    bmesh.ops.bevel(bm, geom=[e for e in bm.edges if len(e.link_faces) == 2 and abs(e.link_faces[0].normal.z) != abs(e.link_faces[1].normal.z)], offset=.012, segments=1, affect='EDGES')
    o = bm_to_obj(bm, name)
    o.data.materials.append(MATS['SE03_ArmureSombre'])
    hub = bmesh.new(); bmesh.ops.create_cone(hub, cap_ends=True, segments=14, radius1=r * .36, radius2=r * .36, depth=width + .03)
    for i in range(spokes):
        a = (i + .5) * 2 * math.pi / spokes
        g = bmesh.ops.create_cone(hub, cap_ends=True, segments=10, radius1=r * .15, radius2=r * .15, depth=width + .02)['verts']
        bmesh.ops.translate(hub, vec=(math.cos(a) * r * .62, math.sin(a) * r * .62, 0), verts=g)
    for i in range(spokes):
        a = i * 2 * math.pi / spokes
        g = bmesh.ops.create_cone(hub, cap_ends=True, segments=6, radius1=r * .05, radius2=r * .05, depth=width + .04)['verts']
        bmesh.ops.translate(hub, vec=(math.cos(a) * r * .26, math.sin(a) * r * .26, 0), verts=g)
    hm = bpy.data.meshes.new(name + '_moyeu'); hub.to_mesh(hm); hub.free()
    bm = bmesh.new(); bm.from_mesh(o.data); n0 = len(bm.faces)
    bm.from_mesh(hm)
    for i, f in enumerate(bm.faces): f.material_index = 0 if i < n0 else 1
    bm.to_mesh(o.data); bm.free(); bpy.data.meshes.remove(hm)
    o.data.materials.append(MATS['SE03_Meca'])
    o.rotation_mode = 'XYZ'
    o.matrix_world = Matrix.Translation(B(center)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    return o

LINK_MESH = None
def link_mesh():
    global LINK_MESH
    if LINK_MESH: return LINK_MESH
    bm = bmesh.new()
    g = bmesh.ops.create_cube(bm, size=1)['verts']
    bmesh.ops.scale(bm, vec=(TRACK_W, pitch * .88, LINK_T), verts=g)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=.009, segments=1, affect='EDGES')
    for dx in (-.15, .15):                                # deux crampons décalés (planche : patins à blocs)
        g2 = bmesh.ops.create_cube(bm, size=1)['verts']
        bmesh.ops.scale(bm, vec=(TRACK_W * .40, .034, .036), verts=g2)
        bmesh.ops.translate(bm, vec=(dx, 0, -LINK_T / 2 - .016), verts=g2)
    for sx in (-1, 1):                                    # guides intérieurs
        g3 = bmesh.ops.create_cube(bm, size=1)['verts']
        bmesh.ops.scale(bm, vec=(.03, pitch * .45, .05), verts=g3)
        bmesh.ops.translate(bm, vec=(sx * .08, 0, LINK_T / 2 + .022), verts=g3)
    for sx in (-1, 1):                                    # axes d'articulation
        g4 = bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=.014, radius2=.014, depth=.03)['verts']
        bmesh.ops.rotate(bm, verts=g4, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, 'Y'))
        bmesh.ops.translate(bm, vec=(sx * (TRACK_W / 2 + .01), pitch * .4, 0), verts=g4)
    me = bpy.data.meshes.new('patin'); bm.to_mesh(me); bm.free()
    me.materials.append(MATS['SE03_Chenille'])
    LINK_MESH = me
    return me

def link_matrix(x, s):
    z, y, ang = loop_point(s)
    return Matrix.Translation(B((x, y, z))) @ Matrix.Rotation(-(ang - math.pi), 4, 'X')

FOOT_NODES = {}
def build_track(side):
    x = side * TRACK_X; tag = 'L' if side < 0 else 'R'
    wheels, links = [], []
    for zc in (A, -A):
        w = wheel(f'Poulie_{tag}{"Av" if zc > 0 else "Ar"}', None, r_idler, TRACK_W * .72, (x, YC, zc))
        wheels.append((w, r_idler))
    for zc in (-.17, .17):
        w = wheel(f'Galet_{tag}{"Ar" if zc < 0 else "Av"}', None, r_road, TRACK_W * .80, (x, Y0 + LINK_T / 2 + r_road, zc))
        wheels.append((w, r_road))
    for i in range(LINKS):
        o = bpy.data.objects.new(f'Patin_{tag}{i:02d}', link_mesh()); scene.collection.objects.link(o)
        o.rotation_mode = 'XYZ'; o.matrix_world = link_matrix(x, i * pitch)
        links.append(o)
    FOOT_NODES[tag] = (wheels, links)

# ---- Jambes ----------------------------------------------------------
ANKLE_Y = TOP + .42
def build_leg(side):
    tag = 'L' if side < 0 else 'R'; x = side * .64
    sh = f'Shin_{tag}'
    cyl(sh, 'SE03_Meca', .13, .62, (x, 1.22, -.02), axis='y', seg=20, name='fût')
    plate(sh, 'SE03_Armure', (.56, .66, .22), (x, 1.24, .22), rot=(-8, 0, 0), bevel=.06, panel=.07, rivets=3, name='grève')
    for sx in (-1, 1):
        plate(sh, 'SE03_ArmureSombre', (.10, .52, .34), (x + sx * .25, 1.22, .02), rot=(0, 0, sx * 6), bevel=.02, name='flanc')
        piston(sh, (x + sx * .15, ANKLE_Y + .06, -.18), (x + sx * .15, 1.48, -.13), .042)
    plate(sh, 'SE03_Armure', (.36, .34, .22), (x, 1.10, -.24), bevel=.04, name='mollet')
    cyl(sh, 'SE03_Meca', .18, .48, (x, 1.54, .02), axis='x', seg=24, name='genou')
    plate(sh, 'SE03_Armure', (.54, .48, .32), (x, 1.62, .27), rot=(-18, 0, 0), bevel=.08, panel=.06, name='genouillère')
    th = f'Thigh_{tag}'
    cyl(th, 'SE03_Meca', .15, .70, (x, 2.02, 0), axis='y', seg=20, name='fémur')
    plate(th, 'SE03_Armure', (.64, .74, .36), (x, 2.04, .19), rot=(6, 0, 0), bevel=.07, panel=.08, rivets=3, name='cuissard')
    plate(th, 'SE03_Armure', (.22, .72, .62), (x + side * .33, 2.02, 0), rot=(0, 0, side * -4), bevel=.05, panel=.06, name='cuissard latéral')
    plate(th, 'SE03_ArmureSombre', (.48, .50, .22), (x, 2.0, -.24), bevel=.03, name='arrière cuisse')
    piston(th, (x - side * .18, 1.74, -.16), (x - side * .16, 2.30, -.12), .042)
    text_mesh(th, '03', (x + side * .446, 2.08, 0), .12, rot=(0, side * 90, 0))
    cyl(th, 'SE03_Meca', .20, .40, (x, 2.42, 0), axis='x', seg=24, name='hanche')

# ---- Bassin et torse -------------------------------------------------
def build_hips():
    p = 'Hips'
    plate(p, 'SE03_Meca', (1.04, .40, .70), (0, 2.50, -.02), bevel=.06, name='bassin')
    plate(p, 'SE03_Armure', (.62, .34, .18), (0, 2.46, .37), rot=(10, 0, 0), bevel=.05, panel=.05, rivets=2, name='braconnière')
    for s in SIDES:
        plate(p, 'SE03_Armure', (.18, .40, .56), (s * .60, 2.52, 0), rot=(0, 0, s * -10), bevel=.04, panel=.04, name='tassette')
    plate(p, 'SE03_ArmureSombre', (.76, .32, .20), (0, 2.50, -.40), bevel=.03, name='rein')
    for i in range(4):
        cyl(p, 'SE03_Meca' if i % 2 else 'SE03_Noir', .38 - .02 * (i % 2), .055, (0, 2.71 + i * .05, 0), axis='y', seg=28, name='soufflet')

def build_torso():
    p = 'Torso'
    hexa = [(-.86, 2.80), (.86, 2.80), (1.0, 3.12), (.97, 3.72), (.66, 4.04), (-.66, 4.04), (-.97, 3.72), (-1.0, 3.12)]
    prism(p, 'SE03_ArmureSombre', hexa, -.62, .40, bevel=.06, name='caisson')
    shield = [(-.78, 3.14), (-.52, 2.86), (0, 2.76), (.52, 2.86), (.78, 3.14), (.75, 3.66), (.50, 3.88), (.25, 3.92), (.17, 3.78),
              (-.17, 3.78), (-.25, 3.92), (-.50, 3.88), (-.75, 3.66)]
    prism(p, 'SE03_Armure', shield, .40, .60, bevel=.035, name='plastron')
    for s in SIDES:
        plate(p, 'SE03_Armure', (.32, .80, .44), (s * .88, 3.36, .22), rot=(0, s * 28, s * 4), bevel=.05, panel=.07, rivets=3, name='flanc')
        plate(p, 'SE03_Armure', (.54, .22, .56), (s * .50, 4.06, .02), rot=(0, 0, s * -14), bevel=.05, panel=.06, name='col')
        plate(p, 'SE03_ArmureSombre', (.40, .30, .40), (s * .70, 2.92, .10), bevel=.03, name='aine')
    text_mesh(p, 'SE-03', (0, 3.50, .604), .27)
    logo(p, (0, 3.08, .604), .42)
    for s in SIDES:
        glow(p, (.34, .05, .05), (s * .58, 3.00, .52), rot=(0, 0, s * 34))
        glow(p, (.20, .04, .05), (s * .70, 2.92, .48), rot=(0, 0, s * 34))
    # Module dorsal : coffre, noyau lumineux (point faible), ailettes
    plate(p, 'SE03_Armure', (1.15, 1.00, .42), (0, 3.38, -.82), bevel=.06, panel=.09, rivets=3, name='module dorsal')
    glow(p, (.16, .62, .05), (0, 3.38, -1.04), mat='SE03_Dorsal')
    for s in SIDES:
        plate(p, 'SE03_Meca', (.08, .70, .10), (s * .14, 3.38, -1.05), bevel=.015, name='cadre noyau')
        for i in range(5):
            plate(p, 'SE03_ArmureSombre', (.22, .04, .12), (s * .42, 3.08 + i * .13, -1.04), bevel=.008, name='ailette')
        plate(p, 'SE03_Meca', (.26, .28, .32), (s * 1.00, 3.92, -.14), bevel=.04, name='mât')

def build_head():
    p = 'Head'
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=1)
    bmesh.ops.scale(bm, vec=(.33, .31, .30), verts=bm.verts)
    o = bm_to_obj(bm, 'casque'); place(o, (0, 3.98, .20)); finish(o, p, 'SE03_Armure')
    for poly in o.data.polygons: poly.use_smooth = True
    plate(p, 'SE03_Armure', (.58, .12, .34), (0, 4.18, .26), rot=(14, 0, 0), bevel=.04, name='front')
    for s in SIDES:
        plate(p, 'SE03_Armure', (.11, .30, .38), (s * .31, 3.96, .20), rot=(0, s * 14, 0), bevel=.03, name='joue')
        plate(p, 'SE03_ArmureSombre', (.09, .14, .18), (s * .31, 3.82, .32), bevel=.02, name='mentonnière')
    plate(p, 'SE03_ArmureSombre', (.48, .16, .32), (0, 3.78, .16), bevel=.03, name='menton')
    cyl(p, 'SE03_Meca', .145, .12, (0, 3.98, .46), axis='z', seg=32, name='bague')
    cyl(p, 'SE03_Noir', .115, .03, (0, 3.98, .525), axis='z', seg=32, name='anneau')
    cyl(p, 'SE03_Optique', .088, .03, (0, 3.98, .535), axis='z', seg=32, name='optique')
    cyl(p, 'SE03_Verre', .032, .012, (0, 3.98, .552), axis='z', seg=16, name='pupille')
    glow(p, (.13, .028, .02), (.22, 4.10, .40), rot=(0, 28, 0))
    rod(p, 'SE03_Meca', (.18, 4.16, -.02), (.19, 4.62, -.06), .013, seg=8, name='antenne')
    cyl(p, 'SE03_Meca', .035, .09, (.18, 4.18, -.02), axis='y', seg=10)

# ---- Épaules, bras, canons ------------------------------------------
def build_arm(side):
    tag = 'L' if side < 0 else 'R'
    sh = f'Shoulder_{tag}'; x = side * 1.30
    cyl(sh, 'SE03_Meca', .22, .44, (side * 1.06, 3.52, 0), axis='x', seg=26, name='rotule épaule')
    plate(sh, 'SE03_Armure', (.74, .92, 1.00), (x, 3.56, .0), rot=(0, 0, side * -8), bevel=.09, panel=.14, rivets=4, name='spalière')
    plate(sh, 'SE03_Armure', (.66, .20, .92), (x + side * .04, 4.00, -.02), rot=(0, 0, side * -16), bevel=.05, panel=.08, name='spalière haute')
    plate(sh, 'SE03_ArmureSombre', (.70, .16, .94), (x + side * .06, 3.10, 0), rot=(0, 0, side * 10), bevel=.04, name='spalière basse')
    glow(sh, (.045, .30, .04), (x + side * .14, 3.56, .51))
    glow(sh, (.045, .18, .04), (x + side * .01, 3.54, .51))
    cyl(sh, 'SE03_Meca', .13, .56, (side * 1.40, 3.06, .02), axis='y', seg=20, name='humérus')
    plate(sh, 'SE03_Armure', (.22, .50, .42), (side * 1.58, 3.02, 0), bevel=.04, panel=.05, name='brassard')
    piston(sh, (side * 1.30, 3.24, .18), (side * 1.38, 2.86, .22), .042)
    piston(sh, (side * 1.32, 3.24, -.18), (side * 1.40, 2.86, -.16), .036)
    fa = f'Forearm_{tag}'; ex = side * 1.42
    cyl(fa, 'SE03_Meca', .17, .44, (ex, 2.82, .04), axis='x', seg=24, name='coude')
    plate(fa, 'SE03_Armure', (.64, .66, 1.08), (ex, 2.72, .52), bevel=.08, panel=.16, rivets=4, name='bloc canon')
    plate(fa, 'SE03_ArmureSombre', (.52, .14, .86), (ex, 2.38, .54), bevel=.03, name='ventre')
    plate(fa, 'SE03_Armure', (.16, .56, .82), (ex + side * .34, 2.72, .52), bevel=.04, panel=.06, name='joue canon')
    plate(fa, 'SE03_Armure', (.56, .12, .76), (ex, 3.08, .48), rot=(-4, 0, 0), bevel=.03, name='capot')
    for i in range(3):
        glow(fa, (.028, .18, .04), (ex + side * .43, 2.76, .32 + i * .12), rot=(0, side * 90, 0))
    plate(fa, 'SE03_Meca', (.56, .48, .14), (ex, 2.66, 1.10), bevel=.035, name='collier')
    br = f'Barrels_{tag}'
    for k, dx in enumerate((-.14, .14)):
        bx = ex + dx
        cyl(br, 'SE03_Canon', .10, .64, (bx, 2.64, 1.46), axis='z', seg=26, name='tube')
        cyl(br, 'SE03_Meca', .122, .12, (bx, 2.64, 1.20), axis='z', seg=26, name='manchon')
        cyl(br, 'SE03_Meca', .116, .08, (bx, 2.64, 1.76), axis='z', seg=26, name='frein')
        cyl(br, 'SE03_Rouge', .100, .02, (bx, 2.64, 1.80), axis='z', seg=26, name='bouche')
        cyl(br, 'SE03_Noir', .066, .02, (bx, 2.64, 1.808), axis='z', seg=18, name='âme')
        for i in range(4):
            cyl(br, 'SE03_ArmureSombre', .108, .02, (bx, 2.64, 1.32 + i * .1), axis='z', seg=26, name='ailette')

def build_pod(side):
    tag = 'L' if side < 0 else 'R'; p = f'Pod_{tag}'; x = side * 1.02; y = 4.10; z = -.04
    plate(p, 'SE03_Armure', (.80, .64, .72), (x, y, z), bevel=.07, panel=.10, rivets=3, name='pod')
    plate(p, 'SE03_ArmureSombre', (.70, .54, .06), (x, y, z + .36), bevel=.025, name='face tubes')
    for i, (cx, cy) in enumerate(((-.14, .14), (.14, .14), (-.14, -.14), (.14, -.14))):
        cyl(p, 'SE03_Meca', .12, .07, (x + cx, y + cy, z + .40), axis='z', seg=28, name='rebord tube')
        cyl(p, 'SE03_Rouge', .100, .02, (x + cx, y + cy, z + .438), axis='z', seg=28, name='anneau rouge')
        cyl(p, 'SE03_Noir', .074, .02, (x + cx, y + cy, z + .446), axis='z', seg=28, name='tube')
        cyl(p, 'SE03_Rouge', .030, .02, (x + cx, y + cy, z + .452), axis='z', seg=16, name='ogive')
    for s in (-1, 1):
        glow(p, (.045, .22, .04), (x + s * .41, y + .05, z + .20), rot=(0, 90, 0))
    plate(p, 'SE03_Meca', (.34, .12, .44), (x, y - .37, z), bevel=.03, name='berceau')
    rod(p, 'SE03_Meca', (x - side * .32, y + .20, z - .22), (x - side * .32, y + .66, z - .26), .011, seg=6, name='antenne')

# ================================================================ assemblage
for s in SIDES:
    build_foot(s); build_track(s); build_leg(s); build_arm(s); build_pod(s)
build_hips(); build_torso(); build_head()

# Pivots des nœuds (repère du jeu) et hiérarchie
PIVOTS = {
    'Hips': ((0, 2.50, 0), 'Root'), 'Torso': ((0, 2.80, 0), 'Hips'), 'Head': ((0, 3.86, .18), 'Torso'),
}
for s in SIDES:
    t = 'L' if s < 0 else 'R'
    PIVOTS.update({
        f'Thigh_{t}': ((s * .64, 2.42, 0), 'Root'), f'Shin_{t}': ((s * .64, 1.54, .02), f'Thigh_{t}'),
        f'Foot_{t}': ((s * .64, ANKLE_Y, 0), f'Shin_{t}'),
        f'Shoulder_{t}': ((s * 1.06, 3.52, 0), 'Torso'), f'Forearm_{t}': ((s * 1.42, 2.82, .04), f'Shoulder_{t}'),
        f'Barrels_{t}': ((s * 1.42, 2.64, 1.14), f'Forearm_{t}'), f'Pod_{t}': ((s * 1.02, 3.80, -.04), 'Torso'),
    })
FOREARM_PITCH = 12          # degrés : blocs-canons pointés vers l'avant et le bas (planche)

root = bpy.data.objects.new('SE03', None); scene.collection.objects.link(root)
NODES = {'Root': root}

def join(objs, name):
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = name
    return o

def uv_cube(o, size=1.0):
    bpy.context.view_layer.objects.active = o
    for x in bpy.context.selected_objects: x.select_set(False)
    o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cube_project(cube_size=size, correct_aspect=False, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')

for name in PIVOTS:
    piv, parent = PIVOTS[name]
    e = bpy.data.objects.new(name, None); scene.collection.objects.link(e)
    e.matrix_world = Matrix.Translation(B(piv)); NODES[name] = e
for name, (piv, parent) in PIVOTS.items():
    e = NODES[name]; mw = e.matrix_world.copy(); e.parent = NODES[parent]; e.matrix_world = mw
    e.rotation_mode = 'XYZ'

for part, objs in PARTS.items():
    m = join(objs, part + '_mesh')
    bpy.context.view_layer.objects.active = m
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    uv_cube(m, 1.0)
    for poly in m.data.polygons:
        if MATS['SE03_Chrome'].name in [m.data.materials[poly.material_index].name] or poly.use_smooth: poly.use_smooth = True
    mw = m.matrix_world.copy(); m.parent = NODES[part]; m.matrix_world = mw
    # normales plates (facettes de la planche) avec lissage par angle pour les cylindres
    try:
        bpy.context.view_layer.objects.active = m; bpy.ops.object.shade_auto_smooth(angle=math.radians(32))
    except Exception:
        pass

# Chenilles : roues et patins sous le pied
for tag, (wheels, links) in FOOT_NODES.items():
    foot = NODES[f'Foot_{tag}']
    for w, r in wheels:
        mw = w.matrix_world.copy(); w.parent = foot; w.matrix_world = mw
        uv_cube(w)
    for l in links:
        mw = l.matrix_world.copy(); l.parent = foot; l.matrix_world = mw
uv_cube(bpy.data.objects[f'Patin_L00'])

# Points de tir (bouches et tubes) pour le jeu
def empty(name, parent, loc):
    e = bpy.data.objects.new(name, None); scene.collection.objects.link(e)
    e.matrix_world = Matrix.Translation(B(loc)); mw = e.matrix_world.copy(); e.parent = NODES[parent]; e.matrix_world = mw
for s in SIDES:
    t = 'L' if s < 0 else 'R'
    for k, dx in enumerate((-.14, .14)):
        empty(f'Muzzle_{t}{k}', f'Barrels_{t}', (s * 1.42 + dx, 2.64, 1.83))
    for i, (cx, cy) in enumerate(((-.14, .14), (.14, .14), (-.14, -.14), (.14, -.14))):
        empty(f'Tube_{t}{i}', f'Pod_{t}', (s * 1.02 + cx, 4.10 + cy, .42))
empty('Eye', 'Head', (0, 3.98, .56))
empty('Dorsal', 'Torso', (0, 3.38, -1.07))
for s_ in SIDES:
    NODES[f'Forearm_{"L" if s_ < 0 else "R"}'].rotation_euler.x += math.radians(FOREARM_PITCH)

# ================================================================ animations
ANIM = [NODES[n] for n in PIVOTS]
REST = {o.name: (o.location.copy(), o.rotation_euler.copy()) for o in ANIM}
WHEELS = [(w, r) for wheels, _ in FOOT_NODES.values() for w, r in wheels]
WREST = {w.name: w.rotation_euler.copy() for w, _ in WHEELS}
LINKS_ALL = [(tag, i, l) for tag, (_, links) in FOOT_NODES.items() for i, l in enumerate(links)]
LREST = {l.name: l.matrix_local.copy() for _, _, l in LINKS_ALL}

def key_pose(t, pose, objs=ANIM):
    """pose(name) -> (dloc jeu, drot degrés jeu) ; appliqué sur la pose de repos."""
    f = t * FPS
    for o in objs:
        loc0, rot0 = REST[o.name]
        dl, dr = pose(o.name)
        o.location = loc0 + Vector((dl[0], -dl[2], dl[1]))
        o.rotation_euler = Euler((rot0.x + math.radians(dr[0]), rot0.y - math.radians(dr[2]), rot0.z + math.radians(dr[1])))
        o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)

CLIPS = []
def clip(name, duration, pose, step=1 / 15, extra=None):
    n = max(2, round(duration / step) + 1)
    for o in ANIM + [w for w, _ in WHEELS] + [l for _, _, l in LINKS_ALL]:
        o.animation_data_create(); act = bpy.data.actions.new(f'{name}__{o.name}'); o.animation_data.action = act
    for i in range(n):
        t = duration * i / (n - 1)
        key_pose(t, lambda nm: pose(nm, t))
    if extra: extra(duration)
    else:
        for w, _ in WHEELS:
            w.rotation_euler = WREST[w.name]; w.keyframe_insert('rotation_euler', frame=0); w.keyframe_insert('rotation_euler', frame=duration * FPS)
        for _, _, l in LINKS_ALL:
            l.matrix_local = LREST[l.name]; l.keyframe_insert('location', frame=0); l.keyframe_insert('rotation_euler', frame=0)
            l.keyframe_insert('location', frame=duration * FPS); l.keyframe_insert('rotation_euler', frame=duration * FPS)
    for o in ANIM + [w for w, _ in WHEELS] + [l for _, _, l in LINKS_ALL]:
        act = o.animation_data.action
        tr = o.animation_data.nla_tracks.new(); tr.name = name
        st = tr.strips.new(name, 0, act); st.name = name
        o.animation_data.action = None
    CLIPS.append(name)

Z = ((0, 0, 0), (0, 0, 0))
def sym(nm): return (-1 if nm.endswith('_L') else 1)

# Flexion des jambes par cinématique inverse : la hanche descend de d, la cheville reste posée.
# Convention des angles (degrés, axe x du jeu) : négatif = l'extrémité pendante part vers l'avant.
L1 = 2.42 - 1.54; L2 = 1.54 - ANKLE_Y
def crouch(d):
    h = L1 + L2 - max(0.0, d)
    lo, hi = 0.0, math.pi / 2
    for _ in range(40):                       # alpha : cuisse vers l'avant ; beta : tibia vers l'arrière
        a = (lo + hi) / 2; b = math.asin(min(1, L1 * math.sin(a) / L2))
        if L1 * math.cos(a) + L2 * math.cos(b) > h: lo = a
        else: hi = a
    a = (lo + hi) / 2; b = math.asin(min(1, L1 * math.sin(a) / L2))
    return -math.degrees(a), math.degrees(a + b), -math.degrees(b)

def legs(nm, d, sway=0.0):
    th, sh, ft = crouch(d)
    if nm.startswith('Thigh'): return ((0, -d, 0), (th + sway, 0, 0))
    if nm.startswith('Shin'): return ((0, 0, 0), (sh, 0, 0))
    if nm.startswith('Foot'): return ((0, 0, 0), (ft - sway, 0, 0))
    return None

def idle(nm, t):
    w = 2 * math.pi * t / 4.0
    d = .03 + .012 * math.sin(w)
    l = legs(nm, d)
    if l: return l
    if nm == 'Hips': return ((0, -d, 0), (0, 0, 0))
    if nm == 'Torso': return ((0, .006 * math.sin(w), 0), (1.0 * math.sin(w), 2.0 * math.sin(w), 0))
    if nm == 'Head': return ((0, 0, 0), (2 * math.sin(2 * w), 14 * math.sin(w), 0))
    if nm.startswith('Shoulder'): return ((0, 0, 0), (-1 + 1.5 * math.sin(w + .6), 0, 0))
    if nm.startswith('Forearm'): return ((0, 0, 0), (1.5 * math.sin(w + 1.1), 0, 0))
    if nm.startswith('Pod'): return ((0, 0, 0), (2 * math.sin(w + 2), 0, 0))
    return Z

def move(nm, t):
    w = 2 * math.pi * t / (CLIP_MOVE / 2)       # deux balancements par cycle de chenille
    d = .07 + .02 * math.sin(2 * w)
    l = legs(nm, d, 2.5 * math.sin(w) * sym(nm))
    if l: return l
    if nm == 'Hips': return ((0, -d, 0), (0, 0, 2.0 * math.sin(w)))
    if nm == 'Torso': return ((0, 0, 0), (5 + 1.5 * math.sin(2 * w), 3 * math.sin(w), -1.5 * math.sin(w)))
    if nm == 'Head': return ((0, 0, 0), (-4, -3 * math.sin(w), 1.5 * math.sin(w)))
    if nm.startswith('Shoulder'): return ((0, 0, 0), (-3 + 4 * math.sin(w) * sym(nm), 0, 0))
    if nm.startswith('Forearm'): return ((0, 0, 0), (-2 + 3 * math.sin(w + .5) * sym(nm), 0, 0))
    if nm.startswith('Pod'): return ((0, 0, 0), (-2 + 2.5 * math.sin(2 * w + .8), 0, 0))
    return Z
def move_extra(duration):
    n = SLOTS
    for w, r in WHEELS:
        for i in range(n + 1):
            t = duration * i / n
            ang = -(dist * i / n) / r
            w.rotation_euler = WREST[w.name]; w.rotation_euler.z += 0
            w.matrix_local = w.matrix_local  # repos
            e = WREST[w.name].copy()
            # rotation autour de l'axe de la roue (x du jeu) : appliquée en matrice puis relue en euler
            w.rotation_euler = (Matrix.Rotation(ang, 4, 'X') @ WREST[w.name].to_matrix().to_4x4()).to_euler('XYZ', WREST[w.name])
            w.keyframe_insert('rotation_euler', frame=t * FPS)
        for fc in w.animation_data.action.fcurves if hasattr(w.animation_data.action, 'fcurves') else []:
            for k in fc.keyframe_points: k.interpolation = 'LINEAR'
    for tag, i, l in LINKS_ALL:
        x = (-1 if tag == 'L' else 1) * TRACK_X
        prev = None
        for k in range(n + 1):
            t = duration * k / n
            # le brin bas recule (le sol défile sous le pied quand la sentinelle avance)
            m = link_matrix(x, i * pitch + k * pitch)
            l.matrix_local = NODES[f'Foot_{tag}'].matrix_world.inverted() @ m
            if prev is not None: l.rotation_euler.make_compatible(prev)
            prev = l.rotation_euler.copy()
            l.keyframe_insert('location', frame=t * FPS); l.keyframe_insert('rotation_euler', frame=t * FPS)

def fire_cannons(nm, t):
    raise_ = min(1, t / .18) * (1 if t < 1.0 else max(0, 1 - (t - 1.0) / .25))
    kick = 0
    for k in range(4):                      # quatre tirs, bras alternés
        dt = t - (.22 + k * .18)
        if 0 <= dt < .14 and ((k % 2 == 0) == nm.endswith('_L')): kick = math.sin(dt / .14 * math.pi)
    if nm.startswith('Shoulder'): return ((0, 0, 0), (-5 * raise_ - 2 * kick, 0, 0))
    if nm.startswith('Forearm'): return ((0, 0, 0), (-8 * raise_ - 3 * kick, 0, 0))
    if nm.startswith('Barrels'): return ((0, 0, -.12 * kick), (0, 0, 0))
    if nm == 'Torso': return ((0, 0, -.02 * kick), (-2 * raise_, 0, 0))
    if nm == 'Head': return ((0, 0, 0), (-3 * raise_, 0, 0))
    return idle(nm, t)

def fire_missiles(nm, t):
    up = min(1, t / .35) * (1 if t < 1.45 else max(0, 1 - (t - 1.45) / .35))
    kick = 0
    for k in range(4):
        dt = t - (.50 + k * .16)
        if 0 <= dt < .12: kick = max(kick, math.sin(dt / .12 * math.pi))
    if nm.startswith('Pod'): return ((0, .02 * kick, -.04 * kick), (-24 * up - 4 * kick, 0, 0))
    if nm == 'Torso': return ((0, 0, -.03 * kick), (3 * up, 0, 0))
    if nm == 'Head': return ((0, 0, 0), (-6 * up, 0, 0))
    return idle(nm, t)

def hit(nm, t):
    a = math.sin(min(1, t / .7) * math.pi) * math.exp(-t * 2.5)
    if nm == 'Torso': return ((0, 0, -.06 * a), (8 * a, -4 * a, 3 * a))
    if nm == 'Head': return ((0, 0, 0), (10 * a, 6 * a, 0))
    if nm.startswith('Shoulder'): return ((0, 0, 0), (6 * a, 0, sym(nm) * 4 * a))
    l = legs(nm, .03 + .08 * a)
    if l: return l
    if nm == 'Hips': return ((0, -.03 - .08 * a, -.03 * a), (3 * a, 0, 0))
    return idle(nm, t)

def shutdown(nm, t):
    a = min(1, t / 1.6); e = a * a * (3 - 2 * a)
    j = math.sin(min(1, t / .25) * math.pi) * (1 - a)
    d = .03 + .34 * e
    l = legs(nm, d)
    if l: return l
    if nm == 'Hips': return ((0, -d, -.04 * e), (6 * e, 0, 0))
    if nm == 'Torso': return ((0, 0, 0), (20 * e + 4 * j, 4 * e, -3 * e))
    if nm == 'Head': return ((0, 0, 0), (26 * e, -10 * e, 6 * e))
    if nm.startswith('Shoulder'): return ((0, 0, 0), (14 * e, 0, sym(nm) * -6 * e))
    if nm.startswith('Forearm'): return ((0, 0, 0), (26 * e, 0, 0))
    if nm.startswith('Pod'): return ((0, 0, 0), (12 * e, 0, sym(nm) * 4 * e))
    return Z

clip('Idle', 4.0, idle)
clip('Move_Tracked', CLIP_MOVE, move, step=CLIP_MOVE / SLOTS, extra=move_extra)
clip('Fire_Cannons', 1.25, fire_cannons, step=1 / 30)
clip('Fire_Missiles', 1.8, fire_missiles, step=1 / 30)
clip('Hit', .7, hit, step=1 / 30)
clip('Shutdown', 2.4, shutdown, step=1 / 15)

# patins et galets : interpolation linéaire (défilement régulier)
for a in bpy.data.actions:
    if a.name.startswith('Move_Tracked__') and ('Patin' in a.name or 'Galet' in a.name or 'Poulie' in a.name):
        fcs = []
        try:
            for layer in a.layers:
                for strip in layer.strips:
                    for bag in strip.channelbags: fcs += list(bag.fcurves)
        except Exception:
            fcs = list(getattr(a, 'fcurves', []))
        for fc in fcs:
            for k in fc.keyframe_points: k.interpolation = 'LINEAR'

# pose de repos pour l'export
for o in ANIM: o.location, o.rotation_euler = REST[o.name]
for w, _ in WHEELS: w.rotation_euler = WREST[w.name]
for _, _, l in LINKS_ALL: l.matrix_local = LREST[l.name]

OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', export_animations=True,
    export_animation_mode='NLA_TRACKS', export_force_sampling=False, export_image_format='JPEG',
    export_jpeg_quality=88, export_apply=False, export_yup=True, export_extras=False)

tris = 0
for o in scene.objects:
    if o.type == 'MESH':
        tris += sum(len(p.vertices) - 2 for p in o.data.polygons)
print(f'SE-03 : {tris} triangles, clips {CLIPS}, {OUT.stat().st_size / 1e6:.2f} Mo')
