# pièces communes de l'interlude I : boisages, rails, chaînes, vestiaire, lampes de mine, acier d'ORDRE
import bpy
from zones.n8 import *
from zones.mobilier import mou,rot,repere
from zones.roc import *
CH=(1.,.66,.36);LN=(.62,.76,1.);FD=(.80,.90,1.)
MAT21='''paroi 6b5a49 roche .95;parois 62533f roche .95;solm 5a4c3e gravier .97;eboul 66574a roche .95;rondin 5f4b38 ecorce .9;rondinf 47392c ecorce .92;poutre 6a543d planche .85;poutref 4f3f2f planche .88;rail 6d5a4c rouille .55 .5;ferr 4e3428 rouille .88 .15;fern 3a3532 metal .7 .5;ferp 57606a metal .55 .5;laitonm a98544 metal .4 .7;emailb c9c4b6 peint .45;emailv 41564b peint .55;toileb 3f4a58 tissu .95;toilek2 5c5340 tissu .95;toileg 55534f tissu .95;toileo 8a4a24 tissu .93;cuirm 3b2c22 peint .7;caoutm 26272a peint .8;cable2 1d1e20 peint .6;sablem a78b66 sable .97;acierz 23272b metal .45 .55;acierz2 353b41 metal .42 .6;acierz3 171a1d metal .5 .45;betz 4b4e51 voile .8;verrel e8ddc4 peint .15'''
LUE21='''filam ffb060 34;filaf ff9a48 9;ledz dfeaf2 9;ledzr ff3a30 7;ledza ffae4e 6'''
def mats21(k):
    for a in MAT21.split(';'): n,c,r,*v=a.split();k.mat(n,c,r,float(v[0]),float(v[1]) if len(v)>1 else 0.)
    for m in('paroi','parois','eboul','rondin','rondinf','toileb','toilek2','toileg','toileo'): k.mt[k.T[m]]['detail']=1
    for a in LUE21.split(';'): n,c,e=a.split();k.mat(n,c,'lueur',em=float(e))
def debut21(): k=debut();mats21(k);return k
def rondin(k,a,b,r,rg,m='rondin',n=9):
    """bois rond écorcé : légère courbure, section irrégulière, bouts sciés"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;x=np.cross(d,[.3,.2,.93] if abs(d[2])<.9 else [1,0,0]);x/=np.linalg.norm(x);y=np.cross(d,x);j=max(3,int(L/.55));o=rg.uniform(-.018,.018,(j+1,2));o[0]=o[-1]=0;R=r*(1+rg.normal(0,.035,(j+1,n)));t=np.linspace(0,L,j+1);w=np.arange(n)*2*np.pi/n
    G=np.stack([a+d*t[i]+x*o[i,0]+y*o[i,1]+(np.outer(np.cos(w),x)+np.outer(np.sin(w),y))*R[i][:,None] for i in range(j+1)]);C=np.stack([a+d*t[i]+x*o[i,0]+y*o[i,1] for i in range(j+1)]);N=G-C[:,None];N/=np.linalg.norm(N,axis=2,keepdims=True);q=np.roll(np.arange(n),-1)
    T=np.concatenate([np.stack([G[:-1],G[:-1][:,q],G[1:][:,q]],2).reshape(-1,3,3),np.stack([G[:-1],G[1:][:,q],G[1:]],2).reshape(-1,3,3)]);M=np.concatenate([np.stack([N[:-1],N[:-1][:,q],N[1:][:,q]],2).reshape(-1,3,3),np.stack([N[:-1],N[1:][:,q],N[1:]],2).reshape(-1,3,3)]);k.tri(m,T,M)
    k.tri('poutre',[[C[0],G[0,q[i]],G[0,i]] for i in range(n)]);k.tri('poutre',[[C[-1],G[-1,i],G[-1,q[i]]] for i in range(n)])
def boisage(k,x,z,l,h,axe,rg,garn=True,ecl=False):
    """cadre de mine : deux montants inclinés, chapeau encoché, coins, garnissage de planches"""
    P=(lambda u,y,v:(x+u,y,z+v)) if axe=='z' else (lambda u,y,v:(x+v,y,z+u))
    for s in(-1,1): rondin(k,P(s*(l/2+.06),-.05,0),P(s*(l/2-.10),h-.10,0),.115,rg);k.boite('poutref',*P(s*(l/2-.10),h+.02,0),.20,.05,.20,.01);k.boite('fern',*P(s*(l/2+.05),.05,0),.30,.06,.30,.01)
    rondin(k,P(-l/2-.18,h+.09,0),P(l/2+.18,h+.09+rg.uniform(-.02,.02),0),.135,rg)
    for s in(-1,1): rondin(k,P(s*(l/2-.10),h-.62,0),P(s*(l/2-.62),h-.02,0),.06,rg,'rondinf',7)
def garnissage(k,x0,x1,z0,z1,h,axe,rg,n=5):
    """planches de ciel entre deux cadres"""
    for i in range(n):
        if rg.random()<.12: continue
        t=(i+.5)/n;b=.17+rg.random()*.05;y=h+.235+rg.uniform(0,.03);a=rg.normal(0,.02)
        if axe=='z': k.boite('poutref' if rg.random()<.5 else 'poutre',x0+(x1-x0)*t,y,(z0+z1)/2,b,.035,z1-z0+.24,.006,ry=a)
        else: k.boite('poutref' if rg.random()<.5 else 'poutre',(x0+x1)/2,y,z0+(z1-z0)*t,x1-x0+.24,.035,b,.006,ry=a)
RAIL=[(-.045,0),(.045,0),(.045,.012),(.010,.022),(.010,.068),(.026,.076),(.026,.10),(-.026,.10),(-.026,.076),(-.010,.068),(-.010,.022),(-.045,.012)]
def voie(k,L,rg,ec=.60,pas=.62,y=.035,sauf=()):
    """voie étroite : traverses usées, rails, éclisses, tirefonds"""
    P=np.array(L,float);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];f=lambda t:np.array([np.interp(t,s,P[:,0]),np.interp(t,s,P[:,1])])
    for t in np.arange(.3,s[-1],pas):
        d=f(min(t+.1,s[-1]))-f(max(t-.1,0));d/=np.linalg.norm(d);c=f(t);a=float(np.arctan2(d[0],d[1]))+rg.normal(0,.03)
        if any(np.hypot(*(c-np.array(q[:2])))<q[2] for q in sauf): continue
        k.boite('poutref',c[0]+rg.normal(0,.02),y-.02,c[1],1.12+rg.uniform(-.06,.08),.11,.19,.014,ry=a)
        for e in(-1,1):
            q=c+np.array([d[1],-d[0]])*e*ec/2;[k.boite('fern',q[0]+d[1]*w,y+.045,q[1]-d[0]*w,.035,.03,.035,.006,ry=a) for w in(-.062,.062)]
    n=max(2,int(s[-1]/.5));T=np.linspace(0,s[-1],n+1);C=np.array([f(t) for t in T]);D=np.gradient(C,axis=0);D/=np.linalg.norm(D,axis=1,keepdims=True)
    for e in(-1,1):
        Q=C+np.stack([D[:,1],-D[:,0]],1)*e*ec/2;i=0
        while i<n:
            j=i+1
            while j<n and abs(np.dot(D[j],[D[i][1],-D[i][0]]))<.004: j+=1
            k.profil('rail',RAIL,(Q[i,0],y+.032,Q[i,1]),(Q[j,0],y+.032,Q[j,1]));i=j
MAILLON=None
def chaine(k,a,b,m='fern',p=.062,r=.0075):
    """chaîne à maillons alternés"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;x=np.cross(d,[.2,.1,.97]);x/=np.linalg.norm(x);y=np.cross(d,x);w=np.arange(8)*np.pi/4+np.pi/8;O=np.stack([np.cos(w)*.021,np.sign(np.sin(w))*.018+np.sin(w)*.021],1);T=[];N=[]
    for i in range(int(L/p)):
        u=x if i%2 else y;v=y if i%2 else x;c=a+d*(i+.5)*p;G=np.stack([np.stack([c+u*o[0]+d*o[1]+(u*np.cos(f)*e[0]+d*np.cos(f)*e[1]+v*np.sin(f))*r for f in(0,2.09,4.19)]) for o,e in zip(O,O/np.linalg.norm(O,axis=1,keepdims=True))])
        for j in range(8):
            g,h=G[j],G[(j+1)%8]
            for q in range(3): s=(q+1)%3;T+=[[g[q],g[s],h[s]],[g[q],h[s],h[q]]]
    T=np.array(T);f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);k.tri(m,T if True else T)
def crochet(k,x,y,z,ry=0.,m='fern'):
    """crochet de vestiaire à quatre branches et anneau"""
    k.cyl(m,(x,y+.10,z),(x,y+.20,z),.010,n=6)
    for i in range(4): a=ry+i*np.pi/2;c,s=float(np.cos(a)),float(np.sin(a));k.tuyau(m,[(x,y+.11,z),(x+c*.05,y+.02,z+s*.05),(x+c*.13,y,z+s*.13),(x+c*.16,y+.07,z+s*.16)],.009,5,.04,2)
def tenue(k,x,y,z,ry,rg,m=None,bottes_=True,casque_=True):
    """bleu de travail suspendu au crochet : veste, pantalon, bottes nouées, casque"""
    m=m or ('toileb','toilek2','toileg','toileb')[int(rg.integers(4))];M=repere(x,y,z,ry);g=int(rg.integers(999));pli=.020
    f=lambda mt,u,h,v,w,H,d,rz=0.,rx=0.,n=4,q=5:mou(k,mt,*M(u,h,v),w,H,d,n,q,ry,rx,rz,pli,g)
    f(m,0,-.36,.02,.46,.74,.20);f(m,-.27,-.42,.03,.13,.66,.14,.10);f(m,.27,-.40,.03,.13,.62,.14,-.13);f(m,0,-.04,.02,.20,.16,.15)
    f(m,-.10,-1.02,-.03,.17,.86,.16,.02);f(m,.10,-1.05,-.02,.17,.90,.16,-.03);k.tuyau('cuirm',[M(-.14,-.02,.05),M(-.17,-.30,.13),M(-.12,-.62,.13)],.012,5,.08,2)
    if bottes_:
        for s in(-1,1): f('caoutm',s*.17,-1.58,.08,.12,.34,.13,s*.10,0,4,3);f('caoutm',s*.19,-1.74,.15,.11,.10,.27,0,.35,4,3)
    if casque_: f('ocrel' if rg.random()<.6 else 'emailb',rg.uniform(-.1,.1),.10,.14,.24,.17,.30,0,.5,3,5);f('noir',0,.06,.24,.05,.05,.05,0,0,3,3)
def lampemine(k,x,y,z,ry=0.,allumee=False):
    """lampe de mineur de ceinture : accumulateur, tête, câble"""
    M=repere(x,y,z,ry);k.boite('noir',*M(0,.075,0),.13,.15,.055,.012,seg=2,ry=ry);k.boite('laitonm',*M(0,.152,0),.12,.012,.05,.003,ry=ry);k.cyl('caoutm',M(0,.215,-.01),M(0,.215,.045),.036,n=14,ch=.005);k.cyl('filam' if allumee else 'verrel',M(0,.215,.0455),M(0,.215,.050),.028,n=14);k.tuyau('cable2',[M(.045,.15,0),M(.085,.20,-.01),M(.05,.25,-.02),M(0,.235,-.01)],.006,5,.03,2)
def ampoule(k,x,y,z,haut,w=46,c=CH,cage=True,vive=True,m='filam'):
    """ampoule sous grille : douille, globe, cage, câble"""
    k.cyl('fern',(x,y+.10,z),(x,y+.20,z),.045,.030,n=12);k.cyl('noir',(x,y+.20,z),(x,haut,z),.007,n=5,bouts=False);mou(k,m,x,y,z,.085,.13,.085,2,5)
    if cage:
        for i in range(6): a=i*np.pi/3;c_,s=float(np.cos(a)),float(np.sin(a));k.tuyau('fern',[(x+c_*.045,y+.11,z+s*.045),(x+c_*.085,y+.05,z+s*.085),(x+c_*.075,y-.07,z+s*.075),(x,y-.11,z)],.0045,4,.05,2)
        k.cyl('fern',(x,y+.002,z),(x,y+.008,z),.083,n=14)
    if w: lum((x,y-.16,z),w,c,r=.06)
def wagonnet(k,x,z,ry,rg,y=.0,rx=0.,rz=0.,plein=True):
    """berline basculante : cuve en V, châssis, roues à boudin"""
    R=rot(ry,rx,rz);M=lambda u,h,v:tuple(float(q) for q in np.array([x,y,z])+R@np.array([u,h,v]));E=[(-.30,.42),(.30,.42),(.52,.78),(.52,1.08),(-.52,1.08),(-.52,.78)];n=len(E)
    for s,L in((1,.62),(-1,.62)): A=[M(u,h,s*L) for u,h in E];c=np.mean(A,0);k.tri('ferr',[[c,A[i],A[(i+1)%n]] if s>0 else [c,A[(i+1)%n],A[i]] for i in range(n)]);A2=[M(u*.94,h,s*(L-.03)) for u,h in E];c2=np.mean(A2,0);k.tri('ferr',[[c2,A2[(i+1)%n],A2[i]] if s>0 else [c2,A2[i],A2[(i+1)%n]] for i in range(n)])
    for i in(0,1,2,4,5):
        a,b=E[i],E[(i+1)%n];k.quad('ferr',M(*a,.62),M(*a,-.62),M(*b,-.62),M(*b,.62));k.quad('ferr',M(a[0]*.94,a[1]+.02,-.6),M(a[0]*.94,a[1]+.02,.6),M(b[0]*.94,b[1]+(.02 if i<2 or i>3 else 0),.6),M(b[0]*.94,b[1]+(.02 if i<2 or i>3 else 0),-.6))
    k.tuyau('rail',[M(-.53,1.09,-.62),M(.53,1.09,-.62),M(.53,1.09,.62),M(-.53,1.09,.62),M(-.53,1.09,-.60)],.022,6,.04,2)
    for s in(-1,1):
        k.ipe('fern',M(s*.22,.33,-.80),M(s*.22,.33,.80),.12,.07,.010);k.cyl('fern',M(-.36,.16,s*.36),M(.36,.16,s*.36),.028,n=8)
        for e in(-1,1): k.cyl('rail',M(e*.275,.16,s*.36),M(e*.335,.16,s*.36),.155,n=18,ch=.012);k.cyl('rail',M(e*.255,.16,s*.36),M(e*.277,.16,s*.36),.185,n=18);k.cyl('fern',M(e*.335,.16,s*.36),M(e*.365,.16,s*.36),.05,n=10)
        k.boite('fern',*M(0,.36,s*.84),.34,.12,.06,.012,ry=ry);k.cyl('fern',M(0,.36,s*.86),M(0,.36,s*.98),.03,n=8)
    if plein:
        from zones.roche import rochers
        rochers(k,'eboul',[(*M(rg.uniform(-.28,.28),.80+rg.uniform(-.05,.12),rg.uniform(-.42,.42)),float(rg.uniform(.13,.26))) for _ in range(17)],rg)
def feuillet(k,nom,x,y,z,w,d,ry): plan(k,nom,x,y,z,w,d,ry)
