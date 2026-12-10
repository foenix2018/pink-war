# Pink Wars — tenues de combat 1 à 5 de GHJU (et LYLU), d'après la planche « GHJU — tenue de combat 01 à 06 ».
#
#   python tools/blender/combat_outfits.py            (STAGES=1,3 pour ne refaire que certaines tenues, ONLY=chest)
#
# Chaque plaque est DÉCOUPÉE SUR LA COMBINAISON du jeu (« AÉGIS IV suit » en pose de liaison, ref/ghju_suit_bind.obj.gz,
# relevée dans le jeu) : son contour est dessiné à plat dans une carte de la surface autour de l'os porteur (abscisse = arc
# autour de l'axe, ordonnée = hauteur le long de l'os), triangulé finement, puis chaque sommet est projeté sur la
# combinaison par un rayon partant de l'axe. La plaque épouse donc le buste, les côtes, les cuisses ; elle est bombée vers
# son centre (`crown`), épaissie vers l'extérieur et ses arêtes sont adoucies. Les rayons ne voient que la zone du corps
# portée par l'os (le tronc ne « voit » pas les bras, la cuisse ne voit pas l'autre jambe).
#
# Un fichier par os porteur et par tenue, cs<N>_<pièce>.pwm (N = 1 à 5), matières :
#   co_plate  coque de la tenue (teinte et grain donnés au chargement : gris clair, céramique, titane, carbonatium, Bastion)
#   co_dark   sous-plaques et panneaux noirs ;  co_glow  liserés lumineux (rose GHJU, bleu LYLU) ;  co_edge  ferrures.
# Ce que montre la planche :
#   01 Tissu technique  plaques gris clair sur le haut du buste (bande noire au sternum, logo rose), une plaque entre les
#                       omoplates, avant-bras, genouillères et grèves ; liserés roses sur les flancs ;
#   02 Céramique        tout le buste et le col, abdominaux segmentés, épaulettes et bras, hanches, coquille, cuisses et
#                       fessiers, genoux, tibias et mollets, chevilles ;
#   03 Titane           coques plus épaisses à pans coupés, épaulières à deux lames, renforts de bras, cuisses à deux lames ;
#   04 Carbonatium      coques ajustées plus fines, épaulière haute, nombreux liserés ;
#   05 Bastion          plastron d'un seul tenant, épaulières enveloppantes à trois lames, cuisses et jambes surcouchées.
import bpy, bmesh, math, os, sys, gzip, tempfile
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import mathutils.geometry as MG
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ultimate_carbon as U  # noqa: E402
from m04_assets import G, finish  # noqa: E402

HERE = U.HERE
OUT = U.OUT

# ---------------------------------------------------------------- corps et zones

# Os du jeu (pose de liaison, repère racine du jeu : y vers le haut, avant = -z), côté droit (+x).
SEG = {
    'torso': ((0, .90, .010), (0, 1.66, .026)),
    'arm': ((.173, 1.492, .015), (.267, 1.258, .043)),
    'forearm': ((.267, 1.258, .043), (.322, 1.005, -.03)),
    'hand': ((.322, 1.005, -.03), (.36, .86, -.04)),
    'thigh': ((.105, .966, -.005), (.113, .55, -.025)),
    'shin': ((.113, .55, -.025), (.14, .149, -.001)),
}


def reset():
    """Scène vide + la combinaison du jeu en pose de liaison (sans la tête : le col s'arrête au cou)."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tmp = os.path.join(tempfile.gettempdir(), 'ghju_suit_bind.obj')
    with gzip.open(os.path.join(HERE, 'ref/ghju_suit_bind.obj.gz')) as src, open(tmp, 'wb') as dst:
        dst.write(src.read())
    bpy.ops.wm.obj_import(filepath=tmp, forward_axis='NEGATIVE_Z', up_axis='Y')
    body = bpy.context.selected_objects[0]
    body.name = 'reference'
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bm = bmesh.new()
    bm.from_mesh(body.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 1.62], context='VERTS')
    bm.to_mesh(body.data)
    bm.free()
    return body


def _seg_dist(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * t)).length


_REGIONS = {}


def region(body, names):
    """BVH de la partie du corps la plus proche des os nommés (ex. ('torso',) ou ('arm', 'torso')), par côté."""
    key = tuple(sorted(names))
    if key in _REGIONS:
        return _REGIONS[key]
    segs = []
    for name, (a, b) in SEG.items():
        for side in (1, -1):
            if name == 'torso' and side < 0:
                continue
            segs.append((name, side, G(a[0] * side, a[1], a[2]), G(b[0] * side, b[1], b[2])))
    me = body.data
    lab = []
    for v in me.vertices:
        best = min(segs, key=lambda s: _seg_dist(v.co, s[2], s[3]))
        lab.append((best[0], best[1]))
    verts = [v.co.copy() for v in me.vertices]
    out = {}
    for side in (1, -1):
        def ok(i):
            return lab[i][0] in names and (lab[i][0] == 'torso' or lab[i][1] == side)
        keep = [tuple(p.vertices) for p in me.polygons if sum(1 for i in p.vertices if ok(i)) * 2 >= len(p.vertices)]
        out[side] = BVHTree.FromPolygons(verts, keep)
    _REGIONS[key] = out
    return out


class Frame:
    """Carte de surface autour d'un axe (repère du jeu). x = arc (m) à `R` depuis l'avant, + vers l'extérieur (droite du
    personnage pour le tronc) ; y = hauteur le long de l'axe depuis `origin`. Côté gauche = miroir."""
    def __init__(self, origin, tip, side, R, names, rmax):
        self.side = side
        o = Vector((origin[0] * side, origin[1], origin[2]))
        t = Vector((tip[0] * side, tip[1], tip[2]))
        self.o = o
        self.u = (t - o).normalized()
        front = Vector((0, 0, -1))
        w = front - self.u * front.dot(self.u)
        self.w = w.normalized()
        lat = Vector((side, 0, 0))
        s = lat - self.u * lat.dot(self.u) - self.w * lat.dot(self.w)
        self.s = s.normalized()
        self.R = R
        self.names = names
        self.rmax = rmax

    def axis(self, y):
        return self.o + self.u * y

    def dir(self, x):
        a = math.pi / 2 - x / self.R
        return self.s * math.cos(a) + self.w * math.sin(a)

    def radius(self, tree, x, y):
        o = G(*self.axis(y))
        d = G(*self.dir(x)).normalized()
        best = None
        start = o.copy()
        travelled = 0.0
        for _ in range(16):
            hit, n, i, dist = tree.ray_cast(start, d, self.rmax - travelled)
            if hit is None:
                break
            travelled += dist + 1e-4
            best = travelled
            start = hit + d * 1e-4
        return best

    def point(self, x, y, r):
        return G(*(self.axis(y) + self.dir(x) * r))


def torso_frame():
    return Frame((0, 0, .02), (0, 1, .02), 1, .14, ('torso',), .26)


def limb_frame(kind, side, R, names=None, rmax=.14):
    a, b = SEG[kind]
    return Frame(a, b, side, R, names or (kind,), rmax)


# ---------------------------------------------------------------- contours 2D

def soften(pts, d, passes=2):
    """Coins adoucis : chaque coin est remplacé par deux points à `d` de lui (deux passes ≈ arrondi)."""
    for _ in range(passes):
        out = []
        n = len(pts)
        for i in range(n):
            p0, p1, p2 = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % n])
            a, b = p0 - p1, p2 - p1
            if a.length < 1e-6 or b.length < 1e-6:
                continue
            out.append(p1 + a.normalized() * min(d, a.length / 3))
            out.append(p1 + b.normalized() * min(d, b.length / 3))
        pts = [(p.x, p.y) for p in out]
        d *= .5
    return pts


def resample(pts, step):
    out = []
    n = len(pts)
    for i in range(n):
        a, b = Vector(pts[i]), Vector(pts[(i + 1) % n])
        k = max(1, int(math.ceil((b - a).length / step)))
        for j in range(k):
            out.append(a.lerp(b, j / k))
    return out


def inside(p, poly):
    c = False
    n = len(poly)
    for i in range(n):
        a, b = poly[i], poly[i - 1]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0]:
            c = not c
    return c


def edge_dist(p, poly):
    best = 1e9
    for i in range(len(poly)):
        a, b = Vector(poly[i - 1]), Vector(poly[i])
        ab = b - a
        t = 0.0 if ab.length_squared < 1e-12 else max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
        best = min(best, (p - (a + ab * t)).length)
    return best


def area(poly):
    return sum(poly[i - 1][0] * poly[i][1] - poly[i][0] * poly[i - 1][1] for i in range(len(poly))) / 2


def mirror(poly):
    return [(-x, y) for x, y in reversed(poly)]


def stroke(path, w):
    """Contour d'un trait de largeur w le long d'une polyligne (liserés)."""
    P = [Vector(p) for p in path]
    left, right = [], []
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        n = Vector((-t.y, t.x)) * (w / 2)
        left.append(p + n)
        right.append(p - n)
    return [(v.x, v.y) for v in left + right[::-1]]


# ---------------------------------------------------------------- plaques

def facet_radius(spec, o, d, r0):
    """Rayon du dessous de la plaque à facettes le long du rayon (o, d) : polyèdre circonscrit (le plus proche des plans
    des facettes qui font face au rayon), jamais sous la combinaison décollée (r0) ni plus de `gap` au-dessus."""
    planes, gap = spec['planes'], spec['gap']
    r = None
    for p0, n in planes:
        den = n.dot(d)
        if den > .3:
            t = n.dot(p0 - o) / den
            r = t if r is None else min(r, t)
    if r is None:
        return r0
    return min(max(r, r0), r0 + gap)


def plate(P, f, body, poly, off, thick, mat='co_plate', crown=0.0, cw=.03, bevel=None, step=.012, soft=.003,
          base=None, facet='auto', gap=.035):
    """Plaque de coque découpée sur la combinaison : contour `poly` dans la carte de `f`, décollée de `off`, épaisse de
    `thick`. La surface est FACETTÉE : la plaque est l'enveloppe de plans tangents à la combinaison (un tous les `facet`
    mètres), d'où des pans plats et des arêtes vives comme une coque d'armure, posés sans s'enfoncer dans le corps.
    `base` = spec d'une plaque sous-jacente (liseré posé dessus). Renvoie la spec de la plaque."""
    if soft:
        poly = soften(poly, soft)
    if area(poly) < 0:
        poly = poly[::-1]
    ring = resample(poly, step)
    pts = list(ring)
    xs = [p[0] for p in poly]
    ys = [p[1] for p in poly]
    gy = min(ys) + step * .5
    row = 0
    while gy < max(ys):
        gx = min(xs) + (step * .5 if row % 2 else 0)
        while gx < max(xs):
            q = Vector((gx, gy))
            if inside((gx, gy), poly) and edge_dist(q, poly) > step * .55:
                pts.append(q)
            gx += step
        gy += step * .866
        row += 1
    tree = region(body, f.names)[f.side]

    def mesh(points, edges):
        """Triangulation de la carte, rayons de la combinaison (complétés puis lissés), axe et direction par sommet."""
        vs, es, fs, ov, oe, of = MG.delaunay_2d_cdt([Vector(p) for p in points], edges, [list(range(len(ring)))], 1, 1e-7)
        R = [f.radius(tree, v.x, v.y) for v in vs]
        nb = [set() for _ in vs]
        for tri in fs:
            for i in range(len(tri)):
                a, b = tri[i], tri[i - 1]
                nb[a].add(b)
                nb[b].add(a)
        known = sorted(r for r in R if r)
        med = known[len(known) // 2] if known else .1
        # Rayons manquants (rayon passé entre deux zones) : complétés par les voisins, puis lissés.
        for _ in range(60):
            if all(R):
                break
            R2 = list(R)
            for i, r in enumerate(R):
                if not r:
                    k = [R[j] for j in nb[i] if R[j]]
                    if k:
                        R2[i] = sum(k) / len(k)
            R = R2
        R = [r or med for r in R]
        for _ in range(8):
            R = [(R[i] * 2 + sum(R[j] for j in nb[i])) / (2 + len(nb[i])) for i in range(len(R))]
        O = [G(*f.axis(v.y)) for v in vs]
        D = [G(*f.dir(v.x)).normalized() for v in vs]
        return vs, fs, R, O, D

    vs, fs, R, O, D = mesh(pts, [])
    S = [O[i] + D[i] * (R[i] + off) for i in range(len(vs))]
    # Plans des facettes : une grille de centres dans la carte ; normale moyenne de la surface autour, plan repoussé
    # au-dessus de tous les points voisins (la plaque ne traverse jamais la combinaison).
    planes = []
    if facet:
        w, h = max(xs) - min(xs), max(ys) - min(ys)
        if facet == 'auto':  # membres : pans longitudinaux d'environ un rayon de large ; tronc : grille de 6 cm
            facet = (max(2, round(w / (f.R * 1.1))), max(1, round(h / .10))) if f.R < .1 else .06
        if isinstance(facet, tuple):  # (colonnes, rangées)
            nx, ny = facet
        else:
            nx, ny = max(1, round(w / facet)), max(1, round(h / facet))
        for j in range(ny):
            for i in range(nx):
                cx, cy = min(xs) + w * (i + .5) / nx, min(ys) + h * (j + .5) / ny
                rx, ry = w / nx * .6, h / ny * .6
                near = [k for k, v in enumerate(vs) if abs(v.x - cx) < rx and abs(v.y - cy) < ry]
                if len(near) < 3:
                    continue
                n = Vector()
                for k in near:
                    n += D[k]
                tris = [t for t in fs if all(k in near for k in t)]
                if tris:
                    n = Vector()
                    for t in tris:
                        fn = (S[t[1]] - S[t[0]]).cross(S[t[2]] - S[t[0]])
                        if fn.dot(D[t[0]]) < 0:
                            fn = -fn
                        n += fn
                n.normalize()
                c = sum((S[k] for k in near), Vector()) / len(near)
                lift = max(n.dot(S[k] - c) for k in near)
                planes.append((c + n * lift, n))
    if len(planes) > 1:
        # Arêtes nettes : un sommet exactement sur chaque arête entre deux pans, reliés par des arêtes imposées.
        def pid(q):
            o, d = G(*f.axis(q.y)), G(*f.dir(q.x)).normalized()
            best, bi = None, -1
            for k, (p0, n) in enumerate(planes):
                den = n.dot(d)
                if den > .3:
                    t = n.dot(p0 - o) / den
                    if best is None or t < best:
                        best, bi = t, k
            return bi
        ids = [pid(v) for v in vs]
        cut = {}
        for tri in fs:
            for e in range(3):
                a, b = tri[e], tri[(e + 1) % 3]
                key = (min(a, b), max(a, b))
                if key in cut or ids[a] == ids[b] or ids[a] < 0 or ids[b] < 0:
                    continue
                lo, hi = 0.0, 1.0
                pa, pb = Vector(vs[a]), Vector(vs[b])
                for _ in range(12):
                    m = (lo + hi) / 2
                    if pid(pa.lerp(pb, m)) == ids[a]:
                        lo = m
                    else:
                        hi = m
                m = (lo + hi) / 2
                if .2 < m < .8:  # trop près d'un sommet : on garde le sommet (pas de triangle écrasé)
                    cut[key] = pa.lerp(pb, m)
        if cut:
            extra, index = list(pts), {}
            for key, q in cut.items():
                index[key] = len(extra)
                extra.append(q)
            edges = []
            for tri in fs:
                ks = [index[k] for k in ((min(tri[e], tri[(e + 1) % 3]), max(tri[e], tri[(e + 1) % 3])) for e in range(3)) if k in index]
                if len(ks) == 2:
                    edges.append(tuple(ks))
            vs, fs, R, O, D = mesh(extra, edges)
    spec = {'planes': planes, 'gap': gap, 'off': off, 'thick': thick}
    bm = bmesh.new()
    bv = []
    for i, v in enumerate(vs):
        r = facet_radius(spec, O[i], D[i], R[i] + off) if planes else R[i] + off
        if base:
            rb = facet_radius(base, O[i], D[i], R[i] + base['off']) if base['planes'] else R[i] + base['off']
            r = max(r, rb + base['thick'] * 1.15 + .0004)
        bv.append(bm.verts.new(O[i] + D[i] * r))
    for tri in fs:
        try:
            bm.faces.new([bv[i] for i in tri])
        except ValueError:
            pass
    # Normales vers l'extérieur (loin de l'axe) avant d'épaissir.
    bmesh.ops.dissolve_degenerate(bm, dist=2e-4, edges=bm.edges)
    if planes:  # pans plats : les triangles coplanaires sont fusionnés (bien moins de triangles, même forme)
        bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1.2), verts=bm.verts, edges=bm.edges)
        bmesh.ops.triangulate(bm, faces=bm.faces, quad_method='BEAUTY', ngon_method='BEAUTY')
    bm.normal_update()
    c = G(*f.axis(sum(ys) / len(ys)))
    if sum(1 for fc in bm.faces if (fc.calc_center_median() - c).dot(fc.normal) > 0) < len(bm.faces) / 2:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new('plate')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('plate', me)
    bpy.context.scene.collection.objects.link(ob)
    so = ob.modifiers.new('thick', 'SOLIDIFY')
    so.thickness = thick
    so.offset = 1
    so.use_rim = True
    so.use_even_offset = False
    bw = thick * .6 if bevel is None else bevel
    if bw:
        b = ob.modifiers.new('chamfer', 'BEVEL')
        b.width = bw
        b.segments = 1
        b.limit_method = 'ANGLE'
        b.angle_limit = math.radians(50)
        b.use_clamp_overlap = True
    bpy.context.view_layer.objects.active = ob
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    m = bpy.data.materials.get(mat) or bpy.data.materials.new(mat)
    ob.data.materials.append(m)
    P.append(ob)
    return spec


def line(P, f, body, path, w=.0035, on=None, off=.0015, mat='co_glow'):
    """Liseré lumineux : trait de largeur w posé sur la plaque `on` (ou sur la combinaison)."""
    return plate(P, f, body, stroke(path, w), off if on is None else .0005, .0012, mat=mat, bevel=0, step=.03, soft=0,
                 base=on, facet=0)


def both(fn):
    """Applique fn(sgn) aux deux côtés du tronc (sgn = +1 droite, -1 gauche ; la carte du tronc est symétrique en x)."""
    for sgn in (1, -1):
        fn(sgn)


def mx(poly, sgn):
    return poly if sgn > 0 else mirror(poly)


def export(name, P):
    """Fusion, nettoyage, normales lissées avec arêtes vives par angle, puis la chaîne commune (UV, glTF → .pwm)."""
    bpy.ops.object.select_all(action='DESELECT')
    for p in P:
        p.select_set(True)
    bpy.context.view_layer.objects.active = P[0]
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(ob.data)
    bm.free()
    for p in ob.data.polygons:  # coques à facettes : ombrage plat, arêtes vives
        p.use_smooth = False
    ref = bpy.data.objects.get('reference')
    if ref:
        ref.hide_render = False
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    finish(ob, name, 64, 1, OUT, ao_distance=.08, floor=False)
    for ext in ('_ao.jpg', '_ao.png'):
        p = os.path.join(OUT, name + ext)
        if os.path.exists(p):
            os.remove(p)
    print('%s: %d triangles' % (name, tris))


# ---------------------------------------------------------------- réglages par tenue

# décollement, épaisseur, bombé de la coque principale, adoucissement des coins (pans coupés au titane / Bastion)
OFF = {1: .0025, 2: .003, 3: .004, 4: .003, 5: .006}
THK = {1: .004, 2: .005, 3: .006, 4: .005, 5: .008}
CROWN = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}  # plus de bombé : coques à facettes planes
SOFT = {1: .004, 2: .004, 3: .003, 4: .003, 5: .003}


def P_(s, **kw):
    d = dict(off=OFF[s], thick=THK[s], crown=CROWN[s], soft=SOFT[s])
    d.update(kw)
    return d


# ---------------------------------------------------------------- pièces
# Tronc : x = arc à 14 cm depuis le milieu du devant (latéral ≈ 0,22 ; milieu du dos ≈ ±0,44), y = hauteur absolue.
B = .44


def chest(s):
    """Plastron (os Spine2) : poitrine, col, flancs hauts, dos ; bande centrale et logo."""
    body = reset()
    P = []
    f = torso_frame()
    gap = {1: .026, 2: .010, 3: .012, 4: .012, 5: 0}[s]
    if s == 5:
        # Plastron d'un seul tenant, bord bas en pointe sous le sternum, épaules coupées en biais.
        poly = [(-.160, 1.505), (-.060, 1.535), (.060, 1.535), (.160, 1.505), (.205, 1.430), (.200, 1.330),
                (.120, 1.290), (0, 1.262), (-.120, 1.290), (-.200, 1.330), (-.205, 1.430)]
        sp = plate(P, f, body, poly, **P_(s, cw=.05))
        line(P, f, body, [(-.13, 1.515), (0, 1.530), (.13, 1.515)], .004, on=sp)
        line(P, f, body, [(-.17, 1.335), (-.09, 1.300), (0, 1.282), (.09, 1.300), (.17, 1.335)], .0035, on=sp)
        line(P, f, body, [(-.012, 1.44), (.012, 1.44)], .010, on=sp)

        def flank5(sgn):
            fl = [(.215, 1.425), (.240, 1.410), (.245, 1.300), (.230, 1.250), (.195, 1.315)]
            plate(P, f, body, mx(fl, sgn), **P_(s, cw=.025))
        both(flank5)
    else:
        top = {1: 1.522, 2: 1.525, 3: 1.520, 4: 1.518}[s]
        low = {1: 1.318, 2: 1.300, 3: 1.295, 4: 1.305}[s]
        out = {1: .200, 2: .205, 3: .210, 4: .200}[s]

        def bust(sgn):
            poly = [(gap, low + .018), (gap, top - .012), (.045, top), (.120, top - .012), (out - .015, top - .055),
                    (out, 1.420), (out - .005, low + .030), (.120, low), (.060, low - .004)]
            if s == 3:  # titane : pans coupés plus francs
                poly = [(gap, low + .02), (gap, top - .02), (.05, top), (.125, top - .015), (out, top - .07),
                        (out, low + .035), (.13, low), (.05, low)]
            sp = plate(P, f, body, mx(poly, sgn), **P_(s, cw=.04))
            line(P, f, body, [(sgn * (gap + .02), low + .016), (sgn * .09, low + .010), (sgn * (out - .02), low + .030)],
                 .003, on=sp)
            if s == 4:  # carbonatium : liseré du col
                line(P, f, body, [(sgn * (gap + .015), top - .022), (sgn * .11, top - .030), (sgn * (out - .03), top - .065)],
                     .003, on=sp)
            if s >= 2:  # flanc sous l'aisselle
                fl = [(out + .010, 1.425), (.240, 1.410), (.245, 1.300), (.230, 1.250), (out - .005, low - .010)]
                plate(P, f, body, mx(fl, sgn), **P_(s, cw=.025))
        both(bust)
        if s >= 2:  # col : deux plaques sous la clavicule autour du cou
            def collar(sgn):
                poly = [(.014, 1.528), (.020, 1.556), (.070, 1.548), (.115, 1.522), (.100, 1.512), (.050, 1.520)]
                plate(P, f, body, mx(poly, sgn), **P_(s, off=OFF[s] + .004, crown=0, cw=.01, soft=.004))
            both(collar)
        if s == 1:  # bande centrale noire et logo rose
            band = [(-gap - .004, 1.290), (gap + .004, 1.290), (gap + .004, 1.535), (-gap - .004, 1.535)]
            sp = plate(P, f, body, band, off=.0018, thick=.003, mat='co_dark', crown=0, soft=.004, bevel=.001)
            line(P, f, body, [(-.012, 1.47), (.012, 1.47)], .008, on=sp)
        else:
            line(P, f, body, [(-.010, 1.475), (.010, 1.475)], .007, off=.0025)

    def back(sgn):
        if s == 1:  # plaque d'omoplate, liseré en X vers l'épaule
            poly = [(B - .012, 1.300), (B - .012, 1.480), (B - .050, 1.505), (B - .115, 1.470), (B - .120, 1.360),
                    (B - .070, 1.300)]
            sp = plate(P, f, body, mx(poly, sgn), **P_(s, cw=.03))
            line(P, f, body, [(sgn * (B - .030), 1.320), (sgn * (B - .095), 1.460)], .003, on=sp)
        else:
            lo = {2: 1.250, 3: 1.245, 4: 1.255, 5: 1.235}[s]
            poly = [(B - .008, lo), (B - .008, 1.505), (B - .060, 1.530), (B - .150, 1.495), (B - .195, 1.420),
                    (B - .195, 1.300), (B - .140, lo - .010)]
            sp = plate(P, f, body, mx(poly, sgn), **P_(s, cw=.04))
            line(P, f, body, [(sgn * (B - .020), lo + .02), (sgn * (B - .020), 1.48)], .003, on=sp)
            if s >= 4:
                line(P, f, body, [(sgn * (B - .035), 1.505), (sgn * (B - .150), 1.470)], .003, on=sp)
    both(back)
    export('cs%d_chest' % s, P)


def abdomen(s):
    """Abdominaux segmentés (os Spine1), côtes, bas du dos, liserés des flancs."""
    body = reset()
    P = []
    f = torso_frame()
    if s >= 2:
        # Bandes segmentées de part et d'autre de la ligne médiane, en écailles : chaque bande recouvre la suivante,
        # bouts coupés en pointe (planche : abdomen en plaques hexagonales empilées).
        w = {2: .080, 3: .086, 4: .078, 5: .092}[s]
        rows = 4
        top, bot = 1.300, 1.100
        hh = (top - bot) / rows
        for k in range(rows):
            y1 = top - k * hh + (.004 if k else 0)
            y0 = y1 - hh - .004

            def seg(sgn, y0=y0, y1=y1, k=k):
                ww = w - k * .007
                ym = (y0 + y1) / 2
                poly = [(.006, y0 + .004), (.006, y1 - .002), (ww - .018, y1), (ww, ym + .004), (ww - .010, y0)]
                plate(P, f, body, mx(poly, sgn), **P_(s, off=OFF[s] + .0028 * (rows - 1 - k), facet=(2, 1)))
            both(seg)

        def ribs(sgn):
            poly = [(w + .010, 1.285), (.150, 1.290), (.178, 1.245), (.168, 1.150), (w + .006, 1.118)]
            sp = plate(P, f, body, mx(poly, sgn), **P_(s, cw=.025))
            if s >= 3:
                line(P, f, body, [(sgn * (w + .028), 1.140), (sgn * (w + .028), 1.255)], .003, on=sp)
        both(ribs)

        def lower_back(sgn):
            poly = [(B - .010, 1.110), (B - .010, 1.235), (B - .110, 1.240), (B - .130, 1.120)]
            plate(P, f, body, mx(poly, sgn), **P_(s, cw=.03))
        both(lower_back)
    xg = {1: .062, 2: .090, 3: .094, 4: .088, 5: .102}[s]
    if s in (1, 2, 4):  # liserés roses de part et d'autre du ventre
        def flank(sgn):
            line(P, f, body, [(sgn * xg, 1.100), (sgn * (xg + .004), 1.200), (sgn * (xg - .004), 1.300)], .0035,
                 off=.0016 if s == 1 else OFF[s])
        both(flank)
    if s == 1:  # liseré sous le buste
        def under(sgn):
            line(P, f, body, [(sgn * .035, 1.312), (sgn * .090, 1.300), (sgn * .160, 1.318)], .003, off=.0016)
        both(under)
    export('cs%d_abdomen' % s, P)


def hips(s):
    """Coquille sous la ceinture (os Hips, tenues 2 à 5)."""
    body = reset()
    P = []
    f = Frame((0, 0, .01), (0, 1, .01), 1, .13, ('torso', 'thigh'), .24)
    code = [(-.055, 1.000), (.055, 1.000), (.040, .950), (.012, .915), (-.012, .915), (-.040, .950)]
    sp = plate(P, f, body, code, **P_(s, cw=.025))
    if s >= 3:
        line(P, f, body, [(0, .925), (0, .985)], .003, on=sp)

    # (pas de plaque latérale : les étuis de hanche du jeu occupent ce côté de la ceinture)
    export('cs%d_hips' % s, P)


def arm(s, side):
    """Épaule et bras (os Arm) : épaulette (tenue 2), épaulière à 2 / 3 lames, plaque de bras."""
    body = reset()
    P = []
    tag = 'R' if side > 0 else 'L'
    # x = arc à 5 cm depuis l'avant du bras, + vers l'extérieur (latéral ≈ 0,079 ; arrière ≈ 0,157)
    f = limb_frame('arm', side, .05, ('arm', 'torso'), .16)
    lames = {2: 1, 3: 2, 4: 2, 5: 3}[s]
    h0 = {2: -.055, 3: -.070, 4: -.075, 5: -.085}[s]
    hh = {2: .085, 3: .070, 4: .068, 5: .060}[s]
    wide = {2: .07, 3: .085, 4: .080, 5: .105}[s]
    c = .079
    fa = limb_frame('arm', side, .05, ('arm',), .16)  # épaulières : sur le deltoïde seul (sinon le cou crée des pointes)
    for k in range(lames):
        y0 = h0 + k * hh * .72
        y1 = y0 + hh
        ww = wide - k * .008
        poly = [(c - ww, y1 - .02), (c - ww + .015, y0 + .004), (c, y0 - .004), (c + ww - .015, y0 + .004),
                (c + ww, y1 - .02), (c + ww - .01, y1), (c - ww + .01, y1)]
        lift = OFF[s] + .010 + (lames - 1 - k) * .006 + (.010 if s == 5 else 0)
        sp = plate(P, fa, body, poly, **P_(s, off=lift, cw=.03))
        if (s == 4 and k == 0) or (s in (3, 5) and k == 1):
            line(P, fa, body, [(c - ww + .02, y1 - .012), (c + ww - .02, y1 - .012)], .003, on=sp)
    y0 = h0 + (lames - 1) * hh * .72 + hh + .008
    sp = plate(P, f, body, [(.020, y0), (.150, y0), (.140, .205), (.030, .205)], **P_(s, cw=.02))
    if s >= 3:
        line(P, f, body, [(c, y0 + .02), (c, .19)], .003, on=sp)
    export('cs%d_arm_%s' % (s, tag), P)


def forearm(s, side):
    body = reset()
    P = []
    tag = 'R' if side > 0 else 'L'
    f = limb_frame('forearm', side, .038, ('forearm',), .10)
    if s == 1:  # plaque allongée sur le dessus de l'avant-bras
        plate(P, f, body, [(-.010, .040), (.085, .040), (.080, .200), (0, .200)], **P_(s, cw=.02))
    else:
        n = {2: 1, 3: 2, 4: 2, 5: 3}[s]
        spans = {1: [(.030, .215)], 2: [(.030, .118), (.110, .215)], 3: [(.028, .092), (.086, .152), (.146, .218)]}[n]
        for k, (y0, y1) in enumerate(spans):
            sp = plate(P, f, body, [(-.045, y0), (.150, y0), (.145, y1), (-.040, y1)],
                       **P_(s, off=OFF[s] + .003 * (len(spans) - 1 - k), cw=.02))
            if k == len(spans) - 1:
                line(P, f, body, [(.060, y0 + .012), (.060, y1 - .012)], .003, on=sp)
    export('cs%d_forearm_%s' % (s, tag), P)


def thigh(s, side):
    """Cuisse (os UpLeg) : grande plaque avant-extérieur (deux lames au titane et à Bastion) et fessier."""
    body = reset()
    P = []
    tag = 'R' if side > 0 else 'L'
    # x = arc à 7 cm depuis l'avant de la cuisse, + vers l'extérieur (latéral ≈ 0,11 ; arrière ≈ 0,22)
    f = limb_frame('thigh', side, .07, ('thigh',), .15)
    if s in (3, 5):
        sp = plate(P, f, body, [(-.040, .060), (.150, .050), (.155, .200), (-.030, .210)], **P_(s, off=OFF[s] + .005, cw=.035))
        plate(P, f, body, [(-.030, .195), (.140, .190), (.130, .335), (-.015, .340)], **P_(s, cw=.035))
        line(P, f, body, [(.110, .075), (.110, .190)], .003, on=sp)
    else:
        sp = plate(P, f, body, [(-.040, .060), (.150, .050), (.150, .250), (.110, .335), (-.015, .335)], **P_(s, cw=.04))
        line(P, f, body, [(.125, .080), (.125, .240)], .0035, on=sp)
        if s == 4:
            line(P, f, body, [(-.015, .080), (-.010, .300)], .003, on=sp)
    g = limb_frame('thigh', side, .07, ('thigh', 'torso'), .17)  # le fessier est porté par la cuisse mais pris sur le bassin
    plate(P, g, body, [(.170, -.010), (.300, -.010), (.300, .105), (.180, .120)], **P_(s, cw=.035))
    export('cs%d_thigh_%s' % (s, tag), P)


def shin(s, side):
    """Genouillère, grève (et mollet à partir de la tenue 2), manchette de cheville."""
    body = reset()
    P = []
    tag = 'R' if side > 0 else 'L'
    # x = arc à 5,5 cm depuis l'avant du tibia, + vers l'extérieur (latéral ≈ 0,086 ; arrière ≈ 0,173)
    f = limb_frame('shin', side, .055, ('shin', 'thigh'), .13)
    kw = {1: .052, 2: .058, 3: .064, 4: .058, 5: .072}[s]
    knee = [(-kw, -.010), (-kw + .015, -.055), (0, -.068), (kw - .015, -.055), (kw, -.010), (kw - .012, .045),
            (-kw + .012, .045)]
    sp = plate(P, f, body, knee, **P_(s, off=OFF[s] + .006 + (.006 if s == 5 else 0), crown=CROWN[s] + .004, cw=.035))
    if s >= 3:
        line(P, f, body, [(-kw + .02, .030), (kw - .02, .030)], .003, on=sp)
    gw = {1: .070, 2: .080, 3: .085, 4: .078, 5: .095}[s]
    if s == 5:
        a = plate(P, f, body, [(-gw, .060), (gw, .060), (gw, .200), (-gw, .200)], **P_(s, off=OFF[s] + .005, cw=.03))
        plate(P, f, body, [(-gw + .008, .190), (gw - .008, .190), (gw - .012, .340), (-gw + .012, .340)], **P_(s, cw=.03))
        line(P, f, body, [(0, .08), (0, .185)], .003, on=a)
    else:
        g = plate(P, f, body, [(-gw, .065), (gw, .065), (gw - .010, .335), (-gw + .010, .335)], **P_(s, cw=.035))
        if s >= 3:
            line(P, f, body, [(0, .09), (0, .30)], .003, on=g)
    if s >= 2:  # mollet et manchette de cheville
        plate(P, f, body, [(.115, .080), (.235, .080), (.230, .260), (.120, .260)], **P_(s, cw=.03))
        plate(P, f, body, [(-.17, .345), (.25, .345), (.25, .378), (-.17, .378)],
              **P_(s, off=OFF[s] + .002, crown=0, soft=.004, cw=.01))
    export('cs%d_shin_%s' % (s, tag), P)


def pieces(s):
    out = {'chest': lambda: chest(s), 'abdomen': lambda: abdomen(s),
           'forearm_R': lambda: forearm(s, 1), 'forearm_L': lambda: forearm(s, -1),
           'shin_R': lambda: shin(s, 1), 'shin_L': lambda: shin(s, -1)}
    if s >= 2:
        out.update({'hips': lambda: hips(s), 'arm_R': lambda: arm(s, 1), 'arm_L': lambda: arm(s, -1),
                    'thigh_R': lambda: thigh(s, 1), 'thigh_L': lambda: thigh(s, -1)})
    return out


if __name__ == '__main__':
    stages = [int(x) for x in os.environ.get('STAGES', '1,2,3,4,5').split(',')]
    only = os.environ.get('ONLY')
    for s in stages:
        for name, fn in pieces(s).items():
            if only and not name.startswith(only):
                continue
            fn()
