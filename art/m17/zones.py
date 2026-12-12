"""Niveau 17 · composition des neuf zones d'après la planche « Le soulèvement des hommes ».

Chaque zone est un secteur de 44 × 44 m (dalle à y = 12 dans le jeu ; ici y = 0, le moteur
remonte le modèle). Le repère local suit le regard du joueur qui entre dans la zone :
u vers l'avant, s vers la droite. Les ouvertures laissent passer les liaisons (14 m) et les
itinéraires d'exploration (9 m). Le couloir central des objectifs (|s| < 4) reste libre.
"""
import math, random
import kit
from kit import Frame

H = 22.0          # demi-côté du secteur
LINK = 7.0        # demi-largeur d'une liaison
EXPLO = 4.5       # demi-largeur d'un départ d'exploration
SIDEWALK = 3.0

# centre, direction d'avancée (regard d'arrivée)
SECTORS = {
    1: ((-145, 125), (0, -1)),
    2: ((-145, 45), (0, -1)),
    3: ((-70, 45), (1, 0)),
    4: ((-70, -35), (0, -1)),
    5: ((10, -35), (1, 0)),
    6: ((10, -115), (0, -1)),
    7: ((105, -115), (1, 0)),
    8: ((105, -25), (0, 1)),
    9: ((105, 65), (0, 1)),
}


# sortie vers la zone suivante (côté du repère local) et départs d'exploration
EXITS = {1: 'front', 2: 'right', 3: 'left', 4: 'right', 5: 'left', 6: 'right', 7: 'right', 8: 'front', 9: None}
EXPLORE = {1: None, 2: 'left', 3: 'right', 4: 'left', 5: 'right', 6: 'front', 7: 'left', 8: 'left', 9: 'left'}


def frame(g, n):
    (cx, cz), (fx, fz) = SECTORS[n]
    return Frame(g, cx, cz, fx, fz)


def turned(F, quarter):
    """Repère tourné d'un quart de tour vers la droite (quarter=1) ou la gauche (-1)."""
    if quarter > 0:
        fx, fz = F.rx, F.rz
    else:
        fx, fz = -F.rx, -F.rz
    return Frame(F.g, F.cx, F.cz, fx, fz)


def shell(F, W=H, back=None, front=None, left=None, right=None, seed=1, ivy=(0, 0), **kw):
    """Fronts bâtis : côtés gauche/droit à s = ±W (le long de u), fond et entrée à u = ±H
    (le long de s, entre -W et W). Les ouvertures sont exprimées le long de chaque côté :
    left/right en u, front/back en s."""
    lw = kw.pop('lit', .22)
    facade = kit.facade
    facade(F, -W, -H, H, -1, gaps=left or (), seed=seed, lit=lw, ivy=ivy[0], **kw)
    facade(F, W, -H, H, 1, gaps=right or (), seed=seed + 1, lit=lw, ivy=ivy[1], **kw)
    # repère tourné à droite : s' = -u, u' = s
    R = turned(F, 1)
    facade(R, -H, -W + .01, W - .01, -1, gaps=front or (), seed=seed + 2, lit=lw, **kw)
    facade(R, H, -W + .01, W - .01, 1, gaps=back or (), seed=seed + 3, lit=lw, **kw)


def side_frame(F, side):
    """Repère dont u part du centre vers le côté indiqué ('front', 'right', 'left')."""
    return F if side == 'front' else turned(F, 1 if side == 'right' else -1)


def link_street(F, side, W=H, length=36.0, seed=7, banners=True, lights=True):
    """Rue de liaison vers la zone suivante : de la façade (u = W) jusqu'à la zone suivante."""
    S = side_frame(F, side)
    start = W if side != 'front' else H
    end = H + length
    kit.facade(S, -LINK, start, end, -1, seed=seed, lit=.25, height=16.5)
    kit.facade(S, LINK, start, end, 1, seed=seed + 1, lit=.25, height=16.5)
    kit.street(S, -LINK, LINK, start - .02, end, sidewalk=2.2, puddles=4, seed=seed)
    rng = random.Random(seed)
    if banners:
        for k in range(3):
            u = start + 6 + k * (end - start - 10) / 2
            for sd in (-1, 1):
                if rng.random() < .75:
                    S.sign('Enseignes', 'banniere_pw', sd * (LINK - .35), 8.2, u, 1.5, 3.0, rot=math.pi / 2 * sd)
    if lights:
        for k in range(3):
            u = start + 4 + k * (end - start - 8) / 2.5
            kit.string_lights(S, (-LINK + .2, 6.6, u), (LINK - .2, 6.2, u + 3), sag=.6, n=10)


def side_street(F, side, W, half=EXPLO, seed=9):
    """Départ d'exploration : rue transversale pavée de la façade au bord du secteur."""
    S = side_frame(F, side)
    kit.street(S, -half, half, W - .02, H + 4, sidewalk=1.6, puddles=1, seed=seed)


def ground(F, W=H, seed=1, puddles=8):
    """Sol : chaussée pavée entre les fronts, trottoirs de 3 m, bordures de granit."""
    kit.street(F, -W, W, -H, H, sidewalk=SIDEWALK, curb=True, puddles=puddles, seed=seed)
    for u0 in (-H, H - SIDEWALK):
        F.P('Trottoir', [(-W + SIDEWALK, .058, u0), (W - SIDEWALK, .058, u0),
                         (W - SIDEWALK, .058, u0 + SIDEWALK), (-W + SIDEWALK, .058, u0 + SIDEWALK)])


# ── Zone 1 · Barrage des Épars ────────────────────────────────────────────────────────────────
def zone1(g):
    """Le joueur part de u = -10 et regarde la rue ; le barrage des Épars ferme la rue à u = +6,
    une chicane centrale ouverte laisse passer vers la liaison et la rue des ateliers."""
    F = frame(g, 1)
    W = 11.0
    shell(F, W=W, front=[(-LINK, LINK)], seed=11, ivy=(1.0, .35))
    ground(F, W=W, seed=12, puddles=14)
    link_street(F, 'front', W=W, seed=13)
    # ─ Façade gauche : marquise rose sur l'épicerie, bannières, pochoir de l'emblème, lierre
    _awning(F, -W, -9.5, -1.5, -1, depth=2.5, y=3.5)
    _awning(F, -W, 9.0, 15.0, -1, depth=2.2, y=3.5)
    F.sign('Enseignes', 'banniere_pw', -W + .3, 8.4, -2.5, 2.4, 4.7, rot=math.pi / 2, back=False)
    F.sign('Enseignes', 'banniere_pw', -W + .3, 8.0, 13.5, 2.0, 3.9, rot=math.pi / 2, back=False)
    F.sign('Enseignes', 'banniere_pw', W - .3, 8.2, 16.0, 1.8, 3.6, rot=-math.pi / 2, back=False)
    F.sign('Pochoir rose', 'pochoir', -W + .06, 2.1, -12.8, 3.0, 1.5, rot=math.pi / 2, back=False)
    F.sign('Pochoir rose', 'pochoir', W - .06, 2.3, -14.5, 2.4, 1.2, rot=-math.pi / 2, back=False)
    # étal sous la marquise : tables, caisses de ravitaillement
    for u in (-8.2, -5.6, -3.0):
        _stall_table(F, -W + 1.7, u)
    F.col('étal', -W + 1.7, -5.6, 1.2, 7.6, 1.0)
    # ─ Premier plan gauche : éboulis de façade, sacs de sable, barrières striées
    kit.rubble(F, -7.6, -1.2, r=2.4, n=34, seed=4)
    kit.sandbag_wall(F, -5.0, 1.6, 2.6, rows=3, rot=math.pi / 2)
    F.col('sacs de sable', -5.0, 1.6, .7, 2.7, .7)
    kit.jersey(F, -9.0, 2.6, rot=math.pi / 2)
    F.col('barrière', -9.0, 2.6, .6, 2.1, .8)
    # ─ Côté droit : caisses militaires à l'emblème, barrière, câbles
    kit.crate_stack(F, 7.3, -4.0, rot=math.pi / 2 + .05, n=3, seed=8)
    kit.crate_stack(F, 8.6, 0.8, rot=math.pi / 2 - .08, n=2, seed=9)
    kit.jersey(F, 5.6, -7.2, rot=math.pi / 2)
    F.col('barrière', 5.6, -7.2, .6, 2.1, .8)
    kit.cable_run(F, [(7.4, .07, -2.2), (6.0, .07, -.5), (6.2, .07, 3.0), (7.6, .07, 4.6), (8.0, 1.0, 5.9)])
    kit.cable_run(F, [(8.0, .07, -2.6), (6.8, .07, 1.0), (7.0, .07, 4.0), (8.6, .07, 5.2)], r=.028)
    kit.cable_run(F, [(-9.0, .07, -1.0), (-7.2, .07, 2.0), (-7.4, .07, 4.8), (-8.0, 1.0, 5.9)], r=.03)
    # ─ Le barrage : deux tours d'échafaudage et une passerelle bannière au-dessus de la rue
    gu = 6.5
    kit.scaffold_tower(F, -8.0, gu, w=2.4, h=5.0, levels=3, canopy=False)
    kit.scaffold_tower(F, 8.0, gu, w=2.4, h=7.2, levels=4, canopy=True)
    _gantry(F, -8.0, 8.0, gu, 5.0)
    F.sign('Enseignes', 'banniere_pw', 9.25, 6.2, gu - 1.25, 1.3, 2.6, rot=0, back=True)
    # barrières au pied du barrage, chicane centrale ouverte (|s| < 3,4)
    for s_ in (-5.6, -3.6, 3.6, 5.6):
        kit.jersey(F, s_ + (.2 if s_ > 0 else -.2), gu - 1.7)
    F.col('barrière', -4.8, gu - 1.7, 4.2, .6, .8)
    F.col('barrière', 4.8, gu - 1.7, 4.2, .6, .8)
    kit.sandbag_wall(F, -5.6, gu + .2, 2.2, rows=2)
    kit.sandbag_wall(F, 5.6, gu + .2, 2.2, rows=2)
    F.col('sacs de sable', -5.6, gu + .2, 2.3, .7, .5)
    F.col('sacs de sable', 5.6, gu + .2, 2.3, .7, .5)
    F.sign('Enseignes', 'chevrons', -6.0, 2.3, gu - 2.05, 1.4, .7)
    F.cyl('Acier échafaudage', (-6.55, 0, gu - 2.1), (-6.55, 1.98, gu - 2.1), .04, 6)
    F.cyl('Acier échafaudage', (-5.45, 0, gu - 2.1), (-5.45, 1.98, gu - 2.1), .04, 6)
    # ─ Guirlandes et candélabres
    for u, y0, y1 in ((-13.0, 6.6, 6.1), (-5.0, 6.9, 6.3), (1.5, 6.4, 6.8), (12.0, 6.6, 6.2)):
        kit.string_lights(F, (-W + .3, y0, u), (W - .3, y1, u + 2.0), sag=.9, n=16)
    for u in (-16.0, 0.0, 14.0):
        kit.lamp_post(F, -W + 2.4, u, h=4.0)
        kit.lamp_post(F, W - 2.4, u + 5, h=4.0)
    F.light(-W + 2.0, 3.0, -5.5, 0xffa060, 1.1, 12)


def _awning(F, s, u0, u1, side, depth=2.4, y=3.6):
    """Marquise de toile rose sur armature, lambrequin."""
    n = -side
    hi, lo = y + .5, y - .05
    F.P('Toile rose', [(s, hi, u0), (s, hi, u1), (s + n * depth, lo, u1), (s + n * depth, lo, u0)])
    F.P('Toile rose', [(s + n * depth, lo, u0), (s + n * depth, lo, u1), (s + n * depth, lo - .4, u1), (s + n * depth, lo - .4, u0)])
    for u in (u0 + .1, (u0 + u1) / 2, u1 - .1):
        F.cyl('Fonte noire', (s, hi, u), (s + n * depth, lo + .02, u), .025, 5)
    F.cyl('Fonte noire', (s + n * depth, lo, u0), (s + n * depth, lo, u1), .03, 5)


def _stall_table(F, s, u):
    F.box('Bois caisse', s, .82, u, 1.0, .06, 1.8, tile=1.2)
    for a in (-.42, .42):
        for b in (-.8, .8):
            F.box('Acier échafaudage', s + a, .41, u + b, .05, .82, .05)
    rng = random.Random(int(u * 10))
    for i in range(3):
        kit.crate(F, s + rng.uniform(-.25, .25), .85, u + (i - 1) * .55, w=.42, h=.28, d=.36, military=rng.random() < .5)
    F.box('Plastique bidon', s + .1, .25, u - .5, .32, .5, .25)


def _gantry(F, s0, s1, u, y):
    """Passerelle en treillis entre les deux tours, bâchée, bannière horizontale à l'emblème."""
    for k in (-.8, .8):
        F.cyl('Acier échafaudage', (s0, y, u + k), (s1, y, u + k), .06, 6)
        F.cyl('Acier échafaudage', (s0, y + 1.4, u + k), (s1, y + 1.4, u + k), .05, 6)
        n = int(abs(s1 - s0) / 1.2)
        for i in range(n):
            a = s0 + (s1 - s0) * i / n
            b = s0 + (s1 - s0) * (i + 1) / n
            F.cyl('Acier échafaudage', (a, y, u + k), (b, y + 1.4, u + k), .03, 5)
            F.cyl('Acier échafaudage', (b, y, u + k), (b, y + 1.4, u + k), .03, 5)
    F.box('Bois caisse', (s0 + s1) / 2, y + .05, u, abs(s1 - s0), .08, 1.7, tile=1.2)
    # bannière face au joueur et bâche à l'arrière
    F.sign('Enseignes', 'banderole_pw', (s0 + s1) / 2, y + .7, u - .86, 9.0, 2.25)
    F.P('Toile rose', [(s0 + 1, y + .05, u + .82), (s1 - 1, y + .05, u + .82), (s1 - 1, y + 1.35, u + .82), (s0 + 1, y + 1.35, u + .82)])
    kit.string_lights(F, (s0, y + 1.6, u - .9), (s1, y + 1.6, u - .9), sag=.35, n=14)


BUILD = {1: zone1}
