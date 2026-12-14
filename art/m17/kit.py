"""Niveau 17 · Le soulèvement des hommes — kit de décor commun.

La géométrie est accumulée directement par matériau (une maille par matériau et par zone),
puis Blender crée les objets, enregistre la scène .blend et exporte le GLB.
Coordonnées du jeu : x, y (haut), z ; mètres. Le repère de zone (Frame) place un plan local
(s = latéral droit, u = avant, y) sur l'axe de circulation de la zone.
"""
import math, random, json
from pathlib import Path

# ── Matériaux ────────────────────────────────────────────────────────────────────────────────
# nom → (couleur de base linéaire, rugosité, métal, émission). Le moteur ajoute les cartes CC0
# d'après le préfixe du nom (voir dist/m17-zones.js, FINISHES).
MATERIALS = {
    'Acier porteur Vesper': ((.162,.19,.218),.46,.86,0),
    'Zinc galvanisé Vesper': ((.44,.50,.55),.44,.92,0),
    'Acier nu Vesper': ((.52,.55,.57),.32,.96,0),
    'Pavés continus Vesper nord': ((.30,.29,.28),.72,0,0),
    'Pavés continus Vesper est': ((.30,.29,.28),.72,0,0),
    'Flamme du carrefour': ((.87,.22,.036),.72,0,1.0),
    'Braise du carrefour': ((.95,.58,.18),.63,0,1.85),
    'Roues de secours Vesper': ((.075,.068,.060),.9,.05,0),
    'Reprise pierre ORDRE': ((.30,.278,.249),.71,.04,0),
    'Reprise sombre ORDRE': ((.20,.214,.23),.63,.045,0),
    'Peinture calcaire ORDRE': ((.57,.54,.48),.82,.02,0),
    'Béton sombre ORDRE': ((.21,.23,.25),.87,.02,0),
    'Pochoir contrôlé ORDRE': ((.89,.83,.76),.91,0,0),
    'Reprises HELIX': ((.11,.12,.13),.79,0,0),
    'Peinture HELIX patinée': ((.75,.71,.64),.8,0,0),
    'Asphalte HELIX': ((.17,.18,.19),.56,.025,0),
    'Coupole HELIX': ((.39,.38,.32),.43,.12,0),
    'Plaque horizon HELIX': ((.62,.60,.51),.52,0,.51),
    'Halo horizon HELIX': ((.59,.66,.72),.87,0,0),
    'Plaque portique HELIX': ((.9,.86,.74),.72,0,0),
    'Pavés du carrefour': ((.24,.25,.27),.46,.06,0),
    'Peinture du carrefour': ((.64,.62,.56),.73,0,0),
    'Calcaire ombré ORDRE': ((.39,.35,.30),.89,.02,0),
    'Volets ternis ORDRE': ((.25,.25,.19),.84,.01,0),
    'Calcaire du carrefour': ((.62,.53,.43),.82,.02,0),
    'Zinc de Vesper': ((.22,.25,.29),.69,.35,0),
    'Pierre haussmannienne': ((.62, .55, .45), .86, 0, 0),
    'Pierre ocre': ((.55, .46, .34), .88, 0, 0),
    'Pierre sombre': ((.34, .31, .27), .9, 0, 0),
    'Pavés mouillés': ((.30, .29, .28), .34, 0, 0),
    'Trottoir': ((.40, .39, .37), .55, 0, 0),
    'Bordure granit': ((.36, .36, .36), .6, 0, 0),
    'Flaque': ((.05, .055, .065), .04, .1, 0),
    'Vitrine Épars': ((1,.91,.80), .27, .03,.42),
    'Fenêtre Épars': ((1,.96,.85), .23, .04,.33),
    'Verre Épars froid': ((.82,.91,1), .29, .1,0),
    'Pierre Épars': ((.52,.46,.39), .86, 0, 0),
    'Béton Épars': ((.45,.42,.39), .84, 0, 0),
    'Épars dalle brisée': ((.32,.33,.32),.81,0,0),
    'Épars éclat pierre': ((.46,.46,.43),.72,0,0),
    'Épars mortier': ((.22,.23,.22),.91,0,0),
    'Épars poussière humide': ((.18,.19,.20),.79,0,0),
    'Bouteille atelier': ((.26,.071,.039), .51,.2,0),
    'Pierre ateliers': ((.43,.35,.28), .88,0,0),
    'Marquage usé': ((.29,.29,.26),.65,0,0),
    'Pavés repris des ateliers': ((.11,.12,.14),.52,0,0),
    'Mortier de rive des ateliers': ((.12,.11,.105),.82,0,0),
    'Lierre des ateliers': ((.21,.31,.11), .93,0,0),
    'Garance atelier': ((.34,.073,.135), .89,0,0),
    'Chanvre atelier': ((.36,.27,.15), .97,0,0),
    'Rempart calcaire': ((.39,.31,.23), .88,0,0),
    'Rempart chaux': ((.48,.41,.35), .86,0,0),
    'Rempart fumée': ((.26,.24,.21), .93,0,0),
    'Pochoir pavé AEGIS': ((.32,.081,.17), .84,0,0),
    'Pavés place AEGIS': ((.19,.18,.19), .47,0,0),
    'Pierre place AEGIS': ((.44,.39,.33), .89,0,0),
    'Pavés ateliers': ((.17,.18,.19), .39, 0, 0),
    'Verre lanterne Épars': ((.64,.36,.10), .36, 0, .61),
    'Pavés Épars': ((.19,.18,.17), .39, 0, 0),
    'Enduit délavé': ((.48,.46,.40), .79, 0, 0),
    'Pied de mur mouillé': ((.24,.23,.20), .74, 0, 0),
    'Filigrane de pluie': ((.18,.19,.21), .21, .03, 0),
    'Horizon parisien': ((.13,.14,.16), .91, 0, 0),
    'Horizon pierre': ((.17,.18,.19), .87, 0, 0),
    'Zinc patiné AEGIS': ((.11,.15,.19), .68, .43, 0),
    'Parabole aluminium AEGIS': ((.38,.36,.33), .64, .48, 0),
    'Fresnel ambre AEGIS': ((.91,.37,.09), .31, .06, 1.65),
    'Fresnel ivoire AEGIS': ((.91,.79,.53), .32, .06, 2.15),
    'Zinc toiture': ((.22, .25, .28), .45, .7, 0),
    'Fonte noire': ((.035, .037, .04), .55, .6, 0),
    'Vitre sombre': ((.03, .045, .055), .12, .2, 0),
    'Fenêtre éclairée': ((1.0, .62, .30), .4, 0, .95),
    'Boutique éclairée': ((.9, .46, .18), .5, 0, .6),
    'Menuiserie': ((.20, .14, .09), .7, 0, 0),
    'Béton barrière': ((.55, .54, .52), .8, 0, 0),
    'Enseignes': ((1, 1, 1), .75, 0, 0),
    'Enseignes lumineuses': ((1, 1, 1), .6, 0, .55),
    'Pochoir rose': ((.75, .05, .28), .8, 0, 0),
    'Toile portée Épars': ((1,1,1),.94,0,0),
    'Ourlet Épars': ((.17,.037,.055),.98,0,0),
    'Contreventement naval': ((.22,.135,.08),.80,.25,0),
    'Béton reprise Épars': ((.47,.45,.37),.86,0,0),
    'Toile rose': ((.50, .03, .16), .85, 0, 0),
    'Toile blanche': ((.74, .71, .65), .9, 0, 0),
    'Toile écrue': ((.40, .36, .30), .9, 0, 0),
    'Toile camp Résistance': ((.30,.27,.19),.87,0,0),
    'Toile camp huilée': ((.20,.22,.17),.79,0,0),
    'Toile kaki': ((.22, .22, .15), .9, 0, 0),
    'Sacs de sable': ((.42, .36, .25), .95, 0, 0),
    'Bois caisse': ((.55, .42, .28), .82, 0, 0),
    'Caisse militaire': ((.14, .17, .10), .7, .25, 0),
    'Caisse peinte Épars': ((.21, .24, .17), .7, .18, 0),
    'Acier échafaudage': ((.10, .10, .10), .5, .75, 0),
    'Acier rouillé': ((.22, .12, .07), .8, .5, 0),
    'Acier jaune': ((.72, .52, .06), .55, .45, 0),
    'Ampoule chaude': ((1.0, .70, .38), .4, 0, 6.0),
    'Projecteur': ((1.0, .93, .80), .3, 0, 9.0),
    'Câble': ((.02, .02, .022), .6, 0, 0),
    'Balise rouge': ((1.0, .04, .03), .4, 0, 3.0),
    'Bouteille gaz': ((.5, .03, .02), .45, .2, 0),
    'Lierre': ((.07, .11, .04), .9, 0, 0),
    'Lierre clair': ((.12, .17, .06), .9, 0, 0),
    'Gravats': ((.40, .37, .33), .92, 0, 0),
    'Marbre': ((.70, .68, .64), .3, 0, 0),
    'Brique': ((.42, .22, .16), .85, 0, 0),
    'Béton sol': ((.40, .40, .39), .7, 0, 0),
    'Brique du relais': ((.34,.25,.20),.86,0,0),
    'Métal cuivre relais': ((.31,.20,.12),.76,.41,0),
    'Pavés du relais': ((.28,.27,.25), .51, .01, 0),
    'Beton du relais': ((.15,.16,.17),.68,0,0),
    'Plan imprimé du relais': ((.90,.85,.77),.82,0,0),
    'Écrans du relais': ((1,.83,.88),.51,.02,1.22),
    'Mica relais': ((.68,.46,.24),.32,.08,1.25),
    'Pierre patinée nef': ((.42,.37,.31),.83,0,0),
    'Pierre humide nef': ((.29,.27,.25),.80,0,0),
    'Pierre claire nef': ((.46,.41,.35),.86,0,0),
    'Jour poussiéreux refuge': ((.82,.76,.58),.92,0,0),
    'Verrière travaillée refuge': ((.76,.70,.58),.40,.03,0),
    'Linge épais refuge': ((.52,.51,.47),.97,0,0),
    'Ardoise nef': ((.11,.12,.13),.71,.03,0),
    'Ardoise nef sombre': ((.080,.087,.10),.79,.02,0),
    'Drap refuge': ((.35,.32,.26),.89,0,0),
    'Verrière ambre refuge': ((.68,.37,.11),.41,.03,.62),
    'Verrière bleue refuge': ((.24,.39,.61),.38,.03,.52),
    'Verrière rose refuge': ((.59,.19,.24),.4,.03,.58),
    'Verrière claire refuge': ((.73,.69,.55),.39,.03,.81),
    'Dallage': ((.45, .43, .40), .3, 0, 0),
    'Couverture': ((.42, .06, .16), .9, 0, 0),
    'Tapis': ((.30, .05, .06), .95, 0, 0),
    'Vitrail atlas': ((1, 1, 1), .5, 0, 0),
    'Écran rose': ((1, 1, 1), .4, 0, 1.4),
    'Vitrail': ((.35, .45, .75), .5, 0, 1.6),
    'Bronze patiné Résistance': ((.18,.16,.12),.51,.64,0),
    'Feuillage Résistance': ((.8,.66,.46),.83,0,0),
    'Bronze': ((.16, .12, .08), .45, .85, 0),
    'Peinture blanche': ((.70, .70, .68), .6, 0, 0),
    'Peinture jaune': ((.75, .55, .05), .6, 0, 0),
    'Conteneur olive': ((.16, .19, .11), .7, .3, 0),
    'Conteneur gris': ((.22, .23, .24), .7, .3, 0),
    'Citerne': ((.10, .10, .11), .55, .5, 0),
    'Wagon rouge': ((.32, .06, .05), .7, .3, 0),
    'Rail acier': ((.30, .30, .31), .35, .9, 0),
    'Pignon du fret': ((.18,.225,.264), .83,.02,0),
    'Pavés du fret': ((.30,.31,.32), .49,.01,0),
    'Quai gris de fret': ((.35,.34,.31),.69,.01,0),
    'Fonte de la halle': ((.16,.17,.18),.64,.52,0),
    'Verre de la halle': ((.35,.39,.45),.33,.16,0),
    'Ballast': ((.26, .25, .24), .95, 0, 0),
    'Bâche': ((.12, .14, .15), .8, 0, 0),
    'Plastique bidon': ((.85, .85, .82), .5, 0, 0),
    'Feuillage automne': ((.30, .14, .03), .85, 0, 0),
    'Feuillage brun': ((.14, .08, .03), .9, 0, 0),
    'Feuillage orange': ((.55, .26, .05), .85, 0, 0),
    'Feuillage or': ((.62, .42, .08), .85, 0, 0),
    'Fleurs blanches': ((.75, .72, .66), .8, 0, 0),
    'Écorce': ((.12, .10, .08), .9, 0, 0),
    'Fleurs': ((.65, .10, .20), .8, 0, 0),
    'Bougie': ((1.0, .66, .32), .5, 0, 4.0),
    'Rouille': ((.25, .10, .04), .85, .3, 0),
    'Carrosserie brûlée': ((.08, .07, .065), .8, .4, 0),
    'Feu': ((1.0, .42, .10), .5, 0, 7.0),
}

# Régions de l'atlas dist/assets/m17/m17-enseignes.png (pixels, origine en haut à gauche).
ATLAS = {
    'banniere_pw': (0, 14, 256, 512), 'banniere_ordre': (256, 12, 512, 512),
    'banderole_pw': (512, 0, 1024, 128), 'helix': (512, 128, 1024, 256),
    'chevrons': (512, 256, 768, 384), 'pochoir': (768, 256, 1024, 384),
    'rayures': (512, 384, 768, 512), 'affiche_ordre': (768, 384, 1024, 512),
    'plan_paris': (0, 512, 512, 768), 'ecran_onde': (512, 512, 768, 640),
    'ecran_relais': (768, 512, 1024, 640), 'zone_controlee': (512, 640, 1024, 768),
    'g06': (0, 768, 256, 896), 'croix': (256, 768, 512, 1024), 'horloge': (512, 768, 768, 1024),
    'wagon': (768, 768, 1024, 896), 'resistance': (768, 896, 1024, 1024),
    'vitrail': (0, 896, 256, 1024),
}

def atlas_uv(name):
    x0, y0, x1, y1 = ATLAS[name]
    return (x0 / 1024, 1 - y1 / 1024, x1 / 1024, 1 - y0 / 1024)  # u0, v0 (bas), u1, v1 (haut)

# ── Accumulateur de géométrie ─────────────────────────────────────────────────────────────────
class Geo:
    def __init__(self, seed=17):
        self.buckets = {}
        self.colliders = []
        self.lights = []
        self.rng = random.Random(seed)

    def _b(self, mat):
        if mat not in MATERIALS:
            raise KeyError('Matériau inconnu : ' + mat)
        return self.buckets.setdefault(mat, ([], [], []))  # verts, faces, uvs (par coin)

    def poly(self, mat, pts, uvs=None, tile=2.4):
        """Polygone plan (3 ou 4 points, sens antihoraire vu de face). UV : projection monde par défaut."""
        V, F, U = self._b(mat)
        if uvs is None:
            ax = [abs(c) for c in _normal(pts)]
            k = ax.index(max(ax))
            a, b = [(1, 2), (0, 2), (0, 1)][k]
            # axe vertical en v quand la face est verticale
            if k != 1:
                a, b = (0 if k == 2 else 2), 1
            uvs = [(p[a] / tile, p[b] / tile) for p in pts]
        o = len(V)
        V.extend(pts)
        F.append(tuple(range(o, o + len(pts))))
        U.extend(uvs)

    def quad_uv(self, mat, pts, rect):
        u0, v0, u1, v1 = rect
        self.poly(mat, pts, [(u0, v0), (u1, v0), (u1, v1), (u0, v1)])

    def box(self, mat, c, size, yaw=0.0, tile=2.4, skip=(), top_mat=None):
        """Pavé centré en c=(x,y,z), size=(w,h,d) avant rotation autour de y."""
        x, y, z = c
        w, h, d = size[0] / 2, size[1] / 2, size[2] / 2
        cs, sn = math.cos(yaw), math.sin(yaw)
        P = lambda a, b, e: (x + a * cs + e * sn, y + b, z - a * sn + e * cs)
        faces = {
            'top': [P(-w, h, d), P(w, h, d), P(w, h, -d), P(-w, h, -d)],
            'bottom': [P(-w, -h, -d), P(w, -h, -d), P(w, -h, d), P(-w, -h, d)],
            'front': [P(-w, -h, d), P(w, -h, d), P(w, h, d), P(-w, h, d)],
            'back': [P(w, -h, -d), P(-w, -h, -d), P(-w, h, -d), P(w, h, -d)],
            'right': [P(w, -h, d), P(w, -h, -d), P(w, h, -d), P(w, h, d)],
            'left': [P(-w, -h, -d), P(-w, -h, d), P(-w, h, d), P(-w, h, -d)],
        }
        for k, pts in faces.items():
            if k in skip:
                continue
            self.poly(top_mat if (k == 'top' and top_mat) else mat, pts, tile=tile)

    def prism(self, mat, base, h, y0=0.0, top=True, tile=2.4):
        """Extrusion verticale d'un polygone de sol (x,z) antihoraire vu de dessus."""
        n = len(base)
        for i in range(n):
            (ax, az), (bx, bz) = base[i], base[(i + 1) % n]
            self.poly(mat, [(ax, y0, az), (bx, y0, bz), (bx, y0 + h, bz), (ax, y0 + h, az)], tile=tile)
        if top:
            self.poly(mat, [(x, y0 + h, z) for x, z in reversed(base)], tile=tile)

    def cyl(self, mat, a, b, r, n=8, caps=True, r2=None, tile=2.4):
        ax, ay, az = a
        bx, by, bz = b
        d = (bx - ax, by - ay, bz - az)
        L = math.sqrt(sum(c * c for c in d)) or 1e-6
        d = tuple(c / L for c in d)
        up = (0, 1, 0) if abs(d[1]) < .95 else (1, 0, 0)
        e1 = _norm(_cross(d, up)); e2 = _cross(d, e1)
        r2 = r if r2 is None else r2
        ring = lambda p, rr, t: (p[0] + (e1[0] * math.cos(t) + e2[0] * math.sin(t)) * rr,
                                 p[1] + (e1[1] * math.cos(t) + e2[1] * math.sin(t)) * rr,
                                 p[2] + (e1[2] * math.cos(t) + e2[2] * math.sin(t)) * rr)
        ts = [i / n * math.tau for i in range(n)]
        A = [ring(a, r, t) for t in ts]; B = [ring(b, r2, t) for t in ts]
        for i in range(n):
            j = (i + 1) % n
            u0, u1 = i / n * 2 * math.pi * r / tile, (i + 1) / n * 2 * math.pi * r / tile
            self.poly(mat, [A[i], A[j], B[j], B[i]], [(u0, 0), (u1, 0), (u1, L / tile), (u0, L / tile)])
        if caps:
            self.poly(mat, list(reversed(A)))
            self.poly(mat, B)

    def blob(self, mat, c, rx, ry, rz, n=6, jitter=.18, yaw=0.0):
        """Volume irrégulier (pierre, sac, feuillage) : sphère UV basse définition déformée."""
        rng = self.rng
        rows = max(3, n // 2)
        pts = []
        for i in range(rows + 1):
            ph = i / rows * math.pi
            row = []
            for j in range(n):
                th = j / n * math.tau
                k = 1 + rng.uniform(-jitter, jitter) if 0 < i < rows else 1
                x, y, z = math.sin(ph) * math.cos(th) * rx * k, math.cos(ph) * ry * k, math.sin(ph) * math.sin(th) * rz * k
                cs, sn = math.cos(yaw), math.sin(yaw)
                row.append((c[0] + x * cs + z * sn, c[1] + y, c[2] - x * sn + z * cs))
            pts.append(row)
        for i in range(rows):
            for j in range(n):
                q = (j + 1) % n
                a, b, cc, d = pts[i][j], pts[i][q], pts[i + 1][q], pts[i + 1][j]
                if i == 0:
                    self.poly(mat, [a, cc, d])
                elif i == rows - 1:
                    self.poly(mat, [a, b, d])
                else:
                    self.poly(mat, [a, b, cc, d])

    def collider(self, kind, x, z, w, d, h, y=0.0):
        self.colliders.append({'kind': kind, 'x': round(x, 3), 'z': round(z, 3), 'w': round(w, 3), 'd': round(d, 3),
                               'h': round(h, 3), 'y': round(y, 3)})

    def light(self, x, y, z, color, power=1.0, dist=14):
        self.lights.append({'x': round(x, 2), 'y': round(y, 2), 'z': round(z, 2), 'color': color, 'power': power, 'distance': dist})


def _cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def _norm(a):
    L = math.sqrt(sum(c * c for c in a)) or 1e-9
    return tuple(c / L for c in a)


def _normal(pts):
    a, b, c = pts[0], pts[1], pts[2]
    return _norm(_cross((b[0] - a[0], b[1] - a[1], b[2] - a[2]), (c[0] - a[0], c[1] - a[1], c[2] - a[2])))


# ── Repère de zone ────────────────────────────────────────────────────────────────────────────
class Frame:
    """Plan local d'une zone : centre (cx, cz) du secteur, direction d'avancée (fx, fz) unitaire
    alignée sur un axe. s = droite, u = avant. Tous les appels du kit passent par W()."""

    def __init__(self, g, cx, cz, fx, fz, y=0.0):
        self.g, self.cx, self.cz, self.fx, self.fz, self.y = g, cx, cz, fx, fz, y
        self.rx, self.rz = -fz, fx  # droite

    def W(self, s, y, u):
        return (self.cx + self.rx * s + self.fx * u, self.y + y, self.cz + self.rz * s + self.fz * u)

    def yaw(self, local=0.0):
        """Angle (rotation y du jeu) d'un objet dont la face avant (+z local de box) regarde vers -u
        quand local=0, c'est-à-dire vers le joueur qui avance."""
        base = math.atan2(-self.fx, -self.fz)
        return base + local

    # Raccourcis exprimés dans le plan local
    def P(self, mat, pts):
        self.g.poly(mat, [self.W(*p) for p in pts])

    def box(self, mat, s, y, u, w, h, d, rot=0.0, **kw):
        self.g.box(mat, self.W(s, y, u), (w, h, d), yaw=self.yaw(rot), **kw)

    def cyl(self, mat, a, b, r, n=8, **kw):
        self.g.cyl(mat, self.W(*a), self.W(*b), r, n, **kw)

    def blob(self, mat, s, y, u, rx, ry, rz, **kw):
        self.g.blob(mat, self.W(s, y, u), rx, ry, rz, yaw=self.yaw(kw.pop('rot', 0.0)), **kw)

    def col(self, kind, s, u, w, d, h, y=0.0):
        """Collision : boîte alignée en monde (les zones sont orientées sur les axes)."""
        x, _, z = self.W(s, 0, u)
        if abs(self.fx) > .5:  # avance selon x : largeur locale (s) devient la profondeur monde (z)
            self.g.collider(kind, x, z, d, w, h, y)
        else:
            self.g.collider(kind, x, z, w, d, h, y)

    def light(self, s, y, u, color, power=1.0, dist=14):
        x, yy, z = self.W(s, y, u)
        self.g.light(x, yy, z, color, power, dist)

    def sign(self, mat, region, s, y, u, w, h, rot=0.0, back=True):
        """Panneau (plan) centré, face vers -u (vers le joueur) quand rot=0."""
        yw = self.yaw(rot)
        cs, sn = math.cos(yw), math.sin(yw)
        c = self.W(s, y, u)
        P = lambda a, b: (c[0] + a * cs, c[1] + b, c[2] - a * sn)
        pts = [P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2)]
        # normale (sin yaw, 0, cos yaw) = +z local après rotation
        n = (sn, 0, cs)
        off = .004
        pts = [(p[0] + n[0] * off, p[1], p[2] + n[2] * off) for p in pts]
        self.g.quad_uv(mat, pts, atlas_uv(region))
        if back:
            bpts = [(p[0] - n[0] * 2 * off, p[1], p[2] - n[2] * 2 * off) for p in reversed(pts)]
            u0, v0, u1, v1 = atlas_uv(region)
            self.g.poly(mat, bpts, [(u1, v0), (u0, v0), (u0, v1), (u1, v1)])


# ── Éléments du kit (repère local) ────────────────────────────────────────────────────────────
STORY = 3.05


def facade(F, s, u0, u1, side, height=17.0, stone='Pierre haussmannienne', lit=.22, shops=True,
           balconies=(2, 5), ivy=0.0, depth=6.0, gaps=(), awnings=(), graffiti=(), seed=0, civic=False, ground_arches=(), roof_front_cut=None, joined_gables=False):
    """Front d'immeubles haussmanniens le long de u ∈ [u0,u1] sur la ligne latérale s.
    side = +1 : l'immeuble est à droite (façade tournée vers -s) ; -1 : à gauche.
    gaps : intervalles (a,b) en u laissés ouverts (rues, accès)."""
    g = F.g
    rng = random.Random(seed or int(abs(s * 7 + u0 * 13)) + 1)
    bay = 3.2
    segs = _split(u0, u1, gaps)
    for a, b in segs:
        n = max(1, int(round((b - a) / bay)))
        bw = (b - a) / n
        # immeubles de 3 à 5 travées, hauteurs et pierres variées
        i = 0
        while i < n:
            k = min(n - i, rng.choice((3, 4, 4, 5)))
            ua, ub = a + i * bw, a + (i + k) * bw
            hh = height + rng.choice((-1.2, 0, 0, .8))
            st = stone if rng.random() < .7 else rng.choice(('Pierre ocre', 'Pierre haussmannienne'))
            # La place juxtapose plusieurs immeubles : teintes, travées, balcons et profils de comble propres.
            variant=(i+seed+int(a))%4 if civic else None
            if civic:
                st=('Pierre ocre','Pierre haussmannienne','Pierre sombre','Pierre haussmannienne')[variant]
            _building(F,s,ua,ub,side,hh,st,k,lit,shops,balconies,ivy,depth,rng,awnings,graffiti,variant,ground_arches,
                      roof_front_cut=roof_front_cut,joined_gables=joined_gables,free_ends=(i==0 and a>u0+.01,i+k==n and b<u1-.01))
            i += k
        # collision : bloc plein derrière le nu de façade
        F.col('immeuble', s + side * depth / 2, (a + b) / 2, depth, b - a, height)
    # pignons aux interruptions (rues transversales)
    for a, b in segs:
        for uu, sign_ in ((a, -1), (b, 1)):
            if abs(uu - u0) < .01 and sign_ < 0 or abs(uu - u1) < .01 and sign_ > 0:
                continue
            if not joined_gables:_gable(F,s,uu,side,height,depth,stone,sign_)


def _split(u0, u1, gaps):
    segs = [(u0, u1)]
    for ga, gb in gaps:
        out = []
        for a, b in segs:
            if gb <= a or ga >= b:
                out.append((a, b))
                continue
            if ga > a:
                out.append((a, ga))
            if gb < b:
                out.append((gb, b))
        segs = out
    return [(a, b) for a, b in segs if b - a > 1.5]


def _gable(F, s, u, side, height, depth, stone, sgn):
    # mur pignon aveugle, fermé, vers la rue transversale
    p = [(s, 0, u), (s + side * depth, 0, u), (s + side * depth, height, u), (s, height, u)]
    if (side > 0) == (sgn > 0):
        p = list(reversed(p))
    F.P('Pierre sombre', p)


def _building(F, s, ua, ub, side, height, stone, bays, lit, shops, balconies, ivy, depth, rng, awnings, graffiti, civic=None, ground_arches=(), roof_front_cut=None, joined_gables=False, free_ends=(False,False)):
    n = -side  # normale de façade vers la rue (en s)
    bw = (ub - ua) / bays
    gf = 4.3  # rez-de-chaussée
    floors = max(3, int((height - gf - 3.2) / STORY))
    top = gf + floors * STORY
    wall = stone
    roof='Zinc patiné AEGIS' if civic is not None else 'Zinc toiture'
    if civic is not None:balconies=((2,), (3,), (), (2,4))[civic]

    def plane(a, b, y0, y1, mat=wall, ds=0.0):
        ss = s + n * ds
        pts = [(ss, y0, a), (ss, y0, b), (ss, y1, b), (ss, y1, a)]
        if side < 0:
            pts = [(ss, y0, b), (ss, y0, a), (ss, y1, a), (ss, y1, b)]
        F.P(mat, pts)

    def reveal(a, b, y0, y1, dep, mat=wall, back='Vitre sombre'):
        epars=getattr(F,'zone',None) in (1,2,3) and back in ('Boutique éclairée','Fenêtre éclairée','Vitre sombre')
        if epars:
            bmat={'Boutique éclairée':'Vitrine Épars','Fenêtre éclairée':'Fenêtre Épars','Vitre sombre':'Verre Épars froid'}[back]
            x=s-n*dep; yy=.035 if y0<.04 else 0
            coords=[(x,y0+yy,a),(x,y0+yy,b),(x,y1,b),(x,y1,a)]
            tex=(0.,0.,1.,1.)
            if side<0:coords=[coords[1],coords[0],coords[3],coords[2]]
            F.g.quad_uv(bmat,[F.W(*p) for p in coords],tex)
            bar='Fonte noire' if back=='Vitre sombre' else 'Menuiserie'
            detailed=y0<8.9 and (a+b)*.5<22 and (getattr(F,'zone',None)==1 or y0<.1)
            for u in ((a+.066,(a+b)*.5,b-.065) if detailed else ((a+b)*.5,)):
                F.box(bar,x+n*.034,(y0+y1)*.5,u,.071,y1-y0-.051,.062)
            for y in ((y0+.085,y0+(y1-y0)*.62,y1-.074) if detailed else (y0+(y1-y0)*.62,)):
                F.box(bar,x+n*.039,y,(a+b)*.5,.075,.061,b-a-.041)
            if y0<.04 and detailed:
                F.box('Acier rouillé',x+n*.085,1.15,(a+b)*.5+.13,.030,.105,.035)
        else:
            plane(a, b, y0, y1, back, -dep)
        for (p, q) in ((a, a), (b, b)):
            pts = [(s, y0, p), (s - n * dep, y0, p), (s - n * dep, y1, p), (s, y1, p)]
            if (p == a) == (side > 0):
                pts = list(reversed(pts))
            F.P(mat, pts)
        # appui et linteau
        for yy, up in ((y0, True), (y1, False)):
            pts = [(s, yy, a), (s, yy, b), (s - n * dep, yy, b), (s - n * dep, yy, a)]
            if up == (side > 0):
                pts = list(reversed(pts))
            F.P(mat, pts)

    # Rez-de-chaussée : arcades de boutiques entre trumeaux à refends
    for i in range(bays):
        a, b = ua + i * bw, ua + (i + 1) * bw
        m = .42
        # Une baie sur mesure prend la place du remplissage générique, pas le dessus.
        reserved=[(max(a,l),min(b,r)) for l,r in ground_arches if l<b and r>a]
        if reserved:
            rng.random() # conserver le tirage des autres baies et des étages
            cursor=a
            for l,r in sorted(reserved):
                if cursor<l: plane(cursor,l,0,gf)
                cursor=max(cursor,r)
            if cursor<b: plane(cursor,b,0,gf)
            continue
        plane(a, a + m, 0, gf)
        plane(b - m, b, 0, gf)
        plane(a + m, b - m, 3.35, gf)
        state = rng.random()
        back = 'Boutique éclairée' if shops and state < .35 else ('Menuiserie' if state < .7 else 'Vitre sombre')
        reveal(a + m, b - m, 0.0, 3.35, .45, 'Pierre sombre', back)
    # bandeau au-dessus du rez-de-chaussée
    _band(F, s, ua, ub, side, gf, .32, .22, wall)
    # Étages
    for f in range(floors):
        y0 = gf + f * STORY
        wy0, wy1 = y0 + .55, y0 + 2.55
        for i in range(bays):
            a, b = ua + i * bw, ua + (i + 1) * bw
            wa, wb = a + bw * .27, b - bw * .27
            plane(a, wa, y0, y0 + STORY)
            plane(wb, b, y0, y0 + STORY)
            plane(wa, wb, y0, wy0)
            plane(wa, wb, wy1, y0 + STORY)
            back = 'Fenêtre éclairée' if rng.random() < lit else 'Vitre sombre'
            reveal(wa, wb, wy0, wy1, .24, wall, back)
            # chambranle saillant et fronton léger à l'étage noble
            if f + 2 in balconies or f == 0:
                _band(F, s, wa - .12, wb + .12, side, wy1 + .08, .16, .12, wall)
            # garde-corps individuel aux étages sans balcon filant
            if (f + 2) not in balconies:
                _rail(F, s + n * .16, wa, wb, side, wy0 + .02, .62, reduced=civic is not None)
        if (f + 2) in balconies:
            # balcon filant : dalle, consoles, garde-corps en fonte
            F.box(wall, s + n * .45, y0 + .07, (ua + ub) / 2, .9, .16, ub - ua - .2, rot=0, skip=())
            for i in range(bays + 1):
                F.box(wall, s + n * .3, y0 - .18, ua + i * bw if i < bays else ub - .1, .55, .3, .22)
            _rail(F, s + n * .88, ua + .1, ub - .1, side, y0 + .15, .95, reduced=civic is not None)
        _band(F, s, ua, ub, side, y0 + STORY, .12, .1, wall)
    # Comble à la cote exacte de chaque bâtiment. Dans le retour nord AEGIS,
    # les six premiers mètres sont déjà couverts par l'immeuble de la place.
    ra=max(ua,roof_front_cut) if roof_front_cut is not None else ua
    if ra>=ub-.08:return
    clipped=ra>ua+.01
    repaired=clipped or (joined_gables and any(free_ends))
    if repaired:roof='Zinc toiture'
    _band(F,s,ra-(0 if clipped else .05),ub+.05,side,top,.45,.38,wall)
    m0,m1=top+.3,top+(3.4 if civic is None else (4.62,3.8,2.42,3.2)[civic])
    xf,xk,xb=s+n*.2,s-n*1.7,s+side*depth
    pts=[(xf,m0,ra),(xf,m0,ub),(xk,m1,ub),(xk,m1,ra)]
    if side<0:pts=[pts[1],pts[0],pts[3],pts[2]]
    F.P(roof,pts)
    tp=[(xk,m1,ra),(xk,m1,ub),(xb,m1,ub),(xb,m1,ra)]
    if side>0:tp=[tp[1],tp[0],tp[3],tp[2]]
    F.P(roof,tp)
    if repaired:
        # Joints debout à pas variable, pris sur le versant et coupés par les vrais bords.
        j=ra+.28
        while j<ub-.31:
            F.P(roof,[(xf,m0+.009,j-.014),(xf,m0+.023,j+.014),(xk,m1+.020,j)])
            j+=.53+.071*math.sin(1.7*j+side)+.042*math.sin(4.53*j+s)

    if civic is not None or clipped:
        for index,j in enumerate((ra,ub)):
            open_party=joined_gables and free_ends[index]
            # Rue latérale : la pierre suit la coupe de la mansarde et rejoint le bâti sous la corniche.
            if open_party or (clipped and index==0):
                e=.012 if index==0 else -.012
                zz=j+e
                if open_party:
                    F.P(wall,[(s,0,zz),(xb,0,zz),(xb,top,zz),(s,top,zz)])
                F.P(wall,[(xf,top,zz),(xk,top,zz),(xk,m1-.027,zz),(xf,m0-.020,zz)])
                F.P(wall,[(xk,top,zz),(xb,top,zz),(xb,m1-.027,zz),(xk,m1-.027,zz)])
                # Solin replié à même la couverture, pas de plaque libre en dépassement.
                edge=j+(.075 if index==0 else -.075)
                F.P(roof,[(xf,m0+.018,j),(xk,m1+.018,j),(xk,m1+.018,edge),(xf,m0+.018,edge)])
                F.P(roof,[(xk,m1+.018,j),(xb,m1+.018,j),(xb,m1+.018,edge),(xk,m1+.018,edge)])
            elif civic is not None:
                F.P(roof,[(xf,m0,j),(xk,m1,j),(xb,m1,j),(xb,m0,j)])
        F.box('Fonte noire',s+n*.24,m0,(ra+ub)/2,.115,.118,ub-ra)
    for i in range(bays):
        if i % 2:
            continue
        c = ua + (i + .5) * bw
        if civic is None:
            if c>=ra+.64:F.box(roof,s-n*.55,m0+1.25,c,1.3,1.5,1.2)
            continue
        x=s-n*.18
        y=m0+.98
        F.box(wall,x,y,c,.66,1.34,1.14)
        F.box('Verre Épars froid',x+n*.337,y+.037,c,.025,.78,.62)
        F.box('Fonte noire',x+n*.364,y+.037,c,.035,.80,.034)
        F.box('Pierre sombre',x+n*.356,y-.42,c,.231,.108,1.05)
        for k in (-1,1):
            F.P(roof,[(x+n*.41,y+.57,c+k*.65),(x+n*.41,y+1.06,c),
                      (x-n*1.28,y+1.84,c),(x-n*.94,y+1.05,c+k*.65)])
        F.box('Vitre sombre' if rng.random() > lit else 'Fenêtre éclairée', s + n * .07, m0 + 1.2, c, .05, .95, .7)
    for c in (ra+.6,ub-.6):
        if ub-ra<1.6 and c>=(ra+ub)*.5:continue
        F.box('Pierre ocre',s+side*2.2,m1+.9,c,.9,1.8,.7)
        for k in (-.2, .2):
            F.cyl('Acier rouillé', (s + side * 2.2, m1 + 1.8, c + k), (s + side * 2.2, m1 + 2.25, c + k), .09, 6)
    # lierre : tiges qui descendent de la façade, feuilles en cartes posées contre la pierre
    if ivy:
        for i in range(int(bays * ivy * 1.4)):
            c = rng.uniform(ua + .5, ub - .5)
            ivy_patch(F, s + n * .06, n, c, rng.uniform(2.5, 8.5), rng)


def ivy_patch(F, s, n, u, top, rng, strands=None, spread=1.4):
    """Plaque de lierre : 5 à 9 tiges qui pendent depuis `top`, feuilles de 14 à 26 cm en losanges inclinés."""
    for k in range(strands or rng.randint(5, 9)):
        uu = u + rng.uniform(-spread, spread) * .5
        y = top + rng.uniform(-.8, .4)
        bottom = rng.uniform(0, top * .55)
        while y > bottom:
            uu += rng.uniform(-.09, .09)
            for _ in range(1):
                a = rng.uniform(.09, .15)
                du, dy = uu + rng.uniform(-.16, .16), y + rng.uniform(-.1, .1)
                off = rng.uniform(.0, .12)
                t = rng.uniform(-.6, .6)
                ca, sa = math.cos(t) * a, math.sin(t) * a
                pts = [F.W(s + n * off, dy - ca, du - sa), F.W(s + n * (off + .05), dy - sa, du + ca),
                       F.W(s + n * off, dy + ca, du + sa), F.W(s + n * (off + .05), dy + sa, du - ca)]
                mat = 'Lierre' if rng.random() < .62 else 'Lierre clair'
                F.g.poly(mat, pts if n > 0 else pts[::-1])
            y -= rng.uniform(.2, .3)


def _band(F, s, a, b, side, y, h, dep, mat):
    n = -side
    F.box(mat, s + n * dep / 2, y, (a + b) / 2, dep, h, b - a)


def _rail(F, s, a, b, side, y, h, reduced=False):
    """Garde-corps en fonte : main courante, lisse basse et barreaux."""
    F.box('Fonte noire', s, y + h, (a + b) / 2, .05, .05, b - a)
    F.box('Fonte noire', s, y + .08, (a + b) / 2, .04, .04, b - a)
    slim=getattr(F.g,'slimFacadeRails',False) and (reduced or getattr(F.g,'slimAllRails',False))
    nb = max(2, int((b - a) / (.30 if reduced or slim else .22)))
    for i in range(nb + 1):
        u = a + (b - a) * i / nb
        if slim:
            F.P('Fonte noire',[(s,y,u-.0125),(s,y,u+.0125),(s,y+h,u+.0125),(s,y+h,u-.0125)])
            F.P('Fonte noire',[(s-.0125,y,u),(s+.0125,y,u),(s+.0125,y+h,u),(s-.0125,y+h,u)])
        else:
            F.box('Fonte noire', s, y + h / 2, u, .025, h, .025, skip=('top', 'bottom'))
    # volutes simplifiées
    for i in range(int((b - a) / (1.80 if reduced else .9))):
        u = a + .45 + i * (1.80 if reduced else .9)
        F.cyl('Fonte noire', (s, y + h * .55, u - .18), (s, y + h * .55, u + .18), .07, 6, caps=False)


def street(F, s0, s1, u0, u1, sidewalk=3.2, curb=True, puddles=6, seed=1, surface='Pavés mouillés', sidewalk_openings=None, dry_ends=0.0):
    """Chaussée pavée mouillée entre s0 et s1, trottoirs le long des façades, flaques."""
    rng = random.Random(seed)
    y = .046
    F.P(surface, [(s0 + sidewalk, y, u1), (s1 - sidewalk, y, u1), (s1 - sidewalk, y, u0), (s0 + sidewalk, y, u0)])
    openings=sidewalk_openings or {}
    for a,b,side in ((s0,s0+sidewalk,-1),(s1-sidewalk,s1,1)):
        gaps=openings.get(side,())
        for lo,hi in _split(u0,u1,gaps) if gaps else ((u0,u1),):
            F.P('Trottoir',[(a,y+.012,hi),(b,y+.012,hi),(b,y+.012,lo),(a,y+.012,lo)])
            if curb:
                edge=b+.1 if side<0 else a-.1
                F.box('Bordure granit',edge,y+.05,(lo+hi)/2,.2,.1,hi-lo)
        for lo,hi in gaps:
            lo,hi=max(lo,u0),min(hi,u1)
            if hi>lo:F.P(surface,[(a,y,hi),(b,y,hi),(b,y,lo),(a,y,lo)])
    for _ in range(puddles):
        cs, cu = rng.uniform(s0 + sidewalk + 1, s1 - sidewalk - 1), rng.uniform(u0 + 1, u1 - 1)
        if dry_ends and min(cu-u0,u1-cu)<dry_ends:
            for j in range(12):rng.random()
            continue
        _puddle(F, cs, cu, rng.uniform(.8, 2.4), rng.uniform(.5, 1.4), rng)


def _puddle(F, s, u, rs, ru, rng):
    n = 10
    pts = []
    for i in range(n):
        t = -i / n * math.tau
        k = rng.uniform(.75, 1.15)
        pts.append((s + math.cos(t) * rs * k, .063, u + math.sin(t) * ru * k))
    c = (s, .063, u)
    for i in range(n):
        F.P('Flaque', [c, pts[i], pts[(i + 1) % n]][::-1])


def jersey(F, s, u, rot=0.0, length=2.0, striped=True):
    """Barrière en béton type GBA, rayures rose/blanc sur les deux flancs."""
    g = F.g
    prof = [(-.30, 0), (.30, 0), (.27, .08), (.12, .32), (.09, .80), (-.09, .80), (-.12, .32), (-.27, .08)]
    yw = F.yaw(rot)
    cs, sn = math.cos(yw), math.sin(yw)
    c = F.W(s, 0, u)
    P = lambda a, b, e: (c[0] + a * cs + e * sn, c[1] + b, c[2] - a * sn + e * cs)
    L = length / 2
    k = len(prof)
    for i in range(k):
        (a0, b0), (a1, b1) = prof[i], prof[(i + 1) % k]
        if b0 == 0 and b1 == 0:
            continue
        F.g.poly('Béton barrière', [P(-L, b0, a0), P(L, b0, a0), P(L, b1, a1), P(-L, b1, a1)])
    for e in (-1, 1):
        cap = [P(e * L, b, a) for a, b in prof]
        F.g.poly('Béton barrière', cap if e > 0 else cap[::-1])
    if striped:
        u0, v0, u1, v1 = atlas_uv('rayures')
        for side in (1, -1):
            a = side * .118
            pts = [P(-L * .96, .36, a * 1.03), P(L * .96, .36, a * 1.03), P(L * .96, .78, side * .093), P(-L * .96, .78, side * .093)]
            if side < 0:
                pts = [pts[1], pts[0], pts[3], pts[2]]
            off = .006 * side
            pts = [(p[0] + sn * off, p[1], p[2] + cs * off) for p in pts]
            F.g.quad_uv('Enseignes', pts, (u0, v0, u1, v1))


def sandbag_wall(F, s, u, length, rows=3, rot=0.0):
    yw = F.yaw(rot)
    cs, sn = math.cos(yw), math.sin(yw)
    c = F.W(s, 0, u)
    g = F.g
    rng = g.rng
    n = max(1, int(length / .62))
    for r in range(rows):
        for i in range(n - (r % 2)):
            a = -length / 2 + (i + .5 + (r % 2) * .5) * length / n
            e = rng.uniform(-.03, .03)
            x, z = c[0] + a * cs + e * sn, c[2] - a * sn + e * cs
            g.blob('Sacs de sable', (x, c[1] + .11 + r * .2, z), .32, .11, .21, n=8, jitter=.08, yaw=yw + rng.uniform(-.12, .12))


def crate(F, s, y, u, w=1.0, h=.7, d=.7, rot=0.0, military=False, logo=False):
    mat = 'Caisse militaire' if military else 'Bois caisse'
    F.box(mat, s, y + h / 2, u, w, h, d, rot=rot, tile=1.2)
    # cerclages / poignées
    edge = 'Acier rouillé' if not military else 'Fonte noire'
    F.box(edge, s, y + h - .04, u, w + .03, .06, d + .03, rot=rot)
    F.box(edge, s, y + .04, u, w + .03, .06, d + .03, rot=rot)
    if logo:
        # pochoir sur la face avant (vers -u local, i.e. face +z de la boîte tournée)
        yaw = F.yaw(rot)
        cs, sn = math.cos(yaw), math.sin(yaw)
        c = F.W(s, y + h * .5, u)
        dd = d / 2 + .006
        ww, hh = min(w, h) * .45, min(w, h) * .45
        P = lambda a, b: (c[0] + a * cs + dd * sn, c[1] + b, c[2] - a * sn + dd * cs)
        x0, y0_, x1, y1 = atlas_uv('pochoir')
        cx_ = (x0 + x1) / 2; hw = (x1 - x0) / 4
        F.g.quad_uv('Pochoir rose', [P(-ww, -hh), P(ww, -hh), P(ww, hh), P(-ww, hh)], (cx_ - hw, y0_, cx_ + hw, y1))


def crate_stack(F, s, u, rot=0.0, n=4, military=True, seed=3, col=True):
    rng = random.Random(seed)
    k = 0
    for layer in range(2):
        for i in range(max(1, n - layer * 2)):
            off = (i - (n - layer * 2 - 1) / 2) * 1.05
            mil = military if rng.random() < .8 else not military
            crate(F, s + off * math.cos(rot), layer * .72, u - off * math.sin(rot), rot=rot + rng.uniform(-.05, .05),
                  military=mil, logo=mil and rng.random() < .6)
            k += 1
    if col:
        span = n * 1.05
        if abs(math.sin(rot)) < .5:
            F.col('caisses', s, u, span, .8, 1.45)
        else:
            F.col('caisses', s, u, .8, span, 1.45)


def rubble(F, s, u, r=3.0, n=26, seed=5, col=True):
    rng = random.Random(seed)
    for i in range(n):
        a, d = rng.uniform(0, math.tau), r * math.sqrt(rng.random())
        h = max(.15, (1 - d / r) * 1.3)
        F.blob('Gravats' if rng.random() < .75 else 'Pierre haussmannienne', s + math.cos(a) * d, h * .4, u + math.sin(a) * d,
               rng.uniform(.25, .7), rng.uniform(.15, .45) * (h + .3), rng.uniform(.25, .6), n=5, jitter=.3, rot=rng.uniform(0, 3))
    for i in range(4):
        F.box('Pierre haussmannienne', s + rng.uniform(-r, r) * .6, .3, u + rng.uniform(-r, r) * .6, rng.uniform(.8, 1.6), .35,
              rng.uniform(.4, .8), rot=rng.uniform(0, 3))
    if col:
        F.col('gravats', s, u, r * 1.3, r * 1.3, 1.1)


def cable_run(F, pts, r=.035, mat='Câble'):
    for a, b in zip(pts, pts[1:]):
        F.cyl(mat, a, b, r, 5, caps=False)


def string_lights(F, a, b, sag=.8, n=12, bulbs=True):
    """Guirlande d'ampoules suspendue entre deux points (repère local)."""
    pts = []
    for i in range(n + 1):
        t = i / n
        p = [a[k] + (b[k] - a[k]) * t for k in range(3)]
        p[1] -= sag * 4 * t * (1 - t)
        pts.append(tuple(p))
    cable_run(F, pts, .012)
    if bulbs:
        for p in pts[1:-1]:
            F.blob('Ampoule chaude', p[0], p[1] - .08, p[2], .055, .07, .055, n=6, jitter=0)


def lamp_post(F, s, u, h=4.2, heads=1, light=True):
    """Candélabre parisien en fonte, lanterne vitrée."""
    F.cyl('Fonte noire', (s, 0, u), (s, .5, u), .16, 8, r2=.11)
    F.cyl('Fonte noire', (s, .5, u), (s, h, u), .075, 8, r2=.055)
    F.cyl('Fonte noire', (s, h - .15, u), (s, h + .05, u), .12, 8)
    for k in range(heads):
        o = 0 if heads == 1 else (-.45 if k == 0 else .45)
        if heads > 1:
            F.cyl('Fonte noire', (s, h - .1, u), (s + o, h + .15, u), .035, 6)
        F.cyl('Ampoule chaude', (s + o, h + .12, u), (s + o, h + .55, u), .16, 6, r2=.21)
        F.cyl('Fonte noire', (s + o, h + .55, u), (s + o, h + .8, u), .24, 6, r2=.03)
    F.col('candélabre', s, u, .35, .35, h)
    if light:
        F.light(s, h + .3, u, 0xffb36b, .9, 13)


def floodlight(F, s, y, u, rot=0.0, n=2):
    """Batterie de projecteurs sur barre."""
    for i in range(n):
        o = (i - (n - 1) / 2) * .55
        F.box('Fonte noire', s + o, y, u, .42, .34, .3, rot=rot)
        F.box('Projecteur', s + o, y, u - .16, .34, .26, .02, rot=rot)
    F.box('Acier échafaudage', s, y - .24, u, .55 * n, .06, .06, rot=rot)


def scaffold_tower(F, s, u, w=2.4, h=6.0, levels=3, canopy=True, lights=True, rot=0.0, col=True):
    """Tour d'échafaudage (poste d'observation) : poteaux, entretoises, planchers, garde-corps."""
    hw = w / 2
    corners = [(-hw, -hw), (hw, -hw), (hw, hw), (-hw, hw)]
    for cs_, cu in corners:
        F.cyl('Acier échafaudage', (s + cs_, 0, u + cu), (s + cs_, h + 1.2, u + cu), .045, 6)
        F.box('Pierre sombre', s + cs_, .05, u + cu, .3, .1, .3)
    for lv in range(levels + 1):
        y = h * lv / levels
        for i in range(4):
            (a, b), (c, d) = corners[i], corners[(i + 1) % 4]
            F.cyl('Acier échafaudage', (s + a, y + .1, u + b), (s + c, y + .1, u + d), .035, 5)
            if lv < levels:
                y2 = h * (lv + 1) / levels
                F.cyl('Acier échafaudage', (s + a, y + .1, u + b), (s + c, y2, u + d), .03, 5)
    # plate-forme haute + garde-corps + plancher bois
    F.box('Bois caisse', s, h, u, w + .3, .08, w + .3, tile=1.2)
    for i in range(4):
        (a, b), (c, d) = corners[i], corners[(i + 1) % 4]
        F.cyl('Acier échafaudage', (s + a, h + 1.0, u + b), (s + c, h + 1.0, u + d), .03, 5)
        F.cyl('Acier échafaudage', (s + a, h + .5, u + b), (s + c, h + .5, u + d), .025, 5)
    # échelle
    F.cyl('Acier échafaudage', (s - hw + .15, 0, u - hw - .05), (s - hw + .15, h, u - hw - .05), .025, 5)
    F.cyl('Acier échafaudage', (s - hw + .6, 0, u - hw - .05), (s - hw + .6, h, u - hw - .05), .025, 5)
    for k in range(int(h / .32)):
        F.cyl('Acier échafaudage', (s - hw + .15, .3 + k * .32, u - hw - .05), (s - hw + .6, .3 + k * .32, u - hw - .05), .015, 4, caps=False)
    if canopy:
        F.P('Toile rose', [(s - hw - .3, h + 2.0, u - hw - .3), (s + hw + .3, h + 2.0, u - hw - .3), (s + hw + .3, h + 2.3, u + hw + .3), (s - hw - .3, h + 2.3, u + hw + .3)])
        F.P('Toile rose', [(s - hw - .3, h + 2.3, u + hw + .3), (s + hw + .3, h + 2.3, u + hw + .3), (s + hw + .3, h + 2.0, u - hw - .3), (s - hw - .3, h + 2.0, u - hw - .3)])
        F.cyl('Acier échafaudage', (s, h + 1.2, u), (s, h + 3.6, u), .03, 5)
        F.cyl('Acier échafaudage', (s, h + 3.6, u), (s + .5, h + 4.4, u), .015, 4)
    if lights:
        floodlight(F, s, h + 1.55, u - hw, n=2)
        F.light(s, h + 1.4, u - hw - .5, 0xfff0d8, 1.2, 18)
    if col:
        F.col('échafaudage', s, u, w + .2, w + .2, h + 1.2)
