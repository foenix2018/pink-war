# Pink Wars — avant-bras de la vue à la première personne : manche de la combinaison et armure de chaque tenue.
#
#   python tools/blender/fps_bras.py [manche 1 2 3 4 5 6]
#
# La forme vient du personnage : section de sa combinaison relevée tous les 6 mm autour des os (ref/ghju_suit_bind.obj.gz),
# lissée, puis plis du tissu au poignet et au coude. Les coques de chaque tenue sont construites sur cette même section :
# elles touchent la manche partout, à l'échelle 1, sans être agrandies. Bras droit seulement, le gauche est son miroir.
# Repère : origine au poignet, x vers le coude, y vers le dos de la main, z = x × y (mètres).
# Produit dist/assets/heroes/fps_manche.pwm et fps_bras_1…6.pwm (position, normale, uv métrique, ombre par sommet).
import bpy, bmesh, sys, os, math, json, struct
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import combat_outfits as C
TAU = 2 * math.pi
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../dist/assets/heroes')
# os du personnage (mêmes points que REBUILT_ARMS_BIND dans fps-outfit-arms.js)
POIGNET, COUDE, EPAULE = np.array([.3217506, 1.0049699, -.0302294]), np.array([.2673818, 1.2583227, .0432317]), np.array([.173, 1.492, .015])
INDEX, POUCE = np.array([.3245071, .8917912, -.0221229]), np.array([.3253913, .9592626, -.0540105])
e1 = COUDE - POIGNET; LA = float(np.linalg.norm(e1)); e1 /= LA
b_ = np.cross(INDEX - POIGNET, POUCE - INDEX); e2 = b_ - e1 * (b_ @ e1); e2 /= np.linalg.norm(e2); e3 = np.cross(e1, e2)
LH = .262                                   # du coude à la coupe du haut du bras
s_ = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
# manchette courte du gant au poignet (demi-largeur z, demi-épaisseur y, mètres, échelle du jeu comprise)
GANT = (.0362, .0222)

def releve():
    """rayon de la combinaison : R[i, j] à x = X[i] (0 = poignet, > LA = haut du bras) et angle A[j] depuis le dos de la main"""
    corps = C.reset(); X = np.arange(-.006, LA + LH, .006); A = np.arange(64) * TAU / 64; R = np.full((len(X), 64), np.nan)
    arbre = {k: C.region(corps, n)[1] for k, n in (('bas', ('forearm', 'arm')), ('haut', ('arm', 'forearm')))}
    for i, x in enumerate(X):
        o, d1 = (POIGNET + e1 * x, e1) if x <= LA else (COUDE + (EPAULE - COUDE) / np.linalg.norm(EPAULE - COUDE) * (x - LA), (EPAULE - COUDE) / np.linalg.norm(EPAULE - COUDE))
        y = e2 - d1 * (e2 @ d1); y /= np.linalg.norm(y); z = np.cross(d1, y)
        for j, a in enumerate(A):
            d = y * math.cos(a) + z * math.sin(a); O = C.G(*o); D = C.G(*d).normalized(); h = arbre['bas' if x < LA else 'haut'].ray_cast(O, D, .085)
            if h[0] is not None: R[i, j] = h[3]
    # trous et rayons partis vers un autre membre : médiane des voisins, puis lissage périodique
    m = np.nanmedian(R, 1, keepdims=True); m = np.where(np.isnan(m), np.nanmedian(m), m); R[np.abs(R / m - 1) > .5] = np.nan
    for _ in range(80):
        k = np.isnan(R)
        if not k.any(): break
        V = np.stack([np.roll(R, 1, 1), np.roll(R, -1, 1), np.vstack([R[1:], R[-1:]]), np.vstack([R[:1], R[:-1]])]); q = np.nanmean(np.where(np.isnan(V), np.nan, V), 0) if not np.isnan(V).all(0).all() else m; R[k] = q[k]
    for _ in range(10):
        R = (np.roll(R, 1, 1) + np.roll(R, -1, 1) + 2 * R) / 4; R[1:-1] = (R[:-2] + R[2:] + 2 * R[1:-1]) / 4
    # coude plié : la combinaison garde son volume (les rayons relevés bras tendu l'amincissent)
    k = np.exp(-((X - LA) / .060) ** 2)[:, None]; m = R.mean(1, keepdims=True); R = R + k * np.maximum(0, .0475 - m)
    return X, A, R

class Bras:
    def __init__(s): s.X, s.A, s.R = releve()
    def nu(s, x, a):
        """rayon de la combinaison sans plis, raccordé à la manchette du gant sur les cinq premiers centimètres"""
        x = np.asarray(x, float); a = np.asarray(a, float) % TAU; i = np.clip((x - s.X[0]) / .006, 0, len(s.X) - 1.001); j = a / TAU * 64; i0 = i.astype(int); j0 = j.astype(int) % 64; f, g = i - i0, j - j.astype(int); j1 = (j0 + 1) % 64
        r = (s.R[i0, j0] * (1 - g) + s.R[i0, j1] * g) * (1 - f) + (s.R[i0 + 1, j0] * (1 - g) + s.R[i0 + 1, j1] * g) * f
        c = 1 / np.sqrt((np.sin(a) / GANT[0]) ** 2 + (np.cos(a) / GANT[1]) ** 2); w = 1 - s_(.0, .062, x); return r * (1 - w) + c * w
    def pli(s, x, a):
        """plis du tissu : bourrelets serrés au poignet, écrasement au creux du coude, tension en biais sur le muscle"""
        x = np.asarray(x, float); a = np.asarray(a, float); b = lambda c, l, p, k, t: np.exp(-((x + t * np.sin(a + p) - c) / l) ** 2) * (.55 + .45 * np.cos(k * a + p))
        h = 0
        for c, l, p, k, t, q in ((.016, .0035, .4, 1, .003, .0011), (.026, .0040, 2.6, 2, .004, .0014), (.038, .0050, 4.4, 1, .006, .0012)): h = h + q * b(c, l, p, k, t)
        creux = .5 - .5 * np.cos(a)          # vers la paume : intérieur du coude
        for c, l, p, q in ((LA - .052, .0065, .3, .0020), (LA - .034, .0060, 1.2, .0030), (LA - .015, .0065, .2, .0036), (LA + .006, .0065, .9, .0034), (LA + .027, .0065, .1, .0026), (LA + .050, .0075, 1.4, .0018)): h = h + q * np.exp(-((x + .008 * np.cos(a * 1. + p) - c) / l) ** 2) * (.25 + creux)
        for p, k, q in ((.0, 46., .00045), (1.9, 71., .00030), (4.0, 118., .00016)): h = h + q * np.sin(k * x + 2.2 * np.sin(a + p) + p) * (.4 + .6 * np.cos(a * 2 + p)) * s_(.03, .08, x)
        return h
    def peau(s, x, a, plis=True): return s.nu(x, a) + .0012 + (s.pli(x, a) if plis else 0)
def point(x, a, r):
    x, a, r = np.broadcast_arrays(np.asarray(x, float), np.asarray(a, float), np.asarray(r, float)); return np.stack([x, r * np.cos(a), r * np.sin(a)], -1)

class Piece:
    def __init__(s): s.o = {}
    def ajoute(s, mat, bm, lisse=32):
        bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update(); c = math.cos(math.radians(lisse)); P, N = s.o.setdefault(mat, ([], []))
        for f in bm.faces:
            if f.calc_area() < 1e-10: continue
            p, n = [], []
            for l in f.loops:
                v = Vector((0, 0, 0))
                for g in l.vert.link_faces:
                    if g.normal.dot(f.normal) > c: v += g.normal * g.calc_area()
                p.append(tuple(l.vert.co)); n.append(tuple((v if v.length > 1e-12 else f.normal).normalized()))
            P.append(p); N.append(n)
        bm.free()

def grille(P, ferme=False):
    bm = bmesh.new(); V = [[bm.verts.new(p) for p in l] for l in P]; n = len(V[0])
    for i in range(len(V) - 1):
        for j in range(n if ferme else n - 1): bm.faces.new((V[i][j], V[i][(j + 1) % n], V[i + 1][(j + 1) % n], V[i + 1][j]))
    return bm

def coque(B, pc, mat, x0, x1, a0, a1, off, ep, coupe=(.012, .012, .012, .012), biseau=.0012, bombe=.0, pans=0, nx=0, na=0, fente=None):
    """lame posée à `off` de la manche : contour à coins coupés (mètres), épaisseur `ep`, arêtes adoucies, `pans` facettes en travers"""
    xm = (x0 + x1) / 2; rm = float(np.mean(B.nu(xm, np.linspace(a0, a1, 9)))) + off; nx = nx or max(3, int((x1 - x0) / .011)); na = na or max(5, int((a1 - a0) * rm / .0085)); c00, c01, c10, c11 = [c for c in coupe]
    U = np.linspace(0, 1, nx + 1); W = np.linspace(0, 1, na + 1); larg = (a1 - a0) * rm; haut = []; bas = []
    for u in U:
        x = x0 + (x1 - x0) * u; d0, d1 = x - x0, x1 - x; g = max(0, c00 - d0, c10 - d1) / rm; h = max(0, c01 - d0, c11 - d1) / rm; a = a0 + g + (a1 - h - a0 - g) * W
        r = B.nu(x, a) + .0012 + off
        if pans:                             # pans plats : la section suit des cordes au-dessus de la manche
            k = np.linspace(a0, a1, pans + 1); rk = B.nu(x, k) + .0012 + off; i = np.clip(np.searchsorted(k, a, side='right') - 1, 0, pans - 1); da = (k[1] - k[0]); t = a - k[i]; r0, r1 = rk[i], rk[i + 1]; corde = r0 * r1 * math.sin(da) / np.maximum(r0 * np.sin(t) + r1 * np.sin(da - t), 1e-6); r = np.maximum(r, corde / math.cos(da / 2) * .998)
        r = r + bombe * np.sin(np.pi * W) * math.sin(math.pi * u) ** .5 if bombe else r; bas.append(point(x, a, r)); haut.append(point(x, a, r + ep))
    bm = bmesh.new(); H = [[bm.verts.new(p) for p in l] for l in haut]; L = [[bm.verts.new(p) for p in l] for l in bas]
    for i in range(nx):
        for j in range(na): bm.faces.new((H[i][j], H[i][j + 1], H[i + 1][j + 1], H[i + 1][j])); bm.faces.new((L[i][j], L[i + 1][j], L[i + 1][j + 1], L[i][j + 1]))
    for i in range(nx): bm.faces.new((H[i][0], H[i + 1][0], L[i + 1][0], L[i][0])); bm.faces.new((H[i][na], L[i][na], L[i + 1][na], H[i + 1][na]))
    for j in range(na): bm.faces.new((H[0][j], L[0][j], L[0][j + 1], H[0][j + 1])); bm.faces.new((H[nx][j], H[nx][j + 1], L[nx][j + 1], L[nx][j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.dissolve_degenerate(bm, dist=2e-5, edges=bm.edges[:])
    if biseau:
        ar = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(48)]; bmesh.ops.bevel(bm, geom=ar, offset=min(biseau, ep * .45), segments=2, profile=.55, affect='EDGES', clamp_overlap=True)
    pc.ajoute(mat, bm, 26); return lambda x, a: float(B.nu(x, a)) + .0012 + off + ep

def bague(B, pc, mat, x0, x1, off, ep, plis=False, n=48, biseau=.0008, a0=0., a1=TAU):
    """bande ou manchon qui fait le tour (ou un arc) de la manche"""
    ferme = a1 - a0 > TAU - 1e-6; A = np.linspace(a0, a1, n, endpoint=not ferme); m = max(2, int((x1 - x0) / .006)); X = np.linspace(x0, x1, m + 1); f = lambda x, k: point(np.full(len(A), x), A, B.peau(np.full(len(A), x), A, plis) + off + k)
    bm = bmesh.new(); H = [[bm.verts.new(p) for p in f(x, ep)] for x in X]; L = [[bm.verts.new(p) for p in f(x, 0)] for x in X]; N = len(A); J = range(N if ferme else N - 1)
    for i in range(m):
        for j in J: q = (j + 1) % N; bm.faces.new((H[i][j], H[i][q], H[i + 1][q], H[i + 1][j])); bm.faces.new((L[i][j], L[i + 1][j], L[i + 1][q], L[i][q]))
    for j in J: q = (j + 1) % N; bm.faces.new((H[0][j], L[0][j], L[0][q], H[0][q])); bm.faces.new((H[m][j], H[m][q], L[m][q], L[m][j]))
    if not ferme:
        for i in range(m): bm.faces.new((H[i][0], H[i + 1][0], L[i + 1][0], L[i][0])); bm.faces.new((H[i][-1], L[i][-1], L[i + 1][-1], H[i + 1][-1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if biseau: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 1.], offset=min(biseau, ep * .45), segments=1, profile=.5, affect='EDGES', clamp_overlap=True)
    pc.ajoute(mat, bm, 34)

def repere(B, x, a, r):
    """repère posé sur la surface : u le long du bras, v en travers, n vers l'extérieur"""
    p = point(x, a, r); n = np.array([0, math.cos(a), math.sin(a)]); u = np.array([1., 0, 0]); d = (B.nu(x + .01, a) - B.nu(x - .01, a)) / .02; u = u + n * d; u /= np.linalg.norm(u); v = np.cross(n, u); n = np.cross(u, v)
    return Matrix(((u[0], v[0], n[0], p[0]), (u[1], v[1], n[1], p[1]), (u[2], v[2], n[2], p[2]), (0, 0, 0, 1)))
def boite(B, pc, mat, x, a, r, l, w, h, biseau=.0008, tourne=0.):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(l, w, h), verts=bm.verts)
    if biseau: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(biseau, min(l, w, h) * .4), segments=2, profile=.6, affect='EDGES')
    bm.transform(repere(B, x, a, r) @ Matrix.Rotation(tourne, 4, 'Z') @ Matrix.Translation((0, 0, h / 2))); pc.ajoute(mat, bm, 30)
def vis(B, pc, x, a, r, d=.0052, mat='edge'):
    """vis à six pans creux : tête chanfreinée, empreinte sombre"""
    M = repere(B, x, a, r); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=d / 2, radius2=d * .42, depth=.0014); bm.transform(M @ Matrix.Translation((0, 0, .0005))); pc.ajoute(mat, bm, 30)
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=6, radius=d * .24); bm.transform(M @ Matrix.Translation((0, 0, .00126))); pc.ajoute('dark', bm, 30)
def sangle(B, pc, x, l=.017, boucle=2.55, plis=False):
    """sangle tissée et sa boucle à cliquet, du côté du pouce"""
    bague(B, pc, 'dark', x - l / 2, x + l / 2, .0004, .0018, plis); r = float(B.peau(x, boucle, plis)) + .002
    boite(B, pc, 'edge', x, boucle, r, l + .007, .021, .0034, .0011); boite(B, pc, 'dark', x, boucle, r + .0028, l - .003, .0085, .0012, .0004); boite(B, pc, 'edge', x, boucle + .19, r - .0003, l + .004, .0045, .0030, .0009)

def tenue(B, n):
    """coques d'après la planche des tenues ; a = 0 : dos de l'avant-bras, a > 0 : côté du pouce (celui que voit le joueur).
    Tout le canon est tourné de VERS vers le pouce, et ses bords de ce côté le recouvrent un peu plus."""
    pc = Piece(); VERS, PLUS = .42, .34; plus = lambda a: a + VERS + (PLUS if a > 1.1 else 0)
    coque = lambda B, pc, m, x0, x1, a0, a1, *k, **q: (lambda f: (lambda x, a: f(x, a + VERS)))(globals()['coque'](B, pc, m, x0, x1, a0 + VERS, plus(a1), *k, **q))
    vis = lambda B, pc, x, a, r, *k: globals()['vis'](B, pc, x, a + VERS, r, *k); boite = lambda B, pc, m, x, a, r, *k: globals()['boite'](B, pc, m, x, a + VERS, r, *k)
    if n == 1:                               # tissu technique : une longue plaque claire, deux sangles
        coque(B, pc, 'dark', .042, .206, -.80, 1.32, .0006, .0022, (.018,) * 4, .0008); r = coque(B, pc, 'plate', .048, .118, -.70, 1.12, .0028, .0034, (.014, .014, .004, .004), .0013, pans=4); q = coque(B, pc, 'plate', .1215, .200, -.70, 1.12, .0028, .0034, (.004, .004, .020, .020), .0013, pans=4)
        coque(B, pc, 'glow', .060, .110, -.030, .030, .0063, .0007, (0,) * 4, 0, na=2); [vis(B, pc, x, a, f(x, a)) for f, x in((r, .057), (q, .190)) for a in(-.42, 1.05)]; [vis(B, pc, x, a, f(x, a)) for f, x in((r, .110), (q, .130)) for a in(-.55, 1.20)]
        [sangle(B, pc, x) for x in(.072, .168)]
    elif n == 2:                             # céramique : canon en deux coques, fente médiane noire, garde latérale
        coque(B, pc, 'dark', .034, .226, -1.62, 1.62, .0006, .0022, (.02,) * 4, .0008)
        for x0, x1, c in((.038, .121, (.016, .016, .006, .006)), (.125, .220, (.006, .006, .026, .026))):
            f = coque(B, pc, 'plate', x0, x1, -1.50, -.10, .0030, .0046, (c[0], 0.003, c[2], .003), .0016, .0012, 4); g = coque(B, pc, 'plate', x0, x1, .10, 1.50, .0030, .0046, (.003, c[1], .003, c[3]), .0016, .0012, 4)
            [vis(B, pc, x, a * s, (f if s < 0 else g)(x, a * s)) for s in(-1, 1) for x in(x0 + .010, x1 - .012) for a in(.24, 1.18)]
        coque(B, pc, 'glow', .050, .206, -.022, .022, .0030, .0012, (0,) * 4, 0, na=2); boite(B, pc, 'edge', .123, 0, float(B.nu(.123, VERS)) + .006, .012, .012, .0036, .0012); [sangle(B, pc, x, .015, math.pi) for x in(.080, .176)]
    elif n == 3:                             # titane : trois lames à pans coupés qui se recouvrent vers la main
        coque(B, pc, 'dark', .032, .226, -1.70, 1.70, .0006, .0022, (.02,) * 4, .0008)
        for k, (x0, x1) in enumerate(((.036, .098), (.090, .158), (.150, .222))):
            o = .0092 - .0030 * k; f = coque(B, pc, 'plate', x0, x1, -1.52, 1.52, o, .0050, (.022, .022, .014, .014), .0015, 0, 6)
            coque(B, pc, 'edge', x0 + .012, x1 - .010, -.34, .34, o + .0046, .0026, (.006,) * 4, .0010, 0, 1); [vis(B, pc, (x0 + x1) / 2 + d, a, f((x0 + x1) / 2 + d, a), .0060) for a in(-1.05, 1.05) for d in(-.014, .014)]
            coque(B, pc, 'glow', x0 + .018, x1 - .016, .205, .295, o + .0070, .0007, (0,) * 4, 0, na=2)
        [sangle(B, pc, x, .015, math.pi) for x in(.070, .186)]
    elif n == 4:                             # carbonatium : coques fines ajustées, trois liserés
        coque(B, pc, 'dark', .032, .226, -1.80, 1.80, .0006, .0018, (.02,) * 4, .0007)
        f = coque(B, pc, 'plate', .036, .130, -1.66, 1.66, .0056, .0036, (.030, .030, .010, .010), .0012, .0014); g = coque(B, pc, 'plate', .122, .222, -1.66, 1.66, .0026, .0036, (.010, .010, .034, .034), .0012, .0014)
        for a in(-.52, .52): coque(B, pc, 'glow', .066, .124, a + .364, a + .396, .0091, .0007, (0,) * 4, 0, na=2); coque(B, pc, 'glow', .136, .196, a + .364, a + .396, .0061, .0007, (0,) * 4, 0, na=2)
        coque(B, pc, 'edge', .046, .122, -.20, .20, .0086, .0022, (.008,) * 4, .0009); coque(B, pc, 'edge', .134, .206, -.20, .20, .0056, .0022, (.008,) * 4, .0009); [vis(B, pc, x, a, h(x, a), .0046) for h, x in((f, .056), (f, .114), (g, .140), (g, .206)) for a in(-1.25, 1.25)]
        [sangle(B, pc, x, .013, math.pi) for x in(.084, .180)]
    elif n == 5:                             # Bastion : trois lames lourdes, manchon de poignet, boulons
        coque(B, pc, 'dark', .030, .230, -1.95, 1.95, .0008, .0026, (.02,) * 4, .0008); bague(B, pc, 'edge', .024, .037, .0014, .0052, a0=-2.2, a1=2.2)
        for k, (x0, x1) in enumerate(((.034, .100), (.090, .162), (.152, .228))):
            o = .0118 - .0036 * k; f = coque(B, pc, 'plate', x0, x1, -1.78, 1.78, o, .0072, (.020, .020, .010, .010), .0022, 0, 6)
            coque(B, pc, 'plate', x0 + .010, x1 - .012, -.62, .62, o + .0068, .0036, (.012,) * 4, .0014, 0, 2); [vis(B, pc, x0 + .016 + d, a, f(x0 + .016 + d, a), .0078) for a in(-1.35, -.86, .86, 1.35) for d in((0, .030) if k else (0, .028))]
            coque(B, pc, 'glow', x0 + .020, x1 - .022, .425, .535, o + .0102, .0008, (0,) * 4, 0, na=2)
        [sangle(B, pc, x, .018, math.pi) for x in(.068, .190)]
    else:                                    # Ultimate Carbon : canons segmentés, bandeau lumineux, manchette
        coque(B, pc, 'strap', .030, .230, -2.05, 2.05, .0006, .0020, (.02,) * 4, .0007); bague(B, pc, 'edge', .025, .036, .0010, .0038, a0=-2.4, a1=2.4)
        for k, (x0, x1) in enumerate(((.034, .098), (.088, .160), (.150, .228))):
            o = .0096 - .0030 * k
            for s in(-1, 1): f = coque(B, pc, 'carbon', x0, x1, *((.075, 1.86) if s > 0 else (-1.86, -.075)), o, .0052, ((.004, .022, .004, .012) if s > 0 else (.022, .004, .012, .004)), .0017, .0016, 5); [vis(B, pc, (x0 + x1) / 2 + d, a * s, f((x0 + x1) / 2 + d, a * s) + .0008, .0050) for a in(.36, 1.55) for d in(-.016, .016)]
        coque(B, pc, 'glow', .044, .216, -.040, .040, .0052, .0050, (0,) * 4, .0004, na=3); [boite(B, pc, 'edge', x, 0, float(B.nu(x, VERS)) + .010 - .0028 * i, .009, .014, .0052, .0014) for i, x in enumerate((.093, .155))]
        [boite(B, pc, 'edge', x, math.pi, float(B.nu(x, math.pi + VERS)) + .0026, .018, .026, .0034, .0011) for x in(.072, .176)]; [bague(B, pc, 'strap', x - .007, x + .007, .0004, .0018) for x in(.072, .176)]
    if n >= 2:                               # coudière
        m = 'carbon' if n == 6 else 'plate'; dk = 'strap' if n == 6 else 'dark'; bague(B, pc, dk, LA - .030, LA - .016, .0004, .0018); coque(B, pc, dk, LA - .034, LA + .046, -.98, .98, .0010, .0030, (.022,) * 4, .0010); coque(B, pc, m, LA - .026, LA + .038, -.80, .80, .0042, .0052, (.020,) * 4, .0018, .0030, 4)
    return pc

def manche(B):
    """combinaison : tube fermé du poignet au haut du bras, coutures, bord-côte au poignet"""
    pc = Piece(); X = np.concatenate([np.arange(-.004, .056, .0024), np.arange(.056, LA - .066, .0052), np.arange(LA - .066, LA + .066, .0028), np.arange(LA + .066, LA + LH - .008, .008)]); A = np.arange(56) * TAU / 56
    pc.ajoute('manche', grille([point(np.full(56, x), A, B.peau(np.full(56, x), A)) for x in X], True), 60)
    for i, x in enumerate((.0035, .0085, .0135)): bague(B, pc, 'cote', x - .0021, x + .0021, .0002, .0016, False, 48, .0007)
    for a in(1.62, 4.66):                    # coutures rabattues le long du bras
        P = np.arange(.020, LA + LH - .012, .004); bm = bmesh.new(); V = [[bm.verts.new(point(x, a + d / .045, float(B.peau(x, a + d / .045)) + h)) for d, h in((-.0042, -.0004), (-.0034, .0008), (.0034, .0008), (.0042, -.0004))] for x in P]
        for i in range(len(P) - 1):
            for j in range(3): bm.faces.new((V[i][j], V[i][j + 1], V[i + 1][j + 1], V[i + 1][j]))
        pc.ajoute('cote', bm, 20)
    return pc

def ecris(nom, pc, occ):
    """ombre par sommet (rayons courts contre la manche et les coques), fusion des sommets, format PWM1"""
    mats = list(pc.o); prim = []; lo = np.full(3, 9.); hi = -lo; rg = np.random.default_rng(3); g = rg.normal(size=(40, 3)); g /= np.linalg.norm(g, axis=1, keepdims=True)
    for m in mats:
        P, N = np.array(pc.o[m][0], 'f4').reshape(-1, 3), np.array(pc.o[m][1], 'f4').reshape(-1, 3); q = np.concatenate([np.round(P, 6), np.round(N, 2)], 1); _, ix, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); P, N = P[ix], N[ix]
        ao = np.ones(len(P))
        for i in range(len(P)):
            n = Vector(N[i]); o = Vector(P[i]) + n * .0005; t = k = 0.
            for d in g:
                d = Vector(d); c = d.dot(n)
                if c < 0: d = -d; c = -c
                h = occ.ray_cast(o, d, .022); k += c; t += c * (1. if h[0] is None else min(1, (h[3] / .022) ** .7))
            ao[i] = t / k
        a = np.arctan2(P[:, 2], P[:, 1]); uv = np.stack([a / TAU * .264, P[:, 0]], 1).astype('f4')
        T = inv.reshape(-1, 3)
        # la couture de l'uv (a = ±π) : sommets doublés du côté négatif
        k = (a[T].max(1) - a[T].min(1)) > math.pi
        if k.any():
            neg = {};
            for f in np.where(k)[0]:
                for c in range(3):
                    v = T[f, c]
                    if a[v] < 0:
                        if v not in neg: neg[v] = len(P) + len(neg)
                        T[f, c] = neg[v]
            s = np.array(list(neg)); P = np.concatenate([P, P[s]]); N = np.concatenate([N, N[s]]); ao = np.concatenate([ao, ao[s]]); w = uv[s].copy(); w[:, 0] += .264; uv = np.concatenate([uv, w])
        prim.append((m, P, N, uv, ao, T)); lo = np.minimum(lo, P.min(0)); hi = np.maximum(hi, P.max(0))
    parts, tete, o = [], [], 0
    def pose(b):
        nonlocal o
        b += b'\0' * (-len(b) % 4); parts.append(b); r = o; o += len(b); return r
    for m, P, N, uv, ao, T in prim:
        uv[:, 1] = 1 - uv[:, 1]; q = np.round((P - lo) / (hi - lo) * 65534 - 32767).astype('<i2'); n = np.zeros((len(P), 4), 'i1'); n[:, :3] = np.round(N * 127); c = np.repeat(ao[:, None], 3, 1).astype('<f4'); big = len(P) > 65535
        tete.append(dict(material=m, vertices=len(P), indices=int(T.size), index32=bool(big), position=pose(q.tobytes()), normal=pose(n.tobytes()), uv1=pose(np.zeros((len(P), 2), '<u2').tobytes()), uv0=pose(uv.astype('<f4').tobytes()), color=pose(c.tobytes()), index=pose(T.astype('<u4' if big else '<u2').tobytes())))
    meta = json.dumps(dict(format='PWM1', min=lo.tolist(), max=hi.tolist(), avantBras=LA, hautBras=LH, primitives=tete)).encode(); meta += b' ' * (-len(meta) % 4)
    open(os.path.join(OUT, nom + '.pwm'), 'wb').write(b'PWM1' + struct.pack('<I', len(meta)) + meta + b''.join(parts)); print(nom, {m: len(T) for m, _, _, _, _, T in prim}, sum(len(x[5]) for x in prim), 'triangles', (8 + len(meta) + o) // 1024, 'Ko', flush=True)

if __name__ == '__main__':
    B = Bras(); quoi = sys.argv[1:] or ['manche', '1', '2', '3', '4', '5', '6']; M = manche(B); sommets = lambda *L: [tuple(p) for pc in L for m in pc.o for t in pc.o[m][0] for p in t]
    def arbre(*L): V = sommets(*L); return BVHTree.FromPolygons(V, [(i, i + 1, i + 2) for i in range(0, len(V), 3)])
    for q in quoi:
        if q == 'manche': ecris('fps_manche', M, arbre(M))
        else: t = tenue(B, int(q)); ecris('fps_bras_' + q, t, arbre(M, t))
