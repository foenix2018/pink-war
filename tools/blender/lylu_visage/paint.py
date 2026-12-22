import numpy as np,cv2
from scipy.spatial.transform import Rotation as Rot
from scipy.interpolate import RBFInterpolator
B=np.load('bake.npz');R_=np.load('raster.npz');A,mask,Aa,ma=(R_[k] for k in('A','mask','Aa','ma'));Z=2048
ref=np.load('ref-face.npy');I=cv2.imread('ref-face.png').astype(np.float32);H,W=I.shape[:2];lm=ref[:,:2]
def poly(ids,grow=0):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[cv2.convexHull(lm[ids].astype(np.int32))],255)
    if grow>0:m=cv2.dilate(m,cv2.getStructuringElement(2,(2*grow+1,)*2))
    if grow<0:m=cv2.erode(m,cv2.getStructuringElement(2,(1-2*grow,)*2))
    return m
EYEL=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246];EYER=[263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]
BRL=[70,63,105,66,107,55,65,52,53,46];BRR=[300,293,334,296,336,285,295,282,283,276]
LIPS=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185];OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
brow=poly(BRL,16)|poly(BRR,16);eye=poly(EYEL,0)|poly(EYER,0);eyz=poly(EYEL,26)|poly(EYER,26);lips=poly(LIPS,6)
face=np.zeros((H,W),np.uint8);cv2.fillPoly(face,[lm[OVAL].astype(np.int32)],255)
g=cv2.GaussianBlur(I,(0,0),1.2);lum=g@[.114,.587,.299]
# mèches devant la peau : plus sombres que leur voisinage, hors sourcils, yeux, narines, lèvres
med=cv2.medianBlur(np.clip(lum,0,255).astype(np.uint8),81).astype(np.float32)
hair=((lum<med*.86)&(brow==0)&(eyz==0)&(lips==0)).astype(np.uint8)*255;hair[620:]=0
yy,xx=np.mgrid[:H,:W]
dense=((lum<72)&(yy<700)&(brow==0)&(eyz==0)).astype(np.uint8)*255;dense=cv2.morphologyEx(dense,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8));dense=cv2.dilate(dense,np.ones((9,9),np.uint8))
hair=cv2.dilate(hair,np.ones((7,7),np.uint8));J=cv2.inpaint(np.clip(I,0,255).astype(np.uint8),hair&face,9,cv2.INPAINT_TELEA).astype(np.float32)
# ouverture des yeux : remplacée par la couleur du bord de paupière
J=cv2.inpaint(np.clip(J,0,255).astype(np.uint8),cv2.erode(eye,np.ones((3,3),np.uint8)),5,cv2.INPAINT_TELEA).astype(np.float32)
# correction de lumière : basse fréquence de la peau seule ramenée à une teinte unique
lin=lambda x:(np.clip(x,0,255)/255)**2.2;enc=lambda x:np.clip(x,0,1)**(1/2.2)*255
L=lin(J);ok=((face>0)&(brow==0)&(eyz==0)&(lips==0)&(dense==0)&(hair==0)).astype(np.float32)
nos=np.zeros((H,W),np.uint8);cv2.circle(nos,tuple(lm[2].astype(int)),70,255,-1);cv2.ellipse(nos,(int(lm[2][0]),int(lm[2][1])-10),(95,45),-4,0,360,255,-1);ok[nos>0]=0
def low(s):
    w=cv2.GaussianBlur(ok,(0,0),s)+1e-4;return cv2.GaussianBlur(L*ok[...,None],(0,0),s)/w[...,None]
T=np.median(L[(ok>0)&(xx>760)&(xx<940)&(yy>640)&(yy<900)],0);print('teinte de peau (BGR sRGB)',enc(T).round())
T=lin(np.array([108.,146,197]))   # peau claire et chaude du portrait, lumière neutre
F=.55*low(34)+.45*low(80);D=L*(T/np.maximum(F,.004))**np.array([.95,.9,.88]);D=np.clip(D,0,T*1.7)
zc_=np.zeros((H,W),np.uint8);cv2.ellipse(zc_,(int(lm[18][0]),int((lm[17][1]+lm[200][1])/2)),(105,int((lm[200][1]-lm[17][1])/2)-2),-5,0,360,255,-1);zc_[lips>0]=0
zf=cv2.GaussianBlur(zc_.astype(np.float32)/255,(0,0),6)[...,None];ww=(zc_>0).astype(np.float32);lo_=cv2.GaussianBlur(D*ww[...,None],(0,0),13)/(cv2.GaussianBlur(ww,(0,0),13)[...,None]+1e-3)
D=D*(1-zf)+D*(T/np.maximum(lo_,.01))**.8*zf
fz=cv2.GaussianBlur(((yy<600)&(brow==0)&(eyz==0)&(face>0)).astype(np.float32),(0,0),7)[...,None];sm_=enc(D).astype(np.uint8);sm_=cv2.medianBlur(sm_,31);sm_=cv2.GaussianBlur(sm_,(0,0),5);D=D*(1-fz)+lin(sm_.astype(np.float32))*fz
cv2.imwrite('delit.png',enc(D));cv2.imwrite('masks.png',np.dstack([hair,dense,(ok*255).astype(np.uint8)]))
# alignement fin : repères du modèle rendu -> repères de la planche
M=B['M'][:468,:2]*2;_,u=np.unique(M.round(1),axis=0,return_index=True)
gx,gy=np.meshgrid(np.arange(-200,W+201,20.),np.arange(-200,H+201,20.));bord=np.array([(x,y) for x in(-200,W/2,W+200) for y in(-200,H/2,H+200) if (x,y)!=(W/2,H/2)])
SE=B['SE'];IN=[13,14,78,191,80,81,82,312,311,310,415,308,95,88,178,87,317,402,318,324]+[38,41,42,183,268,271,272,407,72,73,74,184,302,303,304,408,15,16,86,85,316,315,89,179,180,90,96,77,319,403,404,320,325,307,62,76,292,306]
u=np.setdiff1d(u,IN);up=lm[[78,191,80,81,82,13,312,311,310,415,308]];dn=lm[[78,95,88,178,87,14,317,402,318,324,308]];sm=(up+dn)/2
sf=np.linalg.norm((sm-lm[61])@((lm[291]-lm[61])[:,None]),axis=1)/np.sum((lm[291]-lm[61])**2)
S2=np.c_[SE[:,1],SE[:,2]]*2;tgt=lm[61]+SE[:,:1]*(lm[291]-lm[61]);tgt[:,0]=np.interp(SE[:,0],sf,sm[:,0]);tgt[:,1]=np.interp(SE[:,0],sf,sm[:,1])
S3=np.r_[S2,S2+[0,3.],S2-[0,3.]];tg=np.r_[tgt,tgt+[0,3.],tgt-[0,3.]]
rb=RBFInterpolator(np.r_[M[u],bord,S3],np.r_[(lm[:468]-M)[u],bord*0,tg-S3],kernel='thin_plate_spline',smoothing=40)
wf=rb(np.c_[gx.ravel(),gy.ravel()]).reshape(*gx.shape,2).astype(np.float32)
p=B['p'];C=B['C'];Rm=Rot.from_rotvec(p[:3]).as_matrix()@np.array([[1,0,0],[0,0,-1],[0,1,0]],float);C0=np.array([0,-.10,1.68]);FF=85/36*W
def project(X,N,vis):
    Y=(X-C0)@Rm.T+p[3:];u=FF*Y[...,0]/Y[...,2]+W/2;v=FF*Y[...,1]/Y[...,2]+H/2
    d=cv2.remap(wf,((u+200)/20).astype(np.float32),((v+200)/20).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);u=u+d[...,0];v=v+d[...,1]
    c=cv2.remap(D.astype(np.float32),u.astype(np.float32),v.astype(np.float32),cv2.INTER_CUBIC)
    good=np.clip((xx-430-np.clip(yy-740,0,60)*1.6)/70,0,1).astype(np.float32)*cv2.GaussianBlur(cv2.erode(cv2.bitwise_and(cv2.erode(face,np.ones((15,15),np.uint8)),255-dense),np.ones((9,9),np.uint8)).astype(np.float32)/255,(0,0),11)
    w=cv2.remap(good,u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR)
    e=C-X;e/=np.linalg.norm(e,axis=-1,keepdims=True);n=N/np.maximum(np.linalg.norm(N,axis=-1,keepdims=True),1e-6)
    s=np.clip(((n*e).sum(-1)-.22)/.35,0,1);return c,w*s*s*(3-2*s)*np.clip(vis,0,1)
X=A[...,:3].astype(float);N=A[...,3:6].astype(float);vis=A[...,6]
c1,w1=project(X,N,vis);mir=np.array([-1,1,1.]);c2,w2=project(X*mir,N*mir,vis)
k=np.clip(.5+X[...,0]/.016,0,1)[...,None]      # chaque moitié garde son côté ; le côté masqué par les cheveux prend l'autre
own=w1[...,None];oth=w2[...,None]*(1-w1[...,None])*.98
w=own+oth;col=(c1*own+c2*oth)/np.maximum(w,1e-4)
S=cv2.imread('tex-skin_young_asian_male.png').astype(np.float32);s0=S.shape[0]
def samp(uv): return lin(cv2.remap(S,(uv[...,0]*s0-.5).astype(np.float32),((1-uv[...,1])*s0-.5).astype(np.float32),cv2.INTER_CUBIC))
b=samp(A[...,7:9]);zc=(X[...,2]>1.60)&(X[...,2]<1.66)&(np.abs(X[...,0])>.03)&(X[...,1]<-.08)&mask;mean=np.median(b[zc],0);print('base',enc(mean).round())
b=b*(T/mean);flat=T*np.clip((b/T).mean(-1,keepdims=True),.55,1.25);b=.45*b+.55*flat
# cuir chevelu : assombri sous les cheveux
sc=np.clip((X[...,2]-1.735)/.02,0,1);sc=np.maximum(sc,np.clip((X[...,1]+.03)/.02,0,1)*np.clip((X[...,2]-1.665)/.02,0,1))*np.clip((X[...,1]+.128+np.clip(1.79-X[...,2],0,1)*.1)/.02,0,1)
b=b*(1-sc[...,None])+lin(np.array([30.,30,34]))*sc[...,None]
out=b*(1-w)+col*w
ba=samp(Aa[...,:2]);am=np.median(ba[ma],0);ba=ba*(T/am)**.85
full=np.where(mask[...,None],out,np.where(ma[...,None],ba,0));allm=(mask|ma)
# grain de peau
rng=np.random.default_rng(3);nz=cv2.GaussianBlur(rng.normal(size=(Z,Z)).astype(np.float32),(0,0),1.1);nz/=nz.std();full=full*(1+.022*nz[...,None])
img=enc(full).astype(np.uint8);miss=(~allm).astype(np.uint8)
# débord autour des îlots
idx=cv2.distanceTransformWithLabels(miss,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1];ys,xs=np.where(allm);lab=np.zeros(idx.max()+1,int);lab[idx[ys,xs]]=np.arange(len(ys));img=np.where(allm[...,None],img,img[ys[lab[idx]],xs[lab[idx]]])
cv2.imwrite('skin2.png',img);cv2.imwrite('w.png',(w[...,0]*255).astype(np.uint8))

# rugosité recalée sur le nouvel atlas, lèvres un peu plus lisses ; relief fin tiré du grain de la planche et de pores
Q=cv2.imread('tex-skin_roughness.png').astype(np.float32);q0=Q.shape[0]
sq=lambda uv:cv2.remap(Q,(uv[...,0]*q0-.5).astype(np.float32),((1-uv[...,1])*q0-.5).astype(np.float32),cv2.INTER_LINEAR)
rg=np.where(mask[...,None],sq(A[...,7:9]),np.where(ma[...,None],sq(Aa[...,:2]),150));print('rugosité',np.median(rg[mask],0))
lab=cv2.cvtColor(img,cv2.COLOR_BGR2LAB).astype(np.float32);lipm=cv2.GaussianBlur(np.clip((lab[...,1]-148)/10,0,1)*mask,(0,0),4);rg[...,1]*=1-.28*lipm
cv2.imwrite('rough2.jpg',cv2.resize(np.clip(rg,0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA),[1,90])
h=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY).astype(np.float32);hp=np.clip(cv2.GaussianBlur(h,(0,0),1.2)-cv2.GaussianBlur(h,(0,0),7),-14,14)
pore=cv2.GaussianBlur(rng.normal(size=(Z,Z)).astype(np.float32),(0,0),2.0);pore=-np.maximum(pore/pore.std()-.6,0);fw=cv2.GaussianBlur((w[...,0]*mask).astype(np.float32),(0,0),9);hh=(hp*.13*(.25+.75*fw)+pore*(.05+.30*fw))*allm;hh=cv2.GaussianBlur(hh,(0,0),.8)
dx=cv2.Sobel(hh,cv2.CV_32F,1,0)/8;dy=cv2.Sobel(hh,cv2.CV_32F,0,1)/8;nn=np.dstack([np.ones_like(dx),dy*.9,-dx*.9]);nn/=np.linalg.norm(nn,axis=-1,keepdims=True);cv2.imwrite('norm2.jpg',cv2.resize(((nn*.5+.5)*255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA),[1,90])
cv2.imwrite('skin2.jpg',img,[1,92])
E=cv2.imread('tex-eyes_brown.png').astype(np.float32);R=E[...,2]-E[...,0];L_=E.mean(-1)
for cx,cy in ((1354/3*0+ (1354-1000)/500*1024,150/500*1024),((1146-1000)/500*1024,354/500*1024)):
    y,x=np.mgrid[:1024,:1024];d=np.hypot(x-cx,y-cy)/118.;w=np.clip((1.06-d)/.06,0,1)[...,None]
    det=np.clip(L_/np.maximum(cv2.GaussianBlur(L_,(0,0),14),1),.6,1.7);ir=np.array([34.,52,78])*(det**1.3)[...,None]*(1.25-.75*np.clip((d-.62)/.38,0,1))[...,None];ir=np.where(d[...,None]<.40,np.array([9.,9,11]),ir)
    E=E*(1-w)+ir*w
wh=(1-np.exp(-((L_/140)**4)))[...,None];cv2.imwrite('eyes2.png',np.clip(E*np.array([.93,.95,.97]),0,255).astype(np.uint8))
cv2.imwrite('eyes2.jpg',cv2.resize(cv2.imread('eyes2.png'),(512,512),interpolation=cv2.INTER_AREA),[1,93])
