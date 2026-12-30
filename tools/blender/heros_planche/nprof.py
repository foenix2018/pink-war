# profil du modèle contre la planche neuve, échelle exacte ; inclinaison de la tête mesurée
import cv2,numpy as np
K=13.98/4.3487*.8473
n=cv2.imread('nv.png').astype(int);bg=np.median(n[20:60,560:600],(0,1));P=n[:,560:1190][:,::-1];mp=(np.abs(P-bg).max(-1)>24).astype(np.uint8)
b=cv2.imread('lp.png');b=b[:,:b.shape[1]//3];f0=b[5,5].astype(int);mb=(np.abs(b.astype(int)-f0).max(-1)>14)
from scipy.ndimage import distance_transform_edt as DT
xs=np.array([[np.argmax(mp[y]),y] for y in range(300,606,3)],float);c0=np.array([200.,450.])
g=np.zeros_like(mb);yy=np.arange(mb.shape[0]);fx=np.where(mb.any(1),mb.argmax(1),0);g[yy,fx]=1
for a,c in zip(yy[:-1],yy[1:]):
    if abs(fx[a]-fx[c])<200:g[a,min(fx[a],fx[c]):max(fx[a],fx[c])+1]=1
D=DT(~g)
def T(p,q):
    a=np.radians(p[2]);d=(q-c0)*K;return np.c_[d[:,0]*np.cos(a)-d[:,1]*np.sin(a)+p[0],d[:,0]*np.sin(a)+d[:,1]*np.cos(a)+p[1]]
def r(p):
    u=T(p,xs).round().astype(int);return D[u[:,1].clip(0,D.shape[0]-1),u[:,0].clip(0,D.shape[1]-1)]
best=min(((np.minimum(r((x,y,a)),60).mean(),x,y,a) for x in range(300,1100,20) for y in range(900,1700,20) for a in range(-16,17,4)))
for s in(8,3,1):
    best=min((np.minimum(r((best[1]+i*s,best[2]+j*s,best[3]+k*s*.25)),60).mean(),best[1]+i*s,best[2]+j*s,best[3]+k*s*.25) for i in range(-4,5) for j in range(-4,5) for k in range(-4,5))
p=best[1:];e=r(p)/K*.8473*.5703;print('inclinaison',p[2],'° ; écart mm moyen',e.mean().round(2),'max',e.max().round(1),'par hauteur',e[::8].round(1).tolist())
a=np.radians(p[2]);M=np.float32([[K*np.cos(a),-K*np.sin(a),0],[K*np.sin(a),K*np.cos(a),0]]);M[:,2]=np.array(p[:2])-M[:,:2]@c0
H,W=mp.shape;q=cv2.warpAffine(b,M,(W,H),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderValue=tuple(map(int,f0)));c,_=cv2.findContours(mp,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);o=q.copy();cv2.drawContours(o,[z for z in c if len(z)>200],-1,(0,220,255),1)
cv2.imwrite('b2.jpg',np.hstack([P.astype(np.uint8),q,o]),[1,92])
