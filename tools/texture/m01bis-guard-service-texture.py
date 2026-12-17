from pathlib import Path
from argparse import ArgumentParser
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
parser=ArgumentParser()
parser.add_argument('out', nargs='?', default='dist/assets/m01bis/couloir68')
out=Path(parser.parse_args().out)
out.mkdir(parents=True, exist_ok=True)
size=256
rng=np.random.default_rng(6885)
def noise(n):
 p=rng.random((n,n));p=np.pad(p,1,mode='wrap')
 return np.asarray(Image.fromarray(np.uint8(p*255)).resize((round(size*(n+2)/n),)*2,Image.Resampling.BICUBIC).crop((round(size/n),round(size/n),round(size/n)+size,round(size/n)+size)),dtype=np.float32)/255-.5
for name in ['concrete','paint','galva']:
 a,b,c,d,e=(noise(i) for i in [3,8,22,72,256])
 pattern=Image.new('L',(size,size),0)
 brush=ImageDraw.Draw(pattern)
 if name=='concrete':
  for i in range(3300):
   x,y=rng.integers(0,size,2);r=rng.choice([.30,.65,1.1,1.5],p=[.44,.36,.15,.05]);shade=int(rng.integers(12,103))
   brush.ellipse((x-r,y-r,x+r,y+r),fill=shade)
  pore=np.array(pattern.filter(ImageFilter.GaussianBlur(.25)),dtype=float)/255
  tint=a*13+b*15+c*18+d*15+e*27-pore*35
  height=a*.14+b*.20+c*.40+d*.50+e*.49-pore*.90
  base=np.array([104,109,112])
 elif name=='paint':
  for i in range(140):
   x,y=rng.integers(0,size,2);length=rng.integers(2,21)
   brush.line((x,y,x+int(length*.15),y+length),fill=int(rng.integers(9,65)),width=1)
  scuff=np.array(pattern.filter(ImageFilter.GaussianBlur(.57)),dtype=float)/255
  tint=a*11+b*15+c*18+d*14+e*17-scuff*48
  height=a*.12+b*.21+c*.31+d*.43+e*.28-scuff*.40
  base=np.array([97,109,119])
 else:
  brushed=np.array(Image.fromarray(np.uint8((noise(32)+.5)*255)).resize((size,72),Image.Resampling.BILINEAR).resize((size,size),Image.Resampling.NEAREST),dtype=float)/255-.5
  tint=a*12+b*12+c*9+d*17+e*13+brushed*28
  height=a*.11+b*.14+c*.19+d*.29+e*.17+brushed*.58
  base=np.array([125,135,140])
 rgb=np.int16(np.clip(base[None,None,:]+tint[:,:,None]*np.array([.88,1,1.07]),0,255)).astype('uint8')
 y,x=np.gradient(height); nn=np.stack((-x*2.35,y*2.35,np.ones_like(x)),axis=2);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
 Image.fromarray(rgb).save(out/f'couloir68-{name}-albedo.webp',quality=83,method=6)
 Image.fromarray(np.uint8(np.clip((nn*.5+.5)*255,0,255))).save(out/f'couloir68-{name}-normal.webp',quality=87,method=6)
