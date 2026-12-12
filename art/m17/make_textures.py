"""Niveau 17 · atlas des enseignes, bannières et pochoirs (dessinés pour Pink Wars).
python3 art/m17/make_textures.py  →  dist/assets/m17/m17-enseignes.png (RGBA 1024²)."""
import math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
OUT = Path(__file__).resolve().parents[2] / 'dist/assets/m17'
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
C = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
font = lambda s, f=B: ImageFont.truetype(f, s)
random.seed(17)
A = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
MAG = (196, 22, 98); MAG_D = (120, 10, 58); WHITE = (238, 232, 228)

def logo(d, cx, cy, r, col, w=None):
    """Emblème Pink Wars : anneau et trois barres obliques."""
    w = w or max(3, int(r * .16))
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=col, width=w)
    for k in (-1, 0, 1):
        ox = k * r * .42
        a = (cx + ox - r * .22, cy + r * .55); b = (cx + ox + r * .22, cy - r * .55)
        d.line((a, b), fill=col, width=int(w * 1.05))

def cloth(box, base, dark, fringe=True, wear=.5):
    x0, y0, x1, y1 = box
    im = Image.new('RGBA', (x1 - x0, y1 - y0), base + (255,))
    d = ImageDraw.Draw(im)
    for i in range(0, im.width, 3):  # trame
        d.line((i, 0, i, im.height), fill=tuple(max(0, c - 8) for c in base) + (255,))
    stain = Image.new('RGBA', im.size, (0, 0, 0, 0)); sd0 = ImageDraw.Draw(stain)
    for _ in range(int(60 * wear)):  # salissures diffuses, coulures
        x, y = random.randrange(im.width), random.randrange(im.height)
        r = random.randint(3, 12)
        sd0.ellipse((x - r, y - r * 4, x + r, y + r * 4), fill=dark + (34,))
    im.alpha_composite(stain.filter(ImageFilter.GaussianBlur(6)))
    for y in range(0, im.height, 2):  # plis verticaux doux
        pass
    for x in range(im.width):
        s = .82 + .18 * math.sin(x / im.width * math.pi * 5.0)
        for y in range(0, im.height, 4):
            pass
    shade = Image.new('L', im.size)
    sd = ImageDraw.Draw(shade)
    for x in range(im.width):
        v = int(255 * (.80 + .2 * math.sin(x / im.width * math.pi * 6.3 + .7)))
        sd.line((x, 0, x, im.height), fill=v)
    im = Image.composite(im, Image.new('RGBA', im.size, (0, 0, 0, 255)), shade.point(lambda v: v))
    if fringe:  # bas effiloché et déchiré
        alpha = Image.new('L', im.size, 255); ad = ImageDraw.Draw(alpha)
        for x in range(0, im.width, 2):
            h = random.randint(0, int(im.height * .05)) + (random.random() < .07) * random.randint(10, 40)
            ad.line((x, im.height - h, x, im.height), fill=0)
        im.putalpha(alpha)
    return im

def paste(im, x, y):
    A.alpha_composite(im, (x, y))

# 1 · bannière verticale PW (0,0)-(256,512)
b = cloth((0, 0, 256, 512), MAG, MAG_D)
d = ImageDraw.Draw(b); logo(d, 128, 190, 78, WHITE)
d.rectangle((0, 0, 256, 14), fill=(60, 8, 30, 255))
paste(b, 0, 0)
# 2 · bannière ORDRE (256,0)-(512,512) : blanc cassé, chevron sombre
o = cloth((0, 0, 256, 512), (205, 204, 200), (150, 150, 150), wear=.3)
d = ImageDraw.Draw(o)
d.polygon([(40, 120), (128, 250), (216, 120), (186, 120), (128, 206), (70, 120)], fill=(38, 40, 46, 255))
d.polygon([(70, 250), (128, 330), (186, 250), (166, 250), (128, 300), (90, 250)], fill=(38, 40, 46, 255))
t = 'ORDRE'; f = font(44); w = d.textlength(t, font=f); d.text((128 - w / 2, 380), t, font=f, fill=(38, 40, 46, 255))
d.rectangle((0, 0, 256, 12), fill=(30, 30, 34, 255))
paste(o, 256, 0)
# 3 · bannière horizontale PW (512,0)-(1024,128)
h = cloth((0, 0, 512, 128), MAG, MAG_D)
d = ImageDraw.Draw(h); logo(d, 256, 60, 44, WHITE)
paste(h, 512, 0)
# 4 · panneau HELIX (512,128)-(1024,256)
s = Image.new('RGBA', (512, 128), (24, 46, 44, 255)); d = ImageDraw.Draw(s)
d.rounded_rectangle((6, 6, 506, 122), 14, outline=(225, 228, 222, 255), width=6)
for k, (dx, dy) in enumerate(((0, -16), (-14, 8), (14, 8))):
    d.ellipse((70 + dx - 19, 64 + dy - 19, 70 + dx + 19, 64 + dy + 19), outline=(225, 228, 222, 255), width=5)
f = font(64); d.text((122, 26), 'HELIX', font=f, fill=(232, 234, 228, 255))
d.line((350, 64, 452, 64), fill=(232, 234, 228, 255), width=14)
d.polygon([(470, 64), (430, 30), (430, 98)], fill=(232, 234, 228, 255))
paste(s, 512, 128)
# 5 · chevrons (512,256)-(768,384)
s = Image.new('RGBA', (256, 128), (34, 36, 40, 255)); d = ImageDraw.Draw(s)
for k in (0, 1):
    x = 60 + k * 80
    d.polygon([(x, 22), (x + 48, 64), (x, 106), (x - 24, 106), (x + 22, 64), (x - 24, 22)], fill=(226, 226, 220, 255))
d.rectangle((0, 0, 255, 127), outline=(70, 72, 76, 255), width=4)
paste(s, 512, 256)
# 6 · pochoir de l'emblème (768,256)-(1024,384) blanc sur transparent, grain
s = Image.new('RGBA', (256, 128), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
logo(d, 128, 64, 52, (255, 255, 255, 255), w=10)
mask = s.split()[3]
noise = Image.effect_noise((256, 128), 70).point(lambda v: 255 if v > 70 else 0)
s.putalpha(Image.composite(mask, Image.new('L', (256, 128), 0), noise))
paste(s, 768, 256)
# 7 · rayures de barrière (512,384)-(768,512)
s = Image.new('RGBA', (256, 128), WHITE + (255,)); d = ImageDraw.Draw(s)
for k in range(-4, 10):
    x = k * 52
    d.polygon([(x, 128), (x + 26, 128), (x + 26 + 64, 0), (x + 64, 0)], fill=(206, 40, 112, 255))
for _ in range(400):
    x, y = random.randrange(256), random.randrange(128)
    d.point((x, y), fill=(90, 80, 76, 255))
s = s.filter(ImageFilter.GaussianBlur(.6))
paste(s, 512, 384)
# 8 · affiche ORDRE (768,384)-(1024,512)
s = Image.new('RGBA', (256, 128), (196, 196, 192, 255)); d = ImageDraw.Draw(s)
d.polygon([(28, 24), (64, 76), (100, 24), (86, 24), (64, 56), (42, 24)], fill=(40, 42, 48, 255))
for i, t in enumerate(('DISCIPLINE', 'STABILITÉ', 'SÉCURITÉ')):
    d.text((112, 20 + i * 30), t, font=font(20, C), fill=(40, 42, 48, 255))
paste(s, 768, 384)
# 9 · plan de Paris annoté (0,512)-(512,768)
s = Image.new('RGBA', (512, 256), (214, 204, 182, 255)); d = ImageDraw.Draw(s)
for _ in range(90):
    x, y = random.randrange(512), random.randrange(256); a = random.random() * math.pi
    L = random.randint(30, 160)
    d.line((x, y, x + math.cos(a) * L, y + math.sin(a) * L), fill=(150, 140, 122, 255), width=random.choice((1, 1, 2, 3)))
d.arc((-120, 60, 620, 380), 200, 340, fill=(96, 132, 160, 255), width=12)  # la Seine
for _ in range(14):
    x, y = random.randrange(40, 470), random.randrange(30, 230)
    d.ellipse((x - 9, y - 9, x + 9, y + 9), outline=(200, 30, 100, 255), width=4)
d.line((60, 200, 170, 140, 260, 160, 360, 90, 450, 60), fill=(200, 30, 100, 255), width=5)
d.rectangle((0, 0, 511, 255), outline=(90, 70, 50, 255), width=6)
paste(s, 0, 512)
# 10 · écran onde rose (512,512)-(768,640)
s = Image.new('RGBA', (256, 128), (12, 6, 16, 255)); d = ImageDraw.Draw(s)
for y in range(0, 128, 16): d.line((0, y, 256, y), fill=(40, 16, 38, 255))
pts = [(x, 64 + math.sin(x * .11) * 30 * math.sin(x * .021 + .4) + random.uniform(-6, 6)) for x in range(0, 256, 2)]
d.line(pts, fill=(255, 70, 160, 255), width=3)
paste(s, 512, 512)
# 11 · écran carte / antenne (768,512)-(1024,640)
s = Image.new('RGBA', (256, 128), (10, 8, 14, 255)); d = ImageDraw.Draw(s)
d.polygon([(128, 18), (100, 110), (156, 110)], outline=(255, 80, 170, 255), width=3)
for r in (20, 34, 48): d.arc((128 - r, 26 - r, 128 + r, 26 + r), 200, 340, fill=(255, 80, 170, 255), width=3)
d.text((10, 8), 'RELAIS 04', font=font(14, C), fill=(255, 120, 190, 255))
paste(s, 768, 512)
# 12 · panneau de contrôle ORDRE (512,640)-(1024,768)
s = Image.new('RGBA', (512, 128), (30, 32, 36, 255)); d = ImageDraw.Draw(s)
d.polygon([(26, 30), (56, 74), (86, 30), (74, 30), (56, 56), (38, 30)], fill=(222, 222, 216, 255))
d.text((110, 18), 'ZONE CONTRÔLÉE', font=font(36, C), fill=(222, 222, 216, 255))
d.text((110, 66), 'ACCÈS RESTREINT', font=font(30, C), fill=(200, 200, 194, 255))
d.rectangle((0, 0, 511, 127), outline=(120, 120, 118, 255), width=5)
paste(s, 512, 640)
# 13 · panneau G-06 (0,768)-(256,896)
s = Image.new('RGBA', (256, 128), (30, 32, 36, 255)); d = ImageDraw.Draw(s)
d.text((22, 26), 'G-06', font=font(58, C), fill=(232, 232, 226, 255))
d.polygon([(200, 36), (232, 64), (200, 92), (186, 92), (214, 64), (186, 36)], fill=(232, 232, 226, 255))
paste(s, 0, 768)
# 14 · croix médicale sur toile (256,768)-(512,1024)
s = cloth((0, 0, 256, 256), (226, 220, 210), (180, 170, 160), fringe=False, wear=.6)
d = ImageDraw.Draw(s); d.rectangle((103, 48, 153, 208), fill=(196, 26, 40, 255)); d.rectangle((48, 103, 208, 153), fill=(196, 26, 40, 255))
paste(s, 256, 768)
# 15 · cadran d'horloge (512,768)-(768,1024)
s = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
d.ellipse((6, 6, 250, 250), fill=(236, 230, 214, 255), outline=(40, 38, 34, 255), width=10)
for i in range(12):
    a = i / 12 * math.tau; r0, r1 = 96, 112
    d.line((128 + math.sin(a) * r0, 128 - math.cos(a) * r0, 128 + math.sin(a) * r1, 128 - math.cos(a) * r1), fill=(40, 38, 34, 255), width=6)
d.line((128, 128, 128 + 52, 128 - 30), fill=(30, 28, 26, 255), width=9)
d.line((128, 128, 128 - 18, 128 - 88), fill=(30, 28, 26, 255), width=6)
paste(s, 512, 768)
# 16 · marquage de wagon (768,768)-(1024,896) + RÉSISTANCE (768,896)-(1024,1024)
s = Image.new('RGBA', (256, 128), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
d.text((8, 18), 'FRET · 31 87', font=font(26, C), fill=(232, 226, 214, 255))
d.text((8, 58), '2057 413-6', font=font(26, C), fill=(232, 226, 214, 255))
paste(s, 768, 768)
s = Image.new('RGBA', (256, 128), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
t = 'RÉSISTANCE'; f = font(34, C); w = d.textlength(t, font=f); d.text((128 - w / 2, 40), t, font=f, fill=(40, 38, 36, 255))
paste(s, 768, 896)
# 17 · vitrail au plomb (0,896)-(256,1024)
s = Image.new('RGBA', (256, 128), (20, 18, 24, 255)); d = ImageDraw.Draw(s)
pal = [(40, 70, 150), (30, 52, 120), (150, 30, 40), (190, 130, 40), (60, 110, 70), (120, 50, 120), (200, 180, 120)]
rng = random.Random(9)
for y in range(0, 128, 16):
    for x in range(0, 256, 16):
        c = pal[rng.randrange(len(pal))] if not (40 <= x <= 72 or 184 <= x <= 216) else pal[rng.choice((2, 3, 6))]
        d.polygon([(x + rng.randint(0, 3), y + rng.randint(0, 3)), (x + 16 - rng.randint(0, 3), y + rng.randint(0, 3)),
                   (x + 16 - rng.randint(0, 3), y + 16 - rng.randint(0, 3)), (x + rng.randint(0, 3), y + 16 - rng.randint(0, 3))],
                  fill=c + (255,), outline=(18, 16, 20, 255))
for cx in (56, 200):
    d.ellipse((cx - 22, 40, cx + 22, 84), outline=(18, 16, 20, 255), width=4)
s = s.filter(ImageFilter.GaussianBlur(.6))
paste(s, 0, 896)
OUT.mkdir(parents=True, exist_ok=True)
A.save(OUT / 'm17-enseignes.png', optimize=True)
print('atlas', OUT / 'm17-enseignes.png')
