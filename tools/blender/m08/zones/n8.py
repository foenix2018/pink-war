# pièces communes du chapitre 8 : niveaux scellés du complexe JANUS (voiles moulés, charpentes, bardages, réseaux, lampes)
import math,numpy as np
from zones.commun import *
from modeles import pose
MATS='''hang 4f5358 hangar .46;hangs 484c51 hangar .34;hangc 777a79 hangar .6;voil 74736f voile .85;voils 4d4f52 voile .85;voilc 8d8b84 voile .85;bacg 48525b bac .5 .35;bacs 2b3239 bac .5 .4;bacb 34485a bac .5 .35;riv 565c62 rivet .5 .55;rivs 33383d rivet .5 .55;dal 343a41 dallec .5;dalc 414850 dallec .5;laqb b9bfc3 laquep .35 .1;laqg 39434c laquep .35 .3;laqn 191d22 laquep .3 .3;laqm 7e1f4b laquep .35 .2;vol 626a71 volet .5 .4;vols 353c43 volet .5 .4;jaunep b98a22 peint .6;blancp a9a79e peint .7;magp 9a2458 peint .6;pal 6b4f34 planche .85;coule 7d7a73 coffrage .8;coules 54555a coffrage .85;graph 22272c metal .5 .4;acj a87d1e metal .5 .2;acm 6d1f43 metal .45 .3;caill 5c6266 caillebotis .5 .4;larm 666d71 larmee .45 .7;larms 40464b larmee .45 .7'''
LU='''tubf cfe0ee 9;tubw ffd9b0 9;tubm ff4f9f 7;ledm ff3f93 6;ledc 6fdcff 5;leda ffb24a 6;ledr ff3b30 6;ledg 5dff9a 4;sod ffa850 14;blch e6edf2 12;coeur ff3a94 5;coeurb ffb3d6 9;fenr 7fb4d6 .5;fenw ffcf9a .8'''
LUM=[]
def debut():
    k=Kit();palette(k);LUM.clear()
    for a in MATS.split(';'): n,c,r,*v=a.split();k.mat(n,c,r,float(v[0]),float(v[1]) if len(v)>1 else 0.)
    for a in LU.split(';'): n,c,e=a.split();k.mat(n,c,'lueur',em=float(e))
    return k
FR=(.80,.90,1.);WA=(1.,.76,.50);SO=(1.,.60,.26);MA=(1.,.20,.52);CY=(.36,.80,1.);RO=(1.,.16,.10)
def lum(p,w,c,ang=None,vers=None,vif=False,r=.2): LUM.append((p,w,c,ang,vers,vif,r))
def lampes8(g,L=None):
    for p,w,c,ang,vers,vif,r in(L if L is not None else LUM):
        if ang: g['projecteur'](p,vers or (p[0],0,p[2]),w,c,ang,r,.7,vif)
        else: lampe(g,p,w,c,r,vif)
class Face:
    """repère d'un mur : u le long, h la hauteur, d la saillie vers la pièce. axe 'x' : mur de direction x placé en z=f ; s : côté de la pièce"""
    def __init__(s,k,axe,f,cote): s.k,s.X,s.f,s.c=k,axe=='x',f,cote;s.n=(0,0,cote) if s.X else (cote,0,0);s.ry=math.atan2(s.n[0],s.n[2])
    def P(s,u,h,d=0.): return (u,h,s.f+s.c*d) if s.X else (s.f+s.c*d,h,u)
    def b(s,m,u,h,d,lu,lh,ld,ch=.008): p=s.P(u,h,d);s.k.boite(m,*p,lu if s.X else ld,lh,ld if s.X else lu,ch)
    def e(s,m,u0,u1,h0,h1,d0,d1,ch=.008): s.b(m,(u0+u1)/2,(h0+h1)/2,(d0+d1)/2,abs(u1-u0),abs(h1-h0),abs(d1-d0),ch)
    def img(s,nom,u,h,w,H,d=.01,eclat=1.,alpha=False): image(s.k,nom,s.P(u,h,0),s.n,w,H,eclat,d,alpha)
    def cyl(s,m,a,b,r,n=12): s.k.cyl(m,s.P(*a),s.P(*b),r,n=n)
    def tuyau(s,m,L,r,n=10,coude=.14): s.k.tuyau(m,[s.P(*p) for p in L],r,n,coude)
    def pose(s,nom,u,h,d,ry=0.,**o): p=s.P(u,h,d);pose(s.k,nom,*p,ry=s.ry+ry,**o)
def bouts(a,b,trous):
    """tronçons pleins d'un mur percé ; trous : (centre, largeur, hauteur)"""
    L=[];c=a
    for t in sorted(trous):
        if t[0]-t[1]/2>c: L.append((c,t[0]-t[1]/2))
        c=max(c,t[0]+t[1]/2)
    if c<b: L.append((c,b))
    return L
def cadre(F,c,w,h,ep=.26,m='graph',bande=True,lum_=None,larg=.34):
    """encadrement de porte : montants, linteau, bandes, retour"""
    for s in(-1,1):
        F.e(m,c+s*w/2,c+s*(w/2+larg),0,h+larg,-.02,ep,.02);F.e('galva',c+s*(w/2+.03),c+s*(w/2+.09),0,h,ep-.01,ep+.02,.005)
        if bande:
            for j in range(int(h*.42/.28)): F.b('jaunep' if j%2 else 'noir',c+s*(w/2+larg*.64),.14+j*.28,ep+.004,larg*.44,.27,.012,.002)
        for j in range(6): F.cyl('acier',(c+s*(w/2+larg*.5),h*.46+j*h*.1,ep-.01),(c+s*(w/2+larg*.5),h*.46+j*h*.1,ep+.02),.022,8)
    F.e(m,c-w/2,c+w/2,h,h+larg,-.02,ep,.02);F.e('galva',c-w/2,c+w/2,h+.02,h+.07,ep-.01,ep+.02,.004)
    if lum_: F.e('noir',c-w*.34,c+w*.34,h+larg*.35,h+larg*.80,ep-.01,ep+.05,.01);F.e(lum_,c-w*.33,c+w*.33,h+larg*.46,h+larg*.68,ep+.045,ep+.058,.003)
def voile(F,a,b,H,trous=(),pas=4.2,m='voil',hp=3.2,pil=None,h0=0.,bas='coules',tete=True):
    """voile de béton : grands panneaux coffrés, joints creux, trous de banche, plinthe, pilastres"""
    for u0,u1 in bouts(a,b,trous): pan(F,u0,u1,h0,H,pas,m,hp,bas)
    for c,w,h in trous:
        if h<H: pan(F,c-w/2,c+w/2,h,H,pas,m,hp,None)
    if pil:
        for u in np.arange(a+pil/2,b,pil):
            if any(abs(u-t[0])<t[1]/2+.7 for t in trous): continue
            F.e('coule',u-.35,u+.35,h0,H-.1,.10,.36,.04);F.e('jaunep',u-.355,u+.355,h0+.25,h0+1.05,.12,.364,.03);[F.e('noir',u-.358,u+.358,h0+.33+j*.24,h0+.44+j*.24,.13,.367,.02) for j in range(3)]
    if tete: F.e('coules',a,b,H-.02,H+.24,-.25,.18,.02)
def pan(F,u0,u1,h0,h1,pas,m,hp,bas):
    n=max(1,round((u1-u0)/pas));r=max(1,round((h1-h0)/hp));g=.012
    F.e('joint',u0,u1,h0,h1,-.24,.07,0)
    for i in range(n):
        for j in range(r):
            x0,x1=u0+(u1-u0)*i/n,u0+(u1-u0)*(i+1)/n;y0,y1=h0+(h1-h0)*j/r,h0+(h1-h0)*(j+1)/r
            F.e(m,x0+g,x1-g,y0+g,y1-g,0,.10,.014)
            if x1-x0>1.6 and y1-y0>1.4 and y0<6:
                for q in(.2,.8):
                    for p in(.22,.78): F.cyl('noir',(x0+(x1-x0)*q,y0+(y1-y0)*p,.09),(x0+(x1-x0)*q,y0+(y1-y0)*p,.102),.024,8)
    if bas: F.e(bas,u0,u1,h0,h0+.26,.0,.135,.014)
def bardage(F,a,b,H,trous=(),pas=6.,m='bacs',soc=1.15,pot='graph',lisse=2.4,socm='coules',liseré='acm',plinthe=True):
    """paroi d'atelier : socle béton, poteaux HEB, bac acier nervuré, lisses, cornière, liseré"""
    for u0,u1 in bouts(a,b,trous):
        F.e(socm,u0,u1,0,soc,-.24,.15,.02);F.e('galva',u0,u1,soc,soc+.05,-.1,.19,.006);bac(F,u0,u1,soc+.05,H,m)
        if liseré: F.e(liseré,u0,u1,soc+.34,soc+.44,.05,.082,.004)
        if plinthe: F.e('jaunep',u0,u1,.10,.20,.14,.156,.002)
    for c,w,h in trous:
        if h<H: bac(F,c-w/2,c+w/2,h,H,m)
    for h in np.arange(soc+lisse,H-.6,lisse):
        for u0,u1 in bouts(a,b,[t for t in trous if t[2]+.4>h]): F.k.profil('grisc',[(-.05,-.07),(.05,-.07),(.05,-.055),(-.035,-.055),(-.035,.055),(.05,.055),(.05,.07),(-.05,.07)],F.P(u0,h,.11),F.P(u1,h,.11))
    n=max(1,round((b-a)/pas))
    for i in range(n+1):
        u=a+(b-a)*i/n;u=min(max(u,a+.16),b-.16)
        if any(abs(u-t[0])<t[1]/2+.42 for t in trous): continue
        poteau(F,u,H,pot)
def bac(F,u0,u1,h0,h1,m):
    """tôle nervurée : la nervure est modelée, un pli tous les 0,5 m"""
    n=max(1,int((u1-u0)/.5));p=(u1-u0)/n;S=[]
    for i in range(n): x=u0+i*p;S+=[(x,.035),(x+p*.56,.035),(x+p*.64,.078),(x+p*.92,.078)]
    S+=[(u1,.035)];T=[]
    for (a,c),(b,d) in zip(S[:-1],S[1:]):
        A,B,C,D=F.P(a,h0,c),F.P(b,h0,d),F.P(b,h1,d),F.P(a,h1,c);q=[[A,B,C],[A,C,D]] if (F.X==(F.c>0)) else [[A,C,B],[A,D,C]];T+=q
    F.k.tri(m,T)
    F.e('joint',u0,u1,h0,h1,-.22,-.20,0)
def poteau(F,u,H,m='graph',l=.26,p=.30):
    F.e(m,u-l/2,u+l/2,0,H,.16,.18,.004);F.e(m,u-l/2,u+l/2,0,H,.16+p-.02,.16+p,.004);F.e(m,u-.008,u+.008,0,H,.17,.16+p-.01,0)
    F.e(m,u-l/2-.06,u+l/2+.06,0,.03,.13,.20+p,.004)
    for s in(-1,1): F.cyl('acier',(u+s*(l/2+.02),.03,.16+p*.8),(u+s*(l/2+.02),.075,.16+p*.8),.018,8);F.e(m,u+s*.02-.006,u+s*(l/2)-.006,H*.5,H*.5+.012,.18,.15+p,0)
    F.e('jaunep',u-l/2-.004,u+l/2+.004,.5,1.5,.16+p-.021,.164+p,.002);[F.e('noir',u-l/2-.005,u+l/2+.005,.58+j*.3,.72+j*.3,.16+p-.02,.166+p,.002) for j in range(3)]
def labo(F,a,b,H,trous=(),pas=1.5,m='laqg',m2='laqb',led='ledc',hb=2.6,bas=.16):
    """paroi HELIX : cassettes laquées à joints creux, bande claire, filet lumineux, plinthe inox"""
    for u0,u1 in bouts(a,b,trous):
        F.e('noir',u0,u1,0,H,-.24,.04,0);n=max(1,round((u1-u0)/pas));w=(u1-u0)/n;F.e('inox',u0,u1,0,bas,0,.11,.01)
        L=[bas+.02,hb*.42,hb];q=hb
        while q+2.4<H-.3: q+=2.4;L.append(q)
        L.append(H-.02)
        for i in range(n):
            for j in range(len(L)-1): F.e(m2 if j==1 else m,u0+i*w+.008,u0+(i+1)*w-.008,L[j]+.008,L[j+1]-.008,.02,.085,.012)
        if led: F.e(led,u0+.05,u1-.05,hb+.012,hb+.034,.075,.092,.002);F.e('graph',u0,u1,hb-.02,hb+.06,.04,.080,.004)
    for c,w,h in trous:
        if h<H: F.e('noir',c-w/2,c+w/2,h,H,-.24,.04,0);n=max(1,round(w/pas));[F.e(m,c-w/2+i*w/n+.008,c-w/2+(i+1)*w/n-.008,h+.01,H-.02,.02,.085,.012) for i in range(n)]
def dallage(k,m,R,pas=5.,g=.012,b=.006,y=0.,ep=.12,fond=True,bouche='joint'):
    """dalles coulées en place : une pièce par trame, joints sciés garnis"""
    for x0,x1,z0,z1 in R:
        nx,nz=max(1,round((x1-x0)/pas)),max(1,round((z1-z0)/pas));w,d=(x1-x0)/nx,(z1-z0)/nz
        if fond: k.quad(bouche,(x0,y-.012,z1),(x1,y-.012,z1),(x1,y-.012,z0),(x0,y-.012,z0))
        for i in range(nx):
            for j in range(nz): dalle1(k,m if isinstance(m,str) else m[(i*7+j*13+int(x0))%len(m)],x0+i*w+g/2,x0+(i+1)*w-g/2,z0+j*d+g/2,z0+(j+1)*d-g/2,y,b)
def dalle1(k,m,x0,x1,z0,z1,y,b):
    a=[(x0+b,y,z1-b),(x1-b,y,z1-b),(x1-b,y,z0+b),(x0+b,y,z0+b)];c=[(x0,y-.02,z1),(x1,y-.02,z1),(x1,y-.02,z0),(x0,y-.02,z0)];k.quad(m,*a)
    for i in range(4): j=(i+1)%4;k.quad(m,c[i],c[j],a[j],a[i])
def decoupe(R,T):
    """rectangles R privés des rectangles T"""
    for t in T:
        S=[]
        for x0,x1,z0,z1 in R:
            a,b,c,d=max(x0,t[0]),min(x1,t[1]),max(z0,t[2]),min(z1,t[3])
            if a>=b or c>=d: S.append((x0,x1,z0,z1));continue
            if z0<c: S.append((x0,x1,z0,c))
            if d<z1: S.append((x0,x1,d,z1))
            if x0<a: S.append((x0,a,c,d))
            if b<x1: S.append((b,x1,c,d))
        R=S
    return R
def bande(k,m,x0,x1,z0,z1,y=.003): k.quad(m,(x0,y,z1),(x1,y,z1),(x1,y,z0),(x0,y,z0))
def cadre_sol(k,m,x0,x1,z0,z1,e=.12,y=.003): bande(k,m,x0,x1,z0,z0+e,y);bande(k,m,x0,x1,z1-e,z1,y);bande(k,m,x0,x0+e,z0+e,z1-e,y);bande(k,m,x1-e,x1,z0+e,z1-e,y)
def zebra(k,x0,x1,z0,z1,m='jaunep',l=.22,y=.003,fond='noir'):
    """bande de danger : fond sombre, obliques peintes"""
    if fond: bande(k,fond,x0,x1,z0,z1,y)
    X=(x1-x0)>=(z1-z0);L=(x1-x0) if X else (z1-z0);E=(z1-z0) if X else (x1-x0);u=0.
    while u<L-E*.2:
        a=[(u,0),(min(L,u+l),0),(min(L,u+l+E),E),(min(L,u+E),E)];q=[(x0+p[0],y+.002,z0+p[1]) if X else (x0+p[1],y+.002,z0+p[0]) for p in a];q=q if not X else q[::-1];k.quad(m,*q);u+=2*l
def caniveau(k,x0,x1,z0,z1,m='caill',prof=.22):
    """caniveau : cuvette, feuillure, grille"""
    k.quad('noir',(x0,-prof,z1),(x1,-prof,z1),(x1,-prof,z0),(x0,-prof,z0))
    for a,b in(((x0,z0),(x1,z0)),((x1,z0),(x1,z1)),((x1,z1),(x0,z1)),((x0,z1),(x0,z0))): k.quad('coules',(a[0],-prof,a[1]),(a[0],0,a[1]),(b[0],0,b[1]),(b[0],-prof,b[1]))
    e=.035
    for c in((x0,x0+e,z0,z1),(x1-e,x1,z0,z1),(x0+e,x1-e,z0,z0+e),(x0+e,x1-e,z1-e,z1)): k.entre('galva',(c[0],-.05,c[2]),(c[1],.004,c[3]),.002)
    X=(x1-x0)>(z1-z0);L=(x1-x0) if X else (z1-z0);n=max(1,round(L/1.0))
    for i in range(n):
        a,b=(x0+e+(x1-x0-2*e)*i/n,x0+e+(x1-x0-2*e)*(i+1)/n) if X else (z0+e+(z1-z0-2*e)*i/n,z0+e+(z1-z0-2*e)*(i+1)/n);c,d=(z0+e,z1-e) if X else (x0+e,x1-e);m_=max(3,round((d-c)/.045));q=max(3,round((b-a)/.12))
        for j in range(m_+1): v=c+(d-c)*j/m_;k.boite('galva',*(((a+b)/2,-.012,v) if X else (v,-.012,(a+b)/2)),*((b-a-.01,.024,.005) if X else (.005,.024,b-a-.01)),0)
        for j in range(q+1): v=a+.006+(b-a-.012)*j/q;k.boite('galva',*((v,-.006,(c+d)/2) if X else ((c+d)/2,-.006,v)),*((.005,.012,d-c) if X else (d-c,.012,.005)),0)
def treillis(k,a,b,h,m='graph',n=None,e=.13,bas=True):
    """poutre treillis : membrures en H, montants et diagonales tubulaires, goussets"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);n=n or max(2,round(L/(h*1.35)));q=np.array([0,h,0]);k.ipe(m,a,b,e*1.1,e,.010);k.ipe(m,a+q,b+q,e*1.1,e,.010);D=d/L
    for i in range(n):
        p,r=a+d*i/n,a+d*(i+1)/n;c=(p+r)/2;k.cyl(m,p,c+q,.036,n=8,bouts=False);k.cyl(m,c+q,r,.036,n=8,bouts=False)
        for w in(p,c+q): k.boite(m,*(w+(np.array([0,.07,0]) if w is p else -np.array([0,.07,0]))),*(np.abs(D)*.26+np.array([.012,.15,.012])*(1-np.abs(D))+np.abs(D)*0),.004)
def charpente(k,x0,x1,z0,z1,H,axe='x',pas=7.5,h=1.05,pannes=2.5,bacm='bacs',trous=(),ferme='graph',ep=.16):
    """toiture vue d'en bas : fermes, pannes, bac acier, trouées éventuelles (x0,x1,z0,z1)"""
    X=axe=='x';A,B=(z0,z1) if X else (x0,x1);n=max(1,round((B-A)/pas))
    for i in range(n+1):
        v=min(max(A+(B-A)*i/n,A+.35),B-.35);treillis(k,*(((x0+.3,H-h-.22,v),(x1-.3,H-h-.22,v)) if X else ((v,H-h-.22,z0+.3),(v,H-h-.22,z1-.3))),h,ferme)
    C,D=(x0,x1) if X else (z0,z1);m=max(1,round((D-C)/pannes))
    for i in range(m+1): v=min(max(C+(D-C)*i/m,C+.15),D-.15);k.ipe('grisc',*(((v,H-.12,z0),(v,H-.12,z1)) if X else ((x0,H-.12,v),(x1,H-.12,v))),.17,.08,.007)
    for r in decoupe([(x0,x1,z0,z1)],trous): plafond_bac(k,*r,H,bacm,'x' if X else 'z')
def plafond_bac(k,x0,x1,z0,z1,H,m,axe='x'):
    """bac nervuré en sous-face ; nervures perpendiculaires aux pannes"""
    X=axe=='x';A,B=(z0,z1) if X else (x0,x1);n=max(1,int((B-A)/.6));p=(B-A)/n;S=[]
    for i in range(n): u=A+i*p;S+=[(u,H),(u+p*.58,H),(u+p*.66,H+.06),(u+p*.92,H+.06)]
    S.append((B,H));T=[]
    for (a,c),(b,d) in zip(S[:-1],S[1:]):
        if X: q=[(x0,c,a),(x1,c,a),(x1,d,b),(x0,d,b)]
        else: q=[(a,c,z1),(a,c,z0),(b,d,z0),(b,d,z1)]
        T+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
    k.tri(m,T)
def reglette8(k,x,y,z,L=1.5,axe='x',lu='tubf',susp=None,w=0,c=FR,etat=1):
    """réglette étanche : corps, vasque, brides, suspente, câble"""
    X=axe=='x';D=lambda a,b,c_:(a,b,c_) if X else (c_,b,a);k.boite('grisc',x,y+.035,z,*D(L,.05,.13),.012);k.boite(lu if etat else 'opale',x,y-.004,z,*D(L-.06,.044,.085),.016,2)
    for s in(-1,1): k.boite('noir',x+(s*(L/2-.02) if X else 0),y+.02,z+(0 if X else s*(L/2-.02)),*D(.035,.075,.125),.008)
    if susp:
        for s in(-.36,.36): p=(x+(s*L if X else 0),z+(0 if X else s*L));k.cyl('acier',(p[0],y+.06,p[1]),(p[0],susp,p[1]),.004,n=5,bouts=False)
    if w and etat: lum((x,y-.08,z),w,c,r=.25)
def gamelle(k,x,y,z,susp,lu='blch',w=60,c=FR,r=.30,etat=1,ang=112):
    """projecteur industriel en cloche"""
    S=[(.045,.34),(.075,.30),(.085,.20),(.16,.13),(r,.0),(r+.012,-.012)];n=20
    for (a,b),(d,e) in zip(S[:-1],S[1:]): k.cyl('graph',(x,y+e,z),(x,y+b,z),d,a,n=n,bouts=False);k.cyl('laqb',(x,y+b,z),(x,y+e,z),max(.01,a-.012),d-.012,n=n,bouts=False)
    k.cyl('noir',(x,y+.32,z),(x,y+.46,z),.05,n=12,ch=.01);k.cyl(lu if etat else 'opale',(x,y+.05,z),(x,y+.10,z),r*.62,n=16);k.cyl('acier',(x,y+.46,z),(x,susp,z),.006,n=5,bouts=False)
    if etat and w: lum((x,y-.02,z),w*8,c,ang,r=.18)
def projo(F,u,h,w=300,c=SO,lu='sod',vers=None,ang=95,d=.55,etat=1):
    """projecteur mural : bras, étrier, boîtier à ailettes, vitre"""
    F.e('graph',u-.11,u+.11,h-.14,h+.14,.08,.13,.01);F.tuyau('graph',[(u,h,.1),(u,h+.05,d*.7),(u,h-.02,d)],.026,8);F.e('graph',u-.24,u+.24,h-.20,h-.02,d-.13,d+.13,.03);[F.e('noir',u-.2+j*.08,u-.18+j*.08,h-.03,h+.03,d-.11,d+.11,.002) for j in range(6)]
    F.e(lu if etat else 'opale',u-.19,u+.19,h-.214,h-.196,d-.095,d+.095,.006)
    if etat: lum(F.P(u,h-.26,d),w,c,ang,vers and F.P(*vers) or F.P(u,0,d+1.6),r=.15)
def reseau(F,a,b,h,rg,mats=('grisc','rouges','vert','galva'),n=3,d=.42,pas=2.4,rmax=.10):
    """nappe de tuyauteries : tubes, colliers, brides, vannes"""
    y=h
    for i in range(n):
        r=float(rg.uniform(.035,rmax));m=mats[int(rg.integers(len(mats)))];y-=r+.05;F.cyl(m,(a,y,d-.1),(b,y,d-.1),r,14)
        for u in np.arange(a+pas*rg.uniform(.2,.9),b-.3,pas*rg.uniform(1.6,2.4)): F.cyl(m,(u-.022,y,d-.1),(u+.022,y,d-.1),r+.032,14)
        if rg.random()<.5: u=a+(b-a)*rg.uniform(.2,.8);F.cyl('fonte',(u-.09,y,d-.1),(u+.09,y,d-.1),r+.03,12);F.cyl('acier',(u,y,d-.1),(u,y,d-.1+r+.16),.012,8);F.k.tuyau('rouges',[F.P(u+.10*math.cos(t),y+.10*math.sin(t),d-.1+r+.16) for t in np.linspace(0,2*math.pi,13)],.011,6,.0,1)
        y-=r
    for u in np.arange(a+.5,b,pas): F.e('galva',u-.025,u+.025,y-.05,h+.06,.10,d+.02,.004);F.e('galva',u-.03,u+.03,y-.06,y-.02,.1,d+.06,.004)
def cables(F,a,b,h,rg,l=.32,n=7,d=.32):
    c=[(('cable','noir','rouges','bleu','caout','jaunep')[int(rg.integers(6))],float(rg.uniform(.010,.022))) for _ in range(n)];F.k.chemin('galva',F.P(a,h,d),F.P(b,h,d),l,.07,c)
    for u in np.arange(a+.4,b,1.8): F.e('galva',u-.02,u+.02,h-.04,h-.005,.08,d+l/2,.003);F.e('galva',u-.02,u+.02,h-.18,h-.005,.08,.11,.003)
def gaine8(k,a,b,w=.7,h=.45,m='galva',pend=None,joint=1.4):
    """gaine rectangulaire à brides"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);D=np.abs(d/L);u=np.array([D[2],0,D[0]]);S=D*L+u*w+np.array([0,h,0]);k.boite(m,*(a+b)/2,*S,.006)
    n=max(1,round(L/joint))
    for i in range(n+1): p=a+d*i/n;k.boite(m,*p,*(D*.05+u*(w+.07)+np.array([0,h+.07,0])),.004)
    if pend:
        for i in range(0,n+1,2):
            for s in(-1,1): p=a+d*min(max(i/n,.02),.98)+u*s*(w/2+.05);k.cyl('acier',(p[0],p[1]-h/2-.05,p[2]),(p[0],pend,p[2]),.006,n=5,bouts=False)
def gardecorps(k,L,y,h=1.08,m='jauneu',pas=1.5,plinthe=True,r=.021):
    """garde-corps : montants, main courante, lisse, plinthe ; L : points (x,z)"""
    for a,b in zip(L[:-1],L[1:]):
        A=np.array([a[0],y,a[1]] if len(a)==2 else a,float);B=np.array([b[0],y,b[1]] if len(b)==2 else b,float);d=B-A;l=np.linalg.norm(d);n=max(1,round(l/pas))
        for q in(h,h*.55): k.cyl(m,A+[0,q,0],B+[0,q,0],r if q==h else r*.8,n=10,bouts=False)
        for i in range(n+1): p=A+d*i/n;k.cyl(m,p,p+[0,h,0],r,n=10);k.boite(m,p[0],p[1]+.006,p[2],.11,.012,.11,.002)
        if plinthe: k.boite(m,*((A+B)/2+[0,.075,0]),abs(d[0])+.006,.13+abs(d[1]),abs(d[2])+.006,.001) if abs(d[1])<.01 else None
def porte8(k,nom,axe,f,c,w,h,m='laqg',img=None,led='ledm',ep=.16):
    """porte coulissante à deux vantaux : pièces mobiles nom-a et nom-b"""
    for s,t in((-1,'a'),(1,'b')):
        P=f'{nom}-{t}';piece(k,(m,'graph','galva','noir','jaunep','caout','acm','laqb',led,'acier'),P);q=lambda n:n+'@'+P;X=axe=='x';u=s*w/4;l=w/2-.006
        def b(mm,uu,y,v,lu,ly,lv,ch=.008): k.boite(q(mm),c+u+uu if X else f+v,y,f+v if X else c+u+uu,lu if X else lv,ly,lv if X else lu,ch)
        b(m,0,h/2,0,l,h,ep*.6,.0);b('caout',-s*(l/2-.012),h/2,0,.03,h-.02,ep*.72,.004)
        for v in(-1,1):
            e=v*ep*.36
            for a in(-1,1): b('graph',a*(l/2-.10),h/2,e,.19,h-.01,ep*.28,.012)
            for y in(.13,h*.36,h*.70,h-.11): b('graph',0,y,e,l-.36,.20,ep*.28,.012)
            for y,H in((h*.245,h*.36-.45),(h*.53,h*.34-.24),(h*.85,h*.30-.36)):
                b('galva',0,y,e*.86,l-.62,H*.86,ep*.12,.02);[b('noir',0,y-H*.3+j*H*.2,e*1.04,l-.9,.03,ep*.04,.004) for j in range(4)]
            b('jaunep',0,.13,v*ep*.51,l-.44,.13,.006,0);[b('noir',-l/2+.42+j*.36,.13,v*ep*.515,.16,.132,.006,0) for j in range(int((l-.6)/.36))]
            b(led,-s*(l/2-.24),h*.53,v*ep*.52,.030,h*.30,.012,.004)
            for y in np.linspace(.5,h-.4,6): b('acier',s*(l/2-.10),float(y),v*ep*.51,.036,.036,.014,.004)
    return
def ouvert(k,x0,x1,z0,z1,y): pass
def baie(k,x,y,z,ry,rg,w=.62,d=1.05,h=2.1,led=('ledc','ledg','ledc','leda'),porte=True,m='graph',plein=.8,simple=False,part=None):
    """baie informatique : montants, tiroirs, voyants, ventilateurs, porte grillagée, câbles au dos"""
    c,s=math.cos(ry),math.sin(ry);R=lambda u,v:(x+u*c+v*s,z-u*s+v*c)
    def b(mm,u,yy,v,a,e,f,ch=.004): p=R(u,v);k.boite(mm,p[0],y+yy,p[1],a,e,f,ch,ry=ry)
    b(m,0,h/2,-.02,w,h,d-.10,.012);b('noir',0,h/2,d/2-.075,w-.07,h-.10,.03,0)
    for q in(-1,1): b(m,q*(w/2-.02),h/2,d/2-.035,.04,h,.07,.006)
    b(m,0,h-.03,d/2-.035,w-.08,.06,.07,.006);b(m,0,.05,d/2-.035,w-.08,.10,.07,.006)
    yy=.14
    while yy<h-.16:
        u=int(rg.choice([1,1,2,2,4]));H=.0445*u
        if yy+H>h-.09: break
        if rg.random()<plein:
            b('laqn' if rg.random()<.6 else 'graph',0,yy+H/2,d/2-.05,w-.11,H-.006,.03,.003)
            if not simple:
                for j in range(int(rg.integers(1,4))): b(led[int(rg.integers(len(led)))],-w/2+.09+j*.032+rg.random()*.02,yy+H/2,d/2-.033,.011,.007,.004,0)
                if u>1:
                    for j in range(5): b('noir',-.04+j*.055,yy+H/2,d/2-.0335,.042,H*.55,.003,0)
            else: b(led[int(rg.integers(len(led)))],-w/2+.12,yy+H/2,d/2-.033,.06,.007,.004,0)
        yy+=H+.004
def bidons(k,x,z,rg,n=3,y=0.,m=('steel-drum-yellow@2','steel-drum@2')):
    for i in range(n): a=i*2.4+rg.random();pose(k,m[int(rg.integers(len(m)))],x+(.36*math.cos(a) if n>1 else 0),y,z+(.36*math.sin(a) if n>1 else 0),ry=rg.random()*6,K=6)
def charge(k,x,z,ry=0.,y=0.,lod=1,rangs=1,m=None):
    """palettes de pièces sous film"""
    for j in range(rangs): pose(k,f'wrapped-pallet-load@{lod}',x,y+j*1.32,z,ry=ry+j*.03,K=7,teinte=FILM[int(abs(x*7+z*3))%3])
FILM=[lambda r,g,b:(.26*(r+.35),.29*(g+.4),.33*(b+.5)),lambda r,g,b:(r*.55,g*.52,b*.50),lambda r,g,b:(.20*(r+.3),.22*(g+.3),.25*(b+.35))]
def camera8(F,u,h,ry=0.): F.pose('security_camera_01',u,h,.42,ry=ry+math.pi,cible=700,K=5)
def coffretmural(F,u,h,rg,nom=None): nom=nom or ('utility_box_01','power_box_01','junction-cabinet@1')[int(rg.integers(3))];F.pose(nom,u,h,{'utility_box_01':.32,'power_box_01':.26,'junction-cabinet@1':.24}[nom],cible=None if '@' in nom else 700,K=5,teinte=(lambda r,g,b:tuple(.55*v+.10 for v in(g*.9,g*.95,g))) if nom=='utility_box_01' else None)
def suintement(k,F,u,h,w,H): F.img('suie',u,h,w,H,d=.108,alpha=True)
def pluie_flaques(k,L,rg):
    for x,z,a,b in L: flaque(k,x,z,a,b,rg,.0045,float(rg.uniform(0,3)),'flaq')
def nuit8(g,f=.05): g['nuit'](f,(.42,.52,.75))
# ---- le terminal : dalle de la station au-dessus, puits de lumière et de pluie
HD=15.
PUITS=[(26,44,56,86),(82,96,62,84)]
PILES=[(20,50),(20,72),(50,52),(50,90),(74,52),(74,90)]
def bras(k,x,z,ry,lod=2,ech=1.35,part=None):
    """bras soudeur seul, sans sa cage"""
    c,s=math.cos(ry),math.sin(ry);u,v=.45*ech,-.55*ech;f=lambda c_:(c_[:,0]>-.02)&(c_[:,0]<1.)&(c_[:,2]>-1.25)&(c_[:,2]<1.15)&~((c_[:,2]>.55)&(c_[:,1]<1.18));pose(k,f'robot-arm@{lod}',x-(u*c+v*s),0,z-(-u*s+v*c),ry=ry,ech=ech,garde=f,part=part)
def pile(k,x,z,H,c=.7):
    k.boite('coule',x,H/2,z,2*c,H,2*c,.09);k.boite('coules',x,.16,z,2*c+.24,.32,2*c+.24,.04)
    for h in(.72,1.18): k.boite('jaunep',x,h,z,2*c+.02,.22,2*c+.02,.088);k.boite('noir',x,h+.23,z,2*c+.018,.22,2*c+.018,.088)
    for h in np.arange(3.2,H-1,3.2): k.boite('joint',x,h,z,2*c-.02,.02,2*c-.02,0);
    for a,b in((c,0),(-c,0),(0,c),(0,-c)):
        k.boite('galva',x+a*1.01,3.0,z+b*1.01,.05 if a else .10,3.6,.05 if b else .10,.004)
def dalle_station(k,x0,x1,z0,z1,rangs,rg,puits=PUITS,H=HD):
    """sous-face de la station : poutres maîtresses, nervures, voûtains coffrés, réseaux suspendus"""
    P=[(max(a,x0),min(b,x1),max(c,z0),min(d,z1)) for a,b,c,d in puits if a<x1 and b>x0 and c<z1 and d>z0]
    for a,b,c,d in decoupe([(x0,x1,z0,z1)],P):
        n,m=max(1,round((b-a)/3)),max(1,round((d-c)/6));[k.quad('coffs',(a+(b-a)*i/n,H,c+(d-c)*j/m),(a+(b-a)*(i+1)/n,H,c+(d-c)*j/m),(a+(b-a)*(i+1)/n,H,c+(d-c)*(j+1)/m),(a+(b-a)*i/n,H,c+(d-c)*(j+1)/m)) for i in range(n) for j in range(m)]
    def troncons(fix,a,b,axe):
        T=[((q[0]+q[1])/2,q[1]-q[0],0) if axe=='x' else ((q[2]+q[3])/2,q[3]-q[2],0) for q in P if (q[2]+.1<fix<q[3]-.1 if axe=='x' else q[0]+.1<fix<q[1]-.1)];return bouts(a,b,T)
    for z in rangs:
        for a,b in troncons(z,x0,x1,'x'): k.boite('coules',(a+b)/2,H-.95,z,b-a,1.9,1.1,.05)
    for x in np.arange(math.ceil(x0/6)*6,x1+.01,6):
        for a,b in troncons(x,z0,z1,'z'): k.boite('coules',x,H-.45,(a+b)/2,.42,.9,b-a,.03)
    for a,b,c,d in P:
        for u,v,f,ax in((a,b,c,'x'),(a,b,d,'x'),(c,d,a,'z'),(c,d,b,'z')):
            k.boite('coule',*(((u+v)/2,H+.1,f) if ax=='x' else (f,H+.1,(u+v)/2)),*((v-u+.6,2.4,.6) if ax=='x' else (.6,2.4,v-u+.6)),.05)
def puits_haut(k,q,rg,h1=27.,H=HD,cotes='nsew'):
    """parois du puits au-dessus de la dalle : voiles, coursive, feux, réseaux"""
    a,b,c,d=q;F=[]
    for n,ax,f,s,u,v in(('n','x',c,1,a,b),('s','x',d,-1,a,b),('w','z',a,1,c,d),('e','z',b,-1,c,d)):
        if n not in cotes: continue
        A=Face(k,ax,f,s);pan(A,u,v,H+1.2,h1,5.,'voils',3.6,None);reseau(A,u+.4,v-.4,H+5.2,rg,n=2,d=.5,pas=4.);A.e('coule',u,v,h1,h1+.5,-.3,.5,.05);F.append(A)
        for w in np.arange(u+3,v-1,7.): A.e('noir',w-.6,w+.6,H+8.9,H+9.3,.1,.3,.02);A.e('tubf',w-.55,w+.55,H+8.93,H+9.0,.29,.31,.004)
        gardecorps(k,[A.P(u,0,.25)[::2],A.P(v,0,.25)[::2]],h1+.5,pas=2.5,plinthe=False,m='grisc')
    return F
def fuite(k,F,u,h0,h1,rg):
    F.img('suie',u,(h0+h1)/2,.9+rg.random(),h1-h0,d=.112,alpha=True)
def conteneur(k,x,z,y=0.,ry=math.pi/2,dims=(2.8,2.8,12.),t=None,lod=1,nom='shipping-container-40ft'): pose(k,f'{nom}@{lod}',x,y,z,ry=ry,dims=dims,teinte=t)
def assombrit(a,c=(1,1,1),b=.0): return lambda r,g,bb:(min(1,r*a*c[0]+b),min(1,g*a*c[1]+b),min(1,bb*a*c[2]+b))
def camion(k,x,z,ry,L=18.,lod=1):
    def t(r,g,b): return (.30,.33,.37) if min(r,g,b)>.55 else (r*.9,g*.9,b*.95)
    pose(k,f'semi-truck@{lod}',x,0,z,ry=ry,dims=(3.2,4.2,L),teinte=t,K=9)
    for s in(-1,1): image(k,'s8-janus',(x+s*1.30,2.75,z+math.cos(ry)*-.17*L),(s,0,0),5.2,1.42,1.,.05,True);image(k,'s8-logo',(x+s*1.30,2.72,z+math.cos(ry)*-.36*L),(s,0,0),1.5,1.5,1.,.05,True)
def portillon(k,x,z,ry): pass
def guet(k,x,z,base,top,i,rg):
    """tour de guet : fût de béton ouvert, échelle, cabine vitrée, pupitre, toit"""
    Y=base+.044;z1,z2=z-1.72,z+1.72;A,B=z-.76-.775,z-.76+.775;e=lambda m,a,b,c=.02:k.entre(m,a,b,c)
    for m,a,b in(('coule',(x+1.36,0,z1),(x+1.73,base,z2)),('coule',(x-1.36,0,z1),(x+1.36,base,z1+.28)),('coule',(x-1.36,0,z2-.28),(x+1.36,base,z2)),('coule',(x-1.73,0,z1),(x-1.36,base,A)),('coule',(x-1.73,0,B),(x-1.36,base,z2)),('coule',(x-1.73,2.24,A),(x-1.36,base,B))): e(m,a,b,.03)
    for h in(2.24,4.4): k.boite('joint',x,h+.02,z,3.475,.02,3.455,0)
    for s in(-1,1): k.boite('coules',x+s*1.62,.14,z,.34,.28,3.62,.03) if s>0 else None;k.boite('coules',x,.14,z+s*1.62,3.5,.28,.34,.03)
    for s in(-1,1): k.boite('graph',x-1.755,1.18,z-.76+s*.83,.18,2.37,.10,.01)
    k.boite('graph',x-1.755,2.31,z-.76,.19,.15,1.77,.01);k.boite('larm',x-1.6,.012,z-.76,.5,.024,1.55,.003);k.boite('noir',x-1.86,2.52,z-.76,.13,.15,.66,.02);k.boite('tubw',x-1.93,2.50,z-.76,.02,.08,.55,.004);lum((x-2.02,2.45,z-.76),16,WA)
    H=(x-1.28,x+.28,z-1.51,z+.25)
    for a,b,c,d in decoupe([(x-2.30,x+2.30,z-2.25,z+2.25)],[H]): k.entre('graph',(a,Y-.24,c),(b,Y-.02,d),.01);dalle1(k,'larm',a+.004,b-.004,c+.004,d-.004,Y,.002)
    for s in(-.40,.40):
        k.boite('jauneu',x-.5+s,(Y+1.0)/2,z-1.28,.05,Y+1.0,.065,.008)
        for h in np.arange(.62,Y,1.02): k.boite('galva',x-.5+s,h,z-1.41,.06,.06,.2,.004)
    for h in np.arange(.24,Y+.09,.279): k.cyl('acier',(x-.9,h,z-1.28),(x-.1,h,z-1.28),.018,n=8,bouts=False)
    gardecorps(k,[(H[0],H[3]),(H[0],H[2]),(H[1],H[2]),(H[1],H[3])],Y,1.10,'jauneu',.8)
    for h in(.9,Y*.5,Y-.5): k.boite('noir',x+.99,h+.13,z+1.37,.24,.28,.13,.02);k.boite('tubw',x+.99,h+.13,z+1.295,.16,.15,.02,.006);lum((x+.9,h+.13,z+1.1),5,WA)
    for s in(-1,1):
        for q in(-1,1): k.boite('graph',x+s*2.03,(Y+top)/2,z+q*2.03,.20,top-Y,.20,.02)
    for s in(-1,1):
        for ax in(0,1):
            F=Face(k,'z' if ax==0 else 'x',(x if ax==0 else z)+s*1.97,s);c=z if ax==0 else x
            F.e('laqg',c-2.0,c+2.0,Y+.02,Y+.98,0,.15,.02);F.e('graph',c-2.05,c+2.05,Y+.98,Y+1.08,-.04,.19,.01);F.e('laqg',c-2.0,c+2.0,top-.62,top-.02,0,.15,.02);F.e('acm',c-2.0,c+2.0,top-.36,top-.28,.15,.165,.003);F.e('verref',c-1.95,c+1.95,Y+1.08,top-.62,.05,.075,0)
            for u in(-.68,.68): F.e('graph',c+u-.035,c+u+.035,Y+1.08,top-.62,.02,.12,.006)
    k.boite('graph',x,top+.05,z,4.7,.24,4.62,.04);k.boite('tole',x,top+.19,z,4.5,.06,4.42,.01);k.boite('graph',x+.85,top+.38,z+.44,.6,.34,.6,.03);k.cyl('acier',(x+.85,top+.5,z+.44),(x+.85,top+2.0,z+.44),.03,n=8);k.cyl('ledr',(x+.85,top+2.0,z+.44),(x+.85,top+2.14,z+.44),.06,n=10);k.boite('laqn',x,top-.10,z,3.9,.04,3.9,.004)
    k.boite('noir',x+.57,top-.17,z+.64,.6,.10,.18,.02);k.boite('tubw',x+.57,top-.225,z+.64,.5,.02,.12,.004);lum((x+.57,top-.35,z+.64),13,WA)
    k.entre('riv',(x+.355,Y,z-.95),(x+.482,Y+1.49,z+.33),.015)
    # pupitre : caisson, plan incliné, trois écrans
    k.entre('laqg',(x+1.30,Y,z-.25),(x+2.02,Y+.78,z+1.25),.03);k.boite('laqn',x+1.52,Y+.84,z+.5,.72,.05,1.5,.012,rz=.16)
    for j,(n,w) in enumerate((('e8-cam1',.46),('e8-cam3',.46),('e8-surv',.46))): F=Face(k,'z',x+1.90,-1);F.e('noir',z-.22+j*.49,z+.25+j*.49,Y+.94,Y+1.30,0,.05,.01);F.img(n,z+.015+j*.49,Y+1.12,.43,.31,.054,1.3)
    for j in range(9): k.boite(('ledc','leda','ledr')[j%3],x+1.42,Y+.885,z-.1+j*.14,.02,.012,.03,.002)
    k.boite('noir',x+1.40,Y+.88,z+.55,.16,.02,.45,.005,rz=.16)
def anneau(k,m,x,y,z,r,l,h,n=32,a0=0.,a1=2*math.pi,bout=False):
    """couronne à section rectangulaire, entière ou en arc"""
    T=[];q=np.linspace(a0,a1,n+1);P=lambda t,R,Y:(x+R*math.cos(t),y+Y,z+R*math.sin(t));i,o=r,r+l;F=[]
    for a,b in zip(q[:-1],q[1:]): F+=[((a,o,0),(a,o,h),(b,o,h),(b,o,0)),((a,i,0),(b,i,0),(b,i,h),(a,i,h)),((a,i,h),(b,i,h),(b,o,h),(a,o,h)),((a,i,0),(a,o,0),(b,o,0),(b,i,0))]
    if bout: a,b=q[0],q[-1];F+=[((a,i,0),(a,i,h),(a,o,h),(a,o,0)),((b,i,0),(b,o,0),(b,o,h),(b,i,h))]
    for v in F: T+=[[P(*v[0]),P(*v[1]),P(*v[2])],[P(*v[0]),P(*v[2]),P(*v[3])]]
    k.tri(m,T)
# ---- locaux de service, passerelles, lignes d'assemblage
def cloison(k,axe,f,a,b,H,trou=None,ext='laqg',inte='laqb',s=1):
    """cloison de 0,2 m : âme, cassettes des deux côtés, plinthe ; s : côté extérieur"""
    T=[trou] if trou else []
    F=Face(k,axe,f,s);G=Face(k,axe,f,-s)
    for u0,u1 in bouts(a,b,T):
        F.e('noir',u0,u1,0,H,-.06,.06,0);n=max(1,round((u1-u0)/1.2));w=(u1-u0)/n
        for A,m in((F,ext),(G,inte)):
            A.e('inox',u0,u1,0,.14,.05,.105,.006)
            for i in range(n):
                for h0,h1 in((.15,1.2),(1.21,H-.01)): A.e(m,u0+i*w+.006,u0+(i+1)*w-.006,h0,h1,.06,.10,.01)
    if trou:
        c,w,h=trou;F.e('noir',c-w/2,c+w/2,h+.16,H,-.06,.06,0);[A.e(m,c-w/2+.006,c+w/2-.006,h+.17,H-.01,.06,.10,.01) for A,m in((F,ext),(G,inte))]
        for q in(-1,1): F.e('graph',c+q*w/2-(0 if q>0 else .16),c+q*w/2+(.16 if q>0 else 0),0,h+.16,-.14,.15,.012)
        F.e('graph',c-w/2,c+w/2,h,h+.16,-.14,.15,.012);F.e('ledm',c-w*.32,c+w*.32,h+.06,h+.10,.15,.162,.003)
    return F,G
def local8(k,x0,x1,z0,z1,cote,c,nom,img=None,H=3.4,sol='dal',w=2.8,h=2.7,lx=None):
    """local de service : quatre cloisons, plafond, porte à deux vantaux, réglettes"""
    R={}
    for n,ax,f,s,a,b in(('n','x',z0,-1,x0,x1),('s','x',z1,1,x0,x1),('w','z',x0,-1,z0,z1),('e','z',x1,1,z0,z1)): R[n]=cloison(k,ax,f,a,b,H,(c,w,h) if n==cote else None,s=s)
    k.entre('graph',(x0-.12,H+.02,z0-.12),(x1+.12,H+.20,z1+.12),.02);k.boite('laqn',(x0+x1)/2,H-.02,(z0+z1)/2,x1-x0-.1,.05,z1-z0-.1,.006);dalle1(k,sol,x0+.1,x1-.1,z0+.1,z1-.1,.006,.002)
    X=(x1-x0)>(z1-z0);cx,cz=(x0+x1)/2,(z0+z1)/2;reglette8(k,cx,H-.12,cz,min(2.6,max(x1-x0,z1-z0)*.5),'x' if X else 'z','tubf',None,70,FR)
    F=R[cote][0];porte8(k,nom,'x' if cote in 'ns' else 'z',F.f,c,w,h)
    if img: F.img(img,c+w/2+.95,1.75,1.1,.86,.112,1.1)
    k.boite('noir',*F.P(c-w/2-.42,1.25,.13),.14 if F.X else .05,.22,.05 if F.X else .14,.01);k.boite('ledg',*F.P(c-w/2-.42,1.31,.158),.05 if F.X else .006,.03,.006 if F.X else .05,.001)
    return R
def convoyeur(k,x0,x1,z0,z1,y,rg):
    """ligne d'assemblage : châssis, rouleaux, plateaux porteurs, goulottes, pupitres"""
    zc=(z0+z1)/2
    for z in(z0+.10,z1-.10): k.boite('graph',(x0+x1)/2,y-.16,z,x1-x0,.30,.18,.02);k.boite('jaunep',(x0+x1)/2,y-.06,z+(-.092 if z<zc else .092),x1-x0-.1,.06,.006,0);k.boite('laqn',(x0+x1)/2,.34,z,x1-x0-.3,.30,.10,.01)
    for x in np.arange(x0+.3,x1,2.0):
        for z in(z0+.12,z1-.12): k.boite('graph',float(x),(y-.3)/2,z,.14,y-.3,.14,.01);k.boite('galva',float(x),.015,z,.26,.03,.26,.004)
        k.boite('graph',float(x),y-.36,zc,.10,.10,z1-z0-.2,.006)
    for x in np.arange(x0+.22,x1-.1,.40): k.cyl('acier',(float(x),y-.07,z0+.2),(float(x),y-.07,z1-.2),.066,n=9,bouts=False)
    for x in np.arange(x0+2.2,x1-1,4.4): k.boite('larm',float(x),y+.03,zc,3.0,.07,2.5,.012);[k.boite('caout',float(x)+a,y+.09,zc+b,.24,.05,.24,.01) for a in(-1.2,1.2) for b in(-.95,.95)]
    k.boite('noir',x0+.05,y-.2,zc,.16,.44,z1-z0-.1,.02);k.boite('noir',x1-.05,y-.2,zc,.16,.44,z1-z0-.1,.02)
def piedbras(k,x,z):
    """embase du bras : massif, platine, câbles vers le caniveau"""
    k.boite('coules',x,.05,z,1.8,.10,1.8,.02);cadre_sol(k,'jaunep',x-.9,x+.9,z-.9,z+.9,.09,.103)
def corps_robot(k,x,z,y,ry,i):
    """châssis JANUS en cours de montage"""
    n=('industrial-exosuit-loader@2','sentry-turret@2','quad-rotor-recon-drone@2')[i%3];d=((1.7,2.0,1.3),(1.3,1.5,1.3),(2.0,.55,2.0))[i%3];pose(k,n,x,y,z,ry=ry,dims=d,teinte=assombrit(.75))
def passerelle(k,x0,x1,z0,z1,y,trous=()):
    """platelage caillebotis sur solives, rives, sous-face"""
    n=max(1,round((x1-x0)/3))
    for i in range(n): a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;[dalle1(k,'caill',a+.01,b-.01,c+.01,d-.01,y,.003) for c,d in((z0+.12,(z0+z1)/2),((z0+z1)/2,z1-.12))];k.ipe('graph',(a,y-.16,z0+.05),(a,y-.16,z1-.05),.20,.10,.008);k.quad('larms',(a,y-.035,z0+.1),(b,y-.035,z0+.1),(b,y-.035,z1-.1),(a,y-.035,z1-.1))
    for z in(z0+.06,z1-.06): k.ipe('graph',(x0,y-.13,z),(x1,y-.13,z),.24,.11,.009);k.boite('jaunep',(x0+x1)/2,y-.03,z+(-.06 if z<(z0+z1)/2 else .06),x1-x0,.07,.006,0)
def parabole(k,x,y,z,ry=0.,site=.7,R=2.1,f=1.5,n=48):
    """antenne parabolique : réflecteur lisse à nervures, jante, source sur trépied, fourche motorisée et fût"""
    if 'parab' not in k.T: k.mat('parab','b9bec4','peint',.42,.0)
    d=np.array([math.sin(ry)*math.cos(site),math.sin(site),math.cos(ry)*math.cos(site)]);u=np.array([math.cos(ry),0,-math.sin(ry)]);v=np.cross(d,u);C=np.array([x,y+2.55,z])+d*.55
    p=lambda r,t,e=0.:C+d*(r*r/(4*f)+e)+r*(u*math.cos(t)+v*math.sin(t))
    nr=lambda r,t,s:(lambda w:w/np.linalg.norm(w)*s)(d-(r/(2*f))*(u*math.cos(t)+v*math.sin(t)))
    rr=np.linspace(.12,R,11);tt=np.linspace(0,2*math.pi,n+1)
    for m,e,s in(('parab',.012,1),('galva',-.012,-1)):
        T=[];N=[]
        for a,b in zip(rr[:-1],rr[1:]):
            for c,g in zip(tt[:-1],tt[1:]):
                q=[(a,c),(b,c),(b,g),(a,g)]
                for i in((0,1,2),(0,2,3)) if s>0 else((0,2,1),(0,3,2)): T.append([p(*q[j],e) for j in i]);N.append([nr(*q[j],s) for j in i])
        T=np.array(T);N=np.array(N);w=(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])*N.mean(1)).sum(1)<0;T[w]=T[w][:,::-1];N[w]=N[w][:,::-1];k.tri(m,T,N)
    k.tuyau('graph',[tuple(p(R,t)) for t in tt],.035,n=8,coude=.0001,k=1)
    for t in tt[:-1][::4]: k.tuyau('galva',[tuple(p(r,t,-.05)) for r in(.3,.9,1.5,R-.05)],.022,n=6,coude=.0001,k=1)
    for r in(.75,1.45): k.tuyau('galva',[tuple(p(r,t,-.06)) for t in tt[::2]],.02,n=6,coude=.0001,k=1)
    F=C+d*f*1.02
    for t in(.5,2.6,4.7): k.cyl('acier',tuple(p(R*.94,t,.02)),tuple(F),.022,n=8)
    k.cyl('graph',tuple(F-d*.22),tuple(F+d*.16),.11,.13,n=20);k.cyl('acier',tuple(F-d*.30),tuple(F-d*.22),.06,.11,n=20);k.cyl('ledr',tuple(F+d*.16),tuple(F+d*.20),.04,n=12)
    B=C-d*.10;k.cyl('graph',tuple(C+d*.0),tuple(C-d*.42),.30,.38,n=28);A=C-d*.55
    k.cyl('acier',tuple(A-u*.62),tuple(A+u*.62),.10,n=20)
    for s in(-1,1): q=A+u*s*.56;k.boite('laqg',q[0],(q[1]+y+1.25)/2,q[2],.13,q[1]-y-1.25+.34,.44,.02,ry=ry);k.cyl('graph',tuple(q+u*s*.07),tuple(q+u*s*.15),.19,n=20)
    k.boite('laqg',A[0],y+1.24,A[2],1.36,.16,.62,.03,ry=ry);k.cyl('acier',(A[0],y+1.02,A[2]),(A[0],y+1.17,A[2]),.44,n=32);k.cyl('laqn',(A[0],y+.14,A[2]),(A[0],y+1.03,A[2]),.42,.34,n=32);k.cyl('graph',(A[0],y,A[2]),(A[0],y+.14,A[2]),.68,n=32)
    for i in range(10): t=i*math.pi/5;k.cyl('acier',(A[0]+.57*math.cos(t),y+.13,A[2]+.57*math.sin(t)),(A[0]+.57*math.cos(t),y+.19,A[2]+.57*math.sin(t)),.035,n=6)
    k.boite('graph',A[0]+u[0]*.44,y+.72,A[2]+u[2]*.44,.10,.46,.34,.02,ry=ry);k.boite('ledg',A[0]+u[0]*.497,y+.86,A[2]+u[2]*.497,.006,.03,.10,0,ry=ry)
    k.tuyau('caout',[tuple(A-d*.1),(A[0]-d[0]*.6,y+1.5,A[2]-d[2]*.6),(A[0]-d[0]*.75,y+.4,A[2]-d[2]*.75),(A[0]-d[0]*.9,y+.12,A[2]-d[2]*.9)],.045,n=8)
