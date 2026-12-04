# Pink Wars — module d'avant-bras gauche de GHJU et LYLU : grappin + petit canon à énergie électrique (+ émetteur du bouclier).
#
#   cd tools/blender && python arm_module.py
#
# Même repère et même méthode que ultimate_carbon.py : squelette en pose de liaison (mètres, y en haut, face vers -z,
# droite du héros +x), pièces posées sur l'armure réelle du jeu (ref/shadow_armour_bind.obj.gz) au-dessus des lames
# Ultimate Carbon de l'avant-bras gauche. Angle 0 = face externe (dos de la main), +90° = devant (côté pouce).
#   - semelle de montage en carbone fixée par deux colliers, liserés lumineux ;
#   - canon à énergie (côté pouce) : bloc de condensateurs, deux fioles de charge, canon à quatre bobines de cuivre
#     séparées par des anneaux lumineux, couronne de trois électrodes et lentille d'émission ;
#   - grappin (côté auriculaire) : treuil à tambour et câble enroulé, tube de lancement, galets de guidage, ancre à trois
#     griffes repliées dans la bouche du tube (matière am_anchor, masquée quand l'ancre part) ;
#   - émetteur du bouclier (face avant), qui reprend la fonction du projecteur de la tenue 2.
# Produit dans dist/assets/heroes/ : arm_module_L.pwm (une pièce rigide portée par LeftForeArm) et
# dist/arm-module-anchors.js (bouches du canon et du grappin, centre du bouclier, en pose de liaison).
import bpy, bmesh, math, os, sys, json
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from m04_assets import G, finish  # noqa: E402
from ultimate_carbon import reset, Frame, lame, strip, surface_point, envelope, bone, RMAX, OUT  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ANCHORS = os.path.abspath(os.path.join(HERE, '../../dist/arm-module-anchors.js'))
TAU = math.tau
SADDLE_OFF, SADDLE_THICK = .019, .015
LIFT = SADDLE_OFF + SADDLE_THICK  # outer face of the saddle, measured from the armour envelope


def game(v):
    """Blender → game coordinates (inverse of G)."""
    return [round(v.x, 5), round(v.z, 5), round(-v.y, 5)]


class Rig:
    """Local frame laid on the saddle: x across, y outward (radial), z along the forearm towards the wrist."""
    def __init__(self, body, f, a, h0, h1, lift=LIFT):
        p0, n0 = surface_point(body, f, a, h0, lift); p1, n1 = surface_point(body, f, a, h1, lift)
        self.Z = (p1 - p0).normalized(); n = (n0 + n1) / 2; self.Y = (n - self.Z * n.dot(self.Z)).normalized(); self.X = self.Y.cross(self.Z)
        self.o = p0; self.length = (p1 - p0).length
    def p(self, x, y, z):
        return self.o + self.X * x + self.Y * y + self.Z * z
    def m(self, x, y, z, axis='z'):
        """Matrix whose local Z points along `axis` of the rig ('z' along the forearm, 'x' across, 'y' outward)."""
        A = {'z': (self.X, self.Y, self.Z), 'x': (self.Y, self.Z, self.X), 'y': (self.Z, self.X, self.Y)}[axis]
        R = Matrix((A[0], A[1], A[2])).transposed().to_4x4(); R.translation = self.p(x, y, z); return R


class Parts:
    """bmesh per material; every primitive is placed with a Rig matrix (Blender coordinates)."""
    def __init__(self): self.bms = {}
    def bm(self, mat):
        if mat not in self.bms: self.bms[mat] = bmesh.new()
        return self.bms[mat]
    def cyl(self, mat, M, r, h, seg=24, r2=None, caps=True):
        bmesh.ops.create_cone(self.bm(mat), cap_ends=caps, cap_tris=False, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=M)
    def box(self, mat, M, sx, sy, sz):
        bmesh.ops.create_cube(self.bm(mat), size=1.0, matrix=M @ Matrix.Diagonal((sx, sy, sz, 1)))
    def torus(self, mat, M, R, r, seg=32, tseg=8, arc=TAU, start=0.0):
        bm = self.bm(mat); rings = []; closed = abs(arc - TAU) < 1e-6; n = seg if closed else seg + 1
        for i in range(n):
            a = start + arc * i / seg
            rings.append([bm.verts.new(M @ Vector(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))) for b in (TAU * j / tseg for j in range(tseg))])
        for i in range(seg if closed else seg):
            A, B = rings[i], rings[(i + 1) % n]
            for j in range(tseg): bm.faces.new((A[j], A[(j + 1) % tseg], B[(j + 1) % tseg], B[j]))
    def sphere(self, mat, M, r, seg=16):
        bmesh.ops.create_uvsphere(self.bm(mat), u_segments=seg, v_segments=max(6, seg // 2), radius=r, matrix=M)
    def capsule(self, mat, M, r, h, seg=16):
        """Glass vial along local z: a UV sphere split at its equator and stretched by h."""
        tmp = bmesh.new(); bmesh.ops.create_uvsphere(tmp, u_segments=seg, v_segments=8, radius=r)
        for v in tmp.verts: v.co.z += h / 2 if v.co.z >= -1e-6 else -h / 2
        bmesh.ops.transform(tmp, matrix=M, verts=tmp.verts)
        me = bpy.data.meshes.new('vial'); tmp.to_mesh(me); tmp.free(); self.bm(mat).from_mesh(me)
    def objects(self, parts, bevel=None):
        for mat, bm in self.bms.items():
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            me = bpy.data.meshes.new('am_' + mat); bm.to_mesh(me); bm.free()
            ob = bpy.data.objects.new('am_' + mat, me); bpy.context.scene.collection.objects.link(ob)
            m = bpy.data.materials.get(mat) or bpy.data.materials.new(mat); ob.data.materials.append(m)
            if bevel and mat in bevel:
                bv = ob.modifiers.new('b', 'BEVEL'); bv.width = bevel[mat]; bv.segments = 2; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(40); bv.use_clamp_overlap = True
                bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier='b')
            parts.append(ob)
        self.bms = {}


def export_smooth(name, parts):
    """Join, split hard edges (> 38°), smooth everything else: round parts stay round, boxes keep crisp edges."""
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts: p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); ob = bpy.context.view_layer.objects.active; ob.name = name
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5)
    sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(38)]
    bmesh.ops.split_edges(bm, edges=sharp); bm.to_mesh(ob.data); bm.free()
    for p in ob.data.polygons: p.use_smooth = True
    ref = bpy.data.objects.get('reference')
    if ref: ref.hide_render = False
    finish(ob, name, 512, 24, OUT, ao_distance=.06, floor=False)
    aofile = os.path.join(OUT, name + '_ao.jpg')
    if os.path.exists(aofile): os.remove(aofile)


def build():
    body = reset(); P = []; side = -1
    f = Frame(bone('RightForeArm', side), bone('RightHand', side), side); f.rmax = RMAX['forearm']
    H0, H1 = .045, .238
    # ---------------------------------------------------------------- saddle, clamps, glow edges
    lame(P, f, body, -1.12, 1.12, H0, H1, SADDLE_OFF, SADDLE_THICK, nu=16, nv=4, bevel=.002)
    for h in (.062, .218):
        lame(P, f, body, -1.62, 1.82, h, h + .013, .016, .021, mat='uc_edge', nu=22, nv=1, bevel=.0015)
    strip(P, f, body, -1.10, -1.04, H0 + .02, H1 - .03, LIFT + .0004)
    strip(P, f, body, 1.04, 1.10, H0 + .02, H1 - .03, LIFT + .0004)
    X = Parts()
    # ---------------------------------------------------------------- energy cannon (thumb side)
    C = Rig(body, f, .40, .040, .240)
    X.box('uc_carbon', C.m(0, .002, .052), .052, .016, .100)          # pedestal down to the saddle
    X.box('uc_carbon', C.m(0, .020, .056), .046, .026, .104)          # capacitor housing
    X.box('uc_edge', C.m(0, .034, .060), .040, .004, .086)            # top cover
    for k in range(5): X.box('uc_edge', C.m(0, .0365, .028 + k * .014), .030, .0024, .004)  # vent slots
    for s in (-1, 1):
        X.capsule('am_charge', C.m(s * .029, .018, .060), .0062, .060)                  # charge vials
        for z in (.026, .094): X.cyl('uc_metal', C.m(s * .029, .018, z), .0082, .006)    # vial sockets
        X.box('uc_metal', C.m(s * .029, .0262, .060), .003, .002, .070)                  # cage rail
    X.cyl('uc_edge', C.m(0, .020, .160), .0118, .090, 24)              # barrel
    X.cyl('uc_metal', C.m(0, .020, .111), .0160, .008, 24)              # breech collar
    for k in range(4):
        z = .124 + k * .018
        X.torus('am_copper', C.m(0, .020, z), .0150, .0042, 20, 8)     # coil windings
        X.torus('uc_glow', C.m(0, .020, z + .009), .0136, .0014, 20, 4)  # glowing separators
    X.cyl('uc_metal', C.m(0, .020, .2075), .0168, .011, 24)             # muzzle collar
    for k in range(3):                                                  # electrode crown
        a = TAU * k / 3 + math.pi / 2; cx, cy = math.cos(a) * .0135, .020 + math.sin(a) * .0135
        M = C.m(cx, cy, .220) @ Matrix.Rotation(-.20, 4, Vector((-math.sin(a), math.cos(a), 0)))
        X.cyl('uc_metal', M, .0022, .020, 8, r2=.0012)
        X.sphere('am_lens', C.m(math.cos(a) * .0118, .020 + math.sin(a) * .0118, .2305), .0024, 8)
    X.cyl('am_lens', C.m(0, .020, .2135), .0090, .0025, 24)              # emission lens
    cannon_muzzle = C.p(0, .020, .236); cannon_dir = C.Z.copy()
    # ---------------------------------------------------------------- grapple (little-finger side)
    R = Rig(body, f, -.55, .040, .240)
    X.box('uc_carbon', R.m(0, .002, .056), .040, .016, .110)           # pedestal
    X.box('uc_carbon', R.m(0, .016, .050), .036, .022, .060)           # winch housing
    W = R.m(0, .036, .050, axis='x')                                   # drum across the forearm
    X.cyl('uc_metal', W, .0205, .034, 28)
    for s in (-1, 1): X.cyl('uc_carbon', R.m(s * .019, .036, .050, axis='x'), .0235, .004, 28)  # flanges
    for k in range(5): X.torus('am_cable', R.m(-.0128 + k * .0064, .036, .050, axis='x'), .0213, .0030, 20, 5)  # wound cable
    X.cyl('uc_edge', R.m(.022, .033, .050, axis='x'), .009, .010, 16)   # motor cap
    X.cyl('uc_edge', R.m(0, .017, .150), .0130, .118, 24)               # launch tube
    X.box('uc_glow', R.m(0, .0302, .150), .0030, .0012, .100)           # signal line on the tube
    for z in (.099, .201): X.cyl('uc_metal', R.m(0, .017, z), .0150, .007, 24)  # tube bands
    for s in (-1, 1): X.cyl('uc_metal', R.m(s * .009, .029, .086, axis='x'), .0042, .008, 12)  # guide rollers
    X.cyl('am_anchor', R.m(0, .017, .214), .0112, .018, 16, r2=.0085)   # anchor shank (folded)
    X.cyl('am_anchor', R.m(0, .017, .229), .0085, .014, 16, r2=.0015)   # anchor point
    for k in range(3):                                                  # three folded claws
        a = TAU * k / 3 + math.pi / 6
        M = R.m(math.cos(a) * .0112, .017 + math.sin(a) * .0112, .214) @ Matrix.Rotation(.18, 4, Vector((-math.sin(a), math.cos(a), 0)))
        X.box('am_anchor', M, .005, .005, .024)
    X.torus('uc_glow', R.m(0, .017, .2045), .0128, .0012, 20, 4)
    grapple_muzzle = R.p(0, .017, .232); grapple_dir = R.Z.copy()
    # ---------------------------------------------------------------- shield emitter (front)
    S = Rig(body, f, 1.42, .110, .190, lift=.030)
    X.cyl('uc_carbon', S.m(0, .000, .040, axis='y'), .024, .014, 28)
    X.cyl('uc_metal', S.m(0, .008, .040, axis='y'), .017, .004, 28)
    X.torus('uc_glow', S.m(0, .0104, .040, axis='y'), .0182, .0016, 24, 4)
    X.cyl('uc_edge', S.m(0, .0104, .040, axis='y'), .0110, .002, 24)
    X.cyl('am_lens', S.m(0, .0118, .040, axis='y'), .0038, .0012, 16)
    shield_center = S.p(0, .0115, .040); shield_normal = S.Y.copy()
    # ---------------------------------------------------------------- power bus between cannon and winch
    B = Rig(body, f, -.08, .040, .240)
    X.box('uc_edge', B.m(0, .004, .030), .050, .008, .016)
    for x in (-.016, .016): X.cyl('uc_metal', B.m(x, .009, .030, axis='y'), .003, .004, 10)
    X.objects(P, bevel={'uc_carbon': .0022})
    export_smooth('arm_module_L', P)
    anchors = {
        'cannon': {'muzzle': game(cannon_muzzle), 'direction': game(cannon_dir)},
        'grapple': {'muzzle': game(grapple_muzzle), 'direction': game(grapple_dir)},
        'shield': {'center': game(shield_center), 'normal': game(shield_normal)},
    }
    with open(ANCHORS, 'w') as out:
        out.write('// Généré par tools/blender/arm_module.py : points du module d’avant-bras gauche en pose de liaison (repère du jeu).\n')
        out.write('export const ARM_MODULE_ANCHORS=Object.freeze(' + json.dumps(anchors, separators=(',', ':')) + ');\n')
    print(json.dumps(anchors))


if __name__ == '__main__':
    build()
