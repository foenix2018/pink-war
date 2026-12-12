"""Small reusable PBR atlases for the refuge, authored offline, no network sources."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from random import Random
from math import sin,pi,cos

out=Path(__file__).resolve().parents[2]/'dist/assets/m17'
N=512
rng=np.random.default_rng(17044)
def field(n,sx,sy):
    points=np.uint8(rng.uniform(0,255,(sy,sx)))
    return np.asarray(Image.fromarray(points).resize((n,n),Image.Resampling.BICUBIC)).astype('float32')/255.-.5
def save(A,name,quality=88):
    Image.fromarray(np.uint8(np.clip(A,0,255))).save(out/name,quality=quality,optimize=True)
Y,X=np.indices((N,N)); broad=field(N,8,7); medium=field(N,32,28)
stone=np.zeros((N,N),np.float32)
height=np.zeros_like(stone)
mortar=np.zeros_like(stone)
for row in range(8):
    dy=Y-row*64
    ypos=dy+.46*np.sin(X*.083)+.55*np.sin(X*.031+row*2.7)
    for col in range(-1,5):
        edge=(X-col*128+(row%2)*64)+.55*np.sin(Y*.143+col)
        within=(ypos>=0)&(ypos<64)&(edge>=0)&(edge<128)
        d=np.minimum.reduce([edge,128-edge,ypos,64-ypos])
        step=np.clip((d-0.8)*.74,0,1)
        mortar[within]=step[within]
        tint=rng.uniform(-15,14)
        stone[within]=(129+tint+step*17+broad*52+medium*26-14*np.exp(-np.maximum(d,0)/3.2))[within]
        height[within]=(step*1.3+broad*.34+medium*.24)[within]
rust=np.clip(broad*.8+.1,0,.4)
streak=np.maximum(field(N,45,5),0)*np.clip(field(N,9,10)+.1,0,.65)*61
scatter=rng.normal(0,2.7,(N,N))+6*np.sin((X+Y*.23)*.41)*np.maximum(0,medium+.14)
base=stone+scatter-streak
save(np.stack([base+9+rust*12,base+3+rust*6,base-9],axis=-1),'abri-pierre_diff_512.jpg')
save(171+mortar*30+medium*34+streak*.67,'abri-pierre_rough_512.jpg',86)
hy,hx=np.gradient(height+medium*.045+rng.normal(0,.006,(N,N)))
norm=np.stack([-hx*2.4,-hy*2.4,np.ones_like(hx)],axis=-1)
norm/=np.linalg.norm(norm,axis=-1)[:,:,None]
save((norm*.5+.5)*255,'abri-pierre_nor_512.jpg',91)

# One lancet panel, small nonrepeating shards with muted gold, old blue, smoke and wine.
W,H=256,512
rnd=Random(17041)
ramp=Image.new('RGB',(W,H),(59,64,69))
d=ImageDraw.Draw(ramp)
cols=[(181,138,84),(207,183,133),(96,117,131),(124,95,101),(131,140,126),
      (189,167,133),(180,185,170),(151,153,146),(93,99,117),(185,157,120)]
def glass(coords,c):
    jitter=rnd.randint(-16,15)
    pts=[(x,y) for x,y in coords]
    d.polygon(pts,fill=tuple(max(0,min(255,q+jitter)) for q in c),outline=(63,59,53),width=1)
for j in range(24):
    dy=j*H/24
    for i in range(11):
        x=i*W/11
        cx=x+11.7+rnd.uniform(-4,4); cy=dy+10.67+rnd.uniform(-4,4)
        offs=[(x,dy),(x+W/11+.5,dy),(x+W/11+.5,dy+H/24+.5),(x,dy+H/24+.5)]
        for q,a in enumerate(offs):
            b=offs[(q+1)%4]
            cx0=(a[0]+b[0]+cx)/3
            k=0 if cx0<35 or cx0>221 else (5 if rnd.random()<.54 else rnd.randrange(len(cols)))
            glass([a,b,(cx,cy)],cols[k])
# Slender longitudinal borders and three lead medallions, no neon colour or repeated square checkerboard.
for x in (11,26,W-26,W-11, W*.5):
    d.line([(x,0),(x,H)],fill=(53,51,48),width=2)
for cy,rad in ((91,38),(236,59),(390,44)):
    for i in range(16):
        t=i*2*pi/16; t1=(i+1)*2*pi/16
        pt=lambda a,r:(W/2+cos(a)*r,cy+sin(a)*r*1.18)
        glass([pt(t,rad),pt(t1,rad),pt(t1,rad*.86),pt(t,rad*.86)],cols[(i*3)%len(cols)])
        glass([pt(t,rad*.86),pt(t1,rad*.86),(W/2,cy)],cols[(i+2)%len(cols)])
    d.ellipse((W/2-9,cy-11,W/2+9,cy+11),fill=(191,157,101),outline=(61,52,47),width=2)
B=np.asarray(ramp).astype('float32')
N1=np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(18,10)))).resize((W,H),Image.Resampling.BICUBIC)).astype('float32')/255.-.5
noise=(N1*28+rng.normal(0,2.05,(H,W)))[:,:,None]
B=(B*.87+noise+.9)*np.linspace(1.13,.91,H)[:,None,None]
save(B,'abri-verriere.jpg',93)

# Approximate airborne dust in the real breach. Edge and axial fades are baked
# in alpha; these are not opaque cards or a screen-space filter.
w,h=96,192
y,x=np.indices((h,w))
u=abs((x+.5)/w*2-1);v=(y+.5)/h
alpha=(np.maximum(0,1-u*u)**3)*(np.sin(np.pi*v)**1.10)*(1-.48*v)
alpha*=.88+.20*np.cos((x*.83+y*.13)*.38)+.22*field(h,9,16)[:,:w]
rgba=np.zeros((h,w,4),np.uint8)
rgba[:,:,:3]=(242,225,196);rgba[:,:,3]=np.uint8(np.clip(alpha*95,0,255))
Image.fromarray(rgba).save(out/'abri-jour.png',optimize=True)

# Coarse natural linen at a human scale, re-used from mattress to privacy curtain.
shade=field(512,12,8)*28+field(512,41,43)*10
weave=2.1*np.cos(X*2.88)+1.85*np.cos(Y*2.79)+1.15*np.cos((X+Y)*1.32)
worn=np.clip(field(512,18,6),.07,.6)*17
linen=shade+weave-worn+rng.normal(0,1.3,(512,512))
save(np.stack([180+linen,173+linen,162+linen],axis=-1),'abri-linge_diff_512.jpg',92)
save(211+shade*.67+weave*.57+worn*.31,'abri-linge_rough_512.jpg',84)
