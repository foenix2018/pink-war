"""Signal HELIX de l'usine et poussière atmosphérique, recettes SVG-like reproductibles."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import numpy as np
dest=Path(__file__).resolve().parents[2]/'dist/assets/m17'
W,H=512,160
img=Image.new('RGB',(W,H),'#242932')
d=ImageDraw.Draw(img)
d.rounded_rectangle((14,13,497,146),radius=7,outline='#837d71',width=3)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',94)
d.text((256,74),'HELIX',anchor='mm',font=font,fill='#e8dbb9',stroke_width=0)
for x in (29,W-29):
 for y in (28,H-28): d.ellipse((x-3,y-3,x+3,y+3),fill='#a19176')
img.save(dest/'helix-horizon-signal.webp',quality=84,method=6)
W,H=448,192
y,x=np.indices((H,W),dtype=float)
x=x/(W-1);y=y/(H-1)
def glow(cx,cy,sx,sy):
 return np.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2)
edges=(np.sin(np.pi*x)*np.sin(np.pi*y))**.45
b=glow(.57,.60,.37,.31)
rim=glow(.72,.49,.21,.25)
scud=1+.13*np.sin(29*y+13*x)+.07*np.cos(66*y-4*x)
a=np.minimum(64,(40*b+39*rim)*edges*scud)
colour=np.stack((141+91*rim,155+48*rim,178+14*rim,a),2).clip(0,255).astype('uint8')
Image.fromarray(colour).save(dest/'helix-horizon-brume.webp',lossless=True,method=6)
