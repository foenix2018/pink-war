"""Generate repeatable colour/normal maps for crushed quarry ballast."""
from PIL import Image
import numpy as np
from scipy.spatial import cKDTree
import sys
from pathlib import Path
folder=Path(sys.argv[1]);folder.mkdir(parents=True,exist_ok=True)
n=512;rng=np.random.default_rng(103606)
centers=rng.random((920,2));axes=np.mgrid[0:n,0:n].reshape(2,-1).T/n
dst,id=cKDTree(centers,boxsize=1).query(axes,k=2)
own,other=id.T
dv=(axes-centers[own]+.5)%1-.5
d0,d1=dst.T
m=np.clip((d1-d0)*165,0,1)**.69
facet=np.floor((np.arctan2(dv[:,0],dv[:,1])+np.pi)/(np.pi*.43)).astype(int)
face=rng.uniform(-.135,.145,(len(centers),5))
values=rng.uniform(.39,.67,len(centers))-rng.uniform(0,.085,len(centers))
base=values[own]+face[own,facet]
stain=rng.uniform(-.065,.070,len(centers))
h=(.08+m*(.45+d0*6+(face[own,facet]+.13)*.29)+rng.normal(0,.017,n*n)).reshape(n,n)
grain=rng.normal(0,.024,n*n);mix=.28+(base-.20)*m+grain
col=np.stack([mix+stain[own]*.29+.022,mix+stain[own]*.08+.012,mix-stain[own]*.24-.001],axis=-1).reshape(n,n,3)
px=(np.roll(h,1,1)-np.roll(h,-1,1))*.9;py=(np.roll(h,-1,0)-np.roll(h,1,0))*.9
normal=np.stack([px,py,np.ones_like(px)],axis=-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
for name,a in [('ballast-color',col),('ballast-normal',normal*.5+.5)]:
 Image.fromarray((np.clip(a,0,1)*255).astype('uint8'),'RGB').save(folder/(name+'.webp'),format='WEBP',quality=84 if name.endswith('color') else 81,method=6)
