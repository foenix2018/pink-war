"""Projection par rayon vertical sur la géométrie Blender de l’arrière-plan ; conserve le ciel natif du niveau."""
from PIL import Image
import numpy as np,sys
D=np.load(sys.argv[1]);W,H=2560,1280;sky=np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((W,H),Image.Resampling.BICUBIC)).copy();h=D['H'];co=D['c'];r=D['r'];a=np.arange(W)*h.shape[1]/W;i=a.astype(int);b=(a-i);ii=(i+1)%h.shape[1];top=np.full(W,H);last=np.zeros((W,3));cols=np.arange(W)
for j in range(len(r)):
 heights=h[j,i]*(1-b)+h[j,ii]*b;nom=co[j,i]*(1-b[:,None])+co[j,ii]*b[:,None];ys=H*(.5-np.arctan2(heights-22,r[j])/np.pi);ns=np.floor(ys).astype(int);draw=top>ns
 if np.any(draw):
  for dy in range(min(H,int(np.max((top-ns)[draw])))):
   row=ns+dy;good=draw&(row<top)&(row>=0)&(row<H);t=np.clip((row-ys)/np.maximum(1,top-ys),0,1)[:,None];c=nom*(1-t)+last*t if j else nom;sky[row[good],cols[good]]=np.uint8(c[good])
  last[draw]=nom[draw];top=np.minimum(top,ns)
Image.fromarray(sky).save(sys.argv[3],'WEBP',method=6,quality=91)
