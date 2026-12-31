"""Vue de dessus ombrée du relief (contrôle)."""
import sys,numpy as np,cv2
W=sys.argv[1];M=np.load(W+'/massif.npz',allow_pickle=True);h=M['h'];n=h.shape[0]
gz,gx=np.gradient(h,2.);nn=np.dstack([-gx,np.ones_like(h),-gz]);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
s=np.array([-.55,.6,-.58]);l=np.clip(nn@s,0,1)*.8+.2;p=np.hypot(gx,gz);c=np.dstack([70+0*h,120+0*h,90+0*h]);c[p>.62]=(120,130,140);c[h>190]=(225,220,215);c[M['eP']<3.4]=(90,170,225);c[(M['q']<1)&(h<M['lac'][2])]=(170,110,50);c[M['eR']<2.2]=(190,130,50);c[M['interieur']]=(200,80,200)
I=np.clip(c*l[...,None],0,255).astype('u1');I=cv2.resize(I,(1280,1280),interpolation=1);f=lambda x,z:(int(x+640),int(z+720))
for lv in range(-40,300,20):
    k,_=cv2.findContours((cv2.resize(h,(1280,1280))>lv).astype('u1'),0,2);cv2.drawContours(I,k,-1,(40,60,60),1)
for a in M['aires']:cv2.circle(I,f(a[1],a[2]),int(a[4]),(0,0,255),2);cv2.putText(I,f'{a[0]} {a[3]:.0f}',f(a[1]+18,a[2]),0,.5,(255,255,255),1)
cv2.imwrite(W+'/b.jpg',I)
