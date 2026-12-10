# Pink Wars — texture « plaques mécaniques striées » des tenues de combat 1 à 5 (hero-combat-outfits.js).
#
#   python3 tools/make_mech_plates_texture.py
#
# Demande du 10 décembre 2026 : « une texture sur les plaques type strié robotique, un peu à la Iron Man ». Carte de
# hauteur procédurale raccordable (1024², un tour = 0,24 m sur l'armure) : panneaux séparés par des joints en V, chaque
# panneau usiné à sa façon (stries fines, cannelures, ouïes, panneau rapporté chanfreiné), vis aux coins ; puis
#   mech_nor.jpg    normales (espace tangent, vert vers le haut comme les autres cartes du jeu),
#   mech_diff.jpg   teinte multiplicatrice : joints et creux plus sombres, arêtes un peu plus claires,
#   mech_rough.jpg  rugosité : stries brossées plus brillantes, fonds de joints mats.
import os
import random
import numpy as np
from PIL import Image

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../dist/assets/heroes'))
N = 1024
rnd = random.Random(1210)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def blur(a, r):
    """Flou gaussien séparable raccordable (rouleaux)."""
    k = np.exp(-np.arange(-3 * r, 3 * r + 1) ** 2 / (2 * r * r))
    k /= k.sum()
    out = np.zeros_like(a)
    for i, w in enumerate(k):
        out += w * np.roll(a, i - 3 * r, 1)
    a, out = out, np.zeros_like(a)
    for i, w in enumerate(k):
        out += w * np.roll(a, i - 3 * r, 0)
    return out


# ---- découpe en panneaux (rectangles qui pavent le carré ; les joints du bord se raccordent d'un tour à l'autre)
def split(x0, y0, x1, y1, depth, out):
    w, h = x1 - x0, y1 - y0
    if depth == 0 or (w < 220 and h < 220) or (depth < 3 and rnd.random() < .25):
        out.append((x0, y0, x1, y1))
        return
    if w >= h:
        c = int(x0 + w * rnd.uniform(.35, .65))
        split(x0, y0, c, y1, depth - 1, out)
        split(c, y0, x1, y1, depth - 1, out)
    else:
        c = int(y0 + h * rnd.uniform(.35, .65))
        split(x0, y0, x1, c, depth - 1, out)
        split(x0, c, x1, y1, depth - 1, out)


panels = []
split(0, 0, N, N, 4, panels)

yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
H = np.zeros((N, N), np.float32)        # hauteur (pixels)
brushed = np.zeros((N, N), np.float32)  # zones brossées (plus brillantes)
SEAM = 7.0                              # demi-largeur d'un joint (px ≈ 1,6 mm)

for k, (x0, y0, x1, y1) in enumerate(panels):
    m = (xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)
    u, v = xx[m] - x0, yy[m] - y0
    w, h = x1 - x0, y1 - y0
    d = np.minimum(np.minimum(u, w - u), np.minimum(v, h - v))  # distance au bord du panneau
    # joint en V puis chanfrein du bord du panneau
    hp = -6.0 * (1 - smooth(0, SEAM, d)) + 2.0 * smooth(SEAM, SEAM + 10, d)
    inner = smooth(SEAM + 14, SEAM + 22, d)  # intérieur usiné, en retrait des bords
    style = ['stries', 'stries', 'cannelures', 'ouies', 'rapporte'][k % 5] if k else 'stries'
    rnd.random()
    horiz = (w > h) == (k % 2 == 0)
    a = v if horiz else u
    if style == 'stries':  # stries fines usinées (pas ≈ 2,3 mm)
        period = rnd.choice((9.0, 10.0, 12.0))
        hp += inner * (0.9 * np.abs(np.sin(np.pi * a / period)) - .9)
        brushed[m] = inner
    elif style == 'cannelures':  # larges cannelures arrondies
        period = rnd.choice((26.0, 32.0))
        hp += inner * (2.4 * np.sqrt(np.abs(np.sin(np.pi * a / period))) - 2.4)
        brushed[m] = .5 * inner
    elif style == 'ouies':  # ouïes : fentes arrondies en creux
        b = u if horiz else v
        span = (w if horiz else h)
        n = max(3, int(span / 70))
        L = (h if horiz else w)
        cx = (np.floor(b / (span / n)) + .5) * (span / n)
        half_w, half_l = span / n * .22, L * .30
        q = np.maximum(np.abs(b - cx) - half_w + 5, 0) ** 2 + np.maximum(np.abs(a - L / 2) - half_l + 5, 0) ** 2
        sd = np.sqrt(q) - 5
        hp -= 5.0 * (1 - smooth(-1.5, 1.5, sd)) * inner
    else:  # panneau rapporté, chanfreiné, avec stries très fines
        ins = smooth(SEAM + 26, SEAM + 34, d)
        hp += 2.5 * ins + ins * (0.5 * np.abs(np.sin(np.pi * a / 6.0)) - .5)
        brushed[m] = ins
    H[m] = hp
    # vis aux coins des grands panneaux
    if w > 180 and h > 180:
        for bx, by in ((x0 + 22, y0 + 22), (x1 - 22, y0 + 22), (x0 + 22, y1 - 22), (x1 - 22, y1 - 22)):
            r = np.sqrt((xx - bx) ** 2 + (yy - by) ** 2)
            dome = np.clip(1 - (r / 7.5) ** 2, 0, 1)
            ring = (1 - smooth(7.5, 9.5, r)) * smooth(6.0, 7.5, r)
            slot = (np.abs((xx - bx) * .7071 + (yy - by) * .7071) < 1.2) & (r < 5.5)
            H += 2.6 * np.sqrt(dome) - 1.2 * ring - 1.4 * slot * (r < 7)

H = blur(H, 1)
# normales (relief accentué pour la lecture à distance)
gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) * .5
gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) * .5
s = .55
n = np.stack([-gx * s, gy * s, np.ones_like(gx)], -1)
n /= np.linalg.norm(n, axis=-1, keepdims=True)
Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).save(os.path.join(OUT, 'mech_nor.jpg'), quality=90)
# creux sombres (occlusion approchée), arêtes claires
cav = H - blur(H, 6)
slope = np.clip(np.sqrt(gx * gx + gy * gy) / 2.5, 0, 1)
diff = np.clip(.92 + .045 * cav - .30 * (H < -3.5) * (1 - smooth(-6, -3.5, H)) + .06 * slope, .45, 1.0)
Image.fromarray((np.stack([diff] * 3, -1) * 255).astype(np.uint8)).save(os.path.join(OUT, 'mech_diff.jpg'), quality=88)
rough = np.clip(.78 - .26 * brushed + .25 * (1 - smooth(-5, -1, H)) - .05 * slope, .3, 1)
Image.fromarray((rough * 255).astype(np.uint8)).resize((512, 512), Image.BILINEAR).save(os.path.join(OUT, 'mech_rough.jpg'), quality=88)
print('panneaux', len(panels), 'hauteur', float(H.min()), float(H.max()))
