# Préquel « La Veillée » : ascenseur, appartement (cabane de coussins), chambre, fenêtre de la caserne 07, main d'enfant au bracelet.
# python3 scene.py  (module bpy) -> dist/assets/veillee/veillee.glb
# Coordonnées écrites dans le repère du jeu (x droite, y haut, z vers soi) ; converties en repère Blender (Z haut).
import bpy, math, random, os
from mathutils import Vector
random.seed(2189)
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../dist/assets/veillee/veillee.glb')

def lin(h):
    c = [((h >> s) & 255) / 255 for s in (16, 8, 0)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
MATS = {}
def mat(name, h, rough=.8, metal=0.0, emit=0.0, alpha=1.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; c = lin(h) + [1]
    b.inputs['Base Color'].default_value = c
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emit
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND'
    MATS[name] = m; return m

def P(x, y, z): return Vector((x, -z, y))
def link(o, parent):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o
def empty(name, parent=None):
    return link(bpy.data.objects.new(name, None), parent)
def mesh_obj(name, verts, faces, m, parent, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new(name, me), parent)

def box(name, x, y, z, w, h, d, m, parent, bevel=.015, ry=0.0, puff=0.0, seg=2):
    """Volume aux arêtes adoucies ; puff > 0 : coussin ou matelas gonflé (subdivision)."""
    hx, hy, hz = w / 2, d / 2, h / 2
    v = [(sx * hx, sy * hy, sz * hz) for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
    f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
    o = mesh_obj(name, v, f, m, parent, smooth=True)
    o.location = P(x, y, z); o.rotation_euler.z = ry
    if puff:
        md = o.modifiers.new('b', 'BEVEL'); md.width = min(w, h, d) * puff; md.segments = 1
        md = o.modifiers.new('s', 'SUBSURF'); md.levels = md.render_levels = 2
    elif bevel:
        md = o.modifiers.new('b', 'BEVEL'); md.width = min(bevel, min(w, h, d) * .45); md.segments = seg
        md = o.modifiers.new('n', 'WEIGHTED_NORMAL'); md.keep_sharp = True
    return o

def tube(name, pts, r, m, parent, res=3, radii=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        b = sp.bezier_points[i]; b.co = P(*p); b.handle_left_type = b.handle_right_type = 'AUTO'
        if radii: b.radius = radii[i]
    cu.resolution_u = 8; cu.materials.append(m)
    return link(bpy.data.objects.new(name, cu), parent)

def cloth(name, nx, nz, fn, m, parent, thick=.012):
    v = [P(*fn(i / nx, j / nz)) for j in range(nz + 1) for i in range(nx + 1)]
    f = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
    o = mesh_obj(name, v, f, m, parent, smooth=True)
    md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = thick; md.offset = 0
    return o

# ---------------------------------------------------------------- appartement
plaster = mat('enduit', 0xe8d9c8, .9); trim = mat('boiserie', 0xf4ede4, .55); wood = mat('parquet', 0x9a6a45, .55)
wood2 = mat('parquet2', 0x8b5d3c, .55); walnut = mat('noyer', 0x5a3b29, .45); sofa = mat('canape', 0x3f6f78, .95)
ochre = mat('coussin_ocre', 0xd9963f, .95); rose = mat('coussin_rose', 0xd8628c, .95); blue = mat('coussin_bleu', 0x4f7fc4, .95)
cream = mat('coussin_creme', 0xe6ddc9, .95); curtain = mat('rideau', 0x9c3f52, .9); rug = mat('tapis', 0xb9785f, 1.0)
steel = mat('acier', 0x9aa3ad, .32, .9); dark = mat('sombre', 0x22262e, .7); lamp = mat('abat_jour', 0xffd9a0, .7, emit=2.4)
glassm = mat('verre', 0x9fc8e8, .05, 0.0, alpha=.16); paper = mat('dessin', 0xfff6e2, .8); leaf = mat('feuille', 0x4d7d45, .8); clay = mat('pot', 0xb4603f, .8)

A = empty('appartement')
# parquet à lames
for i in range(34):
    x = -4 + i * .36 + .18
    if x > 8: break
    z0 = -3.5
    while z0 < 3.5:
        l = random.uniform(.9, 1.8); l = min(l, 3.5 - z0)
        box('lame', x, -.02, z0 + l / 2, .355, .04, l - .006, wood if random.random() < .55 else wood2, A, bevel=.004, seg=1)
        z0 += l
box('dalle', 2, -.08, 0, 12.2, .08, 7.2, dark, A, bevel=0)
box('plafond', 0, 2.86, 0, 8.2, .12, 7.2, plaster, A, bevel=0)
# mur nord percé d'une grande baie
for (x, y, w, h) in ((-3.1, 1.4, 1.8, 2.8), (3.1, 1.4, 1.8, 2.8), (0, .25, 4.4, .5), (0, 2.6, 4.4, .4)):
    box('mur_nord', x, y, -3.58, w, h, .16, plaster, A)
for x in (-2.2, -.73, .73, 2.2): box('meneau', x, 1.45, -3.52, .06, 1.9, .08, trim, A)
for y in (.52, 2.39): box('traverse', 0, y, -3.52, 4.46, .07, .1, trim, A)
box('tablette', 0, .5, -3.42, 4.5, .05, .22, trim, A)
box('vitre', 0, 1.45, -3.55, 4.4, 1.9, .008, glassm, A, bevel=0)
box('mur_sud', 0, 1.4, 3.58, 8.2, 2.8, .16, plaster, A); box('mur_ouest', -4.08, 1.4, 0, .16, 2.8, 7.2, plaster, A)
# mur est : porte de la chambre (z de .8 à 2.0)
box('mur_est_a', 4.06, 1.4, -1.35, .12, 2.8, 4.3, plaster, A); box('mur_est_b', 4.06, 1.4, 2.75, .12, 2.8, 1.5, plaster, A)
box('linteau', 4.06, 2.45, 1.4, .12, .7, 1.2, plaster, A)
for z in (.8, 2.0): box('chambranle', 4.0, 1.05, z, .05, 2.1, .09, trim, A)
box('chambranle_h', 4.0, 2.13, 1.4, .05, .09, 1.3, trim, A)
box('porte', 4.55, 1.04, .84, .96, 2.06, .045, trim, A, ry=0.04)
tube('poignee', [(4.88, 1.02, .9), (4.88, 1.02, .93), (4.96, 1.02, .93)], .012, steel, A)
# plinthes
for (x, z, w, d) in ((0, -3.48, 8, .02), (0, 3.48, 8, .02), (-3.98, 0, .02, 6.9), (3.98, -1.35, .02, 4.2), (3.98, 2.75, .02, 1.4)):
    box('plinthe', x, .06, z, w, .12, d, trim, A, bevel=.006)
# canapé face à l'est, accoudoirs ronds, pieds en noyer
box('assise', -2.25, .28, -.2, .95, .24, 2.2, sofa, A, puff=.22)
for k, z in enumerate((-.9, -.2, .5)):
    box('coussin_assise', -2.18, .47, z, .82, .17, .68, sofa, A, puff=.3)
    box('coussin_dos', -2.6, .74, z, .24, .5, .68, sofa, A, puff=.3)
box('dossier', -2.75, .55, -.2, .2, .68, 2.3, sofa, A, puff=.25)
for z in (-1.36, .96): box('accoudoir', -2.25, .45, z, 1.0, .46, .24, sofa, A, puff=.4)
box('coussin_libre', -2.3, .7, -1.02, .16, .36, .4, ochre, A, puff=.36, ry=.35)
for x in (-2.66, -1.84):
    for z in (-1.35, .95): tube('pied', [(x, .16, z), (x, 0, z)], .028, walnut, A, radii=[1, .6])
# table basse
box('plateau', -.55, .42, -.15, .8, .045, 1.15, walnut, A, bevel=.018, seg=3)
for x in (-.88, -.22):
    for z in (-.65, .35): tube('pied_tb', [(x, .4, z), (x - .02 if x < -.5 else x + .02, 0, z)], .022, walnut, A, radii=[1, .65])
box('cahier', -.62, .455, -.35, .22, .014, .3, paper, A, bevel=.003, ry=.2)
for i, c in enumerate((rose, blue, ochre)): tube('crayon', [(-.5 + i * .05, .456, .05), (-.36 + i * .05, .456, .16 - i * .04)], .007, c, A, res=2)
tube('tasse', [(-.4, .445, -.55), (-.4, .54, -.55)], .045, cream, A, res=4)
# tapis bordé
box('tapis_bord', -.9, .006, -.1, 3.1, .012, 2.7, cream, A, bevel=.004)
box('tapis', -.9, .012, -.1, 2.92, .014, 2.52, rug, A, bevel=.004)
# rideaux plissés (le droit cache une cachette)
def rideau(x0, x1, name):
    cloth(name, 36, 16, lambda u, v: (x0 + (x1 - x0) * u, 2.52 - 2.46 * v, -3.27 + .09 * math.sin(u * 2 * math.pi * 6) * (.35 + .65 * v)), curtain, A)
rideau(-3.45, -2.25, 'rideau_g'); rideau(2.25, 3.45, 'rideau_d')
tube('tringle', [(-3.6, 2.56, -3.3), (3.6, 2.56, -3.3)], .018, steel, A)
# cabane : deux murs de coussins, un plaid tendu dessus, une entrée tournée vers la pièce
F = empty('cabane', A)
for i, (x, z, c, r) in enumerate(((-3.55, 1.85, blue, 1.57), (-3.55, 2.6, ochre, 1.57), (-3.0, 3.12, rose, 0), (-2.3, 3.12, cream, 0))):
    box('mur_coussin', x, .36, z, .68, .66, .2, c, F, puff=.34, ry=r + random.uniform(-.07, .07))
box('pouf', -1.95, .22, 2.85, .44, .42, .44, ochre, F, puff=.42, ry=.3)
box('chaise_dos', -2.0, .5, 1.72, .5, .8, .07, walnut, F, bevel=.02, ry=1.57)
def plaid(u, v):
    x = -3.68 + 1.75 * u; z = 1.66 + 1.56 * v
    y = .82 - .10 * math.sin(math.pi * u) * math.sin(math.pi * v) + .015 * math.sin(u * 19 + v * 7)
    if u > .9: y -= (u - .9) * 2.4
    return (x, y, z)
cloth('plaid', 28, 26, plaid, mat('plaid', 0x7a5aa8, .95), F)
box('coussin_sol', -2.8, .1, 2.45, .8, .18, .6, cream, F, puff=.4, ry=.25)
# coin repas
box('table', 2.1, .74, -1.9, 1.3, .045, .85, walnut, A, bevel=.02, seg=3)
for x in (1.55, 2.65):
    for z in (-2.2, -1.6): tube('pied_table', [(x, .72, z), (x, 0, z)], .03, walnut, A, radii=[1, .7])
def chaise(x, z, ry):
    g = empty('chaise', A); g.location = P(x, 0, z); g.rotation_euler.z = ry
    box('siege', 0, .45, 0, .42, .05, .42, walnut, g, bevel=.018)
    for sx in (-.17, .17):
        for sz in (-.17, .17): tube('pied_chaise', [(sx, .43, sz), (sx * 1.1, 0, sz * 1.1)], .018, walnut, g)
        tube('montant', [(sx, .45, .18), (sx, .95, .22)], .018, walnut, g)
    box('dos', 0, .86, .215, .42, .14, .035, walnut, g, bevel=.015)
chaise(1.75, -1.3, .1); chaise(2.45, -2.45, math.pi - .2)
tube('bol', [(1.9, .765, -1.85), (1.9, .815, -1.85)], .085, blue, A, res=4); tube('bol2', [(2.35, .765, -1.95), (2.35, .815, -1.95)], .085, rose, A, res=4)
# luminaires, étagère, plante, dessins des petites
for x, z in ((-2.9, -2.4), (2.4, 1.0)):
    tube('mat', [(x, .02, z), (x, 1.5, z)], .016, steel, A); tube('socle', [(x, 0, z), (x, .03, z)], .16, dark, A, res=5)
    tube('abat', [(x, 1.45, z), (x, 1.72, z)], .17, lamp, A, res=6, radii=[1, .68])
for y in (1.25, 1.65): box('etagere', .9, y, 3.42, 1.7, .04, .24, walnut, A, bevel=.01)
for y in (1.27, 1.67):
    x = .1
    while x < 1.6:
        w = random.uniform(.035, .07); h = random.uniform(.18, .3)
        box('livre', x + w / 2, y + h / 2, 3.42, w, h, .17, [blue, ochre, rose, cream, sofa][random.randrange(5)], A, bevel=.006, seg=1); x += w + .008
tube('pot', [(3.55, 0, -2.6), (3.55, .34, -2.6)], .17, clay, A, res=5, radii=[.72, 1])
for i in range(11):
    a = i * 2.4; r = .12 + .2 * random.random(); h = .55 + .55 * random.random()
    tube('tige', [(3.55, .3, -2.6), (3.55 + math.cos(a) * r * .5, h, -2.6 + math.sin(a) * r * .5), (3.55 + math.cos(a) * r, h + .06, -2.6 + math.sin(a) * r)], .022, leaf, A, res=2, radii=[.3, 1, .1])
for i, (z, c) in enumerate(((-.9, rose), (-.35, blue), (.2, ochre))):
    box('cadre', 3.97, 1.45 + .06 * (i % 2), z, .02, .42, .32, paper, A, bevel=.004)
    tube('trait', [(3.955, 1.35, z - .09), (3.955, 1.55, z), (3.955, 1.38, z + .09)], .012, c, A, res=2)
# chambre des filles et des aînés
box('ch_plafond', 6.05, 2.86, 1.4, 4.0, .12, 4.3, plaster, A, bevel=0)
box('ch_nord', 6.05, 1.4, -.82, 4.0, 2.8, .12, plaster, A); box('ch_sud', 6.05, 1.4, 3.58, 4.0, 2.8, .16, plaster, A)
box('ch_est', 8.08, 1.4, 1.4, .16, 2.8, 4.4, mat('mur_nuit', 0x6f7ba8, .9), A)
def lit(x, z, c):
    box('cadre_lit', x, .2, z, 1.8, .22, .88, trim, A, bevel=.04, seg=3)
    box('matelas', x, .37, z, 1.68, .18, .8, cream, A, puff=.3)
    box('couette', x - .22, .47, z, 1.2, .14, .86, c, A, puff=.32)
    box('oreiller', x + .62, .52, z, .36, .13, .6, paper, A, puff=.4)
    box('tete', x + .92, .55, z, .08, .75, .92, walnut, A, bevel=.03, seg=3)
lit(7.05, .05, rose); lit(7.05, 2.7, blue)
tube('veilleuse', [(7.75, .55, 1.4), (7.75, .72, 1.4)], .07, lamp, A, res=6, radii=[1, .5])
box('chevet', 7.75, .27, 1.4, .36, .54, .42, walnut, A, bevel=.02)
# peluche
for (x, y, z, r) in ((6.55, .62, .08, .1), (6.55, .76, .08, .075), (6.55, .83, .02, .026), (6.55, .83, .14, .026)):
    tube('peluche', [(x, y - r * .5, z), (x, y + r * .5, z)], r * .75, ochre, A, res=6, radii=[.75, .75])
# la ville au-delà de la baie : tours à fenêtres allumées
tours = [mat('tour_%d' % i, h, .8) for i, h in enumerate((0x5b6785, 0x747fa0, 0x8b8fa8))]
lit_w = mat('fenetre', 0xffdf9e, .6, emit=2.0); cool = mat('fenetre_froide', 0xbfe4ff, .6, emit=1.6)
for i in range(34):
    x = random.uniform(-30, 30); z = random.uniform(-44, -14); h = random.uniform(6, 26); w = random.uniform(2, 4.2); base = -22
    box('tour', x, base + (h + 20) / 2, z, w, h + 20, w * .8, tours[i % 3], A, bevel=.18, seg=2)
    y = -4.0
    while y < base + h + 19:
        for k in range(int(w / .55)):
            if random.random() < .3: box('fen', x - w / 2 + .35 + k * .55, y, z + w * .4 + .02, .26, .34, .03, lit_w if random.random() < .75 else cool, A, bevel=0)
        y += .75
for y, z in ((-1.5, -13), (3.8, -20)): tube('passerelle', [(-30, y, z), (30, y + .4, z - 1)], .22, tours[2], A)

# ---------------------------------------------------------------- ascenseur
E = empty('ascenseur'); E.location = P(30, 0, 0)
panel = mat('inox', 0x8d96a2, .28, .85)
box('sol', 0, -.04, 0, 2.2, .08, 2.2, mat('sol_cabine', 0x3b3f4a, .5, .3), E)
box('haut', 0, 2.56, 0, 2.2, .1, 2.2, panel, E)
box('neon', 0, 2.49, 0, 1.3, .025, .9, mat('neon', 0xf2f6ff, .5, emit=2.2), E, bevel=.008)
for sx in (-1.12, 1.12):
    for k in range(3): box('paroi', sx, 1.25, -.72 + k * .72, .06, 2.5, .69, panel, E, bevel=.012)
    tube('main_courante', [(sx * .93, .98, -.9), (sx * .93, .98, .9)], .022, walnut, E)
for sx in (-.84, .84): box('jambage', sx, 1.25, -1.12, .52, 2.5, .08, panel, E, bevel=.02)
box('fronton', 0, 2.34, -1.12, 1.2, .34, .08, panel, E, bevel=.02)
box('paroi_fond', 0, 1.25, 1.12, 2.2, 2.5, .06, panel, E)
for name, sx in (('porte_g', -.29), ('porte_d', .29)): box(name, sx, 1.085, -1.11, .585, 2.17, .045, steel, E, bevel=.008)
box('afficheur', 0, 2.34, -1.07, .42, .13, .015, mat('afficheur', 0xff8fc0, .5, emit=1.6), E, bevel=.004)
# palier visible quand les portes s'ouvrent
box('palier_sol', 0, -.04, -2.6, 3.4, .08, 3.0, wood2, E); box('palier_fond', 0, 1.4, -4.05, 3.4, 2.8, .1, plaster, E)
for sx in (-1.72, 1.72): box('palier_cote', sx, 1.4, -2.6, .1, 2.8, 3.0, plaster, E)
box('porte_appart', 0, 1.05, -3.98, 1.0, 2.1, .04, mat('porte_appart', 0x6d8f96, .6), E, bevel=.01)
tube('applique', [(1.0, 1.85, -3.95), (1.0, 2.05, -3.95)], .09, lamp, E, res=6, radii=[1, .6])

# ---------------------------------------------------------------- caserne 07 : la fenêtre
C = empty('caserne'); C.location = P(60, 0, 0)
conc = mat('beton', 0x55606e, .92); frame = mat('cadre_caserne', 0x2c343f, .5, .5); red = mat('casier', 0x8c2f34, .55, .3)
box('sol_c', 0, -.05, .4, 6, .1, 4.8, mat('sol_caserne', 0x3c424c, .8), C)
for (x, y, w, h) in ((-2.1, 1.4, 1.8, 2.8), (2.1, 1.4, 1.8, 2.8), (0, .42, 2.4, .85), (0, 2.45, 2.4, .7)): box('mur', x, y, -2.0, w, h, .2, conc, C)
for x in (-1.2, 1.2): box('montant', x, 1.47, -1.96, .07, 1.26, .1, frame, C)
for y in (.85, 2.1): box('lisse', 0, y, -1.96, 2.46, .08, .12, frame, C)
box('appui', 0, .82, -1.86, 2.6, .05, .24, frame, C)
box('carreau', 0, 1.47, -1.99, 2.4, 1.26, .006, mat('verre_pluie', 0x8fb4d8, .04, alpha=.10), C, bevel=0)
box('plafond_c', 0, 2.86, .4, 6, .12, 4.8, conc, C)
for sx in (-3.05, 3.05): box('cote', sx, 1.4, .4, .1, 2.8, 4.8, conc, C)
box('fond', 0, 1.4, 2.82, 6, 2.8, .1, conc, C)
for k in range(5):
    box('casier', -2.75, 1.0, -1.2 + k * .52, .5, 2.0, .5, red, C, bevel=.02)
    tube('poignee_c', [(-2.49, 1.05, -1.05 + k * .52), (-2.49, 1.25, -1.05 + k * .52)], .011, steel, C)
box('banc', 2.45, .45, -.2, .42, .07, 1.7, walnut, C, bevel=.02)
for z in (-.9, .5): box('pied_banc', 2.45, .21, z, .34, .42, .07, frame, C)
box('couverture', 2.45, .53, -.6, .38, .09, .5, mat('laine', 0x4c5b46, 1.0), C, puff=.3)
tube('suspension', [(0, 2.8, .6), (0, 2.5, .6)], .008, dark, C); tube('globe', [(0, 2.5, .6), (0, 2.36, .6)], .13, lamp, C, res=6, radii=[.5, 1])
box('horloge', 1.95, 2.05, -1.88, .42, .2, .04, dark, C, bevel=.012)
box('cour', 0, -.62, -12, 26, .1, 20, mat('bitume', 0x20252e, .35, .2), C)
for x in (-7, 7):
    tube('lampadaire', [(x, -.6, -9), (x, 3.2, -9)], .07, frame, C); tube('lanterne', [(x, 3.2, -9), (x, 3.45, -9)], .22, lamp, C, res=6, radii=[1, .6])
for i in range(14):
    x = -26 + i * 4 + random.uniform(-1, 1); h = random.uniform(3, 11)
    box('ville_c', x, h / 2 - .6, -26 - random.random() * 5, random.uniform(2.4, 3.6), h, 2.5, tours[0], C, bevel=.15)
    for k in range(int(h * 1.2)):
        if random.random() < .35: box('fen_c', x + random.uniform(-.9, .9), random.uniform(0, h - 1), -24.6, .22, .3, .03, lit_w, C, bevel=0)

# ---------------------------------------------------------------- mains d'enfant : celle de GHJU (bracelet) et celle de Carla
skin = mat('peau', 0xc9906f, .6); thread = mat('fil_rose', 0xff4fa1, .55, emit=.25); thread2 = mat('fil_clair', 0xffb3d6, .55, emit=.2)
def main_enfant(nom, bracelet):
    """Paume vers -y local, doigts vers -z, poignet à l'origine. Une seule peau soudée."""
    g = empty(nom)
    parts = [tube('avant', [(0, 0, .2), (0, 0, .1), (0, 0, 0)], .03, skin, g, res=6, radii=[1.15, .9, .8]),
             box('paume', 0, 0, -.038, .062, .03, .078, skin, g, puff=.34)]
    for i, (x, l) in enumerate(((-.023, .05), (-.0075, .058), (.0075, .055), (.023, .043))):
        parts.append(tube('doigt', [(x * .92, 0, -.06), (x, -.002, -.075 - l * .45), (x * 1.06, -.008, -.075 - l)], .0078, skin, g, res=5, radii=[1.1, .98, .82]))
    parts.append(tube('pouce', [(-.024, -.004, -.022), (-.046, -.008, -.05), (-.05, -.014, -.078)], .0095, skin, g, res=5, radii=[1.15, 1, .8]))
    bpy.ops.object.select_all(action='DESELECT')
    meshes = []
    for o in parts:
        o.select_set(True); bpy.context.view_layer.objects.active = o
        if o.type == 'CURVE': bpy.ops.object.convert(target='MESH')
        for md in list(bpy.context.object.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
        meshes.append(bpy.context.object); o = bpy.context.object; o.select_set(False)
    for o in meshes: o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]; bpy.ops.object.join()
    hand = bpy.context.object; hand.name = nom + '_peau'
    md = hand.modifiers.new('r', 'REMESH'); md.mode = 'VOXEL'; md.voxel_size = .0035; md.use_smooth_shade = True
    md = hand.modifiers.new('l', 'SMOOTH'); md.iterations = 6; md.factor = .7
    md = hand.modifiers.new('d', 'DECIMATE'); md.ratio = .28
    if bracelet:
        b = empty('bracelet', g)
        for k, (m, ph) in enumerate(((thread, 0), (thread2, 2.09), (thread, 4.19))):
            pts = []
            for i in range(49):
                a = i / 48 * math.tau; t = a * 11 + ph; r = .0272 + .0022 * math.cos(t)
                pts.append((math.cos(a) * r * 1.04, math.sin(a) * r * .96, .012 + .0034 * math.sin(t)))
            tube('tresse', pts, .0021, m, b, res=2)
        for s in (-1, 1): tube('brin', [(s * .002, .028, .012), (s * .012, .034, .026), (s * .018, .026, .05)], .0014, thread, b, res=2, radii=[1, .9, .5])
    return g
main_enfant('main_ghju', True)
main_enfant('main_carla', False)

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True, export_cameras=False, export_lights=False)
print('GLB', os.path.getsize(OUT))
