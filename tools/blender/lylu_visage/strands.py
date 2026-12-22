# Texture de mèches : 4 touffes (racine en haut, pointes en bas), couleur + alpha
import numpy as np,cv2
rng=np.random.default_rng(11);S=3;TW,TH=256,1024;out=[]
for k in range(4):
    W,H=TW*S,TH*S//2;col=np.zeros((H,W,3),np.float32);al=np.zeros((H,W),np.float32)
    n=[150,120,95,60][k];spread=[.44,.42,.40,.36][k];order=rng.permutation(n)
    sub=rng.integers(3,6);cen=np.sort(rng.uniform(-.26,.26,sub));clen=rng.uniform(.80,.985,sub)
    for i in order:
        r=rng.uniform(-spread,spread);c=np.argmin(abs(cen-r+rng.normal(0,.05)));L=clen[c]*rng.uniform(.72,1.0);t=np.linspace(0,1,40)
        x=r*(1-t**1.7*.80)+cen[c]*(t**1.7)*.80+.035*np.sin(t*rng.uniform(2,5)+rng.uniform(0,6))*t+rng.normal(0,.012)*t**2*3
        px=np.c_[(x+.5)*W,t*L*H];b=rng.gamma(3.,.36)*(0.75+.5*(i/n));base=np.array([23,21,25.])*b**1.3+rng.normal(0,2,3)
        for a in range(39):
            th=max(1,int(round(S*(1.9-1.3*t[a])*rng.uniform(.9,1.2))));p,q=px[a],px[a+1];sh=1+.55*np.exp(-((t[a]-.38)/.16)**2)-.45*np.exp(-(t[a]/.12)**2)
            cv2.line(col,tuple(np.int32(p*8)),tuple(np.int32(q*8)),tuple(float(v) for v in base*sh),th,cv2.LINE_AA,3);cv2.line(al,tuple(np.int32(p*8)),tuple(np.int32(q*8)),1.,th,cv2.LINE_AA,3)
    # fond dense à la racine
    t=np.linspace(0,1,H)[:,None];u=np.abs(np.linspace(-.5,.5,W))[None];f=np.clip((spread*.86-u-.30*t+.035*np.sin(np.arange(W)*.13)[None]*t*4)/.10,0,1)*np.clip((.34-t)/.20,0,1)
    m=np.clip(al,0,1)[...,None];col=np.where(m>0,col,np.array([16,14,16.]));al=np.maximum(al,f)
    # couleur propagée hors alpha pour éviter les liserés
    w=cv2.GaussianBlur(m[...,0],(0,0),9)+1e-3;bl=cv2.GaussianBlur(col*m,(0,0),9)/w[...,None];col=col*m+bl*(1-m)*(al>0)[...,None]+np.array([20,18,21.])*(1-m)*(al<=0)[...,None]
    im=np.dstack([col,al*255]);out.append(cv2.resize(im,(TW,TH//2),interpolation=cv2.INTER_AREA))
A=np.concatenate(out,1);cv2.imwrite('hair2.png',np.clip(A,0,255).astype(np.uint8));bg=np.full((*A.shape[:2],3),120.);a=A[...,3:]/255;cv2.imwrite('hair2-v.png',A[...,:3]*a*2.2+bg*(1-a))
