"""Rasterise the two original printed sheets at their in-game aspect ratios."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).resolve().parents[2] / 'dist/assets/m01bis'
ink, faded, vermilion = '#24383b', '#72817c', '#a7403c'

def font(size, bold=False):
    return ImageFont.truetype('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf', size)

def sheet(title, unit):
    im = Image.new('RGB', (768, 384), '#dfdcc8')
    d = ImageDraw.Draw(im)
    d.rectangle((12, 12, 755, 371), outline=faded, width=2)
    d.rectangle((14, 14, 754, 70), fill=ink)
    d.text((30, 25), title, font=font(27, True), fill='#eeeada')
    d.text((670, 27), unit, font=font(21, True), fill='#dbb293')
    return im, d

im, d = sheet('AEGIS   /   POSTE DE VEILLE', '07')
# Ground floor plan follows the real front threshold, side rooms and motor bay.
for x in (56, 477):
    d.line((x, 102, x, 325), fill=ink, width=6)
for y in (102, 187, 325):
    d.line((55, y, 237, y), fill=ink, width=6)
    d.line((275, y, 478, y), fill=ink, width=6)
for x in (235, 277):
    d.line((x, 189, x, 225), fill=ink, width=4)
    d.line((x, 252, x, 325), fill=ink, width=4)
for x in range(303, 466, 18):
    d.rectangle((x, 200, x+13, 214), outline=faded, width=2)
for x in (92, 140, 187):
    d.rectangle((x, 270, x+32, 285), outline=faded, width=2)
d.text((75, 118), 'REMISE', font=font(21, True), fill=ink)
d.text((74, 228), 'VEILLE', font=font(18, True), fill=ink)
d.text((303, 236), 'VESTIAIRES', font=font(17, True), fill=ink)
d.line([(257, 340), (257, 240), (174, 240), (174, 267)], fill=vermilion, width=6)
d.ellipse((168, 262, 180, 274), fill=vermilion)
for i, label in enumerate(['01   COUR', '02   VEILLE', '03   REMISE']):
    y=128+54*i
    d.line((515,y-10,720,y-10), fill=faded, width=2)
    d.text((518,y),label,font=font(18,True),fill=ink)
d.text((517,302),'NIVEAU  0',font=font(19),fill=vermilion)
im.save(out/'plan-veille.webp',quality=92)

im, d = sheet('A3   /   CHAÎNE DE TRANSMISSION', 'TX')
for x,label in [(56,'ANTENNE'),(303,'FILTRE'),(546,'RADIO')]:
    d.rectangle((x,130,x+159,204), outline=ink,width=4)
    d.text((x+16,154),label,font=font(21,True),fill=ink)
for x in (217,465):
    d.line((x,168,x+81,168),fill=vermilion,width=5)
    d.polygon([(x+70,161),(x+81,168),(x+70,175)],fill=vermilion)
d.line([(630,207),(630,271),(135,271),(135,208)],fill=faded,width=3)
for x in (135,382,630):
    d.ellipse((x-7,264,x+7,278),fill=ink)
d.text((56,310),'RELAIS LOCAL    /    CIRCUIT DE VEILLE',font=font(19),fill=ink)
im.save(out/'schema-transmission.webp',quality=92)
