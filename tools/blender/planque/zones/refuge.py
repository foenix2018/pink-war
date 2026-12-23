# Refuge de survivants et de soldats : le bois des extérieurs devient aluminium et tôle, les pots du paquetage, les guirlandes des baladeuses.
# À importer EN DERNIER dans une zone : ces fonctions remplacent celles du mobilier domestique.
import numpy as np,bmesh,math
from mathutils import Matrix,Vector
import zones.commun as C_
import zones.mobilier as M_
from zones.mobilier import mou,repere
from zones.commun import sacs,bidon,cable,image
METAL=dict(noyer='alub',noyerf='kaki',chene='alul',cheneb='alul',parq='alul',parqf='alul',planche='gris',laiton='acierc',bordt='toilek',bordl='vertm',lainec='toile',roset='toilek',terrec='galva',terren='kaki',cuirn='toilek',cuivre='galva')
def refuge(k,**plus):
    """matières de campagne, puis renvoi des bois et laitons vers le métal ; à appeler juste après palette(k)"""
    M=k.mat;M('alub','a9afb2','metal',.36,.55);M('alul','9ba2a5','larmee',.40,.35);M('caillal','9aa1a4','caillebotis',.45,.25);M('kaki','4a4f3a','metal',.62,.15);M('vertm','3d4a3c','metal',.6,.15);M('sable','8a7a58','metal',.62,.1);M('toilek','5a573f','tissu',.95);M('jute','8b7a5a','tissu',.97);[M(f'camo{i}',c,'tissu',.95,fixe=1) for i,c in enumerate(('5a573f','2f4a3c','7a6a4c','3f3b33'))];M('corde','8b7a5a','tissu',.97,fixe=1);M('orangem','8c4826','metal',.6,.1)
    for a,b in {**METAL,**plus}.items():
        if b: k.T[a]=k.T[b]
def _r(k,x,y,z,ry): 
    c,s=np.cos(ry),np.sin(ry);return lambda u,h,p:(x+u*c+p*s,y+h,z-u*s+p*c)
# ---- sols et garde-corps
def tolee(k,x0,x1,z0,z1,y=0.,rg=None,grille=.0,pas=(2.4,1.2)):
    """tablier d'aluminium larmé : tôles vissées à joints ouverts, quelques caillebotis, pièces rapportées"""
    n=max(1,round((x1-x0)/pas[0]));m=max(1,round((z1-z0)/pas[1]));a,b=(x1-x0)/n,(z1-z0)/m
    for i in range(n):
        for j in range(m):
            x,z=x0+a*(i+.5),z0+b*(j+.5);g=grille>0 and (i*3+j*5+int(abs(x0)*3))%max(5,round(1/(grille*.62)))==0
            if g:
                l,c=(a,b) if a>=b else (b,a);e_=(lambda u,v:(x+u,z+v)) if a>=b else (lambda u,v:(x+v,z+u));L_=a>=b
                for u in np.arange(-l/2+.075,l/2-.05,.062): q=e_(float(u),0);k.boite('alub',q[0],y-.016,q[1],.006 if L_ else c-.06,.030,c-.06 if L_ else .006,0)
                for v in np.linspace(-c/2+.12,c/2-.12,5): q=e_(0,float(v));k.boite('alub',q[0],y-.010,q[1],l-.06 if L_ else .007,.008,.007 if L_ else l-.06,0)
                [k.boite('alub',x+e*(a/2-.018),y-.014,z,.030,.028,b-.008,.002) for e in(-1,1)];[k.boite('alub',x,y-.014,z+e*(b/2-.018),a-.05,.028,.030,.002) for e in(-1,1)]
            else:
                k.boite('alul',x,y-.012,z,a-.008,.024,b-.008,.002);[k.cyl('noir',(x+e*(a/2-.06),y,z+f*(b/2-.06)),(x+e*(a/2-.06),y+.0022,z+f*(b/2-.06)),.010,n=6) for e in(-1,1) for f in(-1,1)]
                if rg is not None and rg.random()<.07: w,d=float(rg.uniform(.35,.8)),float(rg.uniform(.3,.6));u,v=float(rg.uniform(-.3,.3))*(a-w),float(rg.uniform(-.3,.3))*(b-d);k.boite(str(rg.choice(['toler','galva','grisc'])),x+u,y+.0035,z+v,w,.007,d,.002,ry=float(rg.normal(0,.03)));[k.cyl('acier',(x+u+e*(w/2-.03),y+.006,z+v+f*(d/2-.03)),(x+u+e*(w/2-.03),y+.013,z+v+f*(d/2-.03)),.009,n=6) for e in(-1,1) for f in(-1,1)]
def lames(k,x0,x1,z0,z1,rg,mats=None,p=None,l=None,y=0.,axe='x',L=None): tolee(k,x0,x1,z0,z1,y,rg,.0,(2.4,1.2) if x1-x0>=z1-z0 else (1.2,2.4))
def rampe(k,a,b,y=0.,h=1.10,bois=None,pas=1.45,rg=np.random.default_rng(5)):
    """garde-corps de tube d'aluminium à colliers, plinthe, panneaux de treillis, tôle ou bâche récupérés"""
    a,b=np.array(a,float),np.array(b,float);L=float(np.linalg.norm(b-a))
    if L<.05: return
    d=(b-a)/L;n=max(1,int(round(L/pas)));X=abs(d[0])>.5;q=lambda t,v:(a[0]+d[0]*t,y+v,a[1]+d[1]*t);S=[min(L-.03,max(.03,L*i/n)) for i in range(n+1)]
    for t in S:
        k.cyl('alub',q(t,0),q(t,h),.024,n=12);k.boite('alub',*q(t,.006),.12,.012,.12,.003);[k.cyl('alub',q(t,v-.035),q(t,v+.035),.034,n=12) for v in(.56,h-.03)]
    for v in(.56,h-.03): k.cyl('alub',q(0,v),q(L,v),.024,n=12)
    m=q(L/2,.075);k.boite('alub',*m,L if X else .006,.15,.006 if X else L,.001)
    for i,(s,t) in enumerate(zip(S,S[1:])):
        e=float(rg.random());c=q((s+t)/2,.56);w=t-s-.10
        if w<.35: continue
        if e<.50:
            for u in np.arange(s+.12,t-.04,.115): k.cyl('acierc',q(float(u),.16),q(float(u),h-.05),.0035,n=4,bouts=False)
            for v in np.arange(.24,h-.08,.115): k.cyl('acierc',q(s+.05,float(v)),q(t-.05,float(v)),.0035,n=4,bouts=False)
        elif e<.62: k.boite(str(rg.choice(['toler','kaki','galva','grisc'])),c[0],y+.60,c[2],w if X else .004,.80,.004 if X else w,.001);[k.cyl('acier',(c[0]+(u*w*.45 if X else -.006),y+.60+v,c[2]+(-.006 if X else u*w*.45)),(c[0]+(u*w*.45 if X else .006),y+.60+v,c[2]+(.006 if X else u*w*.45)),.010,n=6) for u in(-1,1) for v in(-.34,.34)]
        elif e<.72: mou(k,str(rg.choice(['bachev','toilek','bachec'])),c[0],y+.60,c[2],w,.86,.016,14,5,ry=0 if X else np.pi/2,plis=.012,graine=int(rg.integers(99)))
def escalier(k,axe,c,w,p0,p1,y0,y1,n,marche='alul',cotes=(-1,1),rail=True):
    """volée d'aluminium : limons, marches larmées à nez jaune, garde-corps tubulaire à deux lisses ; monte de p0 à p1"""
    X=axe=='x';d=(p1-p0)/n;h=(y1-y0)/n;P=lambda s,y,o:(s,y,c+o) if X else (c+o,y,s);B=lambda m,s,y,o,ls,ly,lo,ch=.003,**q:k.boite(m,*P(s,y,o),ls if X else lo,ly,lo if X else ls,ch,**q);a=np.arctan2(y1-y0,p1-p0);L=float(np.hypot(p1-p0,y1-y0))
    for i in range(n):
        s=p0+d*(i+.5);y=y0+h*(i+1);B('alul',s-d*.04,y-.014,0,abs(d)*1.08,.028,w-.05);B('jauneu',s-d*.53,y-.010,0,.034,.022,w-.07,.002);B('alub',s-d*.53,y-.040,0,.010,.05,w-.07,.001)
        for e in(-1,1): B('alub',s,y-.048,e*(w/2-.045),abs(d)*.8,.04,.05,.002)
    m=(p0+p1)/2;ym=(y0+y1)/2-.03
    for e in(-1,1): k.boite('alub',*P(m,ym,e*(w/2-.008)),*((L+.10,.24,.014) if X else (.014,.24,L+.10)),.003,**(dict(rz=a) if X else dict(rx=-a)))
    if not rail: return
    for e in cotes:
        o=e*(w/2+.024);q=lambda t,u:P(p0+(p1-p0)*t,y0+(y1-y0)*t+u,o)
        for t in np.linspace(.02,.98,max(3,int(abs(p1-p0)/1.35)+1)): k.cyl('alub',q(t,-.06),q(t,1.08),.022,n=12);k.cyl('alub',q(t,1.045),q(t,1.115),.032,n=12);k.cyl('alub',q(t,.52),q(t,.59),.032,n=12)
        for v in(.555,1.08): k.cyl('alub',q(-.004,v),q(1.004,v),.023,n=12)
        for t in(.12,.5,.88): p=q(t,.93);k.boite('noir',*P(p0+(p1-p0)*t,p[1],o-e*.03),.09,.05,.05,.008,seg=2);k.boite('ambre',*P(p0+(p1-p0)*t,p[1]-.004,o-e*.056),.06 if X else .006,.026,.006 if X else .06,.002)
def plateau(k,x0,x1,z0,z1,y,rg,sol='bois',bords='nsoe',axe='x'):
    """tablier porté par des poutrelles : tôle larmée et caillebotis, rive en U, sous-face ouverte"""
    tolee(k,x0+.03,x1-.03,z0+.03,z1-.03,y,rg,.16,(2.4,1.2) if x1-x0>=z1-z0 else (1.2,2.4))
    for c in bords: a=(((x0+x1)/2,z0 if c=='n' else z1,x1-x0,.03) if c in 'ns' else (x0 if c=='o' else x1,(z0+z1)/2,.03,z1-z0));k.boite('alub',a[0],y-.105,a[1],a[2]+.02,.23,a[3]+.02,.004)
    L=x1-x0;W=z1-z0
    if L>=W: [k.ipe('alub',(float(x),y-.10,z0+.03),(float(x),y-.10,z1-.03),.14,.08,.008) for x in np.arange(x0+.4,x1-.2,1.2)]
    else: [k.ipe('alub',(x0+.03,y-.10,float(z)),(x1-.03,y-.10,float(z)),.14,.08,.008) for z in np.arange(z0+.4,z1-.2,1.2)]
# ---- parois et toitures
def ondulee(k,o,u,v,L,H,rg,n=(0,0,1),mats=('galva','tole','toler','galva','grisc'),larg=.92,pas=.076,amp=.011):
    """tôle ondulée : plaques de 0,92 m qui se chevauchent, vis à rondelle ; ondes le long de u, hauteur le long de v"""
    o,u,v,n=[np.array(q,float) for q in(o,u,v,n)];m=max(1,int(np.ceil(L/larg)));w=L/m
    for i in range(m):
        a=i*w-.03*(i>0);b=(i+1)*w;h0=float(rg.uniform(0,.03))*(i%2);h1=H-float(rg.uniform(0,.05));N=max(4,int((b-a)/pas*4));s=np.linspace(a,b,N+1);z=amp*np.sin(s/pas*2*np.pi)+.004*(i%2);g=amp*2*np.pi/pas*np.cos(s/pas*2*np.pi)
        A=o+u*s[:,None]+n*z[:,None]+v*h0;B=o+u*s[:,None]+n*z[:,None]+v*h1;Q=n-u*g[:,None];Q/=np.linalg.norm(Q,axis=1,keepdims=True);T=np.concatenate([np.stack([A[:-1],A[1:],B[1:]],1),np.stack([A[:-1],B[1:],B[:-1]],1)]);R=np.concatenate([np.stack([Q[:-1],Q[1:],Q[1:]],1),np.stack([Q[:-1],Q[1:],Q[:-1]],1)])
        if (np.cross(T[0,1]-T[0,0],T[0,2]-T[0,0])@n)<0: T=T[:,[0,2,1]];R=R[:,[0,2,1]]
        c=str(rg.choice(mats));k.tri(c,T,R);k.tri(c,T[:,[0,2,1]]-n*.0015,-R[:,[0,2,1]])
        for t in(.08,.5,.92):
            for f in(.12,.5,.88): p=o+u*(a+(b-a)*f)+v*(h0+(h1-h0)*t)+n*amp;k.cyl('acier',tuple(p-n*.004),tuple(p+n*.007),.010,n=6)
def bardage(k,x0,x1,y0,y1,z,s,rg): ondulee(k,(x0,y0,z+s*.02),(1,0,0),(0,1,0),x1-x0,y1-y0,rg,(0,0,s));k.boite('alub',(x0+x1)/2,y1+.02,z+s*.03,x1-x0+.04,.05,.07,.004);k.boite('alub',(x0+x1)/2,y0-.02,z+s*.03,x1-x0+.04,.05,.07,.004)
def lattes(k,x0,x1,z0,z1,y,axe='z',pas=None,l=None,h=None,mat=None,traverse=None,rg=np.random.default_rng(8)):
    """toiture de tôle ondulée sur pannes d'aluminium"""
    for t in np.linspace(x0+.2,x1-.2,max(2,int((x1-x0)/1.5)+1)): k.boite('alub',float(t),y+.03,(z0+z1)/2,.05,.06,z1-z0,.004)
    ondulee(k,(x0,y+.075,z0),(1,0,0),(0,0,1),x1-x0,z1-z0,rg,(0,1,0))
def bache(k,A,B,C,D,mat='bachev',fl=.35,rg=None,cordes=None):
    """bâche tendue entre quatre points, creusée en son milieu, œillets et cordes"""
    A,B,C,D=[np.array(p,float) for p in(A,B,C,D)];n,m=18,10;G=np.zeros((n+1,m+1,3))
    for i in range(n+1):
        for j in range(m+1): s,t=i/n,j/m;p=(A*(1-s)+B*s)*(1-t)+(D*(1-s)+C*s)*t;p[1]-=fl*4*s*(1-s)*t*(1-t)*2+.03*np.sin(s*17+t*5)*np.sin(np.pi*s)*np.sin(np.pi*t);G[i,j]=p
    a,b,c,d=G[:-1,:-1],G[1:,:-1],G[1:,1:],G[:-1,1:];T=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]);T=T if np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,1].mean()>0 else T[:,[0,2,1]]
    from zones.roche import lisse_n
    N=lisse_n(T,50);k.tri(mat,T,N);k.tri(mat,T[:,[0,2,1]]-np.array([0,.004,0]),-N[:,[0,2,1]])
    for p,q in zip((A,B,C,D),cordes or()): q is not None and k.cyl('jute',tuple(p),q,.006,n=5,bouts=False)
TOMBE=np.random.default_rng(3).uniform(.2,1.6,64)
def filet(k,x0,x1,z0,z1,y,rg,fl=.25,dens=34):
    """filet de camouflage : cordelettes et lanières de toile"""
    h=lambda x,z:y-fl*np.sin(np.pi*(x-x0)/(x1-x0))*np.sin(np.pi*(z-z0)/(z1-z0))
    for x in np.linspace(x0,x1,max(3,int((x1-x0)/.7))): P=[(float(x),h(x,z),float(z)) for z in np.linspace(z0,z1,7)];[k.cyl('corde',a,b,.004,n=4,bouts=False) for a,b in zip(P,P[1:])]
    for z in np.linspace(z0,z1,max(3,int((z1-z0)/.7))): P=[(float(x),h(x,z),float(z)) for x in np.linspace(x0,x1,9)];[k.cyl('corde',a,b,.004,n=4,bouts=False) for a,b in zip(P,P[1:])]
    n=int((x1-x0)*(z1-z0)*dens);L={f'camo{q}':[] for q in range(4)};K=list(L)
    for i in range(n):
        x,z,a,s=float(rg.uniform(x0,x1)),float(rg.uniform(z0,z1)),float(rg.uniform(0,6.28)),float(rg.uniform(.05,.13));c,e=np.cos(a),np.sin(a);y_=h(x,z)+float(rg.uniform(-.05,.02));w=float(rg.uniform(.012,.028));q=lambda u,v:[x+u*c-v*e,y_-abs(u)*float(TOMBE[i%64])+v*.4,z+u*e+v*c];A,B,C,D=q(-s,-w),q(s,-w*.6),q(s,w*.8),q(-s,w);L[K[int(rg.integers(4))]]+=[[A,B,C],[A,C,D],[A,C,B],[A,D,C]]
    [k.tri(m,t) for m,t in L.items() if t]
# ---- éclairage de campagne
def baladeuse(k,x,y,z,lum='chaud',r=.075):
    """lampe de chantier : douille de caoutchouc, ampoule, panier de fil"""
    k.cyl('noir',(x,y+.10,z),(x,y+.20,z),.026,n=12);k.cyl('orangem',(x,y+.085,z),(x,y+.105,z),.040,n=14);mou(k,lum,x,y+.02,z,.075,.12,.075,2.2,5)
    for i in range(6): a=i*np.pi/3;c,s=np.cos(a),np.sin(a);k.tuyau('acierc',[(x+c*.034,y+.09,z+s*.034),(x+c*r,y+.04,z+s*r),(x+c*r*.9,y-.05,z+s*r*.9),(x,y-.085,z)],.0035,5,.02,2)
    k.tuyau('acierc',[(x+r*np.cos(a),y+.0,z+r*np.sin(a)) for a in np.linspace(0,2*np.pi,13)],.0035,5,.01,1)
def suspension(k,x,y,z,haut,mat='noir',r=.21,lum='chaud',forme='dome',cuivre=None): k.cyl('noir',(x,y+.20,z),(x,haut,z),.008,n=6,bouts=False);baladeuse(k,x,y+.02,z,lum)
def guirlande(k,a,b,fl=.5,pas=.9,lum='chaud',mort=None,rg=None):
    """câble électrique lourd et baladeuses espacées ; renvoie les points allumés"""
    L=float(np.linalg.norm(np.array(b)-np.array(a)));P=cable(k,a,b,fl*1.15,.011,'noir',max(6,int(L/.8)),6);n=max(1,int(L/3.1));o=[]
    for i in range(n): t=(i+.5)/n;p=np.array(a)+(np.array(b)-np.array(a))*t;x,y,z=float(p[0]),float(p[1]-4*fl*1.15*t*(1-t)),float(p[2]);baladeuse(k,x,y-.20,z);o.append((x,y-.20,z))
    return o
def projecteur(k,x,y,z,ry,h=1.75):
    """projecteur de chantier sur trépied"""
    q=_r(k,x,y,z,ry);k.cyl('alub',q(0,.45,0),q(0,h,0),.020,n=10);[k.cyl('alub',q(0,.75,0),q(.42*np.sin(a),.015,.42*np.cos(a)),.014,n=8) for a in(0,2.1,4.2)];k.boite('orangem',*q(0,h+.08,0),.34,.26,.10,.016,seg=2,ry=ry);k.boite('froid',*q(0,h+.08,.053),.28,.20,.006,0,ry=ry);[k.cyl('acierc',q(-.13+i*.065,h-.03,.066),q(-.13+i*.065,h+.19,.066),.003,n=4) for i in range(5)]
# ---- matériel de campagne
def jerrycan(k,x,y,z,ry=0.,mat='kaki'):
    q=_r(k,x,y,z,ry);B=lambda m,u,h,p,w,H,d,b=.006,s=2,rz=0:k.boite(m,*q(u,h,p),w,H,d,b,seg=s,ry=ry,rz=rz);B(mat,0,.205,0,.335,.41,.155,.035,3);[B(mat,0,.205,e*.079,.32,.020,.010,.004,2,f*.86) for e in(-1,1) for f in(-1,1)];[k.tuyau(mat,[q(-.085,.40,o),q(-.085,.462,o),q(.085,.462,o),q(.085,.40,o)],.010,7,.03,3) for o in(-.045,0,.045)];k.cyl('noir',q(.135,.40,0),q(.155,.445,0),.028,n=12)
def malle(k,x,y,z,ry=0.,w=.80,h=.34,d=.46,mat='kaki',mot=None):
    """malle de munitions : corps nervuré, couvercle, grenouillères, poignées de corde, repère peint"""
    q=_r(k,x,y,z,ry);B=lambda m,u,H,p,a,b,c,ch=.006,s=2:k.boite(m,*q(u,H,p),a,b,c,ch,seg=s,ry=ry);B(mat,0,h*.40,0,w,h*.78,d,.010);B(mat,0,h*.88,0,w+.02,h*.22,d+.02,.012);[B(mat,u*w,h*.40,e*(d/2+.004),.05,h*.74,.012,.003) for u in(-.38,.38) for e in(-1,1)];[B('acierc',u*w,h*.76,d/2+.014,.05,.10,.014,.003) for u in(-.22,.22)]
    [k.tuyau('jute',[q(e*(w/2+.002),h*.55,-.09),q(e*(w/2+.06),h*.42,-.05),q(e*(w/2+.06),h*.42,.05),q(e*(w/2+.002),h*.55,.09)],.011,7,.03,3) for e in(-1,1)];B('jauneu',0,h*.42,d/2+.0012,w*.36,.020,.002,0);B('jauneu',0,h*.28,d/2+.0012,w*.24,.020,.002,0)
def paquetage(k,x,y,z,ry,rg,casque=True):
    """sac à dos, couverture roulée, gourde, casque posé dessus"""
    q=_r(k,x,y,z,ry);g=int(rg.integers(99));t=str(rg.choice(['toilek','toilef','vertl']));mou(k,t,*q(0,.25,0),.38,.48,.26,3.6,9,ry=ry,plis=.004,graine=g);mou(k,t,*q(0,.17,.15),.26,.24,.10,3.4,7,ry=ry,plis=.003,graine=g+1);[mou(k,t,*q(e*.21,.19,.0),.09,.24,.17,3.4,7,ry=ry,plis=.003,graine=g+2) for e in(-1,1)];k.cyl('couv',q(-.27,.555,0),q(.27,.555,0),.082,n=18,ch=.02);[k.cyl('noir',q(e*.15,.555,0),q(e*.17,.555,0),.086,n=18) for e in(-1,1)]
    if casque: k.cyl('kaki',q(0,.64,0),q(0,.70,0),.145,.138,n=26);k.cyl('kaki',q(0,.70,0),q(0,.77,0),.138,.100,n=26);k.cyl('kaki',q(0,.77,0),q(0,.80,0),.100,.03,n=26)
def lit_camp(k,x,y,z,ry,rg,occupe=True):
    q=_r(k,x,y,z,ry);[k.cyl('alub',q(e*.33,.40,-.95),q(e*.33,.40,.95),.016,n=10) for e in(-1,1)];[(k.cyl('alub',q(-.33,.40,v),q(.33,.02,v),.012,n=8),k.cyl('alub',q(.33,.40,v),q(-.33,.02,v),.012,n=8)) for v in(-.8,0,.8)];mou(k,'toilek',*q(0,.41,0),.66,.03,1.9,8,8,ry=ry,plis=.004,graine=3)
    if occupe: mou(k,'couv',*q(0,.47,.18),.62,.10,1.35,5,10,ry=ry,plis=.014,graine=int(rg.integers(99)));mou(k,'toile',*q(0,.48,-.72),.46,.11,.30,3,8,ry=ry,plis=.006,graine=5)
def citerne(k,x,y,z,ry=0.):
    """cuve de 1 000 litres en cage, robinet"""
    q=_r(k,x,y,z,ry);k.boite('opale',*q(0,.64,0),.96,.94,.96,.06,seg=3,ry=ry);k.boite('galva',*q(0,.09,0),1.02,.12,1.02,.01,ry=ry)
    for e in(-1,1):
        for u in np.linspace(-.48,.48,5): k.cyl('galva',q(float(u),.15,e*.50),q(float(u),1.14,e*.50),.009,n=6,bouts=False);k.cyl('galva',q(e*.50,.15,float(u)),q(e*.50,1.14,float(u)),.009,n=6,bouts=False)
        for h in(.35,.62,.89,1.14): k.cyl('galva',q(-.50,h,e*.50),q(.50,h,e*.50),.010,n=6,bouts=False);k.cyl('galva',q(e*.50,h,-.50),q(e*.50,h,.50),.010,n=6,bouts=False)
    k.cyl('noir',q(0,1.10,0),q(0,1.17,0),.11,n=24);k.cyl('noir',q(0,.26,.48),q(0,.26,.60),.035,n=14);k.boite('bleu',*q(0,.31,.57),.12,.02,.03,.004,ry=ry);k.boite('passp',*q(0,.72,.512),.44,.26,.006,.002,ry=ry);k.boite('bleu',*q(0,.76,.5165),.34,.06,.003,0,ry=ry);k.boite('noir',*q(0,.66,.5165),.28,.03,.003,0,ry=ry)
def groupe(k,x,y,z,ry=0.):
    """groupe électrogène de campagne"""
    q=_r(k,x,y,z,ry);B=lambda m,u,h,p,w,H,d,b=.008,s=2:k.boite(m,*q(u,h,p),w,H,d,b,seg=s,ry=ry);[k.tuyau('noir',[q(-.42,.05,e*.27),q(-.42,.60,e*.27),q(.42,.60,e*.27),q(.42,.05,e*.27),q(-.42,.05,e*.27)],.016,8,.06,4) for e in(-1,1)];[k.cyl('noir',q(u,h,-.27),q(u,h,.27),.014,n=8) for u in(-.42,.42) for h in(.05,.60)];B('orangem',0,.50,0,.62,.17,.42,.04,3);B('grisc',-.16,.27,0,.36,.28,.36,.03,3);[B('acierc',-.16,.20+i*.035,.185,.30,.012,.02,.002) for i in range(6)];k.cyl('acierc',q(.06,.26,0),q(.36,.26,0),.15,n=26,ch=.01);B('noir',.20,.28,.22,.34,.26,.05,.008);[k.cyl(m,q(.10+i*.09,.30,.246),q(.10+i*.09,.30,.256),.026,n=14) for i,m in enumerate(('bleu','bleu','ledv'))];k.cyl('noir',q(0,.585,0),q(0,.615,0),.045,n=16);k.tuyau('rouille',[q(-.30,.30,-.16),q(-.30,.30,-.33),q(-.30,.72,-.33)],.026,10,.05,3)
def barda(k,x,y,z,rg,n=None):
    """petit tas de matériel de soldat, dans 0,35 m de rayon"""
    n=int(rg.integers(5)) if n is None else n;a=float(rg.uniform(-.3,.3))
    if n==0: jerrycan(k,x-.02,y,z-.10,a);jerrycan(k,x+.02,y,z+.10,a+.1,'sable')
    elif n==1: malle(k,x,y,z,a,.58,.27,.38);malle(k,x+.03,y+.28,z,a+.12,.44,.22,.30,'sable')
    elif n==2: paquetage(k,x,y,z,a,rg)
    elif n==3: bidon(k,x,y,z,str(rg.choice(['kaki','grisl','orangem'])),.88,.29)
    else: sacs(k,x,z,a,2,3,rg,y,'jute')
def cachepot(k,x,y,z,r,rg,h=.30,mat=None,plante=None): r>.15 and barda(k,x,y,z,rg)
def buisson(k,x,y,z,r,h,rg,n=26):
    if r<.24: C_.buisson(k,x,y,z,r,h,rg,n)
def liane(*a,**b): pass
def tapis(k,x,z,w,d,fond=None,bord=None,motifs=None,y=0.,ry=0,rg=None,h=.014):
    """bâche de toile kaki, ourlet et œillets, couverture de laine jetée dessus"""
    if w*d<2.6:
        k.boite('caoutn',x,y+.007,z,w,.014,d,.003,ry=ry);c,s=np.cos(ry),np.sin(ry);[k.boite('noir',x+(0 if w>=d else o)*c+(o if w>=d else 0)*s,y+.0155,z-(0 if w>=d else o)*s+(o if w>=d else 0)*c,w-.06 if w>=d else .018,.005,.018 if w>=d else d-.06,0,ry=ry) for o in np.arange(-min(w,d)/2+.06,min(w,d)/2-.04,.075)];return
    c,s=np.cos(ry),np.sin(ry);q=lambda u,v:(x+u*c+v*s,z-u*s+v*c);B=lambda m,u,v,a,b,e,t:k.boite(m,q(u,v)[0],y+e,q(u,v)[1],a,t,b,.002,ry=ry)
    B('toilek',0,0,w,d,.007,.014);[B('kaki',0,e*(d/2-.05),w,.05,.0165,.006) for e in(-1,1)];[B('kaki',e*(w/2-.05),0,.05,d-.102,.0165,.006) for e in(-1,1)]
    n,m=max(2,int(w/.55)),max(2,int(d/.55));[k.cyl('acierc',(q(u,v)[0],y+.018,q(u,v)[1]),(q(u,v)[0],y+.024,q(u,v)[1]),.016,n=12) for i in range(n+1) for j in range(m+1) for u,v in[((i/n-.5)*(w-.10),(j/m-.5)*(d-.10))] if i in(0,n) or j in(0,m)]
    if w*d>5: B('couv',-w*.16,d*.10,w*.42,d*.52,.020,.013);[B('passp',-w*.16,d*.10+e*d*.20,w*.42,.03,.0305,.008) for e in(-1,1)]
def coussin(*a,**b): pass
def souvenir(k,x,y,z,s=1,w=1.7,h=1.1):
    """mur des absents : photos, plaques d'identité pendues, bougies dans des boîtes de conserve"""
    k.boite('gris',x,y,z+s*.012,w+.12,h+.12,.024,.004);image(k,'disparus',(x,y,z+s*.026),(0,0,s),w,h,d=.002);k.boite('alub',x,y-h/2-.10,z+s*.10,w+.12,.024,.20,.004)
    for i in range(11): u=x-w/2+.06+i*(w-.12)/10;l=.07+.05*((i*7)%4)/3;k.cyl('acierc',(u,y-h/2-.115,z+s*.19),(u+.01,y-h/2-.115-l,z+s*.19),.0015,n=3,bouts=False);k.boite('acier',u+.01,y-h/2-.14-l,z+s*.19,.028,.050,.003,.001)
    for i in range(7): u=x-w/2+.14+i*(w-.28)/6;k.cyl('acierc',(u,y-h/2-.088,z+s*.10),(u,y-h/2-.02,z+s*.10),.032,n=14);k.cyl('ambre' if i%3 else 'passp',(u,y-h/2-.02,z+s*.10),(u,y-h/2+.004,z+s*.10),.020,.006,n=10)
def affiche(k,nom,x,y,z,s=1,w=.8,h=1.12,axe='z'):
    """papier fixé au ruban, posé sur une plaque"""
    n=(0,0,s) if axe=='z' else (s,0,0);p=(x,y,z);D_=lambda u,v,d:(x+u,y+v,z+s*d) if axe=='z' else (x+s*d,y+v,z+u);S=lambda a,b,c:(a,b,c) if axe=='z' else (c,b,a)
    image(k,nom,p,n,w,h,d=.006);[k.boite('toile',*D_(u*(w/2-.03),v*(h/2-.02),.009),*S(.10,.035,.002),0) for u in(-1,1) for v in(-1,1)]
def cadre(k,img,p,n,w,h,mat='noir',marge=.03,passe=True):
    """les images d'agrément cèdent la place aux documents du refuge ; plaque d'aluminium vissée"""
    img={'photo1':'secteurs','photo2':'garde','photo3':'jours','photo4':'secteurs','cartemur':'secteurs','affrefuge':'consignes'}.get(img,img);r={'garde':1.45,'secteurs':1.56,'jours':1.66,'consignes':.711,'rations':.711}.get(img)
    if r: (w,h)=(w,w/r) if w/r<=h*1.25 else (h*r,h)
    n=np.array(n,float);q=np.array(p,float);X=abs(n[0])>.5;S=lambda a,b,c:(c,b,a) if X else (a,b,c);k.boite('alub',*(q+n*.006),*S(w+.08,h+.08,.012),.003);image(k,img,tuple(q+n*.013),tuple(n),w,h,d=.001);u=np.cross([0,1,0],n);[k.cyl('noir',tuple(q+n*.012+u*a*(w/2+.022)+np.array([0,b*(h/2+.022),0])),tuple(q+n*.018+u*a*(w/2+.022)+np.array([0,b*(h/2+.022),0])),.008,n=6) for a in(-1,1) for b in(-1,1)]
def danger(k,x0,x1,z0,z1,y=0.,n=None):
    """bande de danger peinte au sol, jaune et noire, usée"""
    X=x1-x0>z1-z0;L=max(x1-x0,z1-z0);n=n or max(3,int(L/.22))
    for i in range(n): a=(i+.5)/n;k.boite('jauneu' if i%2 else 'noir',x0+(x1-x0)*(a if X else .5),y+.0022,z0+(z1-z0)*(.5 if X else a),(x1-x0)/n if X else x1-x0,.0026,z1-z0 if X else (z1-z0)/n,0)
def sirene(k,x,y,z,s=1): k.cyl('grisc',(x,y,z),(x,y,z+s*.12),.05,n=14);k.cyl('grisc',(x,y,z+s*.12),(x,y,z+s*.42),.05,.19,n=26,bouts=False);k.cyl('noir',(x,y,z+s*.41),(x,y,z+s*.125),.18,.045,n=26,bouts=False)
def herisson(k,x,y,z,t=.75,a=.4):
    for i in range(3): d=np.array([np.cos(a+i*2.094),.62*(1 if i else 1.),np.sin(a+i*2.094)])*t;c=np.array([x,y+t*.60,z]);k.ipe('toler',tuple(c-d*.95),tuple(c+d*.95),.12,.10,.012)
