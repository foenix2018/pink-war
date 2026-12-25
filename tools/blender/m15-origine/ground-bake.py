"""Visibilité de la voûte céleste et du soleil sur les reliefs/objets fixes du plan original. Pas de light dynamique."""
import json,sys,numpy as np
from PIL import Image,ImageFilter
from pathlib import Path
src,out=map(Path,sys.argv[1:]);d=json.loads(src.read_text());n=640;extent=195;step=extent*2/n;z,x=np.mgrid[0:n,0:n]*step-extent+step/2;grid=d['terrain']['grid'];G=np.array(d['terrain']['data']).reshape(grid['n'],grid['n']);s=lambda a:np.clip((a+190)/2,0,189.99999);gx=s(x);gz=s(z);ix=gx.astype(int);iz=gz.astype(int);u=gx-ix;v=gz-iz;a=G[iz,ix];b=G[iz+1,ix];c=G[iz+1,ix+1];e=G[iz,ix+1];h=np.where(u+v<=1,a+(e-a)*u+(b-a)*v,c+(b-c)*(1-u)+(e-c)*(1-v));oc=h.copy()
for o in d['objects']+d['shell']:
 inside=(abs(x-o['x'])<o['w']/2)&(abs(z-o['z'])<o['d']/2);oc[inside]=np.maximum(oc[inside],o['y']+o['h'])
for o in d['bounds'][:9]:
 if o['id'] not in ('lab','archives','pods','data','destruct'):continue
 inside=(abs(x-o['x'])<o['w']/2-4)&(abs(z-o['z'])<o['d']/2-4);oc[inside]=np.maximum(oc[inside],o['height']+(15 if o['id']=='pods' else 9))
for o in d['rocks']:
 b=((x-o['x'])/o['size'])**2+((z-o['z'])/(o['size']*.78))**2;oc=np.maximum(oc,np.where(b<1,o['y']+o['h']*np.sqrt(np.maximum(0,1-b)),h))
# Native sun (-145,95,-160), 3-ray soft penumbra; four low-altitude crevice rays support contact on equipment feet.
def sample(dx,dz):
 yy,xx=np.ogrid[:n,:n];return oc[np.clip(yy+dz,0,n-1),np.clip(xx+dx,0,n-1)]
a=np.zeros_like(h);b=np.zeros_like(h);ang=np.arctan2(-160,-145)
for q in range(3):
 mask=np.zeros_like(h)
 for reach in np.geomspace(.9,64,27):
  theta=ang+(q-1)*.025;dy=reach*95/(145**2+160**2)**.5;gap=sample(round(np.cos(theta)*reach/step),round(np.sin(theta)*reach/step))-h-dy-.14;mask=np.maximum(mask,np.clip(gap/(.45+reach*.018),0,1))
 a+=mask/3
for q in range(8):
 theta=q*np.pi/4+.34;mask=np.zeros_like(h)
 for reach in [1.4,2.4,4.0,6.1]:
  gap=sample(round(np.cos(theta)*reach/step),round(np.sin(theta)*reach/step))-h-.16;mask=np.maximum(mask,np.clip(gap/(.89+reach*.4),0,1)*np.exp(-reach/7))
 b+=mask/8
f=np.clip((190-np.maximum(np.abs(x),np.abs(z)))/7,0,1);a=np.asarray(Image.fromarray(np.uint8(a*255)).filter(ImageFilter.GaussianBlur(1.05)))/255
mask=(1-(.63*a+.30*b)*f);Image.fromarray(np.uint8(np.clip(mask,0,1)*255)).save(out,optimize=True)
