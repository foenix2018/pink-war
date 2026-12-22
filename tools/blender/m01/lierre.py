# rameau.py : feuilles photographiées (ambientCG, CC0) montées en rameau → lierre.webp (RGBA)
import numpy as np,cv2;from PIL import Image
rg=np.random.default_rng(4);S=1024;C=np.zeros((S,S,4),'f4');fe=[]
for a,n in(('LeafSet023',(2,3)),):
    c=cv2.imread(f'tex/{a}/{a}_1K-JPG_Color.jpg')[...,::-1].astype('f4')/255;o=cv2.imread(f'tex/{a}/{a}_1K-JPG_Opacity.jpg',0).astype('f4')/255;W,H=1024//n[0],1024//n[1]
    for i in range(n[0]):
        for j in range(n[1]):
            q=np.dstack([c,o])[j*H:(j+1)*H,i*W:(i+1)*W];y,x=np.where(q[...,3]>.5);fe.append(q[y.min():y.max()+1,x.min():x.max()+1])
def pose(f,x,y,ang,L,g):
    h,w=f.shape[:2];s=L/h;M=cv2.getRotationMatrix2D((w/2,h),ang,s);M[:,2]+=(x-w/2,y-h);q=cv2.warpAffine(f*np.array([*g,1],'f4'),M,(S,S),flags=cv2.INTER_AREA);a=q[...,3:];C[...,:3]=C[...,:3]*(1-a)+q[...,:3]*a;C[...,3:]=np.maximum(C[...,3:],a)
def tige(p,q,e):
    m=np.zeros((S,S),'u1');cv2.line(m,tuple(int(v) for v in p),tuple(int(v) for v in q),255,e,cv2.LINE_AA);a=(m/255.)[...,None];C[...,:3]=C[...,:3]*(1-a)+np.array([.24,.17,.11])*a;C[...,3:]=np.maximum(C[...,3:],a)
for k in range(5):
    x0=512+rg.uniform(-60,60);tige((x0,1000),(x0+rg.uniform(-330,330),rg.uniform(60,420)),5)
L_=[]
for i in range(70):
    a=rg.uniform(0,6.283);r=np.sqrt(rg.random());x=512+r*np.cos(a)*400;y=540+r*np.sin(a)*400;L_.append((y,x,r))
for y,x,r in sorted(L_,reverse=True):
    pose(fe[rg.integers(len(fe))],x,y,rg.uniform(-60,60)+180,rg.uniform(120,205)*(1.1-.35*r),np.array([.50,.66,.42])*rg.uniform(.62,1.05)*np.array([rg.uniform(.9,1.2),1,1]))
a=C[...,3];c=C[...,:3]/np.maximum(a[...,None],1e-3);m=(a>.5).astype('u1');b=c.copy()
for k in range(6): bl=cv2.blur(b*(m[...,None]>0),(15,15))/np.maximum(cv2.blur((m>0).astype('f4'),(15,15)),1e-3)[...,None];b=np.where(m[...,None]>0,b,bl);m=cv2.dilate(m,np.ones((9,9)))
im=np.dstack([np.clip(b,0,1),np.clip(a,0,1)]);im=cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA);Image.fromarray((im*255).astype('u1'),'RGBA').save('../../../dist/assets/m01/lierre.webp',quality=86);Image.fromarray((np.where(im[...,3:]>.45,im[...,:3],.9)*255).astype('u1')).save('rameau.jpg');print('couverture',(im[...,3]>.45).mean())
