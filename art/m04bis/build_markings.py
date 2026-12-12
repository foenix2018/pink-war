"""Generate the shared enamel nameplates of JANUS from the project's CC0 metal scan."""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[2]
METAL = ROOT / 'dist/assets/m04/metal_plate_02_diff_1024.jpg'
stamp = Image.open(METAL).convert('L')
atlas = Image.new('RGB', (1024, 1024))
font = '/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'
labels = [
    ('JANUS', 'STATION EST', 'TRANSIT SANITAIRE  /  QUAI 07'),
    ('INSPECTION', 'CONTRÔLE DES ACCÈS', 'JNS 02   •   IDENTIFICATION'),
    ('RÉACTEUR', 'REFROIDISSEMENT', 'STATION ÉNERGÉTIQUE EST'),
    ('HANGAR OUEST', 'MAINTENANCE DRONES', 'PONT ROULANT   /   SERVICE'),
    ('ATELIER SERVEUR', 'MÉMOIRE DE STATION', 'EXPLOITATION   /   TRAVÉE B'),
    ('RELAIS EST', 'HAUTE TENSION', 'CONSIGNATION   /   E-06'),
    ('PASSAGE NORD', 'CIRCUIT DE RETOUR', 'MAINTENANCE   /   N-07'),
    ('CONFINEMENT', 'STABILISATEURS', 'SURVEILLANCE   /   UNITÉ 08'),
    ('PORTIQUE BS01', 'ACCÈS TECHNIQUE', 'JANUS   /   CHARGE SUSPENDUE'),
    ('ARCHIVE PINK', 'JOURNAL DU RÉACTEUR', 'POSTE LOCAL   /   HORS RÉSEAU')
]
for i,(title,subtitle,legend) in enumerate(labels):
    grain = stamp.crop(((i%3)*170,(i%4)*120,(i%3)*170+512,(i%4)*120+170))
    plate = ImageOps.colorize(grain, '#2b292a', '#635f60')
    d = ImageDraw.Draw(plate)
    d.rectangle((6,6,505,163), outline='#96928c', width=2)
    d.rectangle((12,14,20,154), fill='#a84666')
    d.text((34,12), title,font=ImageFont.truetype(font, min(58,740//len(title))), fill='#f1ece2')
    d.text((36,82), subtitle,font=ImageFont.truetype(font,29), fill='#e9e3d8')
    d.line((36,123,480,123), fill='#a68885',width=2)
    d.text((36,129),legend,font=ImageFont.truetype(font,17),fill='#c5bbb2')
    plate=ImageChops.multiply(plate,ImageOps.colorize(grain,'#aeaca9','#ffffff'))
    atlas.paste(plate,(i%2*512,i//2*204+16))
atlas.save(ROOT/'dist/assets/m04bis/station-markings.webp',quality=93,method=6)
