# grotte haute : grès lité, sable qui entre, marques des onze, puis la corniche et l'aube
from zones.m21 import *
from zones.dunes import lis,hauteur,grille_
from bruits import fbm
from zones.roche import rochers,lisse_n
PLAN=(.10,1.0);CENTRE=(1.2,14.6,77.5);DMAX=60;SALE=.4;MOUILLE=0;EXPO=2.5;COUPE=.8;POSE=0;KVU=2;VOISINS=4;VOISINS_ROLES=('roche','gres','sable','terre')
SEC=np.array([[60.90,0,14.6,1.63],[63.25,.05,14.6,1.83],[65.3,.68,14.56,2.13],[68.2,2.44,14.18,2.39],[71.4,3.78,13.66,2.32],[74.4,3.3,13.24,2.23],[76.9,1.9,12.88,2.28],[79.4,.42,12.55,2.47],[82.4,-.52,12.31,2.59],[84.9,-.9,12.23,3.56],[87,-1.05,12.22,4.27],[89,-1.12,12.25,4.39]])
AUBE=np.array([-.34,.105,.93]);AUBE/=np.linalg.norm(AUBE);ROSE=(1.,.56,.38)
def sec(z): return [np.interp(z,SEC[:,0],SEC[:,i]) for i in(1,2,3)]
def lits(Y,X,Z):
    """strates de grès : bancs durs en saillie, joints tendres en creux"""
    u=(Y+.22*X*.35+.16*Z*.25+.35*bruit3(X*.3,Y*.2,Z*.3))*2.3;f=u-np.floor(u);b=_banc(np.floor(u));return (.5+.5*b)*np.minimum(1,np.minimum(f,1-f)*5.)
_B=np.random.default_rng(77).uniform(0,1,256)
def _banc(i): return _B[i.astype(int)%256]
def champ(X,Y,Z):
    cx,y0,w=sec(Z);w=w+.42;h=2.95+1.15*lis(61.5,66.5,Z)+.8*lis(80,84,Z);dx=np.abs(X-cx)-w;dy=Y-(y0+h);r=1.25;a=np.maximum(dx+r,0);b=np.maximum(dy+r,0);d=np.minimum(np.maximum(dx+r,dy+r),0)+np.hypot(a,b)-r
    # alcôve des onze lampes, à droite, puis le porche ouvert
    al=galerie(X,Y,Z,1.6,4.0,78.0,81.6,1.75,.5,13.25);d=union(d,al,.35)
    ciel=np.maximum(83.0+.55*(Y-13)-.22*np.abs(X+1)-Z,-(Y-11.2));d=np.where(True,union(d,np.maximum(ciel,12.55+.92*np.maximum(np.abs(X-cx)-w-.2,0)-Y+.35*np.sin(Z*1.3+X)),.5),d)
    d=d+.34*fbm3(X*.42,Y*.42,Z*.42,3,.42)*lis(60.9,62.2,Z)-.26*lits(Y,X,Z)*lis(60.9,62.2,Z)+.13
    # le sol suit le profil du jeu : dalle usée, jamais au-dessus
    return np.maximum(d,(y0-.035-.05*np.abs(fbm3(X*.9,Y*0+3,Z*.9,3)))-Y)
def peau(k):
    g=lambda c:(c[:,2]>61.02)&(c[:,2]<95.5)&(np.abs(c[:,0]+0)<13.6)&(c[:,1]<24.6)
    T,N=creuse(champ,(-14.2,9.4,60.6),(14.4,25.4,96.4),.17,150000,64,g);k.tri('gresm',T,N)
    F=Face(k,'x',61.2,1);
def sable(k,rg):
    """langues de sable poussées par le vent : épaisses à la sortie, minces au fond"""
    for z0,z1,s,e in((62.6,66.4,1,.28),(67.6,72.2,-1,.36),(73.4,77.4,1,.42),(76.8,83.4,-1,.62),(82.6,92.,1,.75)):
        nz=int((z1-z0)/.22);nu=9;Z=np.linspace(z0,z1,nz+1);P=np.zeros((nu+1,nz+1,3));t=(Z-z0)/(z1-z0);env=np.sin(np.pi*t)**.7
        cx,y0,w=sec(Z);w=w+.5
        for i in range(nu+1): u=i/nu;l=(.55+1.15*env)*(1+.2*fbm(Z*.9,Z*0+s));x=cx+s*(w-u*l);P[i]=np.stack([x,y0-.06+e*env*(1-u)**1.7+.012*np.sin(Z*21+u*3),Z],1)
        T=[];[T.extend([[P[i,j],P[i+1,j],P[i+1,j+1]],[P[i,j],P[i+1,j+1],P[i,j+1]]]) for i in range(nu) for j in range(nz)];T=np.array(T);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);T[n[:,1]<0]=T[n[:,1]<0][:,::-1]
        from zones.roche import lisse_n
        k.tri('sablem',T,lisse_n(T,70))
def eboulis(k,rg):
    for z,s,t in((63.9,-1,.44),(65.1,1,.42),(66.9,-1,.62),(68.8,1,.5),(70.7,-1,.60),(72.5,1,.66),(75.5,1,.55),(77.5,-1,.72),(82.3,1,.6),(83.7,-1,.85),(85.7,1,.8),(87.3,-1,.62)):
        cx,y0,w=sec(z);rochers(k,'gresb',[(cx+s*(w+.10),y0-.10,z,t)]+[(cx+s*(w-.35-rg.random()*.35),y0-.03,z+rg.uniform(-1,1),float(rg.uniform(.07,.17))) for _ in range(5)],rg)
def trait(k,P,l=.028,m='craie'):
    """coup de craie sur la paroi : bande brisée, un peu au-dessus de la roche"""
    P=[np.array(p,float) for p in P]
    for a,b,n in P2(P): 
        d=b-a;t=np.cross(n,d);t/=np.linalg.norm(t);a,b=a+n*.012,b+n*.012;q=[a-t*l/2,b-t*l/2,b+t*l/2,a+t*l/2];f=np.cross(q[1]-q[0],q[2]-q[0]);q=q if f@n>0 else q[::-1];k.quad(m,*q)
def P2(P): return [(a,b,None) for a,b in zip(P[:-1],P[1:])]
class Paroi:
    """projection sur la roche : rayon horizontal depuis l'axe de la galerie"""
    def __init__(s,k,T):
        from mathutils.bvhtree import BVHTree
        from mathutils import Vector
        s.k=k;s.V=Vector;s.b=BVHTree.FromPolygons([tuple(x) for x in T.reshape(-1,3)],[(i*3,i*3+1,i*3+2) for i in range(len(T))])
    def p(s,z,y,cote):
        cx,y0,w=sec(z);h=s.b.ray_cast(s.V((float(cx),y0+y,z)),s.V((cote,0,0)),8);return np.array(h[0]),np.array(h[1])*(1 if h[1][0]*cote<0 else -1)
    def signe(s,z,y,cote,L,ech=1.,l=.03):
        """L : traits (dz,dy) lus de face"""
        for t in L:
            for (a,b),(c,d) in zip(t[:-1],t[1:]):
                n=max(1,int(np.hypot(c-a,d-b)*ech/.07));Q=[s.p(z+(-cote)*(a+(c-a)*i/n)*ech,y+(b+(d-b)*i/n)*ech,cote) for i in range(n+1)]
                for (A,na),(B,nb) in zip(Q[:-1],Q[1:]):
                    e=B-A
                    if np.linalg.norm(e)>.35: continue
                    for m,(na_) in((0,na),):
                        t_=np.cross(na_,e);t_/=max(np.linalg.norm(t_),1e-9);n2=np.cross(e,t_);n2/=max(np.linalg.norm(n2),1e-9);n2*=np.sign(n2@na_);o=n2*.014;v=[A+o-t_*l/2,B+o-t_*l/2,B+o+t_*l/2,A+o+t_*l/2];v=v if np.cross(v[1]-v[0],v[2]-v[0])@na_>0 else v[::-1];s.k.quad('craie',*v)
FL=[[(-.5,0),(.5,0)],[(.22,.24),(.5,0),(.22,-.24)]]
def onze(d=0.): return [[(d+i*.12,-.18),(d+i*.12+.02,.18)] for i in range(4)]+[[(d-.08,-.10),(d+.46,.12)]]+[[(d+.62+i*.12,-.18),(d+.62+i*.12+.02,.18)] for i in range(4)]+[[(d+.54,-.10),(d+1.08,.12)]]+[[(d+1.26,-.18),(d+1.28,.18)]]
def marques(k):
    i=k.T['gresm'];T=np.concatenate([p for p,m in zip(k.P,k.m) if m[0]==i]);w=Paroi(k,T)
    for z,y,c,s in((64.2,1.45,1,1.),(69.6,1.5,-1,1.),(74.0,1.45,1,1.1)): w.signe(z,y,c,FL,s*.8,.035)
    w.signe(76.2,1.55,-1,onze(-.6),.9,.028);w.signe(71.2,1.45,1,[[(-.10,0),(.10,0)],[(0,-.1),(0,.1)]],.8)
def onzelampes(k,rg):
    """corniche : onze lampes éteintes sauf une, onze jetons, et la direction prise"""
    y=13.36;k.boite('gresb',2.80,y-.09,79.8,.72,.20,2.95,.05,2);rochers(k,'gresb',[(2.95,12.42,78.7,.52),(3.0,12.40,79.7,.58),(2.95,12.42,80.8,.55)],rg);
    for i in range(11): z=78.56+i*.247;lampemine(k,2.70+float(rg.normal(0,.012)),y+.01,z,-math.pi/2+float(rg.normal(0,.09)),i==5);k.cyl('laitonm',(2.52,y+.012,z),(2.52,y+.017,z),.024,n=16)
    lum((2.30,y+.40,79.80),16,CH,r=.05,vif=True)
    P=repere(1.0,0,82.0,0)
def panneau(k,rg):
    """planche peinte à la main : VESPER · LES SERRES"""
    for s in(-1,1): rondin(k,(2.02+s*.0,12.1,84.55+s*.62),(2.02+s*.03,14.05,84.55+s*.62),.045,rg,n=7)
    F=Face(k,'z',1.965,-1);[F.e(('poutre','poutref')[j%2],83.66+rg.uniform(-.04,.04),85.44+rg.uniform(-.04,.04),13.30+j*.205,13.49+j*.205,-.03,.0,.004) for j in range(3)];F.img('m-serres',84.55,13.60,1.62,.58,.004,1.)
def gardefou(k,rg):
    """main courante de corde et de bois, posée par les mineurs au bord du vide"""
    P=[(-5.1,84.9),(-5.45,87.),(-5.55,89.05),(-3.3,89.12),(-1.1,89.12),(1.1,89.12),(3.3,89.05),(3.25,87.),(2.7,85.6)];Q=[]
    for x,z in P: y=float(sec(z)[1]);rondin(k,(x,y-.35,z),(x+float(rg.normal(0,.03)),y+1.06,z+float(rg.normal(0,.03))),.055,rg,n=8);Q.append((x,y+.96,z))
    for a,b in zip(Q[:-1],Q[1:]):
        for dy,f in((0,.07),(-.44,.09)): k.tuyau('corde',[(a[0]+(b[0]-a[0])*t,a[1]+dy-f*4*t*(1-t),a[2]+(b[2]-a[2])*t) for t in np.linspace(0,1,6)],.016,6,.05,2)
def baliser(k):
    """boîtiers d'ORDRE au départ de la galerie, puis plus rien : la roche a gagné"""
    for z,s in((62.25,1),(65.35,1)): cx,y0,w=sec(z);x=cx+s*(w+.12);k.boite('acierz',x,y0+.42,z,.22,.40,.36,.02);k.boite('ledv21',x-s*.113,y0+.44,z,.008,.05,.24,.001);lum((x-s*.3,y0+.5,z),6,FD,vif=True,r=.1)
def geometrie():
    k=debut21();[k.mat(n,c,r,q,detail=1) for n,c,r,q in(('gresm','947c6c','gres',.95),('gresb','8b7464','gres',.95))];k.mat('sabled','b08f74','sable',.97,detail=1);k.mat('trace','5d4a3e','sable',.98,detail=1);k.mat('craie','d9d6cc','peint',.95);k.mat('corde','8d7550','tissu',.95);k.mat('ledv21','dfeaf2','lueur',em=9.,vif=1)
    rg=np.random.default_rng(302);peau(k);sable(k,rg);eboulis(k,rg);marques(k);onzelampes(k,rg);panneau(k,rg);gardefou(k,rg);baliser(k);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(float(sec(z)[0]+u*sec(z)[2]*.6),float(sec(z)[1])+h,float(z)) for z in np.arange(61.6,89,1.5) for u in(-1,0,1) for h in(.9,1.7,2.4)]
def lumieres(g):
    g['monde']('hdr/aube21.hdr',1.0,sun=AUBE,sunf=5.2,sunc=ROSE,ang=.03);lampes8(g,geometrie.lum)
