"""Textures procédurales originales et déterministes, sans image externe.
Usage depuis le dépôt: python art/m17/atelier_materiaux.py
"""
from pathlib import Path
from PIL import Image, ImageFilter
import math
import random

ROOT = Path(__file__).resolve().parents[2] / 'dist/assets/m17'
N = 512

def noise(size, frequency, seed):
    r = random.Random(seed)
    small = Image.new('L', (frequency, frequency))
    small.putdata([r.randrange(256) for _ in range(frequency*frequency)])
    return small.resize(size,Image.Resampling.BICUBIC)

def clamp(v):
    return int(max(0,min(255,v)))

def glass():
    # 3 carreaux : le filament et la suie sont vus différemment selon la facette.
    w,h=96,144
    normal=Image.new('RGB',(3*w,h)); emissive=normal.copy()
    grime=noise((3*w,h),19,137).load()
    cloud=noise((3*w,h),9,752).load()
    for i in range(3):
        for y in range(h):
            v=y/(h-1)
            for x in range(w):
                u=x/(w-1); k=x+i*w
                base=grime[k,y]/255; stain=cloud[k,y]/255
                edge=(math.sin(math.pi*u)*math.sin(math.pi*v))**.45
                # Faint daylight at the left edge, dirty warm centre, darker iron at the rim.
                bulb=math.exp(-(((u-(.44+.09*i))/.235)**2+((v-(.62-.09*i))/.25)**2))
                hot=math.exp(-(((u-(.44+.09*i))/.083)**2+((v-(.62-.09*i))/.16)**2))
                rib=(.62+.38*math.cos(u*29*math.pi)**2)
                glass_reflect=math.exp(-((u-.17)/.15)**2)*(.16+.48*max(0.,1-v*1.6))
                dirt=(.63+.37*base)*(.79+.21*stain)*(1-.29*v*v)
                warm=min(1.,(.29+bulb*.70+hot*.13)*edge*rib)*dirt
                normal.putpixel((k,y),tuple(map(clamp,(30+warm*189+29*glass_reflect,32+warm*131+43*glass_reflect,38+warm*59+65*glass_reflect))))
                emissive.putpixel((k,y),tuple(map(clamp,(15+warm*207+hot*24,9+warm*135+hot*41,6+warm*61+hot*57))))
    normal.save(ROOT/'atelier-lanterne-albedo.webp',quality=84,method=6)
    emissive.save(ROOT/'atelier-lanterne-emission.webp',quality=84,method=6)

def textiles():
    small = noise((N,N),10,5697).load(); mid=noise((N,N),31,672).load()
    grit=noise((N,N),111,811).load()
    for name,palette in [('garance', (131,32,63)),('chanvre',(136,115,89))]:
        img=Image.new('RGB',(N,N)); rough=Image.new('L',(N,N))
        for y in range(N):
            for x in range(N):
                a=(small[x,y]-128)/127; b=(mid[x,y]-128)/127; c=(grit[x,y]-128)/127
                fold=.11*math.sin(x*.087+.27*math.sin(y*.025))+.08*math.sin(y*.053+x*.011)
                fiber=(math.cos(x*math.tau/3.2)*math.sin(y*math.tau/3.7))*.041
                bleach=max(0.,a+.09)*25
                dirt=max(0.,-.30-a)*38+max(0.,-.28-b)*13
                gain=.90+.19*a+.105*b+.054*c+fold+fiber
                img.putpixel((x,y),tuple(map(clamp,(palette[0]*gain+bleach-dirt, palette[1]*gain+bleach*.89-dirt*.77,palette[2]*gain+bleach*.72-dirt*.69))))
                rough.putpixel((x,y),clamp(207+31*a+15*b-19*fold+7*c))
        img.save(ROOT/f'atelier-{name}_diff_512.jpg',quality=86,optimize=True)
        rough.filter(ImageFilter.GaussianBlur(radius=.35)).save(ROOT/f'atelier-{name}_rough_512.jpg',quality=82,optimize=True)

if __name__ == '__main__':
    ROOT.mkdir(parents=True,exist_ok=True)
    glass()
    textiles()
