"""Generate the fictional Vesper civil relay display atlas. Screens have no real radio data."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import math
from random import Random

out=Path(__file__).resolve().parents[2]/'dist/assets/m17'
W,H=1024,1024
im=Image.new('RGB',(W,H),(14,16,24));d=ImageDraw.Draw(im)
fontdir=Path('/usr/share/fonts/truetype/dejavu')
font=lambda n:ImageFont.truetype(str(fontdir/'DejaVuSansMono.ttf'),n)
TEXT=font(15);HEAD=font(21);SMALL=font(13)
rng=Random(1705)
pink=(218,61,126);pale=(193,148,174);dim=(59,46,74);gold=(162,133,78);ink=(46,40,44);green=(153,165,89)

def text(p,s,f=TEXT,c=pale):d.text(p,s,font=f,fill=c)

# A printed map of the fictional Vesper sectors, front page of the local plans.
d.rectangle((0,0,511,511),fill=(160,139,112))
for i in range(6000):
    x,y=rng.randrange(512),rng.randrange(512)
    q=rng.randrange(-17,16)
    d.point((x,y),fill=(158+q,137+q,108+q))
for i in range(92):
    cx=rng.randint(8,500);cy=rng.randint(48,495)
    pts=[(cx+rng.randint(-23,23),cy+rng.randint(-20,20)) for j in range(4)]
    d.line(pts,fill=(109,92,75),width=rng.choice((1,1,2)))
river=[(0,272),(58,256),(103,269),(168,336),(223,355),(301,313),(369,294),(431,332),(512,343)]
d.line(river,fill=(73,88,102),width=17,joint='curve')
d.line(river,fill=(111,129,130),width=9,joint='curve')
links=[((76,165),'ABRI'),((186,213),'AEGIS'),((265,245),'RELAIS'),((369,176),'GARE'),((458,238),'HELIX')]
d.line([p for p,label in links],fill=(156,34,76),width=6)
for i,((x,y),label) in enumerate(links):
    d.ellipse((x-11,y-11,x+11,y+11),outline=(65,23,37),width=3,fill=(193,103,127))
    text((x-28,y+15),label,SMALL,ink)
d.rectangle((0,0,511,44),fill=(56,47,45))
text((15,11),'VESPER / PLAN DE LIAISON',HEAD,(225,203,169))
text((21,465),'CARTOGRAPHIE AEGIS · FEUILLE 05',SMALL,ink)

def screen(rect,title,subtitle='LIGNE CIVILE'):
 x,y,w,h=rect
 d.rectangle((x,y,x+w-1,y+h-1),fill=(16,18,25),outline=(65,62,54),width=2)
 d.rectangle((x+1,y+1,x+w-2,y+31),fill=(31,32,41))
 text((x+11,y+7),title,HEAD)
 text((x+13,y+h-24),subtitle,SMALL,gold)
 for j in range(5):
  d.line((x+12,y+43+j*35,x+w-13,y+43+j*35),fill=(32,34,48),width=1)
 return x,y,w,h
x,y,w,h=screen((512,0,512,256),'01 / SIGNAL RELAIS','CANAL VESPER · SYNCHRO')
p=[]
for j in range(230):
    t=j/229
    k=(math.sin(t*23.4)**6*.78+.12)*math.sin(t*123.)
    p.append((x+20+t*(w-40),y+137+68*k+rng.uniform(-2,2)))
d.line(p,fill=pink,width=3)
x,y,w,h=screen((512,256,512,256),'02 / RESEAU VESPER','PASSERELLES CIVILES')
for i,((u,v),label) in enumerate(zip(((75,98),(164,151),(255,106),(350,178),(436,124)),('ABRI','AEGIS','RELAIS','GARE','HELIX'))):
    if i:d.line((px,py,x+u,y+v),fill=pink,width=3)
    px,py=x+u,y+v
    d.ellipse((px-8,py-8,px+8,py+8),outline=pale,width=2)
    text((px-22,py-26),label,SMALL)
x,y,w,h=screen((0,512,512,256),'03 / ETAT DES ANTENNES','MESURE DE LIAISON · MAINTENANCE')
cx,cy=x+245,y+128
for radius in (25,46,70):
    d.ellipse((cx-radius,cy-radius,cx+radius,cy+radius),outline=(93,105,66),width=2)
for tx,ty in ((18,134),(445,120),(183,59),(390,194)):
    d.line((cx,cy,x+tx,y+ty),fill=green,width=2)
    d.ellipse((x+tx-5,y+ty-5,x+tx+5,y+ty+5),fill=green)
x,y,w,h=screen((512,512,512,256),'04 / JOURNAL DE DIFFUSION','MEMOIRE LOCALE · VESPER')
for i,line in enumerate(('ENTREE    ARCHIVE AEGIS','RELAIS    VEILLE CIVILE','SORTIE    GARE DE FRET','JOURNAL   SUIVI DU CANAL')):
    text((x+23,y+53+i*31),line,TEXT,pale if i%2 else green)
d.rectangle((0,768,1023,1023),fill=(19,20,26))
im.save(out/'relais-ecrans.jpg',quality=92,optimize=True)
