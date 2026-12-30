# 1) caméra seule : points sûrs ; 2) profondeur des repères, caméra fixée
import numpy as np,cv2,sys,importlib
from scipy.optimize import least_squares
sys.path.insert(0,'.');H=importlib.import_module('ghju_tete');PROJ=H.PROJ
q=np.load('q.npy')[:,:2];f=np.load('gf.npy');F=np.c_[f[:,0]-H.AXF,f[:,1]];C0=np.array([0,400,880.])
ix_=float(np.abs(F[[468,473],0]).mean());iy=float(F[[468,473],1].mean())
P3=[(ix_,iy,H.OZ+7),(-ix_,iy,H.OZ+7)];P2=[q[473] if q[473,0]>q[468,0] else q[468],q[468] if q[473,0]>q[468,0] else q[473]];W=[2,2]
for i in(1,4,168,6,197,152,0,17,200,199,151,9):P3.append((0,F[i,1],H.profil(F[i,1])));P2.append(q[i]);W.append(9)
for a,b,w in(((136,326,999),(790,435),7),((139,354,1027),(820,482),7),((118,413,975),(752,580),7),((0,122,1062),(752,128),9)):P3.append(a);P2.append(b);W.append(w)
P3=np.array(P3,float);P2=np.array(P2,float);W=np.array(W,float)
I=cv2.imread('q.png').astype('f');msk=(I.max(-1)>62)&(I[...,2]-I[...,0]>8);LI=np.arange(300,735,18);CT=np.array([np.argmax(np.convolve(msk[y],np.ones(6),'valid')>=6) for y in LI],float);print('contour',CT.astype(int).tolist())
MX=np.load('ghju-tete.npz')['Skin|x'];MX=MX[(MX[:,2]<965)&(MX[:,0]<0)]
def contour(p):
    u=PROJ(p,C0,MX);return np.array([u[np.abs(u[:,1]-y)<9,0].min(initial=2000) for y in LI])
r=lambda p:np.concatenate([(contour(p)-CT)/7,((PROJ(p,C0,P3)-P2)/W[:,None]).ravel(),[p[6]/.4]])
v=least_squares(r,[.65,0,0,1.5,560,520,.1],loss='soft_l1',bounds=([-2,-1,-1,.5,-2000,-2000,0],[2,1,1,4,3000,3000,2]));p=v.x
print('caméra',p.round(3),'lacet',np.degrees(p[0]).round(1));print('contour écart',(contour(p)-CT).astype(int).tolist());print((PROJ(p,C0,P3)-P2).round(0).astype(int).tolist())
FS=F[:468];sym=np.argmin(((FS[:,None]*[-1,1]-FS[None])**2).sum(-1),1);FS=(FS+FS[sym]*[-1,1])/2;ix=np.where(FS[:,0]>-6)[0]
z=np.full(468,np.nan);e=np.zeros(468);zz=np.arange(740,1060,1.)
for i in ix:
    u=PROJ(p,C0,np.c_[np.full(len(zz),FS[i,0]),np.full(len(zz),FS[i,1]),zz]);d=np.hypot(u[:,0]-q[i,0],.35*(u[:,1]-q[i,1]));k=d.argmin();z[i]=zz[k];e[i]=np.abs(u[k,1]-q[i,1])/p[3]
MID=[10,151,9,8,168,6,197,195,5,4,1,2,164,0,17,18,200,199,175,152]
print('milieu z-profil',[int(z[i]-H.profil(FS[i,1])) for i in MID]);print({i:int(z[i]) for i in(263,359,446,340,280,352,411,454,361,288,397,365,379,378,400)},'oval')
z=np.where(np.isnan(z),z[sym],z);np.savez('ghju-3q.npz',cam=p,C0=C0,z=z,ok=~np.isnan(z)&(e<9)&(z>745)&(z<1050),e=e)
