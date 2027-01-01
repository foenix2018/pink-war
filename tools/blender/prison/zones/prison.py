# pièces communes de l'interlude « Le Prix du choix » : roche du littoral, béton de prison, acier, lampes sous grille
import bpy,math
from mathutils import Vector
from zones.n8 import *
from zones.roc import *
from zones.mobilier import mou,rot,repere,tasse,clavier,ecran
from zones.roche import rochers,lisse_n
from zones.dunes import lis
LN=(.62,.76,1.);CH=(1.,.62,.32);FD=(.78,.90,1.);RG=(1.,.14,.08)
MATP='''falaise 5c5a58 roche .8;falaiseh 4a4a4b roche .55;blocf 575553 roche .8;galet 4d4c4a roche .6;plage 5d574d gravier .8;bprison 6d6c68 coffrage .9;bprisons 54544f coffrage .9;bprisonc 85837c voile .9;bdalle 5a5a57 dallec .8;toit 41423f gravier .9;brique 5b3f34 brique .85;briques 46332b brique .8;acp 3b4046 metal .5 .6;acps 262a2f metal .5 .6;acpc 6c737a metal .45 .7;rou 5e3826 rouille .85 .2;rouf 43291f rouille .9 .15;galv 7a8288 metal .5 .6;tolep 50575d tole .5 .6;peintv 47564d peint .6;peintg 6b7073 peint .6;peintj a58526 peint .6;peintr 74241d peint .6;toileg 54565a tissu .95;toilec 8b8678 tissu .95;cablen 17191c metal .6 .1;portep 3c444b laquep .45 .4;portepc 59626a laquep .45 .4;craiep c9c4b4 peint .9;papierp b9b09a peint .9;boisp 5d4a37 planche .9'''
LUEP='''lampc ffb46a 26;lampf dfeaf6 16;lampr ff3a28 9;lampa ffae4e 7;fenj ffc27a 2.4;fenb 9fc2dc .7;ecranp 86c8e8 2.2'''
def debutp():
    k=debut()
    for a in MATP.split(';'): n,c,r,*v=a.split();k.mat(n,c,r,float(v[0]),float(v[1]) if len(v)>1 else 0.)
    for m in('blocf','galet','toileg','toilec'): k.mt[k.T[m]]['detail']=1
    for a in LUEP.split(';'): n,c,e=a.split();k.mat(n,c,'lueur',em=float(e))
    k.mat('vitrep','b9c6cb','vitre',.06,0,verre=1,o=.16)
    return k
def hublot(k,x,y,z,n,w=30,c=CH,m='lampc',vif=False,r=.14,grille=True,portee=.35):
    """lampe étanche de coursive : embase, globe, grille d'acier"""
    n=np.array(n,float);a=np.array([x,y,z],float);u=np.cross(n,[0,1,0]) if abs(n[1])<.9 else np.array([1.,0,0]);u/=np.linalg.norm(u);v=np.cross(n,u);p=lambda d,s=0,t=0:tuple(float(q) for q in a+n*d+u*s+v*t)
    k.cyl('acps',p(0),p(.045),r*1.12,n=18,ch=.006);k.cyl(m,p(.045),p(.10),r*.82,r*.62,n=18)
    if grille:
        for i in range(4): t=i*np.pi/4;c_,s_=np.cos(t)*r,np.sin(t)*r;k.tuyau('acps',[p(.04,c_,s_),p(.13,c_*.72,s_*.72),p(.13,-c_*.72,-s_*.72),p(.04,-c_,-s_)],.006,5,.05,3)
        k.cyl('acps',p(.085),p(.095),r*.96,n=18,bouts=False)
    if w: lum(p(portee),w,c,vif=vif,r=.08)
def echelon(k,x,y,z,l=.44,p=.16,m='rou'): k.tuyau(m,[(x-l/2,y,z),(x-l/2,y,z+p),(x+l/2,y,z+p),(x+l/2,y,z)],.014,7,.05,3)
def boiterot(k,m,a,b,l,h): k.ipe(m,a,b,h,l,.012)
def coulures(F,L,rg,d=.108):
    """L : (u, haut, largeur, hauteur, genre)"""
    for u,h,w,H,g in L: F.img({'r':'coul-r','q':'coul-r2','n':'coul-n','s':'coul-s'}[g],u,h-H/2,w,H,d=d+float(rg.uniform(0,.002)),alpha=True)
def canal(k,pts,c=.72,e=.02,m='galv',dehors=True,joints=.6):
    """conduit carré creux suivant une ligne brisée (axes), visible dedans et dehors : la sphère y circule"""
    P=[np.array(p,float) for p in pts];r=c/2
    for i,(a,b) in enumerate(zip(P[:-1],P[1:])):
        d=b-a;L=np.linalg.norm(d);d/=L;ax=int(np.argmax(np.abs(d)));A=a-(d*r if i else 0);B_=b+(d*r if i<len(P)-2 else 0);o=[q for q in range(3) if q!=ax]
        for q in o:
            w=o[1] if q==o[0] else o[0]
            for s in(-1,1):
                # une face absente là où le conduit tourne
                n=np.zeros(3);n[q]=s;suite=i<len(P)-2 and np.dot(P[i+2]-b,n)>.01;avant=i>0 and np.dot(P[i-1]-a,n)>.01;lo,hi=A.copy(),B_.copy()
                if suite: hi=b-d*r
                if avant: lo=a+d*r
                if np.dot(hi-lo,d)<.02: continue
                x0,x1=np.minimum(lo,hi),np.maximum(lo,hi);x0[q]=x1[q]=a[q]+s*r;x0[w]=a[w]-r;x1[w]=a[w]+r;x0[q]-=e/2;x1[q]+=e/2;k.entre(m,x0,x1,.002)
        for t in np.arange(joints,L-.1,joints*1.5):
            p=a+d*t
            for q in o:
                w=o[1] if q==o[0] else o[0]
                for s in(-1,1): x0=p.copy();x0[q]+=s*(r+.016);h=np.zeros(3);h[q]=.014;h[w]=r+.03;h[ax]=.018;k.entre('acps',x0-h,x0+h,.002)
def suite_(P,pas=.28):
    """points réguliers le long d'une ligne brisée"""
    return [tuple(np.array(a)+(np.array(b)-np.array(a))*t) for a,b in zip(P[:-1],P[1:]) for t in np.arange(0,1,min(1,pas/np.linalg.norm(np.array(b)-np.array(a))))]+[P[-1]]
def mur_rampe(k,m,x,sens,bas,haut,zs,trou=None):
    """mur latéral d'une rampe (bas(z), haut(z)), percé d'une bouche carrée (z, y, demi-côté) ; sens=+1 : regarde vers -x"""
    Z=sorted(set([round(float(z),4) for z in zs]+([round(trou[0]-trou[2],4),round(trou[0]+trou[2],4)] if trou else [])))
    def pan(z0,z1,b0,b1,h0,h1): P=[(x,b0,z0),(x,b1,z1),(x,h1,z1),(x,h0,z0)];k.quad(m,*(P if sens>0 else P[::-1]))
    for z0,z1 in zip(Z[:-1],Z[1:]):
        if trou and abs((z0+z1)/2-trou[0])<trou[2]: pan(z0,z1,bas(z0),bas(z1),trou[1]-trou[2],trou[1]-trou[2]);pan(z0,z1,trou[1]+trou[2],trou[1]+trou[2],haut(z0),haut(z1))
        else: pan(z0,z1,bas(z0),bas(z1),haut(z0),haut(z1))
def voyant_boite(k,x,y,z,n,part,l=.30,h=.34):
    """coffret d'interface PINK : corps d'acier, fenêtre lumineuse mobile (pièce `part`) qui change de couleur dans le jeu"""
    a=math.atan2(n[0],n[2]);M=repere(x,y,z,a);k.boite('acps',*M(0,0,-.04),l,h,.08,.014,ry=a);k.boite('tolep',*M(0,0,.008),l-.05,h-.05,.02,.006,ry=a);lumiere_part(k,part);k.boite('v-'+part,*M(0,h*.12,.022),l*.5,.05,.008,.002,ry=a);k.cyl('v-'+part,M(0,-h*.18,.018),M(0,-h*.18,.030),.05,n=16)
def lumiere_part(k,part):
    if 'v-'+part not in k.T: k.mat('v-'+part,'ffffff','lueur',em=3.,part=part)
def paillasse(k,x,z,ry,rg,y=.0,w=.72,L=1.86,couv='toileg',defaite=.5):
    """bat-flanc de béton, matelas mince, couverture, oreiller"""
    M=repere(x,y,z,ry);k.boite('bprisonc',*M(0,.22,0),w+.06,.44,L+.06,.02,ry=ry);mou(k,'toilec',*M(0,.49,0),w,.10,L,5,8,ry,0,0,.012,int(rg.integers(99)));mou(k,couv,*M(.02,.555,.18+.2*defaite),w+.02,.05,L*.62,7,9,ry,0,0,.035,int(rg.integers(99)));mou(k,'toilec',*M(0,.58,-L/2+.20),w*.72,.10,.28,4,6,ry,0,0,.018,int(rg.integers(99)))
def sanit(k,x,z,ry,rg,y=.0):
    """bloc inox lavabo et cuvette"""
    M=repere(x,y,z,ry);k.boite('acpc',*M(0,.42,0),.42,.84,.34,.03,ry=ry);k.cyl('acpc',M(0,.0,.30),M(0,.40,.34),.15,.20,n=20,ch=.01);k.cyl('noir',M(0,.400,.34),M(0,.402,.34),.155,n=20);k.cyl('acps',M(0,.845,.02),M(0,.85,.02),.13,n=20);k.tuyau('acpc',[M(.0,.84,-.12),M(0,1.0,-.12),M(0,1.02,-.02),M(0,.97,.02)],.012,7,.04,3)
def conduite(k,pts,r,m='peintv',n=12,brides=2.4,coude=.3):
    """conduite d'eau : tube, brides boulonnées, colliers"""
    k.tuyau(m,pts,r,n,coude);P=[np.array(p,float) for p in pts]
    for a,b in zip(P[:-1],P[1:]):
        d=b-a;L=np.linalg.norm(d);d/=L
        for t in np.arange(min(.5,L/2),L-.2,brides):
            for s in(-.025,.025): k.cyl('rou' if s<0 else 'acps',tuple(a+d*(t+s-.018)),tuple(a+d*(t+s+.018)),r*1.42,n=n)
def volant(k,x,y,z,n,r=.16,m='peintr'):
    n=np.array(n,float);a=np.array([x,y,z]);u=np.cross(n,[0,1,0]) if abs(n[1])<.9 else np.array([1.,0,0]);u/=np.linalg.norm(u);v=np.cross(n,u);k.cyl('acps',tuple(a),tuple(a+n*.14),.022,n=8);c=a+n*.14;w=np.linspace(0,2*np.pi,19);k.tuyau(m,[tuple(c+u*r*float(np.cos(t))+v*r*float(np.sin(t))) for t in w],.015,7,.01,1);[k.cyl(m,tuple(c),tuple(c+(u*float(np.cos(t))+v*float(np.sin(t)))*r),.010,n=6) for t in(0,2.09,4.19)]
def plafonnier(k,x,y,z,L,axe,w,c=FD,m='lampf',vif=False,susp=None,ang=None):
    """réglette étanche : embase, vasque, deux crochets"""
    X=axe=='x';D=(lambda l,h,d:(l,h,d)) if X else (lambda l,h,d:(d,h,l));k.boite('tolep',x,y+.045,z,*D(L,.05,.16),.01);k.boite(m,x,y,z,*D(L-.10,.045,.11),.016);[k.boite('acps',x+(s*L/2 if X else 0),y+.02,z+(0 if X else s*L/2),*D(.05,.09,.15),.01) for s in(-1,1)]
    if susp: [k.cyl('acps',(x+(s*L*.36 if X else 0),y+.06,z+(0 if X else s*L*.36)),(x+(s*L*.36 if X else 0),susp,z+(0 if X else s*L*.36)),.008,n=5,bouts=False) for s in(-1,1)]
    if w: lum((x,y-.16,z),w,c,ang,vif=vif,r=.22)
def veste(k,m,x,y,z,s,g=0):
    """veste pendue à une patère : dos tombant en plis, deux manches"""
    r=np.random.default_rng(g);N=13;M=11;h=.74+.1*r.random();P=np.zeros((M,N,3))
    for i in range(M):
        v=i/(M-1);w=.045+.19*min(1,(v*3.2)**.7)+.03*v
        for j in range(N):
            u=j/(N-1)*2-1;P[i,j]=(x-s*(.035+.05*(1-u*u)*min(1,v*4)+.020*math.cos(u*9+g)*v),y-.02-h*v-.05*abs(u)*(v<.35)-.012*math.sin(u*6+g)*v,z+u*w)
    for f in(1,-1):
        for i in range(M-1):
            for j in range(N-1): q=[tuple(P[i,j]),tuple(P[i,j+1]),tuple(P[i+1,j+1]),tuple(P[i+1,j])];k.quad(m,*(q if f>0 else q[::-1]))
    for b in(-1,1): z0=z+b*.20;k.tuyau(m,[(x-s*.05,y-.16,z0-b*.03),(x-s*.075,y-.34,z0+b*.035),(x-s*.06,y-.60-.05*r.random(),z0+b*.045)],.045,9,.1,4)
def grillec(k,x,z0,z1,y0,y1,m='acp',pas=.118,r=.0125,hautes=(.16,1.12,2.16,3.09),h1=None):
    """grille de cellule dans le plan x : barreaux ronds traversant des traverses plates"""
    n=max(1,int(round((z1-z0)/pas)))
    for i in range(1,n): k.cyl(m,(x,y0,z0+(z1-z0)*i/n),(x,y1,z0+(z1-z0)*i/n),r,n=8,bouts=False)
    for h in hautes:
        if y0<y0+h<y1: k.boite(m,x,y0+h,(z0+z1)/2,.045,.055,z1-z0,.004)
    for z in(z0,z1): k.boite(m,x,(y0+y1)/2,z,.06,y1-y0,.05,.004)
