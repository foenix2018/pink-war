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
    F = Frame(g, cx, cz, fx, fz)
    F.zone = n
    return F


def link_len(n):
    """Longueur de la rue de liaison : de la limite du secteur n à celle du secteur suivant."""
    if n + 1 not in SECTORS:
        return 0.0
    (ax, az), _ = SECTORS[n]
    (bx, bz), _ = SECTORS[n + 1]
    return math.hypot(bx - ax, bz - az) - 2 * H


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


def link_street(F, side, W=H, length=None, seed=7, banners=True, lights=True):
    """Rue de liaison vers la zone suivante : de la façade (u = W) jusqu'à la zone suivante."""
    if length is None:
        length = link_len(F.zone)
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


def vista_street(F, W, length=18.0, seed=31, half=LINK):
    """Perspective de rue au fond (sans issue) : deux fronts, chaussée, façade de clôture, bannières."""
    kit.facade(F, -half, H, H + length, -1, seed=seed, lit=.3, height=17.5)
    kit.facade(F, half, H, H + length, 1, seed=seed + 1, lit=.3, height=16.5)
    kit.street(F, -half, half, H - .02, H + length, sidewalk=2.0, puddles=3, seed=seed)
    R = turned(F, 1)
    kit.facade(R, -(H + length), -half + .01, half - .01, -1, seed=seed + 2, lit=.35, height=18)
    for k, sd in ((0, -1), (1, 1), (2, -1)):
        F.sign('Enseignes', 'banniere_pw', sd * (half - .35), 8.0, H + 4 + k * 5, 1.4, 2.8, rot=-sd * math.pi / 2)
    for k in range(2):
        kit.string_lights(F, (-half + .2, 6.4, H + 3 + k * 7), (half - .2, 6.8, H + 6 + k * 7), sag=.6, n=10)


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


# ── Zone 2 · Rue des ateliers ─────────────────────────────────────────────────────────────────
def zone2(g):
    """Entrée par le fond (u = -22), sortie à droite au milieu vers la place AEGIS, rue de service à gauche.
    Ateliers ouverts sur le trottoir gauche, marché sous tentes roses à droite, guirlandes croisées."""
    F = frame(g, 2)
    W = 8.5
    shell(F, W=W, back=[(-LINK, LINK)], front=[(-LINK, LINK)], right=[(-LINK, LINK)], left=[(-EXPLO, EXPLO)],
          seed=21, ivy=(.8, .3))
    vista_street(F, W, seed=26)
    ground(F, W=W, seed=22, puddles=16)
    link_street(F, 'right', W=W, seed=23)
    side_street(F, 'left', W=W, seed=24)
    rng = random.Random(25)
    # ─ ateliers du trottoir gauche, de part et d'autre de la rue de service
    for u0, u1, kind in ((-20.5, -14.0, 'meca'), (-13.2, -6.2, 'elec'), (6.4, 13.4, 'meca'), (14.2, 20.5, 'bois')):
        _atelier(F, -W, u0, u1, -1, kind, random.Random(int(u0 * 7)))
    # ─ trottoir droit : étals sous tentes, atelier de l'électricien en fond
    for u in (-17.0, -11.5):
        _market_tent(F, W - 1.7, u, random.Random(int(u * 3)), d=2.6)
    _atelier(F, W, 9.0, 15.5, 1, 'elec', random.Random(77))
    _market_tent(F, W - 1.7, 18.6, random.Random(91), d=2.6)
    # ─ barrière striée et bobine de câble au premier plan gauche, comme sur la planche
    kit.jersey(F, -4.6, -17.5, rot=math.pi / 2 + .12)
    F.col('barrière', -4.6, -17.5, .6, 2.1, .8)
    _cable_reel(F, -4.4, -14.8, .55)
    # ─ enseignes, bannières et pochoirs
    F.sign('Enseignes', 'chevrons', -W + .08, 5.9, -18.5, 2.0, 1.0, rot=math.pi / 2, back=False)
    F.sign('Pochoir rose', 'pochoir', -W + .06, 2.4, -21.0, 2.6, 1.3, rot=math.pi / 2, back=False)
    for sd, u, y in ((-1, -15.5, 8.6), (-1, 9.5, 8.2), (1, -8.5, 8.4), (1, 16.5, 8.0)):
        F.sign('Enseignes', 'banniere_pw', sd * (W - .3), y, u, 1.9, 3.8, rot=-sd * math.pi / 2, back=False)
    # passerelle à bannière au fond de la rue
    for sd in (-1, 1):
        F.cyl('Acier échafaudage', (sd * 6.2, 0, 27.0), (sd * 6.2, 6.4, 27.0), .07, 6)
        F.col('pylône', sd * 6.2, 27.0, .4, .4, 6.4)
    F.cyl('Acier échafaudage', (-6.2, 6.2, 27.0), (6.2, 6.2, 27.0), .06, 6)
    F.cyl('Acier échafaudage', (-6.2, 4.6, 27.0), (6.2, 4.6, 27.0), .05, 6)
    F.sign('Enseignes', 'banderole_pw', 0, 5.4, 26.9, 7.0, 1.75)
    # ─ guirlandes croisées d'une façade à l'autre et candélabres doubles
    for u in (-19.0, -12.0, -4.0, 3.0, 10.0, 16.0):
        kit.string_lights(F, (-W + .3, 6.8, u), (W - .3, 6.4, u + 4.5), sag=.9, n=16)
        kit.string_lights(F, (-W + .3, 6.5, u + 4.5), (W - .3, 6.9, u), sag=.8, n=16)
    for u in (-16.0, 2.0, 15.0):
        kit.lamp_post(F, -W + 3.2, u + 3.0, h=4.2, heads=2)
    for u in (-6.0, 21.0):
        kit.lamp_post(F, W - 3.2, u, h=4.2, heads=2)
    # feuilles mortes sur les pavés mouillés
    _leaves(F, -W + 1, W - 1, -21, 21, 160, rng)


def _atelier(F, s, u0, u1, side, kind, rng):
    """Atelier ouvert sur le trottoir : auvent incliné, lambrequin rose festonné, établi, étagères,
    lampes suspendues, bouteilles de gaz. `s` = plan de façade, `side` = -1 à gauche, +1 à droite."""
    n = -side
    dep = 2.7
    edge = s + n * dep
    for u in (u0 + .1, u1 - .1):
        F.cyl('Acier rouillé', (edge, 0, u), (edge, 3.35, u), .05, 6)
    F.cyl('Acier rouillé', (edge, 3.35, u0), (edge, 3.35, u1), .06, 6)
    F.P('Toile écrue', [(s, 4.15, u0), (s, 4.15, u1), (edge, 3.4, u1), (edge, 3.4, u0)])
    # lambrequin rose festonné
    k = int((u1 - u0) / .6)
    for i in range(k):
        a, b = u0 + (u1 - u0) * i / k, u0 + (u1 - u0) * (i + 1) / k
        m = (a + b) / 2
        F.P('Toile rose', [(edge + n * .02, 3.42, a), (edge + n * .02, 3.42, b), (edge + n * .02, 2.92, m)])
        F.P('Toile rose', [(edge + n * .02, 3.42, a), (edge + n * .02, 3.42, b), (edge + n * .02, 3.12, b), (edge + n * .02, 3.12, a)])
    # drapé de toile rose en travers, comme sur la planche
    F.P('Toile rose', [(s, 4.6, u0 + .4), (s, 4.6, u0 + 1.6), (edge, 3.4, (u0 + u1) / 2 + .4), (edge, 3.4, (u0 + u1) / 2 - .4)])
    # établi le long du mur
    bw = s + n * .45
    F.box('Bois caisse', bw, .9, (u0 + u1) / 2, .8, .07, u1 - u0 - .8, tile=1.2)
    F.box('Acier échafaudage', bw, .45, (u0 + u1) / 2, .7, .04, u1 - u0 - 1.0)
    for u in (u0 + .5, u1 - .5):
        for d in (-.33, .33):
            F.box('Fonte noire', bw + d, .45, u, .05, .9, .05)
    F.col('établi', bw, (u0 + u1) / 2, .9, u1 - u0 - .6, 1.0)
    # outillage sur l'établi
    for i in range(int((u1 - u0) * 1.1)):
        u = rng.uniform(u0 + .7, u1 - .7)
        r = rng.random()
        if r < .3:
            F.box('Caisse militaire', bw + rng.uniform(-.2, .2), 1.04, u, .32, .22, .26, rot=rng.uniform(-.3, .3))
        elif r < .55:
            F.cyl('Acier rouillé', (bw, .94, u), (bw, .94 + rng.uniform(.12, .3), u), rng.uniform(.04, .09), 7)
        elif r < .75:
            F.box('Fonte noire', bw, 1.0, u, .22, .16, .4)
            F.box('Écran rose' if kind == 'elec' else 'Acier échafaudage', bw + n * .12, 1.02, u, .02, .1, .3)
        else:
            F.box('Bois caisse', bw, .97, u, .5, .08, .14, rot=rng.uniform(-.5, .5))
    # étagères murales chargées
    for u in (u0 + .9, u1 - .9):
        for y in (1.6, 2.15, 2.7):
            F.box('Bois caisse', s + n * .2, y, u, .36, .04, 1.2, tile=1.2)
            for j in range(3):
                F.box('Caisse militaire' if rng.random() < .5 else 'Bois caisse', s + n * .2, y + .13, u + (j - 1) * .38,
                      .26, .22, .28)
    # lampes suspendues à abat-jour
    for i in range(3):
        u = u0 + (u1 - u0) * (i + .5) / 3
        x = s + n * 1.6
        F.cyl('Câble', (x, 3.75, u), (x, 2.75, u), .01, 4, caps=False)
        F.cyl('Fonte noire', (x, 2.78, u), (x, 2.55, u), .03, 8, r2=.2)
        F.blob('Ampoule chaude', x, 2.55, u, .06, .06, .06, n=6, jitter=0)
    F.light(s + n * 1.6, 2.5, (u0 + u1) / 2, 0xffa968, .8, 9)
    # bouteilles de gaz et bobine
    for j in range(2):
        u = u1 - .5 - j * .32
        F.cyl('Bouteille gaz', (edge - n * .3, 0, u), (edge - n * .3, .95, u), .14, 10)
        F.cyl('Bouteille gaz', (edge - n * .3, .95, u), (edge - n * .3, 1.08, u), .1, 8, r2=.04)
    if kind == 'meca':
        _cable_reel(F, edge - n * .6, u0 + .9, .45)
    # ardoise de chevalet sur le trottoir
    sb = edge + n * .6
    F.box('Bois caisse', sb, .62, u0 + 1.2, .5, 1.2, .05, rot=math.pi / 2 + .25)
    F.box('Fonte noire', sb + n * .02, .65, u0 + 1.2, .42, .9, .02, rot=math.pi / 2 + .25)


def _cable_reel(F, s, u, r):
    for d in (-.25, .25):
        F.cyl('Bois caisse', (s + d, r, u), (s + d + .05, r, u), r, 12)
    F.cyl('Câble', (s - .2, r, u), (s + .2, r, u), r * .72, 12)
    F.col('bobine', s, u, .6, r * 2, r * 2)


def _market_tent(F, s, u, rng, w=3.0, d=3.2):
    """Tente de marché rose à faîtage : quatre poteaux, toit à deux pans, table chargée."""
    hs, hu = d / 2, w / 2
    for a in (-hs, hs):
        for b in (-hu, hu):
            F.cyl('Acier échafaudage', (s + a, 0, u + b), (s + a, 2.3, u + b), .035, 6)
    F.P('Toile rose', [(s - hs, 2.3, u - hu), (s - hs, 2.3, u + hu), (s, 2.95, u + hu), (s, 2.95, u - hu)])
    F.P('Toile rose', [(s, 2.95, u - hu), (s, 2.95, u + hu), (s + hs, 2.3, u + hu), (s + hs, 2.3, u - hu)])
    for b in (-hu, hu):
        F.P('Toile rose', [(s - hs, 2.3, u + b), (s + hs, 2.3, u + b), (s, 2.95, u + b)])
        F.P('Toile rose', [(s - hs, 2.3, u + b), (s + hs, 2.3, u + b), (s + hs, 2.05, u + b), (s - hs, 2.05, u + b)])
    F.box('Bois caisse', s - .5, .82, u, 1.0, .06, w - .4, tile=1.2)
    for b in (-hu + .4, hu - .4):
        F.box('Fonte noire', s - .5, .41, u + b, .9, .82, .05)
    for i in range(6):
        kit.crate(F, s - .5 + rng.uniform(-.25, .25), .85, u - hu + .55 + i * (w - 1.1) / 5, w=.36, h=.22, d=.32,
                  military=rng.random() < .5)
    F.col('étal', s - .5, u, 1.1, w - .2, 1.0)
    kit.string_lights(F, (s - hs, 2.28, u - hu), (s - hs, 2.28, u + hu), sag=.2, n=6)


def _leaves(F, s0, s1, u0, u1, n, rng, mats=None):
    for i in range(n):
        s, u = rng.uniform(s0, s1), rng.uniform(u0, u1)
        a, t = rng.uniform(.035, .06), rng.uniform(0, math.tau)
        c, sn = math.cos(t) * a, math.sin(t) * a
        y = .07
        F.P(rng.choice(mats) if mats else ('Feuillage automne' if rng.random() < .75 else 'Feuillage brun'),
            [(s - c, y, u - sn), (s + sn, y, u - c), (s + c, y, u + sn), (s - sn, y, u + c)])


# ── Zone 3 · Place AEGIS ──────────────────────────────────────────────────────────────────────
def zone3(g):
    """Grande place pavée : entrée au fond (u = -22), sortie à gauche vers l'abri des civils, rue de
    maintenance à droite. Hôtel de ville à droite, estrade de commandement et mât radio au fond,
    marché sous toile rose à gauche, emblème PW peint au sol."""
    F = frame(g, 3)
    W = H
    shell(F, W=W, back=[(-LINK, LINK)], left=[(-LINK, LINK)], right=[(-EXPLO, H)], seed=31, ivy=(.5, 0))
    ground(F, W=W, seed=32, puddles=26)
    link_street(F, 'left', W=W, seed=33)
    side_street(F, 'right', W=W, seed=34)
    rng = random.Random(35)
    _civic(F, W, EXPLO + .2, H, 1)
    # ─ emblème PW peint sur les pavés (lu en perspective depuis l'entrée)
    F.g.quad_uv('Pochoir rose', [F.W(-4.0, .07, -13.0), F.W(4.0, .07, -13.0), F.W(4.0, .07, -4.0), F.W(-4.0, .07, -4.0)],
                _pochoir_full())
    # ─ estrade de commandement, mât radio, tentes roses
    # estrade décalée à droite : l'assemblée civile (V17) se rassemble à gauche, vers le poste PINK
    _stage(F, 1.5, 9.0)
    _market_tent(F, -10.6, 13.5, random.Random(39), w=3.2, d=3.0)
    _market_tent(F, 12.8, 7.5, random.Random(41), w=3.2, d=3.0)
    # ─ marché couvert le long de la façade gauche
    for u0, u1 in ((-19.5, -9.0), (9.0, 19.5)):
        _long_canopy(F, -W, u0, u1, -1, random.Random(int(u0)))
    # ─ grands candélabres à bannière
    for s_, u in ((-14.0, -8.0), (-14.0, 8.5), (12.5, -8.0), (12.5, 8.5)):
        kit.lamp_post(F, s_, u, h=5.2, heads=2)
        F.sign('Enseignes', 'banniere_pw', s_ + .35, 3.6, u, .8, 1.6, rot=math.pi / 2)
        F.sign('Enseignes', 'banniere_pw', s_ - .35, 3.6, u, .8, 1.6, rot=-math.pi / 2)
    # ─ barrières, caisses, sacs de sable et lanternes
    for s_, u, r in ((5.2, -15.0, .3), (7.6, -14.0, .25), (10.0, -14.6, -.2), (-6.0, -14.0, 1.4), (-9.5, 2.5, 1.6), (9.5, 3.0, 1.5)):
        kit.jersey(F, s_, u, rot=r)
        F.col('barrière', s_, u, 2.1, .7, .8)
    kit.crate_stack(F, 9.0, -17.5, rot=math.pi / 2, n=3, seed=36)
    kit.crate_stack(F, 12.4, -11.0, rot=math.pi / 2 + .1, n=2, seed=37)
    kit.sandbag_wall(F, -8.5, -17.5, 3.4, rows=3, rot=.15)
    F.col('sacs de sable', -8.5, -17.5, 3.5, .8, .7)
    kit.crate_stack(F, -11.0, -13.0, rot=.1, n=2, seed=38)
    for s_, u in ((-11.0, -12.6), (9.0, -17.1), (-6.0, 6.0)):
        _lantern(F, s_, 1.55 if abs(s_) > 15 else .02, u)
    kit.cable_run(F, [(9.0, .06, -16.6), (8.0, .06, -9.0), (4.0, .06, 2.0), (2.5, 1.5, 5.6)], r=.03)
    kit.cable_run(F, [(-11.0, .06, -12.0), (-4.0, .06, -2.0), (-1.0, .06, 3.0), (.5, 1.5, 5.6)], r=.03)
    for u in (-14.0, -2.0, 10.0):
        kit.string_lights(F, (-W + .3, 7.2, u), (W - .3, 7.6, u + 6), sag=1.4, n=22)
    _leaves(F, -W + 1, W - 1, -21, 21, 120, rng)


def _pochoir_full():
    x0, y0, x1, y1 = kit.atlas_uv('pochoir')
    cx, hw = (x0 + x1) / 2, (x1 - x0) / 4
    return (cx - hw, y0, cx + hw, y1)


def _civic(F, s, u0, u1, side):
    """Hôtel de ville néoclassique : soubassement à arcades, étage noble à pilastres, avant-corps à
    colonnes et fronton à horloge, comble mansardé et dôme, bannières et drapeau à l'emblème."""
    n = -side
    dep = 9.0
    uc = (u0 + u1) / 2
    L = u1 - u0
    # volumes
    F.box('Pierre ocre', s + side * dep / 2, 2.6, uc, dep, 5.2, L)
    F.box('Pierre haussmannienne', s + side * dep / 2, 10.0, uc, dep, 9.6, L)
    F.box('Pierre haussmannienne', s + side * dep / 2, 15.3, uc, dep + .6, .7, L + .6)          # corniche
    F.box('Zinc toiture', s + side * (dep / 2 + .6), 17.2, uc, dep - 1.2, 3.2, L - 1.2)        # comble
    F.col('hôtel de ville', s + side * dep / 2, uc, dep, L, 16)
    bays = max(3, int(L / 3.4))
    for i in range(bays):
        u = u0 + L * (i + .5) / bays
        # arcades du soubassement
        _arch(F, s + n * .02, u, 0, 1.9, 4.2, 'Vitre sombre' if i % 3 else 'Boutique éclairée')
        # fenêtres hautes et pilastres
        F.box('Fenêtre éclairée' if rng_of(i) < .35 else 'Vitre sombre', s + n * .02, 9.0, u, .05, 3.6, 1.6)
        F.box('Pierre haussmannienne', s + n * .15, 11.2, u, .3, .5, 2.2)
        F.box('Vitre sombre', s + n * .02, 13.1, u, .05, 1.4, 1.2)
        F.box('Pierre haussmannienne', s + n * .2, 9.6, u - L / bays / 2, .4, 9.2, .5)
        F.box('Fonte noire', s + n * .45, 7.4, u, .6, .08, 1.9)                                    # balconnet
        if i % 2 == 0:
            F.sign('Enseignes', 'banniere_pw', s + n * .45, 10.4, u + L / bays / 2, 1.5, 4.6, rot=-side * math.pi / 2, back=False)
        # lucarnes
        F.box('Pierre haussmannienne', s + side * 1.2, 17.8, u, 1.0, 1.6, 1.4)
        F.box('Vitre sombre', s + side * .68, 17.6, u, .05, 1.0, .8)
    F.box('Pierre ocre', s + n * .1, 5.4, uc, .4, .4, L)                                            # bandeau
    # avant-corps à colonnes et fronton
    ac = 6.4
    F.box('Pierre haussmannienne', s + n * .6, 10.0, uc, 1.2, 9.6, ac)
    for k in range(4):
        u = uc - ac / 2 + .6 + k * (ac - 1.2) / 3
        F.cyl('Pierre haussmannienne', (s + n * 1.6, 0, u), (s + n * 1.6, 5.0, u), .38, 12)
        F.box('Pierre ocre', s + n * 1.6, 5.15, u, .95, .3, .95)
        F.cyl('Pierre haussmannienne', (s + n * 1.25, 5.3, u), (s + n * 1.25, 14.6, u), .32, 12)
    F.box('Pierre haussmannienne', s + n * 1.4, 5.5, uc, 1.4, .5, ac + .6)
    tri = [F.W(s + n * 1.7, 14.9, uc - ac / 2 - .4), F.W(s + n * 1.7, 14.9, uc + ac / 2 + .4), F.W(s + n * 1.7, 17.6, uc)]
    F.g.poly('Pierre haussmannienne', tri)
    F.box('Pierre haussmannienne', s + n * 1.0, 14.75, uc, 1.6, .4, ac + 1.0)
    F.sign('Enseignes', 'horloge', s + n * 1.74, 15.85, uc, 1.4, 1.4, rot=-side * math.pi / 2, back=False)
    F.sign('Enseignes', 'banniere_pw', s + n * 1.35, 9.6, uc, 2.6, 7.4, rot=-side * math.pi / 2, back=False)
    # dôme et drapeau
    F.cyl('Zinc toiture', (s + side * 4, 18.8, uc), (s + side * 4, 21.6, uc), 2.6, 16, r2=.9)
    F.cyl('Pierre haussmannienne', (s + side * 4, 21.6, uc), (s + side * 4, 22.6, uc), .7, 10)
    F.cyl('Fonte noire', (s + side * 4, 22.6, uc), (s + side * 4, 27.5, uc), .05, 6)
    F.sign('Enseignes', 'banniere_pw', s + side * 4, 26.5, uc + .8, 1.6, 1.0, rot=0)
    # perron
    for k in range(3):
        F.box('Pierre ocre', s + n * (2.6 + k * .45), .1 + k * .15, uc, .9 - k * .0, .2 + k * .3, ac + 2 - k * .6)
    F.col('perron', s + n * 2.9, uc, 1.6, ac + 2, .55)


def rng_of(i):
    return ((i * 2654435761) % 1000) / 1000


def _arch(F, s, u, y0, half, h, mat):
    """Baie en plein cintre : rectangle + demi-disque (éventail), posée sur le plan s."""
    F.P(mat, [(s, y0, u - half), (s, y0, u + half), (s, y0 + h - half, u + half), (s, y0 + h - half, u - half)])
    c = y0 + h - half
    k = 8
    for i in range(k):
        a, b = math.pi * i / k, math.pi * (i + 1) / k
        F.P(mat, [(s, c, u), (s, c + math.sin(a) * half, u + math.cos(a) * half), (s, c + math.sin(b) * half, u + math.cos(b) * half)])
    F.box('Pierre haussmannienne', s, c + half + .15, u, .25, .3, .5)


def _stage(F, s, u):
    """Estrade de commandement : plancher 14 × 7 m, escalier, portique en treillis à projecteurs,
    grande bannière de fond, mât radio à parabole et balise."""
    w, d, h = 14.0, 7.0, 1.5
    F.box('Bois caisse', s, h - .05, u, w, .1, d, tile=1.2)
    F.box('Acier échafaudage', s, h / 2, u, w - .2, h - .1, d - .2)
    F.box('Toile kaki', s, h / 2, u - d / 2 - .02, w, h, .04)
    F.sign('Enseignes', 'banderole_pw', s, .78, u - d / 2 - .06, 6.0, 1.2)
    for k in range(5):
        F.box('Bois caisse', s, .15 + k * .3, u - d / 2 - 1.5 + k * .3, 3.2, .3, .3, tile=1.2)
    for sd in (-1, 1):
        F.cyl('Acier échafaudage', (s + sd * 1.7, 0, u - d / 2 - 1.5), (s + sd * 1.7, h + 1.0, u - d / 2 + .1), .03, 5)
    F.col('estrade', s, u, w, d, h)
    # pupitre et écrans
    F.box('Fonte noire', s, h + .55, u - 1.8, 1.6, 1.1, .6)
    F.box('Écran rose', s, h + 1.15, u - 2.12, 1.3, .55, .02)
    for sd in (-1, 1):
        F.box('Fonte noire', s + sd * 3.0, h + .9, u - .5, 1.6, 1.8, .3)
        F.box('Écran rose', s + sd * 3.0, h + 1.1, u - .67, 1.4, .8, .02)
    # portique en treillis au-dessus de l'estrade
    top = h + 5.2
    for a in (-1, 1):
        for b in (-1, 1):
            F.cyl('Acier échafaudage', (s + a * (w / 2 - .3), h, u + b * (d / 2 - .3)), (s + a * (w / 2 - .3), top, u + b * (d / 2 - .3)), .07, 6)
    for b in (-1, 1):
        for y in (top, top - .8):
            F.cyl('Acier échafaudage', (s - w / 2 + .3, y, u + b * (d / 2 - .3)), (s + w / 2 - .3, y, u + b * (d / 2 - .3)), .05, 6)
        for i in range(10):
            a0 = s - w / 2 + .3 + (w - .6) * i / 10
            a1 = s - w / 2 + .3 + (w - .6) * (i + 1) / 10
            F.cyl('Acier échafaudage', (a0, top - .8, u + b * (d / 2 - .3)), (a1, top, u + b * (d / 2 - .3)), .025, 4)
    for a in (-1, 1):
        F.cyl('Acier échafaudage', (s + a * (w / 2 - .3), top, u - d / 2 + .3), (s + a * (w / 2 - .3), top, u + d / 2 - .3), .05, 6)
    for k in range(4):
        kit.floodlight(F, s - 4.5 + k * 3, top - 1.05, u - d / 2 + .3, n=2)
    F.light(s, top - 1.2, u - d / 2, 0xfff0d8, 1.4, 20)
    F.P('Toile rose', [(s - w / 2 + .3, top, u - d / 2 + .3), (s + w / 2 - .3, top, u - d / 2 + .3),
                       (s + w / 2 - .3, top + .6, u + d / 2 - .3), (s - w / 2 + .3, top + .6, u + d / 2 - .3)])
    F.sign('Enseignes', 'banniere_pw', s - 3.8, h + 2.6, u + d / 2 - .35, 2.2, 4.6)
    F.sign('Enseignes', 'banniere_pw', s + 3.8, h + 2.6, u + d / 2 - .35, 2.2, 4.6)
    F.P('Toile rose', [(s - w / 2 + .3, h, u + d / 2 - .3), (s + w / 2 - .3, h, u + d / 2 - .3),
                       (s + w / 2 - .3, top - .8, u + d / 2 - .3), (s - w / 2 + .3, top - .8, u + d / 2 - .3)])
    _mast(F, s, u + 4.6, 0.0, 20.0)
    F.sign('Enseignes', 'banniere_pw', s, 6.0, u + 3.65, 1.6, 3.6)


def _mast(F, s, mu, base, top, dish=True):
    """Mât radio en treillis effilé, parabole, balise rouge, projecteurs."""
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        F.cyl('Acier rouillé', (s + a * .9, base, mu + b * .9), (s + a * .25, top, mu + b * .25), .05, 6)
    k = int((top - base) / 1.9)
    for i in range(k):
        y0, y1 = base + (top - base) * i / k, base + (top - base) * (i + 1) / k
        r0, r1 = .9 - .65 * i / k, .9 - .65 * (i + 1) / k
        for a, b, c, d_ in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1)):
            F.cyl('Acier rouillé', (s + a * r0, y0, mu + b * r0), (s + c * r1, y1, mu + d_ * r1), .022, 4, caps=False)
    F.cyl('Acier rouillé', (s, top, mu), (s, top + 3.0, mu), .04, 5)
    F.col('mât radio', s, mu, 2.0, 2.0, top)
    F.blob('Balise rouge', s, top + 3.1, mu, .14, .14, .14, n=8, jitter=0)
    if dish:
        y = base + (top - base) * .55
        F.cyl('Acier échafaudage', (s - .6, y, mu - .4), (s - 1.6, y + .7, mu - 1.2), 1.1, 14, r2=.15)
        F.cyl('Fonte noire', (s, y - .1, mu), (s - .9, y + .4, mu - .7), .04, 5)
    for y in (base + (top - base) * .4, base + (top - base) * .7):
        F.box('Fonte noire', s + .5, y, mu, .3, 1.4, .2)
    F.light(s, top + 2.8, mu, 0xff2020, .5, 10)
    kit.floodlight(F, s, base + (top - base) * .48, mu - .9, n=2)


def _long_canopy(F, s, u0, u1, side, rng):
    """Marché couvert : toile rose continue sur poteaux, tables chargées, lampes suspendues."""
    n = -side
    dep = 3.2
    edge = s + n * dep
    for u in [u0 + i * (u1 - u0) / max(1, int((u1 - u0) / 3)) for i in range(int((u1 - u0) / 3) + 1)]:
        F.cyl('Acier échafaudage', (edge, 0, u), (edge, 2.8, u), .04, 6)
    F.P('Toile rose', [(s, 3.6, u0), (s, 3.6, u1), (edge, 2.8, u1), (edge, 2.8, u0)])
    F.P('Toile rose', [(edge, 2.8, u0), (edge, 2.8, u1), (edge, 2.45, u1), (edge, 2.45, u0)])
    for k in range(int((u1 - u0) / 2.6)):
        u = u0 + 1.4 + k * 2.6
        _stall_table(F, s + n * 1.7, u)
        F.cyl('Câble', (s + n * 1.7, 3.2, u), (s + n * 1.7, 2.5, u), .01, 4, caps=False)
        F.blob('Ampoule chaude', s + n * 1.7, 2.45, u, .09, .09, .09, n=6, jitter=0)
    F.col('étal', s + n * 1.7, (u0 + u1) / 2, 1.2, u1 - u0 - .6, 1.0)
    F.light(s + n * 1.7, 2.4, (u0 + u1) / 2, 0xffa968, .8, 10)


def _lantern(F, s, y, u):
    F.box('Fonte noire', s, y + .03, u, .26, .06, .26)
    F.box('Ampoule chaude', s, y + .2, u, .18, .28, .18)
    F.box('Fonte noire', s, y + .38, u, .28, .06, .28)
    F.cyl('Fonte noire', (s, y + .41, u), (s, y + .52, u), .04, 6)


# ── Zone 4 · Abri des civils ──────────────────────────────────────────────────────────────────
def _ogive(a, b, y0, rise, k=10):
    """Arc brisé de a à b (le long d'un axe), naissance y0, flèche `rise` : points (x, y)."""
    pts = []
    for i in range(k + 1):
        t = i / k
        pts.append((a + (b - a) * t, y0 + rise * math.sin(math.pi * t) ** .62))
    return pts


def zone4(g):
    """Nef d'église convertie en abri : entrée par le portail du fond, sortie par le portail latéral
    droit vers le relais des insurgés, porte gauche vers la voie de service. Lits de camp, paravents
    à l'emblème, tente médicale, réserves, vitraux, voûte percée, bannière PW au chœur."""
    F = frame(g, 4)
    W, L = 10.0, 22.0
    rng = random.Random(41)
    link_street(F, 'right', W=W + .8, seed=43)
    side_street(F, 'left', W=W + .8, seed=44)
    # parvis et façade d'entrée
    F.P('Dallage', [(-W, .03, -L), (W, .03, -L), (W, .03, L), (-W, .03, L)])
    for k in range(10):
        F.g.poly('Flaque', [F.W(a, .035, b) for a, b in _blob_pts(rng.uniform(-2.2, 2.2), rng.uniform(-18, 18), rng.uniform(.6, 1.6), rng.uniform(1.2, 3.0), rng)])
    _church_walls(F, W, L, rng)
    _church_vault(F, W, L, rng)
    F.col('toiture', 0, 0, 2 * W + 1.8, 2 * L + 1.8, .6, y=16.6)
    # colonnes de la nef (aucune au droit des portails latéraux)
    for sd in (-1, 1):
        for u in (-16.5, -11.0, -5.5, 5.5, 11.0, 16.5):
            F.cyl('Pierre haussmannienne', (sd * 6, 0, u), (sd * 6, .5, u), .75, 10)
            F.cyl('Pierre haussmannienne', (sd * 6, .5, u), (sd * 6, 8.4, u), .55, 12)
            F.box('Pierre haussmannienne', sd * 6, 8.65, u, 1.4, .5, 1.4)
            F.col('colonne', sd * 6, u, 1.5, 1.5, 9)
            if rng.random() < .55:
                kit.ivy_patch(F, sd * 6 - sd * .58, -sd, u, rng.uniform(5, 8.5), rng, strands=4, spread=.8)
    # lits de camp (rangs perpendiculaires à la nef), allée centrale libre
    for us in ((-19.0, -6.5), (6.5, 19.0)):
        for s_ in (-4.7, -8.3):
            u = us[0]
            while u <= us[1]:
                _cot(F, s_, u, rng)
                u += 1.55
            F.col('lits de camp', s_, (us[0] + us[1]) / 2, 2.0, us[1] - us[0] + 1.0, .7)
    for u in (-19.0, -17.45, -15.9, -14.35):
        _cot(F, 4.7, u, rng)
    F.col('lits de camp', 4.7, -16.7, 2.0, 5.6, .7)
    # paravents à l'emblème le long de l'allée
    for u in (-13.5, -8.0, 9.0, 15.0):
        _screen(F, -3.15, u)
        F.col('paravent', -3.15, u, .3, 2.2, 1.9)
    # tapis dans l'allée
    for u0, u1 in ((-18.0, -14.0), (-3.0, 3.0), (8.0, 13.0)):
        F.P('Tapis', [(-1.5, .045, u0), (1.5, .045, u0), (1.5, .045, u1), (-1.5, .045, u1)])
    # tente médicale et réserves côté droit
    _medical_tent(F, 7.7, 11.5)
    for u in (-12.0, -9.6):
        _supply_shelf(F, 9.25, u, rng)
    F.col('réserves', 9.25, -10.8, .7, 5.0, 2.2)
    for u in (-6.8, 6.8):
        _water_pallet(F, 8.4, u, rng)
        F.col('palette', 8.4, u, 1.3, 1.3, 1.0)
    kit.crate_stack(F, -8.6, 20.0, rot=0, n=2, seed=45)
    # chœur : bannière, statue dans la niche, rosace
    F.sign('Enseignes', 'banniere_pw', 0, 10.6, L - 2.6, 4.6, 9.2)
    F.cyl('Fonte noire', (-2.5, 15.2, L - 2.6), (2.5, 15.2, L - 2.6), .03, 5)
    F.box('Pierre sombre', 0, 3.6, L - .1, 3.0, 5.4, .3)
    F.box('Pierre haussmannienne', 0, .5, L - .9, 1.4, 1.0, 1.0)
    F.cyl('Marbre', (0, 1.0, L - .9), (0, 2.7, L - .9), .42, 10, r2=.22)
    F.blob('Marbre', 0, 2.95, L - .9, .2, .24, .2, n=8, jitter=.04)
    F.cyl('Pierre haussmannienne', (-1.6, 1.0, L - .4), (-1.6, 6.2, L - .4), .2, 8)
    F.cyl('Pierre haussmannienne', (1.6, 1.0, L - .4), (1.6, 6.2, L - .4), .2, 8)
    F.col('chœur', 0, L - .8, 3.0, 1.6, 3)
    F.sign('Vitrail atlas', 'vitrail', 0, 13.2, L - .05, 4.6, 4.6, back=False)
    # lanternes et éclairage chaud
    for s_, u in ((-4.7, -16.0), (-8.3, 10.0), (4.7, -15.0), (-3.4, 2.0)):
        _lantern(F, s_, .52, u)
    for u in (-14.0, 0.0, 13.0):
        F.light(0, 6.5, u, 0xffb070, 1.1, 18)
    F.light(7.7, 2.6, 11.5, 0xfff2e0, .7, 9)


def _blob_pts(s, u, rs, ru, rng, k=9):
    return [(s + math.cos(i / k * math.tau) * rs * rng.uniform(.7, 1.1), u + math.sin(i / k * math.tau) * ru * rng.uniform(.7, 1.1))
            for i in range(k)][:4]


def _church_walls(F, W, L, rng):
    T = .9
    h = 17.0
    def wall_u(s, a, b, y0=0.0, y1=h):
        F.box('Pierre haussmannienne', s, (y0 + y1) / 2, (a + b) / 2, T, y1 - y0, b - a)
    def wall_s(u, a, b, y0=0.0, y1=h):
        F.box('Pierre haussmannienne', (a + b) / 2, (y0 + y1) / 2, u, b - a, y1 - y0, T)
    # côté droit : portail de sortie u ∈ [-5, 5]
    wall_u(W + T / 2, -L, -5); wall_u(W + T / 2, 5, L); wall_u(W + T / 2, -5, 5, 6.5, h)
    F.col('mur', W + T / 2, (-L - 5) / 2, T, L - 5, h); F.col('mur', W + T / 2, (L + 5) / 2, T, L - 5, h)
    # côté gauche : porte de la voie de service u ∈ [-4.5, 4.5]
    wall_u(-W - T / 2, -L, -EXPLO); wall_u(-W - T / 2, EXPLO, L); wall_u(-W - T / 2, -EXPLO, EXPLO, 5.5, h)
    F.col('mur', -W - T / 2, (-L - EXPLO) / 2, T, L - EXPLO, h); F.col('mur', -W - T / 2, (L + EXPLO) / 2, T, L - EXPLO, h)
    # fond (entrée) : portail s ∈ [-4.5, 4.5] ; chevet plein
    wall_s(-L - T / 2, -W - T, -EXPLO); wall_s(-L - T / 2, EXPLO, W + T); wall_s(-L - T / 2, -EXPLO, EXPLO, 7.0, h)
    F.col('mur', (-W - T - EXPLO) / 2, -L - T / 2, W + T - EXPLO, T, h); F.col('mur', (W + T + EXPLO) / 2, -L - T / 2, W + T - EXPLO, T, h)
    wall_s(L + T / 2, -W - T, W + T)
    F.col('mur', 0, L + T / 2, 2 * W + 2 * T, T, h)
    # arcs brisés des portails
    for s_, sg in ((W + .02, -1), (-W - .02, 1)):
        half = 5.0 if s_ > 0 else EXPLO
        top = 6.5 if s_ > 0 else 5.5
        for (a, y0_), (b, y1_) in zip(_ogive(-half, half, top - 1.6, 1.6), _ogive(-half, half, top - 1.6, 1.6)[1:]):
            F.cyl('Pierre ocre', (s_, y0_, a), (s_, y1_, b), .22, 6)
    for (a, y0_), (b, y1_) in zip(_ogive(-EXPLO, EXPLO, 5.4, 1.6), _ogive(-EXPLO, EXPLO, 5.4, 1.6)[1:]):
        F.cyl('Pierre ocre', (a, y0_, -L + .02), (b, y1_, -L + .02), .22, 6)
    # vitraux hauts sur les deux longs pans, entre les colonnes
    for sd in (-1, 1):
        for u in (-19.0, -13.7, -8.2, 8.2, 13.7, 19.0):
            F.sign('Vitrail atlas', 'vitrail', sd * (W - .02), 4.4, u, 2.2, 4.6, rot=-sd * math.pi / 2, back=False)
            for (a, y0_), (b, y1_) in zip(_ogive(u - 1.2, u + 1.2, 6.7, .9, 6), _ogive(u - 1.2, u + 1.2, 6.7, .9, 6)[1:]):
                F.cyl('Pierre ocre', (sd * (W - .05), y0_, a), (sd * (W - .05), y1_, b), .14, 5)


def _church_vault(F, W, L, rng):
    """Voûte de la nef (arcs doubleaux et voûtains), bas-côtés plus bas, trou dans la voûte côté chœur."""
    us = [-L, -16.5, -11.0, -5.5, 0.0, 5.5, 11.0, 16.5, L]
    arcs = {u: _ogive(-6, 6, 8.9, 7.6, 12) for u in us}
    for u in us[1:-1]:
        for (a, y0), (b, y1) in zip(arcs[u], arcs[u][1:]):
            F.cyl('Pierre ocre', (a, y0, u), (b, y1, u), .26, 6)
    for u0, u1 in zip(us, us[1:]):
        hole = u0 >= 11.0 and u1 <= 16.5
        for i, ((a, y0), (b, y1)) in enumerate(zip(arcs[u0], arcs[u0][1:])):
            if hole and 3 <= i <= 8:
                continue
            F.P('Pierre haussmannienne', [(a, y0, u0), (b, y1, u0), (b, y1, u1), (a, y0, u1)])
        # arcades longitudinales et écoinçons sur les deux files de colonnes
        for sd in (-1, 1):
            pts = _ogive(u0, u1, 6.4, 2.3, 8)
            for (a, y0), (b, y1) in zip(pts, pts[1:]):
                F.cyl('Pierre ocre', (sd * 6, y0, a), (sd * 6, y1, b), .24, 6)
                F.P('Pierre haussmannienne', [(sd * 6, y0, a), (sd * 6, y1, b), (sd * 6, 8.9, b), (sd * 6, 8.9, a)])
            # bas-côté : plafond en demi-berceau jusqu'au mur
            F.P('Pierre haussmannienne', [(sd * 6, 8.9, u0), (sd * 6, 8.9, u1), (sd * W, 7.2, u1), (sd * W, 7.2, u0)])
    # gravats sous le trou et lumière zénithale
    kit.rubble(F, 2.2, 14.6, r=1.4, n=12, seed=47)
    F.light(0, 14.0, 14.0, 0xdfe6f0, 1.0, 20)


def _cot(F, s, u, rng):
    """Lit de camp perpendiculaire à la nef : toile kaki, couverture rayée, oreiller."""
    l, w, y = 1.9, .74, .44
    F.box('Toile kaki', s, y, u, l, .07, w)
    for a in (-l / 2 + .1, l / 2 - .1):
        F.box('Fonte noire', s + a, y / 2, u, .04, y, w - .05)
    for b in (-w / 2, w / 2):
        F.box('Fonte noire', s, y - .02, u + b, l, .04, .04)
    k = rng.uniform(.45, .7)
    a0 = s - l / 2 + .05 if s < 0 else s + l / 2 - .05 - l * k
    pts = [F.W(a0, y + .06, u - w / 2 - .03), F.W(a0 + l * k, y + .06, u - w / 2 - .03), F.W(a0 + l * k, y + .06, u + w / 2 + .03), F.W(a0, y + .06, u + w / 2 + .03)]
    x0, y0, x1, y1 = kit.atlas_uv('rayures')
    F.g.quad_uv('Enseignes', pts, (x0, y0, x0 + (x1 - x0) * .5, y1))
    F.P('Couverture', [(a0, y + .06, u - w / 2 - .03), (a0, y + .06, u + w / 2 + .03), (a0, y - .2, u + w / 2 + .03), (a0, y - .2, u - w / 2 - .03)])
    ps = s + (l / 2 - .3 if s < 0 else -l / 2 + .3)
    F.blob('Toile blanche', ps, y + .1, u, .2, .07, .27, n=6, jitter=.06)


def _screen(F, s, u, w=2.0, h=1.9):
    for b in (-w / 2, w / 2):
        F.cyl('Acier échafaudage', (s, 0, u + b), (s, h, u + b), .025, 5)
        F.box('Fonte noire', s, .02, u + b, .4, .04, .06)
    F.cyl('Acier échafaudage', (s, h, u - w / 2), (s, h, u + w / 2), .02, 5)
    F.P('Toile blanche', [(s, .25, u - w / 2 + .05), (s, .25, u + w / 2 - .05), (s, h - .05, u + w / 2 - .05), (s, h - .05, u - w / 2 + .05)])
    for sd in (-1, 1):
        F.sign('Pochoir rose', 'pochoir', s + sd * .012, 1.05, u, 1.6, .8, rot=sd * math.pi / 2, back=False)


def _medical_tent(F, s, u, w=5.0, d=3.4, h=2.6):
    """Tente médicale blanche à croix rouge, ouverte vers l'allée, brancard et armoire."""
    hs, hu = d / 2, w / 2
    for a in (-hs, hs):
        for b in (-hu, hu):
            F.cyl('Acier échafaudage', (s + a, 0, u + b), (s + a, h, u + b), .04, 6)
    F.P('Toile blanche', [(s - hs, h, u - hu), (s - hs, h, u + hu), (s, h + .9, u + hu), (s, h + .9, u - hu)])
    F.P('Toile blanche', [(s, h + .9, u - hu), (s, h + .9, u + hu), (s + hs, h, u + hu), (s + hs, h, u - hu)])
    for b in (-hu, hu):
        F.P('Toile blanche', [(s - hs, 0, u + b), (s + hs, 0, u + b), (s + hs, h, u + b), (s, h + .9, u + b), (s - hs, h, u + b)][:4])
        F.g.poly('Toile blanche', [F.W(s - hs, h, u + b), F.W(s + hs, h, u + b), F.W(s, h + .9, u + b)])
    F.P('Toile blanche', [(s + hs, 0, u - hu), (s + hs, 0, u + hu), (s + hs, h, u + hu), (s + hs, h, u - hu)])
    F.sign('Enseignes', 'croix', s - hs - .02, h + .25, u, 1.1, 1.1, rot=math.pi / 2, back=False)
    F.sign('Enseignes', 'croix', s, 1.6, u - hu - .02, 1.2, 1.2)
    F.box('Toile blanche', s, .62, u - .6, .7, .08, 1.9)
    for b in (-.8, .8):
        F.box('Fonte noire', s, .3, u - .6 + b, .6, .6, .04)
    F.box('Menuiserie', s + hs - .35, 1.0, u + 1.5, .55, 2.0, 1.0)
    F.box('Vitre sombre', s + hs - .64, 1.2, u + 1.5, .02, 1.4, .8)
    F.col('tente médicale', s, u, d, w, h)


def _supply_shelf(F, s, u, rng, w=2.2, h=2.2):
    for b in (-w / 2, w / 2):
        F.box('Fonte noire', s, h / 2, u + b, .5, h, .05)
    for k in range(4):
        y = .2 + k * .62
        F.box('Bois caisse', s, y, u, .5, .04, w, tile=1.2)
        for j in range(5):
            if rng.random() < .8:
                mat = rng.choice(('Caisse militaire', 'Bois caisse', 'Toile blanche', 'Plastique bidon'))
                F.box(mat, s, y + .14, u - w / 2 + .25 + j * .43, .38, .24, .34)


def _water_pallet(F, s, u, rng):
    F.box('Bois caisse', s, .07, u, 1.2, .14, 1.2, tile=1.2)
    for i in range(4):
        for j in range(4):
            F.cyl('Toile blanche', (s - .45 + i * .3, .14, u - .45 + j * .3), (s - .45 + i * .3, .72, u - .45 + j * .3), .12, 8)


# ── Zone 5 · Relais des insurgés ──────────────────────────────────────────────────────────────
def zone5(g):
    """Atelier de brique converti en relais radio : entrée au fond, sortie à gauche vers la gare de fret,
    côté droit ouvert sur une cour à antennes (voie de maintenance). Mur de commandement à gauche :
    emblème peint, plan de Paris, écrans, baies de serveurs, bureaux."""
    F = frame(g, 5)
    WL, WR, L = 12.0, 8.0, 22.0
    rng = random.Random(51)
    link_street(F, 'left', W=WL + .8, seed=53)
    side_street(F, 'right', W=H, seed=54)
    # sols : béton du hall et de la cour
    F.P('Béton sol', [(-WL, .03, -L), (H, .03, -L), (H, .03, L), (-WL, .03, L)])
    for k in range(14):
        F.g.poly('Flaque', [F.W(a, .036, b) for a, b in _blob_pts(rng.uniform(-6, 18), rng.uniform(-19, 19), rng.uniform(.5, 1.4), rng.uniform(.8, 2.4), rng)])
    _relay_hall(F, WL, WR, L, rng)
    # ─ mur de commandement (gauche, avant la porte de sortie) : emblème, plan, écrans, serveurs
    s0 = -WL + .06
    F.sign('Pochoir rose', 'pochoir', s0, 6.6, -14.2, 6.0, 3.0, rot=math.pi / 2, back=False)
    F.sign('Enseignes', 'plan_paris', s0 + .04, 3.2, -16.4, 4.2, 2.1, rot=math.pi / 2, back=False)
    F.box('Menuiserie', s0 + .02, 3.2, -16.4, .05, 2.3, 4.4)
    for (u, y, w, h, reg) in ((-12.6, 3.7, 1.9, 1.1, 'ecran_onde'), (-10.5, 3.7, 1.9, 1.1, 'ecran_relais'),
                              (-12.6, 2.45, 1.9, 1.1, 'ecran_relais'), (-10.5, 2.45, 1.9, 1.1, 'ecran_onde')):
        F.box('Fonte noire', s0 + .1, y, u, .16, h + .12, w + .12)
        F.sign('Enseignes lumineuses', reg, s0 + .2, y, u, w, h, rot=math.pi / 2, back=False)
    for u in (-20.8, -19.8):
        _server_rack(F, s0 + .5, u, rng)
    F.col('baies', s0 + .5, -20.3, 1.0, 2.2, 2.2)
    for u in (9.0, 10.0, 11.0, 17.5, 18.5):
        _server_rack(F, s0 + .5, u, rng)
    F.col('baies', s0 + .5, 10.0, 1.0, 3.2, 2.2)
    F.col('baies', s0 + .5, 18.0, 1.0, 2.2, 2.2)
    for (u, y, reg) in ((14.0, 3.4, 'ecran_onde'), (14.0, 2.2, 'ecran_relais')):
        F.box('Fonte noire', s0 + .1, y, u, .16, 1.2, 2.0)
        F.sign('Enseignes lumineuses', reg, s0 + .2, y, u, 1.9, 1.1, rot=math.pi / 2, back=False)
    # bureaux devant le mur, poste de veille et fauteuils
    _desk(F, -8.6, -15.0, 5.4, rng)
    _desk(F, -6.0, -11.0, 3.4, rng, rot=True)
    F.col('bureaux', -8.6, -15.0, 1.1, 5.6, 1.0)
    F.col('bureaux', -6.0, -11.0, 3.6, 1.1, 1.0)
    _chair(F, -7.2, -15.6)
    _chair(F, -7.0, -13.4)
    F.light(-8.0, 4.0, -14.0, 0xff3d9a, .7, 10)
    # caisses et câbles au premier plan, comme sur la planche
    kit.crate_stack(F, 3.6, -16.5, rot=math.pi / 2, n=3, seed=55)
    kit.crate_stack(F, -9.4, 9.8, rot=math.pi / 2, n=2, seed=56)
    kit.crate_stack(F, 5.8, 15.0, rot=math.pi / 2, n=2, seed=57)
    for k in range(5):
        a = rng.uniform(-7, -3)
        kit.cable_run(F, [(-WL + .6, 1.2, rng.uniform(-13, -9)), (a, .05, rng.uniform(-12, -8)), (rng.uniform(-2, 2), .05, rng.uniform(-17, -12)), (3.6, .9, -16.5)], r=.025)
    # cour à antennes
    _mast(F, 15.5, -9.0, 0.0, 18.0)
    _mast(F, 17.5, 11.0, 0.0, 14.0, dish=False)
    for u in (-16.0, 4.0, 17.0):
        kit.crate_stack(F, 19.0, u, rot=math.pi / 2, n=2, seed=int(u) + 60)
    kit.scaffold_tower(F, 13.0, 18.0, w=2.2, h=4.0, levels=2, canopy=True)
    # bannières suspendues sous la charpente et à l'ouverture
    for u in (-12.0, 2.5, 13.0):
        F.sign('Enseignes', 'banniere_pw', WR - .6, 5.6, u, 1.6, 3.4, rot=-math.pi / 2)
    F.sign('Enseignes', 'banniere_pw', -WL + .3, 6.2, -14.5, 1.8, 3.6, rot=math.pi / 2, back=False)
    F.light(-6.0, 6.5, -10.0, 0xffb070, .9, 16)
    F.light(15.5, 10.0, -9.9, 0xfff0d8, .9, 18)


def _relay_hall(F, WL, WR, L, rng):
    T = .7
    h = 9.0
    def wall_u(s, a, b, y0=0.0, y1=h, mat='Brique'):
        F.box(mat, s, (y0 + y1) / 2, (a + b) / 2, T, y1 - y0, b - a)
    def wall_s(u, a, b, y0=0.0, y1=h, mat='Brique'):
        F.box(mat, (a + b) / 2, (y0 + y1) / 2, u, b - a, y1 - y0, T)
    # mur gauche (porte de sortie u ∈ [-7, 7], rideau métallique relevé)
    wall_u(-WL - T / 2, -L, -LINK); wall_u(-WL - T / 2, LINK, L); wall_u(-WL - T / 2, -LINK, LINK, 5.0, h)
    F.col('mur', -WL - T / 2, (-L - LINK) / 2, T, L - LINK, h); F.col('mur', -WL - T / 2, (L + LINK) / 2, T, L - LINK, h)
    F.box('Acier rouillé', -WL - .1, 5.25, 0, .5, .5, 2 * LINK + .3)
    # fond (entrée) et pignon avant
    wall_s(-L - T / 2, -WL - T, -LINK); wall_s(-L - T / 2, LINK, WR + .3); wall_s(-L - T / 2, -LINK, LINK, 5.5, h)
    F.col('mur', (-WL - T - LINK) / 2, -L - T / 2, WL + T - LINK, T, h)
    wall_s(L + T / 2, -WL - T, WR + .3)
    F.col('mur', (-WL + WR) / 2, L + T / 2, WL + WR + T, T, h)
    # rangée de poteaux d'acier côté cour (pas au droit du poste de veille u = 0)
    for u in (-16.5, -11.0, -5.5, 5.5, 11.0, 16.5, L - .3):
        F.box('Fonte noire', WR, h / 2, u, .35, h, .35)
        F.col('poteau', WR, u, .5, .5, h)
    F.box('Fonte noire', WR, h - .3, 0, .4, .6, 2 * L)
    # charpente : fermes en treillis, pannes, toiture, verrière partielle
    for u in (-16.5, -11.0, -5.5, 0.0, 5.5, 11.0, 16.5):
        F.cyl('Fonte noire', (-WL, h - .6, u), (WR, h - .6, u), .09, 6)
        F.cyl('Fonte noire', (-WL, h + .9, u), (WR, h + .9, u), .07, 6)
        n = 8
        for i in range(n):
            a = -WL + (WL + WR) * i / n
            b = -WL + (WL + WR) * (i + 1) / n
            F.cyl('Fonte noire', (a, h - .6, u), (b, h + .9, u), .04, 4)
        for k in range(2):
            x = -6.0 + k * 9.0
            F.cyl('Câble', (x, h - .6, u + 2.0), (x, 6.2, u + 2.0), .01, 4, caps=False)
            F.cyl('Fonte noire', (x, 6.25, u + 2.0), (x, 6.0, u + 2.0), .04, 8, r2=.3)
            F.blob('Ampoule chaude', x, 5.98, u + 2.0, .08, .06, .08, n=6, jitter=0)
    F.P('Zinc toiture', [(-WL - T, h + .95, -L - T), (WR + .3, h + .95, -L - T), (WR + .3, h + .95, L + T), (-WL - T, h + .95, L + T)])
    F.col('toiture', (-WL + WR) / 2, 0, WL + WR + 1.0, 2 * L + 1.4, .45, y=h + .55)
    # contrefort de brique et appui des fermes sur le mur gauche
    for u in (-16.5, -11.0, 11.0, 16.5):
        F.box('Brique', -WL + .2, 4.5, u, .5, 9.0, .8)


def _server_rack(F, s, u, rng, h=2.1):
    F.box('Fonte noire', s, h / 2, u, .9, h, 1.0)
    for k in range(9):
        y = .25 + k * .2
        F.box('Vitre sombre', s + .46, y, u, .02, .12, .82)
        for j in range(3):
            if rng.random() < .6:
                F.box(rng.choice(('Écran rose', 'Ampoule chaude', 'Projecteur')), s + .475, y + .02, u - .3 + j * .12, .01, .025, .03)


def _desk(F, s, u, length, rng, rot=False):
    """Bureau de veille : plateau, piétement, moniteurs, clavier, lampe d'architecte, papiers."""
    w = .8
    if not rot:
        F.box('Bois caisse', s, .76, u, w, .05, length, tile=1.2)
        for b in (-length / 2 + .1, length / 2 - .1):
            F.box('Fonte noire', s, .38, u + b, w - .1, .76, .05)
        for k in range(int(length / .9)):
            uu = u - length / 2 + .5 + k * .9
            F.box('Fonte noire', s - .2, 1.04, uu, .06, .46, .68)
            F.box('Écran rose' if rng.random() < .6 else 'Projecteur', s - .16, 1.05, uu, .01, .38, .6)
            F.box('Fonte noire', s + .12, .8, uu, .16, .02, .44)
        F.cyl('Fonte noire', (s - .25, .79, u + length / 2 - .3), (s - .1, 1.3, u + length / 2 - .5), .015, 4)
        F.cyl('Ampoule chaude', (s - .1, 1.3, u + length / 2 - .5), (s + .05, 1.2, u + length / 2 - .6), .09, 8, r2=.03)
        for k in range(3):
            F.box('Toile blanche', s + .1, .79, u + rng.uniform(-length / 2 + .4, length / 2 - .4), .22, .006, .3, rot=rng.uniform(-.4, .4))
    else:
        F.box('Bois caisse', s, .76, u, length, .05, w, tile=1.2)
        for a in (-length / 2 + .1, length / 2 - .1):
            F.box('Fonte noire', s + a, .38, u, .05, .76, w - .1)
        for k in range(int(length / .9)):
            ss = s - length / 2 + .5 + k * .9
            F.box('Fonte noire', ss, 1.04, u + .2, .68, .46, .06)
            F.box('Écran rose', ss, 1.05, u + .16, .6, .38, .01)


def _chair(F, s, u):
    F.box('Fonte noire', s, .46, u, .5, .07, .5)
    F.box('Fonte noire', s + .23, .8, u, .06, .62, .48)
    F.cyl('Fonte noire', (s, .05, u), (s, .44, u), .03, 6)
    for k in range(5):
        a = k / 5 * math.tau
        F.cyl('Fonte noire', (s, .06, u), (s + math.cos(a) * .3, .04, u + math.sin(a) * .3), .02, 4)


# ── Zone 6 · Gare de fret ─────────────────────────────────────────────────────────────────────
def zone6(g):
    """Gare de fret : entrée au fond, sortie à droite vers le carrefour ORDRE, ravine droit devant.
    Halle à verrière métallique et horloge à gauche, wagons rouges, voies sur ballast, portique jaune
    G-06 portant un conteneur, piles de conteneurs à droite."""
    F = frame(g, 6)
    rng = random.Random(61)
    # sol : ballast entre quais de béton, allée de service au centre (guidage s = 0)
    F.P('Ballast', [(-H, .02, -H), (H, .02, -H), (H, .02, H + 40), (-H, .02, H + 40)])
    F.P('Béton sol', [(-3.2, .06, -H), (3.2, .06, -H), (3.2, .06, H + 40), (-3.2, .06, H + 40)])
    for sd in (-1, 1):
        F.P('Peinture jaune', [(sd * 2.9, .065, -H), (sd * 3.05, .065, -H), (sd * 3.05, .065, H + 40), (sd * 2.9, .065, H + 40)])
    F.P('Béton sol', [(-21.5, .9, -H), (-15.0, .9, -H), (-15.0, .9, H), (-21.5, .9, H)])
    F.box('Béton sol', -15.2, .45, 0, .4, .9, 2 * H)
    F.col('quai', -18.2, 0, 6.6, 2 * H, .9)
    for k in range(12):
        F.g.poly('Flaque', [F.W(a, .07, b) for a, b in _blob_pts(rng.uniform(-2.4, 2.4), rng.uniform(-20, 40), rng.uniform(.4, 1.0), rng.uniform(.8, 2.2), rng)])
    for s_ in (-12.0, -7.5, 6.5, 11.0):
        _track(F, s_, -H, H + 40)
    link_street(F, 'right', W=H, seed=65)
    # wagons couverts rouges sous la halle, wagons-citernes au loin
    for s_, u0, n in ((-12.0, -17.0, 3), (-7.5, -4.0, 2)):
        for k in range(n):
            _boxcar(F, s_, u0 + k * 14.2, rng)
    for k in range(2):
        _tanker(F, 11.0, 26.0 + k * 11.0)
    _tanker(F, -7.5, 34.0)
    # halle à verrière et pignon à horloge
    _train_shed(F, -21.5, -4.3, -H, H, rng)
    # portique jaune G-06 et conteneur suspendu ; second portique au loin
    _gantry_crane(F, 3.6, 16.0, 3.5, 11.0, banner=True, load=True)
    _gantry_crane(F, 3.6, 16.0, 38.0, 9.0, banner=False, load=False)
    # piles de conteneurs à droite (sortie u ∈ [-7, 7] libre)
    for u0, u1 in ((-21.0, -8.5), (8.5, 21.0)):
        u = u0
        while u + 6.1 <= u1 + .1:
            for layer in range(2 if rng.random() < .7 else 1):
                _container(F, 18.6, layer * 2.62, u + 3.05, rng)
            u += 6.3
        F.col('conteneurs', 18.6, (u0 + u1) / 2, 2.6, u1 - u0, 5.3)
    kit.crate_stack(F, 14.6, -15.0, rot=math.pi / 2, n=3, seed=62)
    kit.crate_stack(F, 14.4, 12.0, rot=math.pi / 2 + .1, n=2, seed=63)
    # premier plan : barrières, gravats, câbles
    for s_, u, r in ((-4.0, -18.5, .1), (-4.6, -16.0, .2), (4.4, -14.0, -.15)):
        kit.jersey(F, s_, u, rot=r)
        F.col('barrière', s_, u, 2.1, .7, .8)
    kit.rubble(F, -4.8, -21.0, r=1.2, n=10, seed=64)
    kit.cable_run(F, [(4.0, .08, -20.0), (4.6, .08, -12.0), (3.9, .08, -4.0), (4.2, .08, 3.0), (4.0, 3.0, 3.5)], r=.035)
    # lampadaires de quai et guirlandes sous la halle
    for u in (-14.0, 0.0, 14.0):
        kit.lamp_post(F, 3.6, u + 6, h=5.0, heads=2)
    for u in (-16.0, -6.0, 4.0, 14.0):
        kit.string_lights(F, (-21.0, 7.6, u), (-4.8, 7.2, u + 2.0), sag=.6, n=14)
    F.light(-12.0, 6.0, -6.0, 0xffb070, 1.1, 18)
    F.light(-12.0, 6.0, 12.0, 0xffb070, 1.0, 18)


def _track(F, s, u0, u1):
    for d in (-.72, .72):
        F.box('Rail acier', s + d, .17, (u0 + u1) / 2, .07, .14, u1 - u0)
    u = u0 + .3
    while u < u1:
        F.box('Bois caisse', s, .07, u, 2.5, .12, .24, tile=1.2)
        u += .65


def _boxcar(F, s, u, rng, L=13.6):
    """Wagon couvert rouge : caisse nervurée, portes coulissantes, emblème au pochoir, bogies."""
    y0, h, w = 1.05, 3.4, 2.9
    F.box('Wagon rouge', s, y0 + h / 2, u, w, h, L)
    F.box('Wagon rouge', s, y0 + h + .12, u, w - .4, .24, L - .2)
    for k in range(int(L / .9) + 1):
        uu = u - L / 2 + k * L / int(L / .9)
        for sd in (-1, 1):
            F.box('Wagon rouge', s + sd * (w / 2 + .03), y0 + h / 2, uu, .06, h - .1, .08)
    for sd in (-1, 1):
        F.box('Fonte noire', s + sd * (w / 2 + .07), y0 + h / 2 - .1, u + 1.2, .04, h - .5, 2.8)
        F.box('Fonte noire', s + sd * (w / 2 + .09), y0 + h - .12, u + 1.2, .05, .08, 6.0)
        F.sign('Pochoir rose', 'pochoir', s + sd * (w / 2 + .1), y0 + 1.7, u - 3.2, 2.0, 1.0, rot=sd * math.pi / 2, back=False)
        F.sign('Enseignes', 'wagon', s + sd * (w / 2 + .1), y0 + 1.3, u + 4.6, 2.4, 1.2, rot=sd * math.pi / 2, back=False)
    F.box('Fonte noire', s, y0 - .1, u, w - .2, .2, L - .4)
    for b in (-L / 2 + 2.2, L / 2 - 2.2):
        F.box('Fonte noire', s, .62, u + b, 2.2, .45, 2.6)
        for d in (-.9, .9):
            for e in (-.72, .72):
                F.cyl('Fonte noire', (s + e - .06, .46, u + b + d), (s + e + .06, .46, u + b + d), .45, 10)
    F.col('wagon', s, u, w, L, y0 + h)


def _tanker(F, s, u, L=10.5):
    F.cyl('Citerne', (s, 2.35, u - L / 2 + .6), (s, 2.35, u + L / 2 - .6), 1.35, 14)
    F.cyl('Citerne', (s, 2.35, u - L / 2 + .6), (s, 2.35, u - L / 2), 1.35, 14, r2=.9)
    F.cyl('Citerne', (s, 2.35, u + L / 2 - .6), (s, 2.35, u + L / 2), 1.35, 14, r2=.9)
    F.box('Fonte noire', s, .9, u, 2.4, .25, L)
    for b in (-L / 2 + 1.6, L / 2 - 1.6):
        F.box('Fonte noire', s, .55, u + b, 2.1, .4, 2.4)
    F.col('wagon-citerne', s, u, 2.8, L, 3.7)


def _train_shed(F, s0, s1, u0, u1, rng):
    """Halle à verrière : arcs en fonte sur colonnes, pannes, quelques vitres, pignon maçonné à horloge."""
    spring, rise = 7.4, 5.2
    us = [u0 + k * (u1 - u0) / 10 for k in range(11)]
    arc = _ogive(s0, s1, spring, rise, 14)
    for u in us:
        for s_ in (s0, s1):
            F.cyl('Fonte noire', (s_, 0, u), (s_, spring, u), .16, 8)
            F.box('Fonte noire', s_, spring + .2, u, .5, .4, .5)
        for (a, y0), (b, y1) in zip(arc, arc[1:]):
            F.cyl('Fonte noire', (a, y0, u), (b, y1, u), .1, 5)
        F.col('colonne', s1, u, .5, .5, spring)
    for (a, y0) in arc[1:-1]:
        F.cyl('Fonte noire', (a, y0, u0), (a, y0, u1), .05, 4, caps=False)
    for i, ((a, y0), (b, y1)) in enumerate(zip(arc, arc[1:])):
        for k, (ua, ub) in enumerate(zip(us, us[1:])):
            if (i * 7 + k * 3) % 5 < 2:
                F.P('Vitre sombre', [(a, y0 + .02, ua), (b, y1 + .02, ua), (b, y1 + .02, ub), (a, y0 + .02, ub)])
    # gouttière et poutre de rive
    F.box('Fonte noire', s1, spring + .45, (u0 + u1) / 2, .4, .5, u1 - u0)
    # pignon du fond : arc vitré, horloge, fronton
    sc = (s0 + s1) / 2
    w = s1 - s0
    F.box('Pierre haussmannienne', s0 - 1.0, 7.5, (u0 + u1) / 2, 2.0, 15.0, u1 - u0 + 2)
    F.col('halle', s0 - 1.0, (u0 + u1) / 2, 2.0, u1 - u0 + 2, 15)
    for side_u, face in ((u1 + .3, -1),):
        F.box('Pierre haussmannienne', s0 + 1.0, 7.0, side_u, 2.0, 14.0, .6)
        F.box('Pierre haussmannienne', s1 - .8, 7.0, side_u, 1.6, 14.0, .6)
        F.box('Pierre haussmannienne', sc, 13.6, side_u, w, 2.8, .6)
        F.sign('Enseignes', 'horloge', sc, 13.6, side_u - .32, 2.2, 2.2)
        F.sign('Enseignes', 'banniere_pw', s0 + 1.0, 8.5, side_u - .32, 1.6, 4.0)
        F.sign('Enseignes', 'banniere_pw', sc + 3.2, 6.8, side_u - .6, 2.2, 4.4)
        for (a, y0), (b, y1) in zip(_ogive(s0 + 2.0, s1 - 1.6, 7.4, 4.6, 10), _ogive(s0 + 2.0, s1 - 1.6, 7.4, 4.6, 10)[1:]):
            F.cyl('Fonte noire', (a, y0, side_u - .2), (b, y1, side_u - .2), .12, 5)
    for k in range(5):
        kit.ivy_patch(F, s0 + .02, 1, u0 + 4 + k * 8.5, rng.uniform(5, 10), rng, strands=5)


def _gantry_crane(F, s0, s1, u, h, banner=True, load=True):
    """Portique jaune sur rails : jambes en A, poutre caisson, cabine, panneau G-06, palan."""
    for s_ in (s0, s1):
        for d in (-1.8, 1.8):
            F.cyl('Acier jaune', (s_, 0, u + d), (s_, h, u + d * .3), .22, 8)
        F.box('Acier jaune', s_, .4, u, .8, .8, 4.4)
        F.cyl('Acier jaune', (s_, h * .45, u - 1.25), (s_, h * .45, u + 1.25), .1, 6)
        F.col('portique', s_, u, 1.0, 4.6, h)
    F.box('Acier jaune', (s0 + s1) / 2, h + .6, u, s1 - s0 + 3.0, 1.2, 1.4)
    for k in range(int((s1 - s0) / 1.3)):
        a = s0 - 1.2 + k * 1.3
        F.cyl('Fonte noire', (a, h + 1.25, u - .7), (a + 1.3, h + 1.25, u - .7), .03, 4, caps=False)
    F.box('Acier jaune', s1 - 1.6, h - .7, u + 1.1, 1.8, 1.4, 1.4)
    F.box('Vitre sombre', s1 - 1.6, h - .6, u + .38, 1.5, .8, .02)
    if banner:
        F.sign('Enseignes', 'g06', s1 + .4, h + .6, u - .72, 2.6, 1.3)
        F.sign('Enseignes', 'banderole_pw', (s0 + s1) / 2 - 1.0, h + .6, u - .72, 5.2, 1.3)
    if load:
        m = (s0 + s1) / 2 + 1.0
        F.box('Fonte noire', m, h - .1, u, 1.4, .5, 1.6)
        for d in (-.5, .5):
            F.cyl('Câble', (m + d, h - .3, u), (m + d * 2.6, 6.2, u), .02, 4, caps=False)
        F.box('Conteneur olive', m, 4.95, u, 6.0, 2.5, 2.45)
        F.sign('Pochoir rose', 'pochoir', m, 4.95, u - 1.25, 2.0, 1.0)
        F.light(m, h - 1.0, u - 1.0, 0xfff0d8, .9, 16)
        kit.floodlight(F, s0 + .5, h + 1.4, u - .7, n=2)


def _container(F, s, y, u, rng, L=6.0, h=2.55, w=2.45):
    mat = rng.choice(('Conteneur olive', 'Conteneur gris', 'Wagon rouge', 'Conteneur olive'))
    F.box(mat, s, y + h / 2, u, w, h, L)
    for k in range(9):
        uu = u - L / 2 + .3 + k * (L - .6) / 8
        F.box(mat, s - w / 2 - .03, y + h / 2, uu, .05, h - .2, .1)
    F.box('Fonte noire', s, y + .08, u, w + .04, .16, L + .04)
    if rng.random() < .6:
        F.sign('Pochoir rose', 'pochoir', s - w / 2 - .06, y + h / 2, u, 1.8, .9, rot=math.pi / 2, back=False)


# ── Zone 7 · Carrefour ORDRE ──────────────────────────────────────────────────────────────────
def zone7(g):
    """Carrefour tenu par ORDRE (arène) : entrée au fond, sortie à droite vers la place de la résistance,
    ravine à gauche. Rotonde d'angle drapée des bannières ORDRE, murs en T, portique « zone contrôlée »,
    miradors à caméras, hérissons, voiture brûlée, brasero. Centre (|s| < 9,5, |u| < 5,5) laissé au combat."""
    F = frame(g, 7)
    rng = random.Random(71)
    shell(F, W=H, back=[(-LINK, LINK)], right=[(-LINK, LINK)], left=[(-EXPLO, EXPLO)], seed=71, ivy=(.5, .2))
    ground(F, W=H, seed=72, puddles=24)
    link_street(F, 'right', W=H, seed=73)
    side_street(F, 'left', W=H, seed=74)
    # passages piétons
    for k in range(9):
        a = -6.0 + k * 1.4
        F.P('Peinture blanche', [(a, .062, -9.5), (a + .7, .062, -9.5), (a + .7, .062, -6.5), (a, .062, -6.5)])
        F.P('Peinture blanche', [(9.6, .062, a), (12.6, .062, a), (12.6, .062, a + .7), (9.6, .062, a + .7)])
    _rotunda(F, 0, H - 1.0, 7.0, rng)
    # murs en T du point de contrôle, de part et d'autre
    for s_ in (-20.0, -18.2, -16.4, -14.6, -12.8, -11.0, 11.0, 12.8, 14.6, 16.4, 18.2, 20.0):
        _twall(F, s_, 9.0, ordre=abs(s_) in (12.8, 18.2))
    F.col('murs en T', -15.5, 9.0, 10.8, 1.2, 3.6)
    F.col('murs en T', 15.5, 9.0, 10.8, 1.2, 3.6)
    for s_ in (-6.0, -3.8, 3.8, 6.0):
        kit.jersey(F, s_, 11.0, rot=0)
    F.col('barrière', -4.9, 11.0, 4.3, .7, .8)
    F.col('barrière', 4.9, 11.0, 4.3, .7, .8)
    # portique « zone contrôlée » au-dessus de l'accès droit-avant
    for s_ in (10.2, 20.8):
        F.cyl('Fonte noire', (s_, 0, 13.5), (s_, 6.4, 13.5), .14, 8)
        F.col('portique', s_, 13.5, .5, .5, 6.4)
    F.box('Fonte noire', 15.5, 5.9, 13.5, 11.0, .5, .5)
    F.box('Fonte noire', 15.5, 4.85, 13.5, 8.6, 2.2, .2)
    F.sign('Enseignes', 'zone_controlee', 15.5, 4.85, 13.38, 8.4, 2.1)
    for s_ in (11.0, 20.0):
        kit.floodlight(F, s_, 6.6, 13.3, n=1)
    # miradors à caméras
    for s_, u in ((17.5, 17.5), (-17.0, 16.0)):
        kit.scaffold_tower(F, s_, u, w=2.6, h=5.6, levels=3, canopy=False)
        F.box('Bâche', s_, 6.6, u, 2.8, 1.2, 2.8)
        F.box('Vitre sombre', s_, 6.7, u - 1.42, 2.4, .5, .02)
        _camera(F, s_ + 1.3, 7.6, u - 1.3)
    # candélabre à caméras et affiche ORDRE déchirée (premier plan gauche)
    kit.lamp_post(F, -9.5, -13.0, h=5.0, heads=2)
    _camera(F, -9.5, 4.6, -13.3)
    _camera(F, -9.1, 4.6, -12.7, yaw=1.2)
    F.cyl('Fonte noire', (-12.0, 0, -9.0), (-12.0, 3.6, -9.0), .08, 8)
    F.box('Fonte noire', -12.0, 2.3, -9.0, .1, 2.4, 1.3)
    F.sign('Enseignes', 'affiche_ordre', -11.94, 2.3, -9.0, 1.2, 2.3, rot=math.pi / 2)
    F.col('poteau', -12.0, -9.0, .4, 1.4, 3.6)
    # brasero fumant et banc
    F.cyl('Acier rouillé', (-7.6, 0, -15.5), (-7.6, .9, -15.5), .3, 12)
    F.blob('Feu', -7.6, 1.05, -15.5, .26, .22, .26, n=7, jitter=.3)
    F.light(-7.6, 1.5, -15.5, 0xff7a2a, 1.2, 9)
    F.col('brasero', -7.6, -15.5, .7, .7, 1.0)
    _bench(F, -10.6, -17.0, math.pi / 2)
    F.col('banc', -10.6, -17.0, .7, 1.8, .9)
    # hérissons et voiture brûlée
    for s_, u in ((12.5, 3.5), (-12.0, 4.5), (11.5, -3.0), (-13.5, -2.0)):
        _hedgehog(F, s_, u, rng.uniform(0, 1.5))
        F.col('hérisson', s_, u, 1.6, 1.6, 1.1)
    _burnt_car(F, 15.0, -11.5, .4)
    F.col('voiture brûlée', 15.0, -11.5, 2.2, 4.4, 1.4)
    # bannières PW déchirées sur les façades, toile rose au sol, gravats
    for s_, u in ((-H + .3, -12.0), (-H + .3, 12.0), (H - .3, -14.0)):
        F.sign('Enseignes', 'banniere_pw', s_, 8.2, u, 1.8, 3.6, rot=(math.pi / 2 if s_ < 0 else -math.pi / 2), back=False)
    for k in range(5):
        a, b = rng.uniform(-12, 12), rng.uniform(-18, -6)
        F.P('Toile rose', [(a, .07, b), (a + rng.uniform(.6, 1.2), .07, b + .2), (a + rng.uniform(.4, 1.0), .07, b + rng.uniform(.6, 1.0)), (a - .1, .07, b + .7)])
    kit.rubble(F, -16.0, -18.0, r=2.0, n=16, seed=75)
    kit.rubble(F, 18.5, 2.0, r=1.4, n=10, seed=76)
    for u in (-16.0, -2.0):
        kit.string_lights(F, (-H + .3, 7.4, u), (H - .3, 7.0, u + 5), sag=1.2, n=20, bulbs=True)


def _rotunda(F, s, u, r, rng):
    """Proue d'immeuble en rotonde (angle de deux rues) drapée de bannières ORDRE."""
    h = 19.0
    k = 9
    for i in range(k):
        a0, a1 = math.pi * i / k, math.pi * (i + 1) / k
        p0 = (s + math.cos(a0) * r, u - math.sin(a0) * r * .55)
        p1 = (s + math.cos(a1) * r, u - math.sin(a1) * r * .55)
        for y0, y1, mat in ((0, 4.3, 'Pierre ocre'), (4.3, h, 'Pierre haussmannienne')):
            F.P(mat, [(p0[0], y0, p0[1]), (p1[0], y0, p1[1]), (p1[0], y1, p1[1]), (p0[0], y1, p0[1])])
        for y in (4.4, 7.4, 10.4, 13.4):
            mx, mu = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
            F.P('Vitre sombre' if rng.random() < .7 else 'Fenêtre éclairée',
                [(mx - (p1[0] - p0[0]) * .25, y + .6, mu - (p1[1] - p0[1]) * .25 - .02), (mx + (p1[0] - p0[0]) * .25, y + .6, mu + (p1[1] - p0[1]) * .25 - .02),
                 (mx + (p1[0] - p0[0]) * .25, y + 2.3, mu + (p1[1] - p0[1]) * .25 - .02), (mx - (p1[0] - p0[0]) * .25, y + 2.3, mu - (p1[1] - p0[1]) * .25 - .02)])
    F.cyl('Zinc toiture', (s, h, u), (s, h + 3.6, u), r * .95, 18, r2=r * .55)
    F.cyl('Pierre haussmannienne', (s, h - .2, u), (s, h + .3, u), r + .3, 18)
    F.col('rotonde', s, u - r * .25, 2 * r, r * 1.1, h)
    for ds, w, hh in ((0.0, 4.4, 10.5), (-4.6, 2.6, 8.0), (4.6, 2.6, 8.0)):
        F.sign('Enseignes', 'banniere_ordre', s + ds, 11.2, u - r * .55 - .15 + abs(ds) * .25, w, hh)


def _twall(F, s, u, ordre=False):
    F.box('Béton barrière', s, 1.85, u, 1.7, 3.3, .32)
    F.box('Béton barrière', s, .2, u + .25, 1.7, .4, 1.1)
    if ordre:
        F.sign('Enseignes', 'banniere_ordre', s, 2.0, u - .18, 1.4, 2.4, back=False)


def _camera(F, s, y, u, yaw=0.0):
    F.box('Fonte noire', s, y, u, .18, .16, .42, rot=yaw)
    F.box('Vitre sombre', s, y, u - .22, .12, .1, .02, rot=yaw)
    F.cyl('Fonte noire', (s, y + .08, u + .1), (s, y + .3, u + .1), .025, 5)


def _bench(F, s, u, rot):
    F.box('Bois caisse', s, .46, u, 1.7, .06, .45, rot=rot)
    F.box('Bois caisse', s, .8, u + .2, 1.7, .32, .05, rot=rot)
    for d in (-.7, .7):
        F.box('Fonte noire', s + d * math.cos(rot), .23, u - d * math.sin(rot), .06, .46, .45, rot=rot)


def _hedgehog(F, s, u, rot):
    for i in range(3):
        a = rot + i * math.pi / 3
        F.box('Acier rouillé', s, .6, u, 1.8, .14, .14, rot=a)
    for i in range(3):
        a = rot + i * math.pi * 2 / 3
        F.cyl('Acier rouillé', (s, 0, u), (s + math.cos(a) * .8, 1.1, u + math.sin(a) * .8), .07, 4)


def _burnt_car(F, s, u, rot):
    """Berline calcinée : caisse, pavillon affaissé, vitres vides, jantes sans pneus."""
    F.box('Carrosserie brûlée', s, .62, u, 1.8, .6, 4.3, rot=rot)
    F.box('Carrosserie brûlée', s, 1.12, u + .2, 1.6, .5, 2.2, rot=rot)
    F.box('Rouille', s, .95, u - 1.5, 1.7, .08, 1.0, rot=rot)
    for a in (-.8, .8):
        for b in (-1.35, 1.35):
            x = s + a * math.cos(rot) + b * math.sin(rot)
            z = u - a * math.sin(rot) + b * math.cos(rot)
            F.cyl('Fonte noire', (x - .1, .32, z), (x + .1, .32, z), .3, 10)
    F.blob('Gravats', s + .9, .1, u + 1.6, .5, .12, .4, n=6)


# ── Zone 8 · Place de la résistance ───────────────────────────────────────────────────────────
def zone8(g):
    """Place plantée : entrée au fond, sortie devant vers HELIX, rue de ravitaillement à gauche.
    Statue de la résistance au drapeau PW sur socle « RÉSISTANCE », bougies et fleurs, arbres d'automne,
    tentes kaki de l'état-major, bannières PW. Axe s = 0 et abords des combats laissés libres."""
    F = frame(g, 8)
    rng = random.Random(81)
    shell(F, W=H, back=[(-LINK, LINK)], front=[(-LINK, LINK)], left=[(-EXPLO, EXPLO)], seed=81, ivy=(.3, .3))
    ground(F, W=H, seed=82, puddles=22)
    link_street(F, 'front', W=H, seed=83)
    side_street(F, 'left', W=H, seed=84)
    _statue(F, -7.0, 14.5, rng)
    # arbres d'automne en bordure
    for s_, u in ((-18.5, -16.0), (-18.0, -4.0), (-18.5, 15.0), (18.0, 15.5), (18.5, 4.5), (-6.0, 18.5), (8.0, 19.0), (18.6, -9.0)):
        _tree(F, s_, u, rng)
    # tentes kaki de l'état-major
    _staff_tent(F, 15.0, -3.0, rng, map_table=True)
    _staff_tent(F, 15.0, 8.5, rng)
    _staff_tent(F, -15.5, -12.0, rng, map_table=True, face=1)
    kit.crate_stack(F, 9.0, -15.5, rot=0, n=3, seed=85)
    kit.crate_stack(F, -9.0, -18.0, rot=.1, n=2, seed=86)
    for s_, u in ((-8.0, -15.0), (10.5, -12.0), (9.5, 12.0)):
        kit.crate(F, s_, 0, u, w=1.0, h=.62, d=.66, military=True, logo=True)
        F.col('caisse', s_, u, 1.1, .8, .62)
    # grandes bannières PW sur les façades
    for s_, u in ((-H + .3, -10.0), (-H + .3, 9.0), (H - .3, -12.0), (H - .3, 12.5)):
        F.sign('Enseignes', 'banniere_pw', s_, 8.6, u, 2.6, 5.2, rot=(math.pi / 2 if s_ < 0 else -math.pi / 2), back=False)
    for u in (-12.0, 0.0, 12.0):
        kit.string_lights(F, (-H + .3, 6.8, u), (H - .3, 7.2, u + 5), sag=1.3, n=22)
    for s_, u in ((-6.5, -9.0), (6.5, -9.0), (-6.5, 9.0), (6.5, 9.0)):
        kit.lamp_post(F, s_, u, h=4.2, heads=2)
    _leaves(F, -H + 1, H - 1, -21, 21, 260, rng, mats=('Feuillage orange', 'Feuillage or', 'Feuillage automne'))


def _statue(F, s, u, rng, k=1.55):
    """Socle de pierre à degrés, inscription RÉSISTANCE, couronne de laurier, statue de bronze au drapeau
    (échelle k : un monument de place parisienne, ~14 m au sommet du drapeau)."""
    for i, (w, h) in enumerate(((8.0, .3), (7.0, .3), (6.0, .3))):
        F.box('Pierre haussmannienne', s, .15 + i * .3, u, w * k * .82, .3, w * k * .82)
    F.box('Pierre ocre', s, .9 + 2.05 * k, u, 3.6 * k, 4.1 * k, 3.6 * k)
    F.box('Pierre haussmannienne', s, .9 + 4.1 * k, u, 4.0 * k, .35 * k, 4.0 * k)
    F.box('Pierre haussmannienne', s, 1.0, u, 4.0 * k, .3, 4.0 * k)
    fy = .9 + 2.2 * k
    F.sign('Enseignes', 'resistance', s, fy + .6 * k, u - 1.82 * k, 3.0 * k, 1.5 * k, back=False)
    for i in range(16):
        a = math.pi * (.15 + .7 * i / 15)
        F.blob('Bronze', s + math.cos(a) * .55 * k, fy - .1 * k - math.sin(a) * .5 * k + .5 * k, u - 1.84 * k, .12 * k, .06 * k, .03 * k, n=5, jitter=.1)
    base = 8.0 * k * .82
    F.col('socle', s, u, base, base, .9 + 4.3 * k)
    y = .9 + 4.3 * k
    F.cyl('Bronze', (s, y, u), (s, y + 2.2 * k, u), .75 * k, 12, r2=.4 * k)
    F.cyl('Bronze', (s, y + 2.2 * k, u), (s, y + 3.1 * k, u), .4 * k, 12, r2=.32 * k)
    F.blob('Bronze', s, y + 3.4 * k, u - .05, .22 * k, .27 * k, .22 * k, n=10, jitter=.05)
    F.cyl('Bronze', (s + .3 * k, y + 2.9 * k, u), (s + .7 * k, y + 4.2 * k, u - .1 * k), .11 * k, 8)
    F.cyl('Bronze', (s - .3 * k, y + 2.8 * k, u), (s - .6 * k, y + 2.0 * k, u - .3 * k), .1 * k, 8)
    F.cyl('Fonte noire', (s + .2 * k, y + .2, u + .1), (s + 1.6 * k, y + 7.6 * k, u - .3 * k), .05 * k, 6)
    F.sign('Enseignes', 'banniere_pw', s + 2.75 * k, y + 6.6 * k, u - .35 * k, 2.6 * k, 2.0 * k)
    # bougies, fleurs au pied du socle (côté place)
    r0 = base / 2
    for i in range(50):
        a, d = rng.uniform(math.pi * 1.05, math.pi * 1.95), rng.uniform(r0 + .3, r0 + 1.4)
        x, z = s + math.cos(a) * d, u + math.sin(a) * d
        hh = rng.uniform(.08, .2)
        F.cyl('Toile blanche', (x, 0, z), (x, hh, z), .035, 6)
        F.blob('Bougie', x, hh + .03, z, .02, .035, .02, n=5, jitter=0)
    for i in range(80):
        a, d = rng.uniform(math.pi * 1.05, math.pi * 1.95), rng.uniform(2.0 * k, 2.9 * k)
        F.blob(rng.choice(('Fleurs', 'Fleurs blanches', 'Fleurs', 'Lierre clair')), s + math.cos(a) * d, .98, u + math.sin(a) * d,
               rng.uniform(.08, .16), .07, rng.uniform(.08, .16), n=5, jitter=.3)
    F.light(s, 1.4, u - r0 - 1.0, 0xffb070, .9, 8)


def _tree(F, s, u, rng):
    h = rng.uniform(6.5, 8.5)
    F.cyl('Écorce', (s, 0, u), (s + rng.uniform(-.3, .3), h * .55, u + rng.uniform(-.3, .3)), .26, 8, r2=.17)
    F.box('Fonte noire', s, .03, u, 1.4, .06, 1.4)
    for i in range(12):
        a = rng.uniform(0, math.tau)
        r = rng.uniform(.4, 2.0)
        F.blob(rng.choice(('Feuillage orange', 'Feuillage or', 'Feuillage orange', 'Feuillage automne')),
               s + math.cos(a) * r, h * rng.uniform(.6, .95), u + math.sin(a) * r,
               rng.uniform(.9, 1.5), rng.uniform(.8, 1.2), rng.uniform(.9, 1.5), n=10, jitter=.18)
    for i in range(3):
        a = rng.uniform(0, math.tau)
        F.cyl('Écorce', (s, h * .45, u), (s + math.cos(a) * 1.4, h * .72, u + math.sin(a) * 1.4), .09, 6, r2=.05)
    F.col('arbre', s, u, .6, .6, h)


def _staff_tent(F, s, u, rng, map_table=False, face=-1, w=5.0, d=4.0, h=2.4):
    """Tente kaki ouverte vers la place (face = -1 : ouverte vers -s), table à cartes, ordinateur, caisses."""
    hs, hu = d / 2, w / 2
    for a in (-hs, hs):
        for b in (-hu, hu):
            F.cyl('Acier échafaudage', (s + a, 0, u + b), (s + a, h, u + b), .04, 6)
    F.P('Toile kaki', [(s - hs, h, u - hu), (s - hs, h, u + hu), (s, h + 1.0, u + hu), (s, h + 1.0, u - hu)])
    F.P('Toile kaki', [(s, h + 1.0, u - hu), (s, h + 1.0, u + hu), (s + hs, h, u + hu), (s + hs, h, u - hu)])
    back = s - face * hs
    F.P('Toile kaki', [(back, 0, u - hu), (back, 0, u + hu), (back, h, u + hu), (back, h, u - hu)])
    for b in (-hu, hu):
        F.g.poly('Toile kaki', [F.W(s - hs, h, u + b), F.W(s + hs, h, u + b), F.W(s, h + 1.0, u + b)])
        F.P('Toile kaki', [(s - hs, h, u + b), (s + hs, h, u + b), (s + hs, h - .5, u + b), (s - hs, h - .5, u + b)])
    F.box('Bois caisse', s, .78, u, 1.2, .05, 2.6, tile=1.2)
    for b in (-1.1, 1.1):
        F.box('Fonte noire', s, .39, u + b, 1.0, .78, .05)
    if map_table:
        pts = [F.W(s - .5, .815, u - 1.15), F.W(s + .5, .815, u - 1.15), F.W(s + .5, .815, u + 1.15), F.W(s - .5, .815, u + 1.15)]
        x0, y0, x1, y1 = kit.atlas_uv('plan_paris')
        F.g.quad_uv('Enseignes', pts, (x0, y0, x1, y1))
        F.box('Fonte noire', back + face * .05, 1.5, u, .05, 1.2, 1.8)
        F.sign('Enseignes', 'plan_paris', back + face * .09, 1.5, u, 1.7, 1.0, rot=face * math.pi / 2, back=False)
    F.box('Fonte noire', s + .1, .83, u + .6, .36, .02, .26)
    F.box('Écran rose', s + .26, .97, u + .6, .02, .22, .32)
    for k in range(3):
        kit.crate(F, back + face * .5, 0, u - hu + .7 + k * 1.6, w=.9, h=.55, d=.6, military=True, logo=k == 1)
    F.cyl('Câble', (s, h + .95, u), (s, 2.0, u), .01, 4, caps=False)
    F.blob('Ampoule chaude', s, 1.97, u, .07, .07, .07, n=6, jitter=0)
    F.light(s, 1.9, u, 0xffb070, .6, 7)
    F.col('tente', s, u, d, w, h)


# ── Zone 9 · Sortie vers HELIX ────────────────────────────────────────────────────────────────
def zone9(g):
    """Fin du niveau : entrée au fond, la route file droit vers le complexe HELIX à l'horizon.
    Portique de sortie entre deux tours (bannière PW, panneau HELIX), chicane, sacs de sable, conteneurs,
    flèche peinte au sol. Point d'extraction (0, 7) dégagé."""
    F = frame(g, 9)
    W = 12.0
    rng = random.Random(91)
    kit.facade(F, -W, -H, H, -1, gaps=[(-EXPLO, EXPLO)], seed=91, lit=.25, ivy=.6)
    R = turned(F, 1)
    kit.facade(R, H, -W + .01, 7.0, 1, gaps=[(-LINK, LINK)], seed=93, lit=.25)
    side_street(F, 'left', W=W, seed=94)
    kit.street(F, -W, W, -H, H + 70, sidewalk=3.0, curb=True, puddles=16, seed=92)
    # sol hors chaussée à droite : béton de dépôt
    F.P('Béton sol', [(W, .03, -H), (H, .03, -H), (H, .03, H + 20), (W, .03, H + 20)])
    # portique de sortie
    gu = 10.5
    kit.scaffold_tower(F, -9.0, gu, w=2.6, h=7.0, levels=4, canopy=True)
    kit.scaffold_tower(F, 9.0, gu, w=2.6, h=7.0, levels=4, canopy=True)
    _gantry(F, -9.0, 9.0, gu, 6.2)
    F.sign('Enseignes', 'helix', 4.6, 7.0, gu - .9, 5.2, 1.3)
    F.sign('Enseignes', 'banniere_pw', -10.4, 5.0, gu - 1.35, 1.4, 2.8)
    F.sign('Enseignes', 'banniere_pw', 10.4, 5.0, gu - 1.35, 1.4, 2.8)
    kit.cable_run(F, [(-9.0, 8.4, gu), (-4.0, 9.0, gu + 12.0), (2.0, 8.6, gu + 30.0)], r=.02)
    kit.cable_run(F, [(9.0, 8.4, gu), (4.0, 9.0, gu + 12.0)], r=.02)
    # flèche peinte et lignes de chaussée
    F.P('Peinture blanche', [(-.35, .062, 0.0), (.35, .062, 0.0), (.35, .062, 3.2), (-.35, .062, 3.2)])
    F.g.poly('Peinture blanche', [F.W(-1.1, .062, 3.2), F.W(1.1, .062, 3.2), F.W(0, .062, 5.0)])
    for k in range(10):
        F.P('Peinture blanche', [(-.12, .062, 14.0 + k * 6), (.12, .062, 14.0 + k * 6), (.12, .062, 17.0 + k * 6), (-.12, .062, 17.0 + k * 6)])
    # chicane : barrières rayées et hérissons de part et d'autre de la voie
    for s_ in (-6.4, -4.2, 4.2, 6.4):
        kit.jersey(F, s_, 13.5)
    F.col('barrière', -5.3, 13.5, 4.3, .7, .8)
    F.col('barrière', 5.3, 13.5, 4.3, .7, .8)
    for s_, u in ((-8.0, 17.0), (8.0, 17.5), (-5.5, 21.0), (5.0, 22.0)):
        _hedgehog(F, s_, u, rng.uniform(0, 1.5))
        F.col('hérisson', s_, u, 1.6, 1.6, 1.1)
    # premier plan : sacs de sable, barrière, gravats à gauche ; caisses et câbles à droite
    kit.sandbag_wall(F, -9.6, -9.0, 3.0, rows=3, rot=math.pi / 2)
    F.col('sacs de sable', -9.6, -9.0, .8, 3.1, .7)
    kit.jersey(F, -8.2, -4.6, rot=math.pi / 2 + .1)
    F.col('barrière', -8.2, -4.6, .7, 2.1, .8)
    kit.rubble(F, -10.4, -16.0, r=1.6, n=14, seed=95)
    _awning(F, -W, -20.0, -11.0, -1, depth=2.4, y=3.5)
    for u0 in (-18.0, 4.0):
        kit.crate_stack(F, 9.4, u0, rot=math.pi / 2, n=3, seed=int(u0) + 96)
    kit.crate_stack(F, 10.6, -6.0, rot=math.pi / 2 + .05, n=2, seed=99)
    kit.cable_run(F, [(8.5, .08, -12.0), (7.4, .08, -6.0), (7.8, .08, 0.0), (8.6, .08, 5.0), (9.0, 1.5, 9.4)], r=.04)
    for u in (-14.0, 8.0):
        for k in range(2):
            _container(F, 17.5, k * 2.62, u, rng)
        F.col('conteneurs', 17.5, u, 2.6, 6.2, 5.3)
    # clôture du dépôt à droite
    for k in range(9):
        u = -20.0 + k * 5.0
        F.cyl('Acier échafaudage', (W + 2.0, 0, u), (W + 2.0, 2.4, u), .04, 6)
    F.P('Câble', [(W + 2.0, .1, -20.0), (W + 2.0, .1, 20.0), (W + 2.0, .14, 20.0), (W + 2.0, .14, -20.0)])
    for y in (.9, 1.6, 2.3):
        F.cyl('Acier échafaudage', (W + 2.0, y, -20.0), (W + 2.0, y, 20.0), .015, 4, caps=False)
    for u in (-12.0, 2.0):
        kit.lamp_post(F, W - 2.4, u, h=5.0, heads=2)
    kit.lamp_post(F, -W + 2.4, -2.0, h=5.0, heads=2)
    _helix_complex(F, 6.0, 96.0)
    # route qui file : bas-côtés, poteaux, bannières lointaines
    for k in range(6):
        u = 30.0 + k * 12
        for sd in (-1, 1):
            F.cyl('Fonte noire', (sd * (W - 1.0), 0, u), (sd * (W - 1.0), 6.0, u), .08, 6)
            F.sign('Enseignes', 'banniere_pw', sd * (W - .55), 4.4, u, .7, 1.8, rot=sd * math.pi / 2)


def _helix_complex(F, s, u):
    """Silhouette lointaine du complexe HELIX : halls, cheminées, dôme, enseigne lumineuse."""
    F.box('Pierre sombre', s, 8.0, u, 70.0, 16.0, 26.0)
    F.box('Pierre sombre', s - 30, 14.0, u - 4, 18.0, 28.0, 16.0)
    F.box('Vitre sombre', s - 30, 14.0, u - 12.05, 16.0, 24.0, .1)
    F.box('Pierre sombre', s + 22, 11.0, u + 6, 24.0, 22.0, 20.0)
    for k, x in enumerate((-8.0, -2.0, 4.0)):
        F.cyl('Pierre sombre', (s + x, 16, u + 4), (s + x, 42 + k * 4, u + 4), 1.6, 10, r2=1.2)
        F.cyl('Balise rouge', (s + x, 41 + k * 4, u + 4), (s + x, 42.5 + k * 4, u + 4), 1.25, 10)
    F.cyl('Zinc toiture', (s + 26, 22, u + 6), (s + 26, 30, u + 6), 9.0, 18, r2=2.0)
    F.box('Pierre sombre', s - 6, 20.0, u - 13.2, 22.0, 6.0, .6)
    F.sign('Enseignes lumineuses', 'helix', s - 6, 20.0, u - 13.6, 24.0, 6.0)
    for k in range(10):
        F.box('Fenêtre éclairée', s - 30 + k * 6.6, 6.0, u - 13.05, 3.0, .8, .1)


BUILD = {1: zone1, 2: zone2, 3: zone3, 4: zone4, 5: zone5, 6: zone6, 7: zone7, 8: zone8, 9: zone9}
