# Ciel d'orage magenta au-dessus de la mer : panorama HDR pour la cuisson, image développée pour le jeu
import sys;sys.path.insert(0,'.')
import numpy as np;from PIL import Image;from rgbe import lire;from scipy.ndimage import gaussian_filter1d as gf
from bruits import fbm
SOLEIL=np.array([-.80,.24,.30]);SOLEIL/=np.linalg.norm(SOLEIL)
def ecrit(f,a):
    m=a.max(2);e=np.where(m>1e-9,np.floor(np.log2(np.maximum(m,1e-9)))+1,0);q=np.where((m>1e-9)[...,None],a/np.exp2(e)[...,None]*256,0).clip(0,255);o=np.concatenate([q,np.where(m>1e-9,e+128,0)[...,None]],2).astype('u1')
    open(f,'wb').write(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n'%a.shape[:2]+o.tobytes())
a=lire('hdr/belfast_4k.hdr');h,w=a.shape[:2];u0=.5+37.6/360;u1=.5+np.arctan2(SOLEIL[2],SOLEIL[0])/(2*np.pi);a=np.roll(a,int(round((u1-u0)*w)),1);a=np.minimum(a,30).astype(float)
el=90-(np.arange(h)+.5)/h*180;az=((np.arange(w)+.5)/w-.5)*2*np.pi;E,A=np.meshgrid(np.radians(el),az,indexing='ij');D=np.stack([np.cos(E)*np.cos(A),np.sin(E),np.cos(E)*np.sin(A)],-1)
lum=a.mean(2,keepdims=True);fl=gf(gf(lum,w*.03,axis=1,mode='wrap'),h*.03,axis=0);nu=np.clip(lum/fl,.25,2.4)**2.1                     # dessin des nuages
S=lambda x,p,q:(lambda t:t*t*(3-2*t))(np.clip((x-p)/(q-p),0,1))
cit=np.array([55,150.,-318.]);cit/=np.linalg.norm(cit);gc=np.clip((D*np.array([cit[0],.12,cit[2]])/np.linalg.norm([cit[0],.12,cit[2]])).sum(-1),-1,1);gs=np.clip((D*SOLEIL).sum(-1),-1,1);e=np.degrees(E)
base=np.array([.040,.034,.058])*(1-S(e,0,50)*.45)[...,None]+np.array([.115,.050,.085])*np.exp(-np.maximum(e,0)/11)[...,None]      # nuit violette, horizon plus clair
base=base+np.array([.52,.055,.20])*(np.exp(-(1-gc)*5)*np.exp(-np.maximum(e-3,0)/22)*(.35+.9*np.clip(.5+1.3*fbm(A*2.2+4,E*7,5),0,1)))[...,None]*.40                                   # lueur d'ORDRE dans les nuages
base=base+np.array([1.0,.46,.28])*(np.exp(-(1-gs)*24)*.34+np.exp(-(1-gs)*160)*1.3)[...,None]                                       # dernière lumière
a=base*(.32+.80*nu);mer=np.array([.010,.017,.026]);hz=gf(a[int(h*.480):int(h*.497)].mean(0,keepdims=True),w*.02,axis=1,mode='wrap');k=np.clip(-e/7,0,1)[...,None];a=np.where(e[...,None]<0,hz*.75*(1-k)+(mer+hz*.10)*k,a)
print('moyenne',a[:h//2].mean((0,1)));ecrit('ile.hdr',a[::2,::2])
EXC=1.55;film=lambda x:np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1);srgb=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
c=srgb(film(a*EXC))*255+np.random.default_rng(3).normal(0,1.,(h,w))[...,None];im=Image.fromarray(np.clip(c,0,255).astype('u1'));O='/home/user/pink-war/dist/assets/m19-ile/';im.save(O+'ciel.webp',quality=86,method=6);im.resize((2048,1024),Image.LANCZOS).save(O+'ciel-m.webp',quality=86,method=6);im.resize((1400,700)).save('vu/ciel.jpg',quality=88)
