# Les Bas-Niveaux autour de la rue : arrière-rangs habités, tours, tour du Directoire, ville haute sur ses pylônes, ligne suspendue
import math
from zones.commun import *
CENTRE=(0,16.,-95.);EXPO=3.;DMAX=5;SALE=1.2;PANO=1;MOUILLE=0.;COUPE=6.
def loin(c): return (np.hypot(np.maximum(0,np.abs(c[:,0])-24),np.maximum(0,np.abs(c[:,2]+95)-118))>58)
LUMV=[]
class Mur:
    """façade lointaine : origine au pied à gauche, u vers la droite, n vers l'extérieur"""
    def __init__(s,k,o,u,n): s.k,s.o,s.u,s.n=k,np.array(o,float),np.array(u,float),np.array(n,float);s.B={}
    def q(s,m,a,b,c,d,e=0.,f=None):
        """rectangle a..b en largeur, c..d en hauteur, saillie e"""
        P=lambda x,y,z:s.o+s.u*x+np.array([0,y,0])+s.n*z;s.B.setdefault(m,[]).extend([[P(a,c,e),P(b,c,e),P(b,d,e)],[P(a,c,e),P(b,d,e),P(a,d,e)]])
    def bloc(s,m,a,b,c,d,e):
        """relief : face et quatre chants"""
        s.q(m,a,b,c,d,e);P=lambda x,y,z:s.o+s.u*x+np.array([0,y,0])+s.n*z
        for p in((P(a,c,0),P(a,c,e),P(a,d,e),P(a,d,0)),(P(b,c,e),P(b,c,0),P(b,d,0),P(b,d,e)),(P(a,d,e),P(b,d,e),P(b,d,0),P(a,d,0)),(P(a,c,0),P(b,c,0),P(b,c,e),P(a,c,e))): s.B.setdefault(m,[]).extend([[p[0],p[1],p[2]],[p[0],p[2],p[3]]])
    def fin(s): [s.k.tri(m,np.array(T,'f4')) for m,T in s.B.items()]
FEN=['v0','v0','v1','v1','v2','v2','v3','v3','v4','v4','v5','v6','v7']
VITRES=dict(v0=('ffb469',.95),v1=('ff9f4e',.50),v2=('ffd9a8',.75),v3=('ffca8c',.34),v4=('9fc3e6',.42),v5=('7fa6d0',.24),v6=('ff7aa8',.34),v7=('8ad9c4',.26))
def corps(k,x0,x1,z0,z1,y0,y1,mur,genre,rg,taux=.34,he=3.5,cotes='nsew'):
    """volume d'immeuble avec ses quatre façades travaillées"""
    n=max(1,int(round((y1-y0)/he)));he=(y1-y0)/n
    F=dict(s=((x0,y0,z1),(1,0,0),(0,0,1),x1-x0),n=((x1,y0,z0),(-1,0,0),(0,0,-1),x1-x0),e=((x1,y0,z1),(0,0,-1),(1,0,0),z1-z0),w=((x0,y0,z0),(0,0,1),(-1,0,0),z1-z0))
    for c in 'nsew':
        o,u,nn,L=F[c];f=Mur(k,o,u,nn);H=y1-y0;f.q(mur,0,L,0,H)
        if c not in cotes: f.fin();continue
        allee=rg.random(n)<.12                                    # étages entiers éclairés
        if genre=='grille':
            m=max(2,int(round(L/2.9)));w=L/m
            for e in range(n):
                y=e*he
                for i in range(m):
                    a,b=(i+.20)*w,(i+.80)*w;t=rg.random();g=str(rg.choice(FEN)) if t<taux*(2.1 if allee[e] else 1) else 'laque'
                    f.q('gris',a-.10,b+.10,y+.78,y+he-.50,.05);f.q(g,a,b,y+.88,y+he-.60,.08);f.q('gris',(a+b)/2-.04,(a+b)/2+.04,y+.88,y+he-.60,.11)
                    if rg.random()<.10: f.bloc('grisc',a+.1,a+.95,y+.10,y+.74,.42)
                if e%3==0 and e: f.bloc('betons',0,L,y-.10,y+.14,.22)
        elif genre=='bandes':
            for e in range(n):
                y=e*he;f.q('laque',.5,L-.5,y+1.0,y+he-.35,.05);a=.5
                while a<L-.6:
                    b=min(L-.5,a+rg.uniform(1.4,5.5))
                    if rg.random()<taux*(2.2 if allee[e] else .9): f.q(str(rg.choice(FEN)),a,b-.12,y+1.05,y+he-.42,.08)
                    a=b
                f.bloc('betonf' if mur!='betonf' else 'beton',0,L,y+.55,y+.95,.30)
            for a in np.arange(3.2,L-1,3.2): f.q('gris',a-.05,a+.05,0,H,.12)
        else:                                                     # nervures verticales
            m=max(3,int(round(L/2.2)));w=L/m
            for i in range(m+1): f.bloc('betonf',max(0,i*w-.22),min(L,i*w+.22),0,H,.55)
            for e in range(n):
                y=e*he
                for i in range(m):
                    t=rg.random();f.q(str(rg.choice(FEN)) if t<taux*(2. if allee[e] else .8) else 'laque',i*w+.30,(i+1)*w-.30,y+.55,y+he-.25,.06)
        f.fin()
    k.boite('betons',(x0+x1)/2,y1+.35,(z0+z1)/2,x1-x0+.5,.7,z1-z0+.5,0);k.boite('sombre',(x0+x1)/2,y1+.72,(z0+z1)/2,x1-x0-.8,.06,z1-z0-.8,0)
def toiture(k,x0,x1,z0,z1,y,rg,haut=False):
    w,d=x1-x0,z1-z0
    for _ in range(int(rg.integers(2,5))):
        x,z=rg.uniform(x0+2,x1-2),rg.uniform(z0+2,z1-2);t=rg.random()
        if t<.35: k.boite('grisc',x,y+1.6,z,rg.uniform(2,3.4),1.8,rg.uniform(1.6,2.6),.0);k.cyl('sombre',(x,y+2.5,z),(x,y+2.75,z),.7,n=12)
        elif t<.60: k.cyl('planches',(x,y+2.2,z),(x,y+4.8,z),1.3,1.2,n=14);k.cyl('gris',(x,y+4.8,z),(x,y+5.6,z),1.35,.1,n=14);[k.cyl('fonte',(x+a,y+.5,z+b),(x+a,y+2.2,z+b),.08,n=5,bouts=False) for a in(-.9,.9) for b in(-.9,.9)]
        elif t<.80: k.boite('betons',x,y+2.0,z,3.0,3.2,3.4,0);k.boite('gris',x+1.52,y+1.6,z,.05,2.0,1.0,0)
        else: k.cyl('zinc',(x,y+.5,z),(x,y+4.2,z),.34,n=10);k.cyl('zinc',(x,y+4.2,z),(x,y+4.7,z),.6,.2,n=10)
    if haut:
        x,z=(x0+x1)/2+rg.uniform(-2,2),(z0+z1)/2+rg.uniform(-2,2);h=rg.uniform(8,18);k.cyl('gris',(x,y,z),(x,y+h,z),.22,.07,n=8)
        for q in(.45,.62,.8): k.boite('gris',x,y+h*q,z,2.2*(1-q)+.8,.08,.08,0);k.boite('gris',x,y+h*q,z,.08,.08,2.2*(1-q)+.8,0)
        k.boite('ledr',x,y+h+.2,z,.45,.45,.45,0);[k.boite('ledr',a,y+1.0,b,.35,.35,.35,0) for a,b in((x0,z0),(x1,z1))]
def pylone(k,x,z,y1,r=2.6):
    k.boite('betonf',x,y1/2,z,r*2,y1,r*1.4,0)
    for s in(-1,1): k.boite('betons',x+s*(r+.25),y1/2,z,.5,y1,r*.7,0);k.boite('neonc' if s<0 else 'neonr',x+s*(r+.53),y1*.52,z,.06,y1*.7,.22,0)
    for y in np.arange(9,y1-3,11.): k.boite('gris',x,y,z,r*2+1.4,.5,r*1.4+1.0,0)
    for s in(-1,1): k.profil('betonf',[(-.8,-.8),(.8,-.8),(.8,.8),(-.8,.8)],(x,y1-11,z),(x+s*11,y1,z))
def tablier(k,x0,x1,z0,z1,y,rg):
    """dalle de la ville haute, vue d'en dessous : poutres, conduites, rampes de lumière"""
    k.boite('betonf',(x0+x1)/2,y+2.6,(z0+z1)/2,x1-x0,5.2,z1-z0,0);X=x1-x0>z1-z0
    for t in np.arange((x0 if X else z0)+4,(x1 if X else z1)-3,9.):
        if X: k.boite('betons',t,y-1.1,(z0+z1)/2,1.4,2.2,z1-z0,0)
        else: k.boite('betons',(x0+x1)/2,y-1.1,t,x1-x0,2.2,1.4,0)
    for f in(.18,.42,.66,.88):
        if X: z=z0+(z1-z0)*f;k.cyl('rouille' if f<.5 else 'zinc',(x0,y-3.0,z),(x1,y-3.0,z),.8,n=10,bouts=False)
        else: x=x0+(x1-x0)*f;k.cyl('rouille' if f<.5 else 'zinc',(x,y-3.0,z0),(x,y-3.0,z1),.8,n=10,bouts=False)
    for t in np.arange((x0 if X else z0)+8.5,(x1 if X else z1)-6,18.):
        for f in(.08,.30,.54,.78,.95):
            if rg.random()<.22: continue
            g=str(rg.choice(['tube','tubec','tube','sodium']))
            if X: k.boite(g,t,y-.3,z0+(z1-z0)*f,.5,.2,5.,0);LUMV.append(((t,y-3.4,z0+(z1-z0)*f),900,(1,.82,.62) if g!='tube' else (.72,.86,1)))
            else: k.boite(g,x0+(x1-x0)*f,y-.3,t,5.,.2,.5,0)
    # rive : garde-corps, bandeau lumineux et trop-pleins
    for s in(0,1):
        if X: z=(z0,z1)[s];q=(-1,1)[s];k.boite('betons',(x0+x1)/2,y+4.6,z+q*.3,x1-x0,1.6,.6,0);k.boite('neonc',(x0+x1)/2,y+1.0,z+q*.06,x1-x0,.28,.10,0);k.boite('gris',(x0+x1)/2,y+6.4,z,x1-x0,.10,.10,0)
        else: x=(x0,x1)[s];q=(-1,1)[s];k.boite('betons',x+q*.3,y+4.6,(z0+z1)/2,.6,1.6,z1-z0,0);k.boite('neonr',x+q*.06,y+1.0,(z0+z1)/2,.10,.28,z1-z0,0);k.boite('gris',x,y+6.4,(z0+z1)/2,.10,.10,z1-z0,0)
PRIS=[(-17.5,17.5,-126,40),(-22.5,-11,-26.5,-12.5),(11,32,-26,-13),(31,57,-29.5,-10),(11,40.5,-39,-25.5),(-30,-11,-77.5,-65),(16,30.5,-88.5,-74),(-39,39,-74.5,-65.5),(-48.5,-11,-94,-80),(-36,36,-165,-121),(-18.5,13.5,-262,-160)]
def libre(a,b,c,d,L,m=0.): return all(b+m<=p or a-m>=q or d+m<=r or c-m>=t for p,q,r,t in L)
def geometrie():
    k=Kit();palette(k);[k.mat(n,c,'lueur',em=e*.8) for n,(c,e) in VITRES.items()];k.mat('fracture','ff5fb4','lueur',em=22.);rg=np.random.default_rng(303);LUMV.clear();murs=['briquea','betonm','betonf','briques','enduitn','betons'];genres=['grille','grille','bandes','nervures'];L=list(PRIS)
    def pose(a,b,c,d,h,t,he=3.5,tour=False):
        L.append((a,b,c,d));g=str(rg.choice(genres));m=str(rg.choice(murs));cot=('e' if (a+b)/2<0 else 'w')+('n' if (c+d)/2>-100 else 's')+('s' if (c+d)/2<0 else '')
        cot=''.join(sorted(set(cot)));mort=rg.random()<.16
        corps(k,a,b,c,d,-.1,h,m,g,rg,0. if mort else t,he,cotes=cot);toiture(k,a,b,c,d,h,rg,tour)
        if mort: k.boite('noir',(a+b)/2,h*.82,(c+d)/2,(b-a)*.6,h*.10,(d-c)+.1,0)
    # premier rang, serré contre le parcours ; plus loin, tours sous couvre-feu
    for _ in range(2600):
        w,d=rg.uniform(11,18),rg.uniform(11,18);x,z=rg.uniform(-86,86),rg.uniform(-280,62)
        if libre(x-w/2,x+w/2,z-d/2,z+d/2,L,.8) and not libre(x-w/2,x+w/2,z-d/2,z+d/2,PRIS,17.): pose(x-w/2,x+w/2,z-d/2,z+d/2,rg.uniform(17,33),.13)
        if len(L)>95: break
    n0=len(L)
    for _ in range(1600):
        w,d=rg.uniform(16,27),rg.uniform(16,27);a=rg.uniform(0,2*math.pi);r=rg.uniform(60,190);x,z=r*math.cos(a),-105+r*1.35*math.sin(a)
        if abs(x)<26 and (z<-250 or z>30): continue
        if libre(x-w/2,x+w/2,z-d/2,z+d/2,L,5.): pose(x-w/2,x+w/2,z-d/2,z+d/2,rg.uniform(46,108),.10,3.9,True)
        if len(L)>n0+30: break
    # l'Anneau logistique, au bout de la ligne : couronne d'ORDRE sur ses fûts, veines rouges
    zc=-372.
    for i in range(10): t=i*.6283;x,z=52*math.cos(t),zc+34*math.sin(t);k.boite('betonf',x,34,z,9,68,9,0)
    P=[(58*math.cos(t),zc+40*math.sin(t)) for t in np.linspace(0,2*np.pi,41)]
    for (xa,za),(xb,zb) in zip(P,P[1:]): l=math.hypot(xb-xa,zb-za);r=math.atan2(-(zb-za),xb-xa);k.boite('laque',(xa+xb)/2,72,(za+zb)/2,l+1.,13,9,0,ry=r);k.boite('neonx',(xa+xb)/2,70,(za+zb)/2,l+1.,.7,9.4,0,ry=r)
    k.boite('betonf',0,58,zc,24,116,20,0);k.cyl('gris',(0,116,zc),(0,150,zc),.8,.15,n=8);[k.boite('ledr',0,y,zc+.8,1.2,1.2,1.2,0) for y in(124,137,150)];k.boite('laque',0,96,zc+10.4,20,7.6,.5,0);neon(k,'neonx','ORDRE',(0,96,zc+10.8),(0,0,1),5.4,.2,pose=.5);LUMV.append(((0,72,zc+60),26000,(1,.16,.10)));LUMV.append(((0,96,zc+24),6000,(1,.16,.10)))
    # la fracture : décharge rose figée au-dessus de l'Anneau
    def eclair(p,d,n,r,q):
        p=np.array(p,float)
        for i in range(n):
            e=p+np.array([rg.normal(d*.35,1.),-1.,rg.normal(0,.3)])*q;k.cyl('fracture',tuple(p),tuple(e),r*(1-i/(n+3)),r*(1-(i+1)/(n+3)),n=5,bouts=False)
            if r>.28 and rg.random()<.55: eclair(e,float(rg.choice([-3,3])),int(rg.integers(3,6)),r*.45,q*.62)
            p=e
    eclair((-16,168,-330),1.0,11,.95,9.5);LUMV.append(((-14,120,-322),42000,(1,.22,.60)))
    # sol des cours lointaines
    for a,b,c,d in((-220,-60,-420,170),(60,220,-420,170),(-60,60,-420,-262),(-60,60,40,170),(-60,-17,-66,40),(57,60,-66,40),(17,57,-10,40),(17,31,-26,-10) if 0 else (17,57,-66,-39),(-60,-48,-126,-66),(-48,-17,-126,-94),(30,60,-126,-66),(17,30,-121,-88),(-60,-36,-262,-126),(36,60,-262,-126),(-36,-18,-262,-165),(13,36,-262,-165)): k.tri('asphs',np.array([[[a,-.18,d],[b,-.18,d],[b,-.18,c]],[[a,-.18,d],[b,-.18,c],[a,-.18,c]]],'f4'))
    for _ in range(26):                                                                  # lampadaires lointains, quelques-uns seulement
        x,z=float(rg.uniform(-80,80)),float(rg.uniform(-260,40))
        if libre(x-1,x+1,z-1,z+1,L,1.): LUMV.append(((x,7.,z),900,(1,.60,.26)))
    return fin(k)
def observateurs(): return [(x,1.7,z) for x in(-8,8) for z in(16,-10,-40,-60,-90,-110)]+[(x,1.7,z) for x in(-24,-8,6,18) for z in(-126,-140,-158)]+[(x,1.7,z) for x in(36,48) for z in(-13,-26)]+[(-20,1.7,-71),(12,5.1,-82),(0,3,-164)]
def lumieres(g):
    nuitville(g,.07)
    for p,w,c in LUMV: lampe(g,p,w*.62,c,1.6)
