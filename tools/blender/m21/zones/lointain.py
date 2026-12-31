# horizon du désert : dunes de 276 m à un kilomètre (zone à part : la position des sommets garde sa finesse près du joueur)
from zones.m21 import *
from zones.dunes import *
from zones.dunes import hauteur,grille_
PLAN=(.02,1.1);CENTRE=(0,30.,0);DMAX=3000;SALE=0;MOUILLE=0;EXPO=2.7;COUPE=60;COUPELOIN=60;POSE=0;KVU=1;TOUT=1
LUNE=np.array([.62,.27,-.74]);LUNE/=np.linalg.norm(LUNE)
def loin(c): return c[:,1]>-50
def geometrie():
    k=debut21();k.mat('sabled','a58c6c','sable',.97,detail=1)
    # horizon : dunes lointaines jusqu'à un kilomètre
    A=np.linspace(0,2*np.pi,181);R=np.r_[268,300,340,390,450,520,610,720,860,1040];AA,RR=np.meshgrid(A,R,indexing='ij');q=RR/np.maximum(np.abs(np.sin(AA)),np.abs(np.cos(AA)))*1.0;q=np.where(RR<270,276/np.maximum(np.abs(np.sin(AA)),np.abs(np.cos(AA)))-1.,np.maximum(RR,276/np.maximum(np.abs(np.sin(AA)),np.abs(np.cos(AA)))+RR-268));x,z=np.sin(AA)*q,np.cos(AA)*q
    y=np.where(RR<270,hauteur(x,z)-.5,8+(6+RR*.018)*(1.0+1.5*np.abs(fbm(x*.0065,z*.0065,3)))-4);t,n=grille_(x,z,y,k,'');f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);t[f[:,1]<0]=t[f[:,1]<0][:,::-1];n[f[:,1]<0]=n[f[:,1]<0][:,::-1];k.tri('sabled',t,n);k.boite('betz',0.,-60.,0.,3.,.4,3.,0);return k.fin()      # socle enterré : la cuisson attend au moins une surface plane
def observateurs(): return [(0.,40.,0.)]
def lumieres(g): g['monde']('hdr/nuit21.hdr',1.0,sun=LUNE,sunf=1.25,sunc=(.72,.84,1.),ang=.02)
