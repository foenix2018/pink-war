# sol_assaut.py : sol franchi par les assaillants de l'interlude III, rebord de rochers compris, et troncs à contourner → dist/i3-solides.js
import sys,base64,os,numpy as np;sys.path.insert(0,'.')
from scipy import ndimage
import zones.vallee as V
from zones.relief import sol
p=.1;X0,X1,Z0,Z1=-22.,30.,52.,107.;W,H=int((X1-X0)/p),int((Z1-Z0)/p);gx,gz=np.meshgrid(X0+(np.arange(W)+.5)*p,Z0+(np.arange(H)+.5)*p)
P,N,U,m,mt=V.geometrie();n=np.array([t['n'] for t in mt])[m];Y=sol(gx,gz);R=Y.copy();T=np.zeros((H,W),bool)
def raster(q,f):
    a,b=np.meshgrid(np.arange(13)/12,np.arange(13)/12);k=a+b<=1.0001;a,b=a[k],b[k];X=(q[:,0,None]+(q[:,1]-q[:,0])[:,None]*a[None,:,None]+(q[:,2]-q[:,0])[:,None]*b[None,:,None]).reshape(-1,3);u=((X[:,0]-X0)/p).astype(int);v=((X[:,2]-Z0)/p).astype(int);o=(X[:,0]>X0)&(u<W)&(X[:,2]>Z0)&(v<H);f(v[o],u[o],X[o,1])
z=P[...,2].max(1)>Z0;raster(P[z&(n=='bloc')],lambda v,u,y:np.maximum.at(R,(v,u),y))
def tr(v,u,y): i=y<Y[v,u]+1.2;T[v[i],u[i]]=True
raster(P[z&(n=='ecorce')],tr);D=np.clip(R-Y,0,1.9);D=ndimage.gaussian_filter(ndimage.maximum_filter(D,7),4)
T=ndimage.binary_dilation(T,iterations=5);hx=np.arange(X0,X1+.01,.5);hz=np.arange(Z0,Z1+.01,.5);i=np.clip(((hz-Z0)/p).astype(int),0,H-1);j=np.clip(((hx-X0)/p).astype(int),0,W-1);h=np.round((sol(*np.meshgrid(hx,hz))+D[np.ix_(i,j)])*100).astype('<i2')
c=ndimage.maximum_filter(T,5)[2::5,2::5];e=lambda a:base64.b64encode(a.tobytes()).decode()
t="// Interlude III : sol des assaillants au-delà du rebord et troncs à contourner, mesurés sur la géométrie Blender (tools/blender/vallee/sol_assaut.py). Ne pas modifier à la main.\nimport {hauteurVallee} from './vallee-solides.js';\nconst lire=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));\n"
t+=f"const H=new Int16Array(lire('{e(h)}').buffer),HN={len(hx)},HM={len(hz)},B=lire('{e(np.packbits(c,axis=1,bitorder='little'))}'),BN={c.shape[1]},BM={c.shape[0]},BL={(c.shape[1]+7)//8};\n"
t+="""export function hauteurAssaut(x,z){
 if(z<=52)return hauteurVallee(x,z);
 const u=Math.min(HN-1.001,Math.max(0,(x+22)*2)),v=Math.min(HM-1.001,Math.max(0,(z-52)*2)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*HN+i,h=((H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+HN]*(1-a)+H[k+HN+1]*a)*b)/100;
 return z<54?hauteurVallee(x,z)*(1-(z-52)/2)+h*(z-52)/2:h;
}
export function libreAssaut(x,z){const i=Math.floor((x+22)*2),j=Math.floor((z-52)*2);return i>=0&&j>=0&&i<BN&&j<BM&&!(B[j*BL+(i>>3)]>>(i&7)&1);}
"""
open(sys.argv[1],'w').write(t);print(len(t),'rochers max',D.max().round(2),'troncs',c.mean().round(3))
