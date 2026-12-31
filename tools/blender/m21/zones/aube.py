# ce que l'on voit de la corniche, à l'aube : les dunes jusqu'au ciel, onze pistes de pas
from zones.m21 import *
from zones.dunes import hauteur,grille_
PLAN=(.02,1.1);CENTRE=(-1.,14.,92.);DMAX=3000;SALE=0;MOUILLE=0;EXPO=2.5;COUPE=9;COUPELOIN=60;POSE=0;KVU=1;TOUT=1
AUBE=np.array([-.34,.105,.93]);AUBE/=np.linalg.norm(AUBE);ROSE=(1.,.56,.38)
def loin(c): return c[:,2]>190
def horizon(k):
    """au pied de la falaise : les dunes jusqu'au ciel, et onze pistes de pas qui n'en font bientôt plus qu'une"""
    h=lambda x,z:hauteur(x*.9+60,z*.9-120)*1.25-19.5+np.maximum(0,np.hypot(x,z-89)-260)*.020
    A=np.linspace(-1.95,1.95,150);R=np.r_[np.arange(7,120,2.4),120*1.045**np.arange(1,50)];AA,RR=np.meshgrid(A,R,indexing='ij');x,z=-1.1+np.sin(AA)*RR,88.5+np.cos(AA)*RR;y=h(x,z);T,N=grille_(x,z,y,k,'');f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);T[f[:,1]<0]=T[f[:,1]<0][:,::-1];N[f[:,1]<0]=N[f[:,1]<0][:,::-1];k.tri('sabled',T,N)
    rg=np.random.default_rng(11);P=[];
    for j in range(11):
        e=(j-5)*.55
        for i in range(210):
            s=11+i*.72;c=1/(1+(s/34)**2);px=-1.1+14*math.sin(s*.021)+e*(.35+1.2*c)+rg.normal(0,.05)+(-.11 if i%2 else .11);pz=88.5+s+rg.normal(0,.08);P.append((px,pz))
    P=np.array(P);E=.5;y=h(P[:,0],P[:,1]);gx=(h(P[:,0]+E,P[:,1])-h(P[:,0]-E,P[:,1]));gz=(h(P[:,0],P[:,1]+E)-h(P[:,0],P[:,1]-E))
    for (px,pz),yy,a,b in zip(P,y,gx,gz): w,l=.085,.19;q=[(px+u,yy+.05+a*u+b*v,pz+v) for u,v in((-w,l),(w,l),(w,-l),(-w,-l))];k.quad('trace',*q)
def geometrie():
    k=debut21();k.mat('sabled','b08f74','sable',.97,detail=1);k.mat('trace','5d4a3e','sable',.98,detail=1);horizon(k);k.boite('betz',-1.,-44.,70.,3.,.4,3.,0);return k.fin()      # socle enterré : la cuisson attend au moins une surface plane
def observateurs(): return [(-1.,14.,88.)]
def lumieres(g): g['monde']('hdr/aube21.hdr',1.0,sun=AUBE,sunf=5.2,sunc=ROSE,ang=.03)
