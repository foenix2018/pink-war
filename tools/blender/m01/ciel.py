# ciel1.hdr : nuages après la pluie au petit matin, teinte mauve ; ciel.webp pour le jeu
import cv2,numpy as np,os
a=cv2.imread('hdr/kloppenheim_07_puresky.hdr',-1)[...,::-1].astype('f4');h,w=a.shape[:2];print(a.shape,a.max(),np.median(a,axis=(0,1)))
L=a.mean(2);i=np.unravel_index(cv2.GaussianBlur(L,(0,0),3).argmax(),L.shape);print('soleil px',i,'el',90-180*i[0]/h,'u',i[1]/w)
el=np.linspace(np.pi/2,-np.pi/2,h)[:,None,None]
g=np.clip(np.sin(el),0,1);t=np.array([1.08,.93,1.04])*(1-g)+np.array([.99,.93,1.09])*g   # mauve léger, plus rose à l'horizon
b=np.minimum(a,14)*t
ho=b[int(h*.485):int(h*.497)].mean(0,keepdims=True);k=np.arange(h)>=int(h*.497);b[k]=cv2.GaussianBlur(np.repeat(ho,3,0),(0,0),20)[1]*.55
m=b[:h//2].mean((0,1));print('moyenne',m);b/=m.mean()
cv2.imwrite('hdr/ciel1.hdr',b[...,::-1].astype('f4'));D='../../../dist/assets/m01/'
from PIL import Image
for W,s in((3072,''),(1536,'-m')):
    c=cv2.resize(b,(W,W//2),interpolation=cv2.INTER_AREA);v=np.clip(c/2.,0,1);v=np.where(v<=.0031308,v*12.92,1.055*v**(1/2.4)-.055);v=v+np.random.default_rng(1).uniform(-.5,.5,v.shape)/255;Image.fromarray((np.clip(v,0,1)*255+.5).astype('u1')).save(D+f'ciel{s}.webp',quality=86,method=6);print(s,os.path.getsize(D+f'ciel{s}.webp')//1024)
c=cv2.resize(b,(1600,800));Image.fromarray((np.clip(c/2.2,0,1)**(1/2.2)*255).astype('u1')).save('ciel-vue.jpg')
