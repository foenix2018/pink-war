"""Vues du refuge tirées du décor de la montagne : baie de la planque (1920×640) et panorama de la terrasse (2048×1024)."""
import numpy as np,cv2,os
D='/home/user/pink-war/dist/assets/'
# --- baie : la ville d'origine reste nette ; dessous, le vrai décor, la plaine raccourcie pour que la rivière tienne dans la bande visible
from PIL import Image
V=cv2.cvtColor(np.array(Image.open('/home/user/pink-war/tools/blender/vallee/ville-vesper.webp').convert('RGB')),cv2.COLOR_RGB2BGR).astype('f4')
R=cv2.imread('pf0.png',cv2.IMREAD_UNCHANGED).astype('f4');A_=R[...,3:]/255;R=np.dstack([R[...,:3]*np.where(A_>0,1,0),R[...,3]]);h0,w0=R.shape[:2]
W,H,HZ,G_=1920,640,411,1920/118.
r=np.arange(H*2)/2.;el=np.where(r<HZ,(HZ-r)/G_,-np.interp(r-HZ,[0,6,17,84,229],[0,1.8,14.6,20.4,33.]))
az=np.radians((np.arange(W*2)/2.+.5)/G_-59.);A,E=np.meshgrid(az,np.radians(el));T=np.tan(np.radians(50));foc=h0/2/T
px=w0/2-np.tan(A)*foc*-1.;py=h0/2-np.tan(E)/np.cos(A)*foc
s=cv2.remap(R,px.astype('f4'),py.astype('f4'),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR);s=cv2.resize(s,(W,H),interpolation=cv2.INTER_AREA);al=s[...,3:]/255
g=255*(np.clip(s[...,:3]/np.maximum(al,1e-3)/255,0,1)**.78)
fond=np.vstack([V[40:],np.repeat(V[-1:],40,0)]);a=fond*(1-al)+g*al;cv2.imwrite('pq.png',a.clip(0,255).astype('u1'))
Image.open('pq.png').save(D+'hideout/vesper-horizon-window.webp',quality=88,method=6)
F={k:cv2.imread(f'f{k}1.png').astype('f4') for k in 'abcdef'};W,H=4096,2048
az=((np.arange(W)+.5)/W-.5)*2*np.pi;el=(.5-(np.arange(H)+.5)/H)*np.pi;A,E=np.meshgrid(az,el);d=np.stack([np.cos(E)*np.cos(A),np.sin(E),np.cos(E)*np.sin(A)],-1)
o=np.zeros((H,W,3),'f4')
# avant, droite, haut de chaque face, comme lookAt (haut du monde = y)
for k,f in(('a',(1,0,0)),('b',(-1,0,0)),('c',(0,0,1)),('d',(0,0,-1)),('e',(0,1,1e-4)),('f',(0,-1,1e-4))):
    f=np.array(f,float);f/=np.linalg.norm(f);r=np.cross(f,(0,1,0));r/=np.linalg.norm(r);u=np.cross(r,f);z=d@f;x=d@r;y=d@u;m=(z>0)&(np.abs(x)<=z*1.0001)&(np.abs(y)<=z*1.0001)
    px=((x/np.maximum(z,1e-6))*.5+.5)*1024-.5;py=(.5-(y/np.maximum(z,1e-6))*.5)*1024-.5;s=cv2.remap(F[k],px.astype('f4'),py.astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);o[m]=s[m]
o=cv2.resize(o,(2048,1024),interpolation=cv2.INTER_AREA);o=np.roll(o,-512,axis=1);cv2.imwrite('pan.png',o);Image.open('pan.png').save(D+'aegis-rd/refuge-horizon-2k.webp',quality=86,method=6)
print({f:os.path.getsize(D+f)//1024 for f in('hideout/vesper-horizon-window.webp','aegis-rd/refuge-horizon-2k.webp')})
b=np.zeros((1300,1920,3));b[:640]=cv2.imread('pq.png');b[660:1300]=cv2.resize(o,(1920,960))[200:840];cv2.imwrite('b.jpg',b)
