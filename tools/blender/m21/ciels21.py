# deux ciels : nuit claire (étoiles, lune basse) et aube rose ; panorama HDR pour la cuisson, image pour le jeu
import sys;sys.path.insert(0,'.')
import numpy as np;from PIL import Image;from scipy.ndimage import gaussian_filter1d as gf,map_coordinates
from bruits import fbm
O='/home/user/pink-war/dist/assets/m21/';W,H=2048,1024
def ecrit(f,a):
    m=a.max(2);e=np.where(m>1e-9,np.floor(np.log2(np.maximum(m,1e-9)))+1,0);q=np.where((m>1e-9)[...,None],a/np.exp2(e)[...,None]*256,0).clip(0,255);o=np.concatenate([q,np.where(m>1e-9,e+128,0)[...,None]],2).astype('u1');open(f,'wb').write(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n'%a.shape[:2]+o.tobytes())
el=90-(np.arange(H)+.5)/H*180;az=((np.arange(W)+.5)/W-.5)*2*np.pi;E,A=np.meshgrid(np.radians(el),az,indexing='ij');D=np.stack([np.cos(E)*np.cos(A),np.sin(E),np.cos(E)*np.sin(A)],-1);e=np.degrees(E)
film=lambda x:np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1);srgb=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
def image(a,nom,ex):
    c=srgb(film(a*ex))*255+np.random.default_rng(3).normal(0,.9,(H,W))[...,None];im=Image.fromarray(np.clip(c,0,255).astype('u1'));im.save(O+nom+'.webp',quality=93,method=6);im.save(O+nom+'-m.webp',quality=86,method=6);im.resize((1000,500)).save(f'vu/{nom}.jpg',quality=88)
def nuit():
    L=np.array([.62,.27,-.74]);L/=np.linalg.norm(L);g=np.clip(D@L,-1,1);an=np.degrees(np.arccos(g))
    b=np.array([.017,.022,.036])*(1-.60*np.clip(e/70,0,1))[...,None]+np.array([.040,.036,.042])*np.exp(-np.maximum(e,0)/11)[...,None]+np.array([.10,.115,.145])*(np.exp(-an/15)*.42+np.exp(-an/4)*.8)[...,None]
    # voie lactée
    n=np.array([.55,.42,.72]);n/=np.linalg.norm(n);d=np.degrees(np.arcsin(np.clip(D@n,-1,1)));P=D*3.1;f=fbm(P[...,0]*2+P[...,1],P[...,2]*2-P[...,1],6);m=np.exp(-(d/10)**2)*(.55+.9*np.clip(.5+f,0,1))*np.clip(1-1.6*np.exp(-((d-1.5-6*f)/3.2)**2)*np.clip(.6+f,0,1),.15,1);b=b+np.array([.030,.029,.034])*(m*np.clip(e/14,0,1)*np.clip((an-12)/40,0,1))[...,None]
    r=np.random.default_rng(5);N=5200;v=r.normal(size=(N,3));v/=np.linalg.norm(v,axis=1)[:,None];v=v[v[:,1]>.03];mag=r.pareto(1.9,len(v))*.10+.05;t=r.uniform(0,1,len(v))
    X=((np.arctan2(v[:,2],v[:,0])/(2*np.pi)+.5)*W).astype(int)%W;Y=((.5-np.arcsin(v[:,1])/np.pi)*H).astype(int)
    # les étoiles et le disque de la lune sont dessinés par le jeu (points fins, m21-decor.js) : dans l'image ils feraient des carrés
    base=b.copy();dk=np.clip((.62-an)/.10,0,1);u=np.cross([0,1,0],L);u/=np.linalg.norm(u);w=np.cross(L,u);mx,my=np.degrees(D@u),np.degrees(D@w);cr=.80+.35*fbm(mx*1.7+3,my*1.7,4);pass
    k=np.clip(-e/5,0,1)[...,None];hz=gf(b[int(H*.485):int(H*.497)].mean(0,keepdims=True),W*.02,axis=1,mode='wrap');bas=lambda q:np.where(e[...,None]<0,hz*(1-k)+np.array([.030,.027,.028])*k,q)
    (ecrit('hdr/nuit21.hdr',np.maximum(bas(base),0)[::2,::2]) if '--hdr' in sys.argv else 0);image(np.maximum(bas(b),0),'ciel-nuit',2.0)
def aube():
    L=np.array([-.34,.0,.93]);L/=np.linalg.norm(L);a=np.load('hdr/qwantani_dawn_puresky_4k.npy').astype(float);h,w=a.shape[:2];print('aube',a.shape,a.max(),a[:h//2].mean((0,1)))
    lum=a[int(h*.44):int(h*.5)].mean((0,2));u=np.argmax(gf(lum,w*.01,mode='wrap'))/w;v=.5+np.arctan2(L[2],L[0])/(2*np.pi);a=np.roll(a,int(round((v-u)*w)),1);import cv2;a=cv2.resize(np.minimum(a,40).astype('f4'),(W,H),interpolation=cv2.INTER_AREA).astype(float)
    a=a/gf(gf(a.mean(2),W*.05,axis=1,mode='wrap'),H*.03,axis=0)[...,None];g=np.clip(D@L,-1,1);t=np.clip(e/62,0,1)[...,None]**.62;z=np.array([.105,.135,.235])*t+np.array([.40,.245,.27])*(1-t);pr=(np.exp(-(1-g)*3.2)*np.exp(-np.maximum(e,0)/15))[...,None];ar=(np.exp(-np.maximum(e-7,0)/7)*np.clip(-g*1.2,0,1))[...,None];nu=fbm(A*1.7+4+.25*fbm(A*5,e*.3,3),e*.26+.35*fbm(A*2,e*.12,3),6);vo=(np.clip(nu*1.5-.05,0,.8)*np.exp(-((e-15)/11)**2))[...,None];a=(z+np.array([1.05,.44,.20])*pr*.95+np.array([.16,.045,.06])*ar)*np.clip(a,.8,1.25)**.6;a=a*(1-.45*vo)+vo*(np.array([.30,.155,.19])+np.array([1.1,.42,.22])*pr*1.3)
    k=np.clip(-e/6,0,1)[...,None];hz=gf(a[int(H*.485):int(H*.497)].mean(0,keepdims=True),W*.02,axis=1,mode='wrap');a=np.where(e[...,None]<0,hz*.8*(1-k)+np.array([.10,.075,.065])*k,a);(ecrit('hdr/aube21.hdr',a[::2,::2]) if '--hdr' in sys.argv else 0);image(a,'ciel-aube',1.05)
nuit()
if '--nuit' not in sys.argv: aube()
