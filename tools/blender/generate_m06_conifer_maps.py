"""Generate procedural needle rasters for the Blender asset (no photo or third-party assets)."""
from PIL import Image,ImageDraw
from pathlib import Path
import math,random
out=Path(__file__).with_name('conifer_maps');out.mkdir(exist_ok=True)
S=2
def line(d,points,color,w):
    d.line([(round(x*S),round(y*S)) for x,y in points],fill=color,width=max(1,int(w*S)))
def branch(d,root,tip,width,r,dense=True,warm=0):
    x,y=root;dx=tip[0]-x;dy=tip[1]-y;D=math.hypot(dx,dy)
    if D<2:return
    ux,uy=dx/D,dy/D;nx,ny=-uy,ux
    line(d,[(x,y),tip],(173,164,119,255),max(.55,D*.0085))
    nn=max(5,int(D/4))
    for k in range(nn):
        t=(k+.5)/nn;px=x+dx*t;py=y+dy*t
        spread=width*(.43+.75*math.sin(math.pi*t)**.68)*(1-.68*t)
        for side in (-1,1):
            de=spread*(.64+r.random()*.54);advance=de*(.36+r.random()*.99)
            end=(px+nx*side*de+ux*advance,py+ny*side*de+uy*advance)
            g=r.randrange(162,244)
            line(d,[(px,py),end],(min(255,g+warm),g,min(255,g-5),255),.7)
            for j in range(7 if dense else 5):
                f=.13+j*.112;qx=px+(end[0]-px)*f;qy=py+(end[1]-py)*f
                reach=de*(.31+r.random()*.20)*(1-.70*f)
                g=r.randrange(138,246)
                for wing in (-1,1):
                    line(d,[(qx,qy),(qx+nx*side*reach*.46+ux*(wing*.88*reach+reach*.56),qy+ny*side*reach*.46+uy*(wing*.88*reach+reach*.56))],(min(255,g+warm),g,min(255,g+3),255),.74 if dense else 1.06)
im=Image.new('RGBA',(384*S,256*S));d=ImageDraw.Draw(im);r=random.Random(222)
branch(d,(8,128),(377,128),91,r)
for k in range(5):
    u=55+k*46
    for side in (-1,1):branch(d,(u,128),(u+57,128+side*(85-k*9)),16,r)
im.resize((384,256),Image.Resampling.LANCZOS).quantize(colors=96,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(out/'rameau.png',optimize=True)
for species in range(3):
    im=Image.new('RGBA',(256*S,384*S));d=ImageDraw.Draw(im);r=random.Random(925+species*13)
    root=126
    line(d,[(root,383),(root+species*7,180),(root+species*10-5,16)],(86,65,41,255),6.2)
    for k in range(13):
        t=k/12;p=338-306*t
        for sign in (-1,1):
            if (k+species*2)%9==2 and sign==-1:continue
            u=root+species*8*t
            span=(101+(5 if species==1 else 0))*(1-t)**(.74 if species==0 else .44)*(r.uniform(.67,1.02))+3.0
            if species==1 and k<3:continue
            if species==2 and sign==1:span*=.78
            yy=p+span*r.uniform(-.26,.21)
            for j in range(2):
                branch(d,(u,p),(u+sign*span*r.uniform(.65,1.04),yy+j*7),max(6,span*.31),r,False,4+species*3)
    im.resize((256,384),Image.Resampling.LANCZOS).quantize(colors=96,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(out/f'lointain_{species}.png',optimize=True)
