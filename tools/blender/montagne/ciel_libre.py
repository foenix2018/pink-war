"""Ciel du massif : le ciel et la ville de vallee/monts.py, sans montagnes peintes (elles sont maintenant dans le décor).
Sous l'horizon : brume qui prolonge la teinte du lointain, sur laquelle le relief se fond.   python ciel_libre.py <belfast_4k.hdr> <travail>"""
import sys,os,re,shutil,numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter1d as gf
ICI=Path(__file__).resolve().parent;D=ICI.parents[2]/'dist/assets/montagne';T=Path(sys.argv[2]);W=4096
def lire(f):
    b=open(f,'rb').read();i=b.index(b'\n\n')+2;j=b.index(b'\n',i);h,w=[int(x) for x in re.findall(rb'\d+',b[i:j])];p=j+1;o=np.empty((h,w,4),'u1')
    for y in range(h):
        p+=4
        for c in range(4):
            x=0
            while x<w:
                n=b[p]
                if n>128:o[y,x:x+n-128,c]=b[p+1];x+=n-128;p+=2
                else:o[y,x:x+n,c]=np.frombuffer(b,'u1',n,p+1);x+=n;p+=n+1
    return o[...,:3]*np.exp2(o[...,3:].astype(float)-136)
s=(ICI.parent/'vallee/monts.py').read_text().split('\n');i0=next(i for i,l in enumerate(s) if l.startswith("a=lire("));i1=next(i for i,l in enumerate(s) if l.startswith('a=a*(1-VM)+v*VM'))
SOLEIL=np.array([-.43,.20,.88]);SOLEIL/=np.linalg.norm(SOLEIL)
corps='\n'.join(s[i0:i1]).replace("'hdr/belfast_4k.hdr'",repr(sys.argv[1]));exec(corps)
VM=VM*(1-S_(PY,.80,.985))[...,None]**1.
k_=(S_(PX,.70,.88)*(1-S_(PX,1.18,1.45))*S_(el[:,0,0],5,11)[:,None]*(1-S_(el[:,0,0],30,48))[:,None])[...,None]*.85;a=a*(1-k_)+gf(gf(a,w*.034,axis=1,mode='wrap'),h*.012,axis=0)*k_      # la nappe de nuages finit en voile, pas en bord net
VM=np.minimum(VM,S_(gf(VM,w*.022,axis=1,mode='wrap'),.12,.97))      # le bord des nuages de la ville se fond dans le ciel
a=a*(1-VM)+v*VM
el=90-(np.arange(h)+.5)/h*180;az=(np.arange(w)+.5)/w*360-180
# lointain : bande de brume à l'horizon, sauf devant la ville ; puis sol noyé
hor=gf(a[int(h*.462):int(h*.494)].mean(0,keepdims=True),w*.06,axis=1,mode='wrap');kv=np.exp(-((az-108)/66)**4)[None,:,None];teinte=np.array([.95,.78,1.05]);hor=hor*.55+hor.mean()*teinte*.45;hor=hor*(1-kv)+np.median(hor,axis=1,keepdims=True)*np.array([.80,.90,1.05])*.62*kv
b=np.exp(-np.clip(el,0,90)/4.2)[:,None,None]*.62*(1-VM);a=a*(1-b)+hor*b
sous=np.clip(-el/1.2,0,1)[:,None,None]*(1-VM);loin=hor*(.30+.70*np.exp(-np.clip(-el,0,90)/7.)[:,None,None]);a=a*(1-sous)+loin*sous
def film(x):x=np.clip(x,0,None);return np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1)
def srgb(x):return np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
c=srgb(film(a*EXC*np.array([1.05,.97,.98])))*255+np.random.default_rng(3).normal(0,.9,a.shape[:2])[...,None]
im=Image.fromarray(np.clip(c,0,255).astype('u1'));im.save(D/'ciel.webp',quality=88,method=6);im.resize((1200,600)).save(T/'ciel.jpg');print(im.size,os.path.getsize(D/'ciel.webp')//1024,'Ko')
