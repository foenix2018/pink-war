"""Couleur, lumière et matières du massif, 1024 × 1024 (1,25 m) : soleil couchant avec pénombre, ombre de la forêt, part de ciel.
    python lumiere.py <relief.so> <travail>  →  carte.npz (couleur éclairée, poids), arbres.npz"""
import sys,ctypes,time,numpy as np
from pathlib import Path
from scipy.ndimage import gaussian_filter as G,map_coordinates,zoom
T0=time.time();log=lambda *a:print('%5.1fs'%(time.time()-T0),*a,flush=True)
C=ctypes.CDLL(sys.argv[1]);W=Path(sys.argv[2]);fp=ctypes.POINTER(ctypes.c_float);F=lambda a:a.ctypes.data_as(fp);M=np.load(W/'massif.npz',allow_pickle=True)
C.soleil.argtypes=[fp,fp,fp,ctypes.c_int,ctypes.c_float,fp,ctypes.c_float,fp];C.ciel.argtypes=[fp,ctypes.c_int,ctypes.c_float,fp]
n=1024;pas=1280/n;c=(np.arange(n)+.5)*pas;X,Z=np.meshgrid(c-640,c-720);ij=[(Z+720)/2,(X+640)/2];E=lambda k,o=1:map_coordinates(M[k].astype(float),ij,order=o,mode='nearest').astype('f4')
S_=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def bruit(f,o,s,m=0):
    x=np.ascontiguousarray(X*f,'f4');z=np.ascontiguousarray(Z*f,'f4');r=np.empty_like(x);C.bruit(F(x),F(z),F(r),x.size,o,s,m);return r.astype(float)
h=E('h',1);eP,eR,q,dc,banc=[E(k) for k in('eP','eR','q','dc','banc')];LX,LZ,LY=M['lac'];h2=h+(bruit(.35,3,5)*.35)*S_(eP,3,6)
gz,gx=np.gradient(h2.astype(float),pas);pente=np.hypot(gx,gz);nn=np.dstack([-gx,np.ones_like(h),-gz]);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
from riviere import axe as RZ_,niveau as RY_,DEMI as RD_
eV=E('eV');RY=RY_(X);fleuve=(eV<RD_+12)&(h<RY+.05);LYe=np.where(fleuve,RY,LY)                       # rivière
eau=((q<1.3)&(h<LY+.05))|fleuve;rive=np.where(q<1.5,np.clip((h-LY)/2.2,0,1),1)
aire=np.minimum.reduce([np.hypot(X-a[1],Z-a[2])-a[4] for a in M['aires']])
# carrefours dégagés : on y fait demi-tour en 4×4
BOUTS=[q[:2] for p in M['pistes'] for q in (p[0],p[-1]) if abs(float(q[1]))>100];carrefour=np.minimum.reduce([np.hypot(X-float(a),Z-float(b)) for a,b in BOUTS])
# ---- matières
roc=S_(pente+bruit(.05,3,31)*.35+bruit(.23,2,33)*.16,.66,.98);neige=S_(h+bruit(.02,4,41)*46+22*nn[...,2]*-1,196,236)*S_(1.55-pente,0,.55)
grav=np.maximum.reduce([1-S_(eP+bruit(.3,2,9)*1.3,3.1,4.6),(1-S_(rive,.25,.95))*(q<1.5),1-S_(eR,2.,5.)*1.,.75*(1-S_(aire+bruit(.2,2,3)*2,-4,1)),.55*S_(pente,.48,.62)*S_(bruit(.09,3,15),.02,.4)]);grav=grav*(1-roc*.8*(eP>5));grav=np.maximum(grav,1-S_(eV+bruit(.06,3,27)*7+bruit(.3,2,28)*2,RD_+5,RD_+14));roc=roc*S_(eV,RD_+2,RD_+9)
# ---- forêt : densité par versant ; ni sur la piste, ni sur l'eau, ni au-dessus de 190 m
den=S_(bruit(.0075,4,55)+.32,.05,.42)*(1-S_(pente,.62,.92))*(1-S_(h+bruit(.013,3,19)*40,150,196))*S_(eP,5.2,11)*S_(eR,3.5,8)*S_(aire,1,9)*S_(carrefour,14,21)*S_(q,1.12,1.5)*S_(eV+bruit(.03,3,29)*8,RD_+9,RD_+24)*np.where((Z<12)&((Z<-14)|(np.abs(X)>44)),S_(dc,1.5,6),S_(dc,3,16))
den*=np.where(Z>RZ_(X),.45,1)*(1-.95*S_(Z,262+.30*np.abs(X+10),312+.30*np.abs(X+10))*(1-S_(np.abs(X+10)+bruit(.02,3,91)*40,150,215))*(Z<RZ_(X)));      # prairie : du refuge, on voit la rivière
rng=np.random.default_rng(12);A=[]
R=2.35;case={};essais=int(2.6e5);px=rng.uniform(-634,634,essais);pz=rng.uniform(-714,556,essais);d_=map_coordinates(den,[(pz+720)/pas-.5,(px+640)/pas-.5],order=1,mode='nearest');lis=map_coordinates(bruit(.03,3,81),[(pz+720)/pas-.5,(px+640)/pas-.5],order=1,mode='nearest')
for x,z,d,l in zip(px,pz,d_,lis):
    if rng.random()>d**1.2 or d<.06:continue
    r=R*(1.75-.95*d)*(1.15+.4*max(-l,0));i,j=int((x+640)//4),int((z+720)//4);ok=True
    for a in range(-1,2):
        for b in range(-1,2):
            for (u,v,w) in case.get((i+a,j+b),()):
                if (u-x)**2+(v-z)**2<(r+w)**2*.5:ok=False;break
    if ok:case.setdefault((i,j),[]).append((x,z,r));A.append((x,z,d,l))
A=np.array(A);log('arbres',len(A))
ha=map_coordinates(M['h'].astype(float),[(A[:,1]+720)/2,(A[:,0]+640)/2],order=1);alt=np.clip((ha-60)/140,0,1);t=np.clip(rng.normal(0,1,len(A)),-1.6,1.8)
H=(15.5-6.5*alt)*(1+.20*t)*(.62+.38*S_(A[:,2],.1,.6));esp=np.where(rng.random(len(A))<.035,3,np.where(H<8.2,2,rng.integers(0,2,len(A))));H=np.where(esp==3,H*.8,H);H=np.where(rng.random(len(A))<.10,rng.uniform(2.2,5,len(A)),H);esp=np.where(H<6.5,2,esp)
# ---- couvert : hauteur et opacité pour l'ombre portée
cv=np.zeros((n,n),'f4');op=np.zeros((n,n),'f4')
for (x,z,_,_),y,e in zip(A,H,esp):
    if e==3:continue
    i,j=(x+640)/pas-.5,(z+720)/pas-.5;r=max(1.1,y*.17)/pas;a0,a1,b0,b1=int(max(0,i-r)),int(min(n-1,i+r+1)),int(max(0,j-r)),int(min(n-1,j+r+1));yy,xx=np.mgrid[b0:b1+1,a0:a1+1];k=np.clip(1-np.hypot(xx-i,yy-j)/(r+.3),0,1);cv[b0:b1+1,a0:a1+1]=np.maximum(cv[b0:b1+1,a0:a1+1],y*np.minimum(1,k*1.5));op[b0:b1+1,a0:a1+1]=np.maximum(op[b0:b1+1,a0:a1+1],k)
SOL=np.array([-.43,.26,.88],'f4');SOL/=np.linalg.norm(SOL)
hh=h2.astype('f4').copy();o=np.empty_like(hh);op=op.copy();C.soleil(F(hh),F(cv),F(op),n,pas,F(SOL),.35,F(o));vis=o.copy();C.soleil(F(hh),None,None,n,pas,F(SOL),9.,F(o));cime=o.copy();cl=np.empty_like(hh);C.ciel(F(hh),n,pas,F(cl));log('lumière')
f=G(cv>0,0) if 0 else G((cv>1.5).astype(float),2.2);ndl=np.clip(nn@SOL,0,1)
SOLEIL=np.array([1.,.56,.38])*2.55;CIEL=np.array([.40,.37,.56])*.86;REB=np.array([.30,.17,.12])*.55
L=(vis*ndl)[...,None]*SOLEIL+(cl*(1-.55*f)*(.72+.28*nn[...,1]))[...,None]*CIEL+((1-nn[...,1])*.7+.12)[...,None]*REB*(.4+.6*cl[...,None])
# ---- teintes (réflectance linéaire) avant grain de la matière
v1,v2,v3=bruit(.011,4,61),bruit(.05,4,63),bruit(.19,3,65);mel=lambda a,b,t:a*(1-t[...,None])+b*t[...,None];co=lambda *c:np.broadcast_to(np.array(c,float),(n,n,3))
herbe=mel(co(.070,.078,.030),co(.128,.098,.048),S_(v1+v2*.5,-.25,.35));herbe=mel(herbe,co(.052,.040,.026),.72*S_(f,.12,.6));herbe=mel(herbe,co(.115,.098,.062),S_(h+v2*30,120,185)*.7)
roche=mel(co(.118,.094,.080),co(.190,.158,.134),S_(v1+v2*.7+v3*.4,-.35,.4));roche=mel(roche,co(.128,.084,.056),.75*(1-S_(dc,8,70)));roche=mel(roche,co(.105,.088,.082),.6*banc*S_(v3,-.2,.3))
terre=mel(co(.128,.096,.068),co(.175,.142,.110),S_(v3,-.3,.3));T=mel(herbe,roche,roc);T=mel(T,terre,np.clip(grav,0,1));T=mel(T,co(.62,.64,.70),neige);T=np.where(eau[...,None],T*np.array([.45,.55,.6])*np.exp(-np.clip(LYe-h,0,9)*.35)[...,None],T)
# creux et arêtes : le relief se lit même en plein soleil
hf=h2.astype(float);L=L*np.clip(1+(.34*np.tanh((hf-G(hf,2.2))/.9)+.30*np.tanh((hf-G(hf,7))/3.2)+.24*np.tanh((hf-G(hf,22))/13))*(.35+.65*roc),.30,1.65)[...,None]
np.savez(W/'carte.npz',coul=(T*L).astype('f4'),alb=T.astype('f4'),L=L.astype('f4'),roc=roc.astype('f4'),grav=np.clip(grav,0,1).astype('f4'),neige=neige.astype('f4'),cime=cime,cl=cl,foret=f.astype('f4'),eau=eau,h=h,SOL=SOL)
va=map_coordinates(cime.astype(float),[(A[:,1]+720)/pas-.5,(A[:,0]+640)/pas-.5],order=1,mode='nearest');ca=map_coordinates(cl.astype(float),[(A[:,1]+720)/pas-.5,(A[:,0]+640)/pas-.5],order=1,mode='nearest')
np.savez(W/'arbres.npz',x=A[:,0],z=A[:,1],y=ha,h=H,e=esp,sol=va,ciel=ca,d=A[:,2]);log('espèces',np.bincount(esp.astype(int)),'forêt %.2f roche %.2f neige %.2f'%((f>.3).mean(),(roc>.5).mean(),(neige>.5).mean()))
import cv2
I=T*L*1.9;I=np.where(I<.0031,I*12.92,1.055*np.maximum(I,1e-6)**(1/2.4)-.055);cv2.imwrite(str(W/'b.jpg'),(np.clip(I,0,1)*255).astype('u1')[...,::-1])
