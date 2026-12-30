# écrit lt.png / lt-m.png / lgf.npy (repère de travail) et lq.png / lq.npy (3/4 retourné)
import cv2,numpy as np,lylu_tete as H
KU=.8473;AXn,EYn,ZXn=297.6,356.,1049.
I=cv2.imread('nv.png').astype('f');bg=np.median(I[20:60,560:600].reshape(-1,3),0);m=(np.abs(I-bg).max(-1)>24).astype('f')
X,Y=np.meshgrid(np.arange(1983),np.arange(793));yr=H.Wi(Y.ravel().clip(0,774)).reshape(Y.shape);sy=EYn+(yr-350.5)/KU
sx=np.where(X<661,AXn+(X-H.AXF)/KU,np.where(X<1322,ZXn-(X-802.5)/KU,-9))
sx=np.where((X<661)&(sx>585),-9,np.where((X>=661)&((sx<585)|(sx>1180)),-9,sx))
o=cv2.remap(I,sx.astype('f'),sy.astype('f'),cv2.INTER_LANCZOS4,borderValue=tuple(map(float,bg)));cv2.imwrite('lt.png',np.clip(o,0,255))
mm=cv2.GaussianBlur(cv2.remap(m,sx.astype('f'),sy.astype('f'),cv2.INTER_LINEAR),(0,0),1.2);cv2.imwrite('lt-m.png',((mm>.5)*255).astype(np.uint8))
f=np.load('nf.npy');g=f.copy();g[:,0]=H.AXF+(f[:,0]/2-AXn)*KU;g[:,1]=H.W(350.5+(f[:,1]/2-EYn)*KU);np.save('lgf.npy',g)
t=cv2.imread('nv.png')[:,1180:1774][:,::-1];cv2.imwrite('lq.png',cv2.resize(t,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC))
