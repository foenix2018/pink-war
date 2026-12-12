"""Signalétique originale du portique HELIX, inspirée de la planche du chapitre."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import random,math
N,M=768,196
img=Image.new('RGB',(N,M))
r=random.Random(1791);px=img.load()
for y in range(M):
 for x in range(N):
    s=r.uniform(-3.2,3.2)+2*math.sin(y*.19)+1.2*math.cos(x*.054+y*.22)
    px[x,y]=(round(30+s),round(32+s),round(32+s))
d=ImageDraw.Draw(img)
d.rounded_rectangle((7,8,N-8,M-8),radius=10,outline='#83796b',width=4)
d.rounded_rectangle((15,16,N-16,M-16),radius=6,outline='#574c41',width=2)
for x,y in ((130,61),(107,101),(153,101)):
 d.line([(x+27*math.cos(math.pi/6+j*math.pi/3),y+27*math.sin(math.pi/6+j*math.pi/3)) for j in range(7)],fill='#dbcdb8',width=5)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',112)
d.text((206,19),'HELIX',font=font,fill='#eadac3',stroke_width=0)
d.polygon([(609,133),(659,79),(631,78),(632,59),(693,57),(691,123),(673,123),(673,93),(624,146)],fill='#dfcbb1')
for x in (28,N-29):
 for y in (28,M-29):
    d.ellipse((x-4,y-4,x+4,y+4),fill='#b0a190',outline='#393a37')
img.save(Path(__file__).resolve().parents[2]/'dist/assets/m17/helix-portique.webp',quality=84,method=6)
