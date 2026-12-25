import sys;sys.path.insert(0,'.')
import numpy as np;from PIL import Image;from zones.ile_relief import *
X,Z=np.meshgrid(np.linspace(-480,560,1040),np.linspace(-640,200,840));H=hauteur(X,Z);gz,gx=np.gradient(H);L=np.clip(.62-.45*gx+.35*gz,0,1.3)
c=np.where(H[...,None]>0,np.array([92,86,78])+np.clip(H/160,0,1)[...,None]*110,np.array([20,60,80])+np.clip(H/12,-1,0)[...,None]*30);Image.fromarray(np.clip(c*L[...,None],0,255).astype('u1')).save('vu/plan.png')
X,Z=np.meshgrid(np.arange(-60,60,.25),np.arange(-140,100,.25));H=hauteur(X,Z);gz,gx=np.gradient(H,.25);p=np.hypot(gx,gz);im=np.stack([np.clip(H*7,0,255)]*3,-1);im[(p<.7)]*=[.7,1.2,.7];Image.fromarray(np.clip(im,0,255).astype('u1')).save('vu/coul.png');print(H.min(),H.max(),float(hauteur(0,12)),float(hauteur(0,-60)),float(hauteur(0,-120)),float(hauteur(0,88)))
