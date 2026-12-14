"""Generate inexpensive cutout sprays; beech leaf detail derives from the MIT ProcThreeTree atlas."""
from pathlib import Path
from random import Random
from math import sin, pi
from PIL import Image, ImageDraw, ImageEnhance
ROOT = Path('dist/assets/m07-proctree')
D=512
for species in ('hetre','sapin'):
    rng=Random(1707+(species=='sapin'))
    img=Image.new('RGBA',(D,D)); draw=ImageDraw.Draw(img)
    leaf=Image.open(ROOT/'hetre-leaf.webp').convert('RGBA').crop((0,0,128,128))
    def stem(points,w):
        draw.line(points,fill=(110,95,60,255),width=w)
    stem([(253,505),(244,322),(268,150),(264,39)],8 if species=='hetre' else 6)
    if species=='hetre':
        for k in range(7):
            y=442-k*56
            for sign in (-1,1):
                yy=y+rng.randrange(-17,18); t=1-(yy/520)
                length=(.53+.47*sin(pi*t))*rng.uniform(106,185)
                end=(int(251+sign*length),yy-rng.randrange(35,91))
                stem([(250,yy),(int(251+sign*length*.55),yy-26),end],4)
                for j in range(4):
                    a=.23+j*.239
                    x=250+(end[0]-250)*a; y2=yy+(end[1]-yy)*a
                    ww=int(rng.uniform(51,82)*(1.12-.33*t))
                    sprite=ImageEnhance.Brightness(leaf).enhance(rng.uniform(.75,1.10)).resize((ww,ww+9),Image.Resampling.LANCZOS)
                    sprite=sprite.rotate(sign*rng.uniform(35,72)+(j%2)*30,resample=Image.Resampling.BICUBIC,expand=True)
                    img.alpha_composite(sprite,(int(x-sprite.width*.5),int(y2-sprite.height*.52)))
        for y in (47,106,177,261,321):
            sp=leaf.resize((57,68)).rotate(rng.uniform(-25,25),expand=True)
            img.alpha_composite(sp,(258-sp.width//2,y-sp.height//2))
    else:
        for i in range(12):
            y=478-i*36
            for side in (-1,1):
                start=(250,y+rng.randrange(-8,9))
                length=(.45+.51*sin(pi*(.17+i/16)))*rng.uniform(126,241)
                end=(250+side*length,start[1]-rng.uniform(28,78))
                stem([start,end],4)
                for j in range(16):
                    f=(j+1)/17; x=start[0]+(end[0]-start[0])*f; yy=start[1]+(end[1]-start[1])*f
                    for fr in (-1,1):
                        l=rng.uniform(10,30)*(1.06-f*.39)
                        col=rng.choice(((50,80,54,255),(58,93,61,255),(75,106,65,255),(47,75,53,255)))
                        draw.line([(x,yy),(x+side*l*.73,yy+fr*l)],fill=col,width=rng.choice((3,4,5,6)))
    # Keep foliage RGB in otherwise empty texels so filtering cannot produce a dark fringe.
    base=Image.new('RGBA',img.size,(61,91,51,255) if species=='hetre' else (72,101,70,255))
    base.alpha_composite(img); base.putalpha(img.getchannel('A'))
    base.resize((256,256),Image.Resampling.LANCZOS).save(ROOT/f'{species}-ramilles.webp',quality=84,alpha_quality=94,method=6,exact=True)
