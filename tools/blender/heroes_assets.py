# Pink Wars — GHJU et LYLU, unité Shadow : équipement et matières faits dans Blender.
#
#   python tools/blender/heroes_assets.py        (ONLY=nom pour n'en refaire qu'une partie)
#
# Repère : celui du squelette Mixamo en pose de référence (mètres, y en haut, face vers -z, droite du héros +x),
# relevé sur le rig du jeu (hanches 1,03 m, épaules 1,49 m, tête 1,63 m).
# Produit, dans dist/assets/heroes/ :
#   mantle.pwm / mantle_ao.jpg     écharpe : col tubulaire autour du cou (rouleaux, fronces, haut glissé sous le
#                                  casque) prolongé par un pan court drapé sur les épaules par une simulation de
#                                  tissu Blender ; tissu plein de 7 mm, ourlet fermé (10 décembre 2026) ;
#   belt.pwm / belt_ao.jpg         ceinture tactique : sangle, boucle, six poches à rabat et pression, attaches ;
#   rifle.pwm / rifle_ao.jpg       ancien fusil porté dans le dos : retiré de la tenue (5 décembre 2026), exporté
#                                  seulement sur demande explicite (only == 'rifle') ;
#   plates_{diff,nor,rough}.jpg    texture répétable de plaques segmentées rivetées, calculée depuis un modèle très
#                                  détaillé (relief et occlusion) : 24 cm de côté ;
#   cloak_ghju.png, cloak_lylu.png tissu de cape déchiré (ourlet effiloché, trous, bande rose ou bleue), canal alpha ;
#   fabric.png, fabric_nor.jpg     même tissu sans bande, pour la capuche et le pan avant ; relief de trame ;
#   cloak_uc_{ghju,lylu}.png, tabard_uc.png   tenue 6 « Ultimate Carbon » : tissu net, lanières, accrocs, entailles.
import bpy, bmesh, math, os, sys, random
import numpy as np
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from m04_assets import Asset, finish, G, TAU, build  # noqa: E402

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../dist/assets/heroes'))
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- fabric textures (numpy, periodic noise)
def periodic_noise(w, h, cells_x, cells_y, rng):
    g = rng.random((cells_y, cells_x)).astype(np.float32)
    ys, xs = np.linspace(0, cells_y, h, endpoint=False), np.linspace(0, cells_x, w, endpoint=False)
    y0, x0 = np.floor(ys).astype(int), np.floor(xs).astype(int); fy, fx = ys - y0, xs - x0
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    a = g[y0 % cells_y][:, x0 % cells_x]; b = g[y0 % cells_y][:, (x0 + 1) % cells_x]
    c = g[(y0 + 1) % cells_y][:, x0 % cells_x]; d = g[(y0 + 1) % cells_y][:, (x0 + 1) % cells_x]
    top = a + (b - a) * fx[None, :]; bot = c + (d - c) * fx[None, :]
    return top + (bot - top) * fy[:, None]

def fbm(w, h, base, octaves, rng, aspect=1.0):
    out = np.zeros((h, w), np.float32); amp, tot = 1.0, 0.0
    for o in range(octaves):
        cx = max(1, int(base * 2 ** o)); cy = max(1, int(base * aspect * 2 ** o))
        out += amp * periodic_noise(w, h, cx, cy, rng); tot += amp; amp *= .5
    return out / tot

def fabric_textures():
    from PIL import Image
    W, H = 1024, 1332  # 1.0 m × 1.3 m of cloth; v = 0 at the hem (bottom row of the image)
    rng = np.random.default_rng(1983)
    y = np.linspace(1.3, 0, H, endpoint=False)[:, None]  # metres above the hem
    x = np.linspace(0, 1.0, W, endpoint=False)[None, :]
    weave = ((np.add.outer(np.arange(H), np.arange(W)) % 6) < 2).astype(np.float32) * .5 + ((np.arange(W)[None, :] % 3) == 0) * .25
    mott = fbm(W, H, 6, 5, rng, 1.3); dirt = fbm(W, H, 3, 4, rng, 1.3)
    # Torn hem: long strips hanging, a ragged fringe, holes thickening toward the hem.
    strips = np.clip(fbm(W, 1, 22, 3, rng)[0] * 1.6 - .55, 0, 1) ** 1.5
    fringe = fbm(W, 1, 90, 2, rng)[0]
    hem = .015 + .30 * strips + .06 * fringe + .05 * fbm(W, 1, 7, 2, rng)[0]
    alpha = (y > hem[None, :]).astype(np.float32)
    holes = fbm(W, H, 9, 4, rng, 1.3)
    near = np.clip(1 - y / .55, 0, 1)
    alpha *= (holes < .70 - .28 * near ** 1.2 + .25 * (1 - near)).astype(np.float32)
    # Frayed edges: darker, worn threads next to every tear.
    from PIL import ImageFilter
    a_img = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))
    edge = 1 - np.asarray(a_img, np.float32) / 255
    base = 30 + 16 * mott + 10 * weave - 9 * dirt * (1 - y / 1.3)
    base = base * (1 - .35 * np.clip(edge * 2, 0, 1)) + 8 * np.clip(1 - y / .4, 0, 1) * mott
    def save(name, stripe):
        rgb = np.stack([base, base, base * 1.06], -1)
        if stripe is not None:
            band = ((x > .30) & (x < .40)).astype(np.float32) * (1 - .25 * (np.abs(x - .35) > .045))
            c = np.array(stripe, np.float32)[None, None, :]
            tint = (c * (.55 + .45 * mott[..., None]) * (1 - .4 * dirt[..., None])) * (1 - .45 * np.clip(edge * 2, 0, 1))[..., None]
            rgb = rgb * (1 - band[..., None]) + tint * band[..., None]
        img = np.concatenate([np.clip(rgb, 0, 255), alpha[..., None] * 255], -1).astype(np.uint8)
        Image.fromarray(img, 'RGBA').save(os.path.join(OUT, name + '.png'), optimize=True)
    save('cloak_ghju', (150, 34, 92)); save('cloak_lylu', (48, 92, 170)); save('fabric', None)
    # Weave and crumple relief → tangent-space normal map.
    height = weave * .6 + fbm(W, H, 14, 4, rng, 1.3) * 2.2
    gx = np.roll(height, -1, 1) - np.roll(height, 1, 1); gy = np.roll(height, -1, 0) - np.roll(height, 1, 0)
    n = np.stack([-gx * .5, gy * .5, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).resize((512, 666)).save(os.path.join(OUT, 'fabric_nor.jpg'), quality=86)
    print('fabric textures')

# ---------------------------------------------------------------- riveted segmented plates (high poly → bake)
def plates():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    S = .24; rnd = random.Random(7); bm = bmesh.new()
    def plate(x0, y0, w, h, t):
        for dx in (-S, 0, S):
            for dy in (-S, 0, S):
                cx, cy = x0 + w / 2 + dx, y0 + h / 2 + dy
                if cx + w / 2 < -.01 or cx - w / 2 > S + .01 or cy + h / 2 < -.01 or cy - h / 2 > S + .01: continue
                bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((cx, cy, t / 2)) @ Matrix.Diagonal((w, h, t, 1)))
                for rx in (-1, 1):
                    for ry in (-1, 1):
                        bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=.0024, matrix=Matrix.Translation((cx + rx * (w / 2 - .007), cy + ry * (h / 2 - .007), t)) @ Matrix.Diagonal((1, 1, .6, 1)))
    gap, y = .0035, 0.0
    for row_h in (.056, .064, .052, .068):
        x0 = rnd.random() * .05; x = x0
        while x < x0 + S - .02:  # the row closes exactly on itself across the tile border
            w = rnd.choice((.046, .058, .072, .088)); w = x0 + S - x if x0 + S - x - w < .04 else w
            t = rnd.choice((.0045, .0055, .0065)); plate(x + gap / 2, y + gap / 2, w - gap, row_h - gap, t); x += w
        y += row_h
    me = bpy.data.meshes.new('plates_hi'); bm.to_mesh(me); bm.free(); hi = bpy.data.objects.new('hi', me); sc.collection.objects.link(hi)
    bev = hi.modifiers.new('b', 'BEVEL'); bev.width = .0012; bev.segments = 3; bev.limit_method = 'ANGLE'
    bpy.ops.mesh.primitive_plane_add(size=S, location=(S / 2, S / 2, 0)); lo = bpy.context.active_object
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 32
    world = bpy.data.worlds.new('w'); sc.world = world; world.light_settings.distance = .02
    res = 1024; out = {}
    for kind in ('NORMAL', 'AO'):
        img = bpy.data.images.new('bake_' + kind, res, res, alpha=False, float_buffer=True)
        mat = bpy.data.materials.new('bake'); mat.use_nodes = True; node = mat.node_tree.nodes.new('ShaderNodeTexImage'); node.image = img
        mat.node_tree.nodes.active = node; lo.data.materials.clear(); lo.data.materials.append(mat)
        bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
        sc.render.bake.use_selected_to_active = True; sc.render.bake.cage_extrusion = .02; sc.render.bake.margin = 0
        bpy.ops.object.bake(type=kind)
        out[kind] = np.array(img.pixels[:], np.float32).reshape(res, res, 4)[::-1, :, :3]
    from PIL import Image
    nor, ao = out['NORMAL'], out['AO'][..., 0]
    tilt = np.clip((1 - (nor[..., 2] * 2 - 1)) * 6, 0, 1)  # bevels and rivet flanks
    diff = np.clip(.80 * (.35 + .65 * ao) + .22 * tilt, 0, 1)
    rough = np.clip(.42 + .38 * (1 - ao) - .18 * tilt, 0, 1)
    Image.fromarray((nor * 255).astype(np.uint8)).save(os.path.join(OUT, 'plates_nor.jpg'), quality=90)
    Image.fromarray((np.stack([diff] * 3, -1) * 255).astype(np.uint8)).save(os.path.join(OUT, 'plates_diff.jpg'), quality=86)
    Image.fromarray((rough * 255).astype(np.uint8)).resize((512, 512)).save(os.path.join(OUT, 'plates_rough.jpg'), quality=86)
    print('plates baked')

# ---------------------------------------------------------------- mantle: neck scarf (snood + short drape)
# Remodelled on 10 December 2026 (« quand il y a l'écharpe, modélise-la mieux »): the former flat torn sheet read as a
# ragged black ruff. Now a real thick scarf: a snood wrapped round the neck (soft rolls and vertical gathers, its top
# tucked under the helmet rim) continued by a short drape that a Blender cloth simulation settles on the shoulders,
# shorter in front, longer at the back. Solid fabric 7 mm thick with a closed hem, no alpha cut-outs.
def mantle():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    import gzip, tempfile
    tmp = os.path.join(tempfile.gettempdir(), 'ghju_suit_bind.obj')
    with gzip.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ref/ghju_suit_bind.obj.gz')) as src, open(tmp, 'wb') as dst: dst.write(src.read())
    bpy.ops.wm.obj_import(filepath=tmp, forward_axis='NEGATIVE_Z', up_axis='Y'); body = bpy.context.selected_objects[0]
    bpy.context.view_layer.objects.active = body; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bm = bmesh.new(); bm.from_mesh(body.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 1.60 or v.co.z < 1.30], context='VERTS'); bm.to_mesh(body.data); bm.free()
    # The suit carries the combat plates (up to 14 mm, pauldrons higher): the collision distance keeps the scarf above them.
    body.modifiers.new('c', 'COLLISION'); body.collision.thickness_outer = .015; body.collision.cloth_friction = 10
    rng = random.Random(7)
    seg, tube_rows, drape_rows = 96, 10, 14
    cz = .012                                        # the neck sits slightly behind the rig axis
    phase = [rng.uniform(0, TAU) for _ in range(3)]
    hem = [rng.uniform(-.008, .008) for _ in range(12)]
    def hem_jitter(a):                               # smooth, slightly irregular hem (periodic)
        k = a / TAU * 12; i = int(k) % 12; f = k - int(k); f = f * f * (3 - 2 * f)
        return hem[i] * (1 - f) + hem[(i + 1) % 12] * f
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); grid = []; pin = []
    rows = tube_rows + drape_rows
    for j in range(rows + 1):
        row = []
        for i in range(seg):
            a = TAU * i / seg; back = (1 + math.sin(a)) / 2   # 0 in front (-z), 1 at the back (+z)
            gather = math.sin(7 * a + phase[0]) * .55 + math.sin(11 * a + phase[1]) * .45
            if j <= tube_rows:                           # snood: top inside the helmet, two soft rolls
                t = j / tube_rows; y = 1.628 - .092 * t
                r = .086 + .014 * t + .006 * math.sin(math.pi * 2 * t) ** 2 + .004 * gather * (.4 + .6 * t)
                w = 1.0 if j < tube_rows - 1 else .7
            else:                                        # drape: flares out over the shoulders
                t = (j - tube_rows) / drape_rows; reach = .42 + .58 * back ** .8
                r = .100 + (.075 + .12 * reach) * t + hem_jitter(a) * t + .006 * gather * t
                y = 1.536 - .03 * t
                w = .5 if j == tube_rows + 1 else 0.0
            row.append(bm.verts.new(G(math.cos(a) * r, y, cz + math.sin(a) * r * .97)))
            pin.append(w)
        grid.append(row)
    for j in range(rows):
        for i in range(seg):
            f = bm.faces.new((grid[j][i], grid[j][(i + 1) % seg], grid[j + 1][(i + 1) % seg], grid[j + 1][i]))
            for l, (jj, ii) in zip(f.loops, ((j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i))):
                l[uvl].uv = (ii / seg * 2.6, (rows - jj) / rows * .42)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new('mantle'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('mantle', me); sc.collection.objects.link(ob)
    vg = ob.vertex_groups.new(name='pin')
    for idx, w in enumerate(pin):
        if w > 0: vg.add([idx], w, 'REPLACE')
    cl = ob.modifiers.new('cloth', 'CLOTH'); st = cl.settings
    st.quality = 12; st.mass = .2; st.tension_stiffness = 18; st.compression_stiffness = 18; st.bending_stiffness = 1.2; st.air_damping = 3
    st.vertex_group_mass = 'pin'; st.pin_stiffness = 1; cl.collision_settings.distance_min = .004; cl.collision_settings.use_self_collision = False
    sc.frame_start, sc.frame_end = 1, 80; cl.point_cache.frame_end = 80
    for f in range(1, 81): sc.frame_set(f)
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
    bpy.ops.object.modifier_apply(modifier='cloth')
    sm = ob.modifiers.new('relax', 'SMOOTH'); sm.factor = .5; sm.iterations = 4; bpy.ops.object.modifier_apply(modifier='relax')
    so = ob.modifiers.new('thick', 'SOLIDIFY'); so.thickness = .007; so.offset = 1; so.use_rim = True; so.use_even_offset = False; so.use_quality_normals = True
    bpy.ops.object.modifier_apply(modifier='thick')
    bpy.ops.object.shade_smooth()
    bpy.data.objects.remove(body)
    mat = bpy.data.materials.new('scarf'); me.materials.append(mat)
    finish(ob, 'mantle', 1024, 48, OUT, keep_uv0=True, ao_distance=.10, floor=False)

# ---------------------------------------------------------------- tactical belt with pouches (on the hips)
def belt():
    a = Asset('belt'); y0, rx, rz = .995, .197, .142
    def ring(mat, y, h, ax, az, t, seg=64):
        pts = [(math.sin(TAU * i / seg) * ax, y, -math.cos(TAU * i / seg) * az) for i in range(seg)]
        for i in range(seg):
            p, q = pts[i], pts[(i + 1) % seg]; m = ((p[0] + q[0]) / 2, y, (p[2] + q[2]) / 2); L = math.hypot(q[0] - p[0], q[2] - p[2])
            a.box(mat, m, (L + .002, h, t), yaw=-math.atan2(q[2] - p[2], q[0] - p[0]))
    ring('strap', y0, .048, rx, rz, .008)
    for s in (1, -1): ring('strap', y0 + s * .021, .004, rx + .002, rz + .002, .01)
    a.box('gunSteel', (0, y0, -rz - .012), (.075, .055, .014)); a.box('gunDark', (0, y0, -rz - .02), (.045, .03, .008)); a.box('glow', (0, y0 - .016, -rz - .0245), (.03, .004, .002))
    for th, (w, h, d) in ((-52, (.075, .1, .045)), (52, (.075, .1, .045)), (-84, (.06, .13, .05)), (84, (.06, .13, .05)), (-118, (.09, .11, .055)), (118, (.065, .12, .045))):
        t = math.radians(th); nx, nz = math.sin(t), -math.cos(t); px, pz = nx * (rx + .006 + d / 2), nz * (rz + .006 + d / 2)
        cy = y0 - .015; yaw = math.atan2(-nz, nx) - math.pi / 2
        yaw = -t
        a.box('pouch', (px, cy, pz), (w, h, d), yaw=yaw)
        a.box('pouch', (px + nx * .004, cy + h / 2 - .012, pz + nz * .004), (w + .008, .032, d + .008), yaw=yaw)
        a.box('strap', (px + nx * (d / 2 + .005), cy + h / 2 - .045, pz + nz * (d / 2 + .005)), (.018, .05, .004), yaw=yaw)
        a.cyl('gunSteel', (px + nx * (d / 2 + .008), cy + h / 2 - .062, pz + nz * (d / 2 + .008)), .007, .004, seg=10, axis='z', yaw=yaw)
        for e in (-1, 1): a.box('strap', (px + math.cos(t) * e * (w / 2 - .004), cy, pz + math.sin(t) * e * (w / 2 - .004)), (.003, h - .01, d + .002), yaw=yaw)
        a.box('strap', (px - nx * (d / 2 - .002), y0, pz - nz * (d / 2 - .002)), (w * .7, .052, .004), yaw=yaw)
    return a

# ---------------------------------------------------------------- rifle carried on the back
def rifle():
    a = Asset('rifle')
    a.box('gunDark', (0, 0, 0), (.34, .085, .056)); a.box('gunSteel', (.02, .05, 0), (.3, .014, .028))
    for k in range(10): a.box('gunDark', (-.11 + k * .026, .06, 0), (.012, .008, .03))
    a.box('gunDark', (.31, .0, 0), (.28, .062, .05))
    for k in range(6):
        for s in (-1, 1): a.box('glow' if k == 2 else 'black', (.21 + k * .04, .005, s * .0255), (.022, .02, .002))
    a.cyl('gunSteel', (.5, -.005, 0), .013, .14, axis='x', seg=14); a.box('gunDark', (.585, -.005, 0), (.05, .03, .03))
    for k in range(3): a.box('black', (.575 + k * .012, .008, 0), (.005, .006, .032))
    a.cyl('gunDark', (.03, .093, 0), .022, .17, axis='x', seg=18); a.cyl('gunDark', (-.06, .093, 0), .027, .04, axis='x', seg=18); a.cyl('gunDark', (.115, .093, 0), .026, .03, axis='x', seg=18)
    a.cyl('lens', (.131, .093, 0), .021, .004, axis='x', seg=18); a.cyl('glow', (-.081, .093, 0), .018, .003, axis='x', seg=18)
    for x in (-.02, .08): a.box('gunSteel', (x, .068, 0), (.02, .02, .03))
    a.box('gunDark', (.06, -.1, 0), (.05, .14, .03), tilt=('Y', .14)); a.box('gunSteel', (.06, -.172, 0), (.056, .012, .034))
    a.box('gunDark', (-.09, -.085, 0), (.034, .1, .03), tilt=('Y', -.3))
    a.torus('gunDark', (-.035, -.045, 0), .028, .005, seg=16, tseg=6, axis='z', arc=math.pi)
    for y in (.02, -.03): a.box('gunDark', (-.31, y, 0), (.28, .016, .02))
    a.box('rubber', (-.46, -.005, 0), (.03, .13, .045)); a.box('gunSteel', (-.19, -.005, 0), (.04, .07, .03))
    for s in (-1, 1): a.box('glow', (-.02, -.005, s * .0285), (.18, .005, .002))
    a.box('label', (.06, .0, .0285), (.05, .02, .001))
    return a

# ---------------------------------------------------------------- GHJU: hip guards (the chest's forward swell is in the plates)
# Worn by GHJU only (hero-gear.js), on top of the reshaped body (hero-figure.js). Rig frame, front = -z.
def hip_guards():
    a = Asset('hips')
    for s in (-1, 1):
        for k in range(3):   # three overlapping lames curving over each hip, hugging the pelvis
            y = 1.045 - k * .042; flare = .192 + k * .014
            a.box('gunDark', (s * flare, y, -.015), (.034 + k * .004, .046, .20 - k * .016), tilt=('Y', s * (.18 + k * .04)))
            a.box('gunSteel', (s * (flare + .018), y + .002, -.015), (.003, .034, .17 - k * .014), tilt=('Y', s * (.18 + k * .04)))
        a.box('glow', (s * .208, 1.0, -.02), (.004, .005, .14))
    return a

# ---------------------------------------------------------------- outfit 6 « Ultimate Carbon »: clean, heavily slashed cloth
# Same 1.0 m × 1.3 m layout as fabric_textures (v = 0 at the hem). Clean graphite weave without grime, and a hem cut into
# long hanging ribbons (V slits up to 0.8 m), torn holes and two diagonal slashes; crisp edges with a short thread fringe.
def ultimate_fabric_textures():
    from PIL import Image
    W, H = 1024, 1332
    yy = np.linspace(1.3, 0, H, endpoint=False)[:, None] * np.ones((1, W), np.float32)   # metres above the hem
    xx = np.linspace(0, 1.0, W, endpoint=False)[None, :] * np.ones((H, 1), np.float32)
    def cloth(seed, stripe, reach=1.0):
        rng = np.random.default_rng(seed)
        weave = ((np.add.outer(np.arange(H), np.arange(W)) % 6) < 2).astype(np.float32) * .5 + ((np.arange(W)[None, :] % 3) == 0) * .25
        mott = fbm(W, H, 5, 4, rng, 1.3)
        alpha = np.ones((H, W), np.float32)
        # Ribbons: slits between them, wide at the hem and closing to a point high in the cloth.
        cuts, x = [], rng.uniform(.02, .06)
        while x < .98:
            cuts.append(x); x += rng.uniform(.05, .085)
        for k, cx in enumerate(cuts):
            top = reach * (rng.uniform(.42, .82) if k % 2 == 0 else rng.uniform(.22, .48))
            width = rng.uniform(.026, .052); phase = rng.uniform(0, TAU); bend = rng.uniform(-.025, .025)
            t = np.clip(yy / top, 0, 1)
            centre = cx + bend * t + .006 * np.sin(yy * 23 + phase)
            half = width * .5 * (1 - t) ** 1.3
            alpha[(np.abs(xx - centre) < half) & (yy < top)] = 0
        # Ragged, pointed ribbon tips at the hem.
        tips = np.interp(xx[0], [0] + cuts + [1], [0] + [rng.uniform(.0, .03) for _ in cuts] + [0])
        lengths = np.array([rng.uniform(0, .16) for _ in range(len(cuts) + 1)])
        seg = np.searchsorted(cuts, xx[0]); lo = np.r_[0, cuts][seg]; hi = np.r_[cuts, 1][seg]
        tip = lengths[seg] * (np.abs((xx[0] - lo) / (hi - lo) - .5) * 2) ** 1.6 + tips
        alpha[yy < tip[None, :] + .012] = 0
        # Torn holes and two diagonal slashes in the lower half (the top 0.45 m stays whole under the armour).
        rag = fbm(W, H, 40, 3, rng, 1.3)
        for _ in range(7):
            hx, hy = rng.uniform(.08, .92), reach * rng.uniform(.28, .78); rx, ry = rng.uniform(.012, .028), rng.uniform(.035, .09)
            alpha[((xx - hx) / rx) ** 2 + ((yy - hy) / ry) ** 2 < .55 + 1.1 * rag] = 0
        for _ in range(2):
            sx, sy, ang, ln = rng.uniform(.2, .8), reach * rng.uniform(.45, .8), rng.uniform(.5, 1.1) * rng.choice([-1, 1]), rng.uniform(.12, .2)
            u = (xx - sx) * math.cos(ang) + (yy - sy) * math.sin(ang); v = -(xx - sx) * math.sin(ang) + (yy - sy) * math.cos(ang)
            alpha[(np.abs(u) < ln * .5) & (np.abs(v) < .007 * (1 - (2 * u / ln) ** 2))] = 0
        # Short thread fringe along every cut edge (alpha-tested at 0.5).
        from PIL import ImageFilter
        soft = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2)), np.float32) / 255
        fringe = fbm(W, H, 160, 2, rng, 1.0)
        alpha = (soft + (fringe - .5) * .5 * (soft * (1 - soft) * 4) > .5).astype(np.float32)
        edge = np.clip((1 - soft) * 2.5, 0, 1) * alpha
        base = 24 + 9 * weave + 5 * mott - 6 * edge
        rgb = np.stack([base, base * 1.01, base * 1.07], -1)
        if stripe is not None:
            band = ((xx > .30) & (xx < .40)).astype(np.float32)
            inner = (np.abs(xx - .35) < .036).astype(np.float32)
            c = np.array(stripe, np.float32)[None, None, :]
            tint = c * (.85 + .15 * mott[..., None]) * (.55 + .45 * inner[..., None])
            rgb = rgb * (1 - band[..., None]) + tint * band[..., None]
        return np.concatenate([np.clip(rgb, 0, 255), alpha[..., None] * 255], -1).astype(np.uint8)
    # The tabard (0.84 m) stretches the same image over less cloth: shorter cuts keep it a panel rather than a fringe.
    for name, seed, stripe, reach in (('cloak_uc_ghju', 617, (176, 30, 104), 1.0), ('cloak_uc_lylu', 617, (40, 104, 196), 1.0), ('tabard_uc', 2026, None, .62)):
        Image.fromarray(cloth(seed, stripe, reach), 'RGBA').save(os.path.join(OUT, name + '.png'), optimize=True)
    print('ultimate carbon fabric textures')


if __name__ == '__main__':
    only = os.environ.get('ONLY')
    if not only or only == 'fabric': fabric_textures()
    if not only or only == 'uc_fabric': ultimate_fabric_textures()
    if not only or only == 'plates': plates()
    if not only or only == 'mantle': mantle()
    for fn, size in ((belt, 1024), (rifle, 1024), (hip_guards, 1024)):
        if only and only != fn.__name__: continue
        if fn is rifle and only != 'rifle': continue  # la tenue ne porte plus de fusil par défaut
        build(fn(), size, 48, out=OUT)  # bust and hip_guards are GHJU's
