# Les Bas-Niveaux autour de la rue : arrière-rangs habités, tours, tour du Directoire, ville haute sur ses pylônes, ligne suspendue
import math
from zones.commun import *
CENTRE=(0,16.,10.);EXPO=3.;DMAX=5;SALE=1.2;PANO=1;MOUILLE=0.;COUPE=6.
def loin(c): return (np.hypot(np.maximum(0,np.abs(c[:,0])-20),np.maximum(0,np.abs(c[:,2]-10)-70))>62)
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
def geometrie():
    k=Kit();palette(k);[k.mat(n,c,'lueur',em=e) for n,(c,e) in VITRES.items()];rg=np.random.default_rng(2077);LUMV.clear();murs=['briquea','betonm','betonf','briques','enduitn','betons','enduitb','enduitr'];genres=['grille','grille','bandes','nervures']
    # arrière-rangs : immeubles serrés derrière ceux de la rue
    for s in(-1,1):
        z=-150.
        while z<150:
            d=rg.uniform(13,21);x0=rg.uniform(24.5,28.5) if -60<z+d/2<78 else rg.uniform(64,72);w=rg.uniform(13,20);h=rg.uniform(26,47)
            a,b=(x0,x0+w) if s>0 else(-x0-w,-x0);corps(k,a,b,z,z+d-1.6,-.1,h,str(rg.choice(murs)),str(rg.choice(genres)),rg,.36,cotes='nswe'.replace('e' if s>0 else 'w',''));toiture(k,a,b,z,z+d-1.6,h,rg,rg.random()<.3)
            LUMV.append(((s*(x0-1.2),rg.uniform(9,20),z+d/2),1500,[(1,.16,.45),(.20,.80,1),(1,.62,.25),(1,.66,.34)][int(rg.integers(4))]));z+=d
    # au-delà du marché et derrière les quais
    for x in np.arange(-88,92,19.):
        for z,hh in((108,34),(-150,30)):
            if z<0 and abs(x)<24: continue
            w=rg.uniform(14,17.5);h=hh+rg.uniform(-6,16);corps(k,x,x+w,z,z+15,-.1,h,str(rg.choice(murs)),str(rg.choice(genres)),rg,.36,cotes='nwe' if z>0 else 'swe');toiture(k,x,x+w,z,z+15,h,rg,rg.random()<.3);LUMV.append(((x+w/2,14,z-4 if z>0 else z+19),1700,(1,.5,.3) if rg.random()<.5 else (.4,.7,1)))
    # tours
    pris=[]
    for _ in range(900):
        if len(pris)>=30: break
        a=rg.uniform(0,2*math.pi);r=rg.uniform(74,185);x,z=r*math.cos(a),10+r*1.15*math.sin(a);w,d=rg.uniform(17,28),rg.uniform(17,28)
        if abs(x)<w/2+30 and -140<z<125 or abs(x)<26 and z<0 or any(abs(x-p)<(w+q)/2+5 and abs(z-t)<(d+v)/2+5 for p,t,q,v in pris): continue
        if 112<z+d/2 and z-d/2<186: continue                       # place de la ville haute
        pris.append((x,z,w,d));h=rg.uniform(58,128);g=str(rg.choice(genres));m=str(rg.choice(['betonm','betonf','enduitn','betons']));y=-.1;W,D=w,d
        for f in ((.55,.86,1.) if rg.random()<.6 else (1.,)):
            corps(k,x-W/2,x+W/2,z-D/2,z+D/2,y,h*f,m,g,rg,.30,3.9);y=h*f;W*=.80;D*=.80
        toiture(k,x-W/2/.8,x+W/2/.8,z-D/2/.8,z+D/2/.8,h,rg,True)
        # enseigne de tour tournée vers la rue
        if abs(x)>40 and len(pris)%3==0:
            s=-1 if x>0 else 1;mot,ne=[('HELIX','neonc'),('VESPER','neonr'),('AXIOM','neonv'),('NOVA','neona')][len(pris)//3%4]
            neon(k,ne,mot,(x+s*(w/2+.2),h*.44,z),(s,0,0),4.6,.13,pose=.5);LUMV.append(((x+s*(w/2+7),h*.44,z),5200,dict(neonc=(.12,.85,1),neonr=(1,.10,.42),neonv=(.55,.25,1),neona=(1,.58,.16))[ne]))
    # tour du Directoire : trois fûts nervurés, veines rouges, couronne
    for (w,z0,z1,y0,y1) in((27.,-122,-97.5,9.,58.),(20.,-119,-101,58.,98.),(12.5,-115.5,-104,98.,132.)):
        corps(k,-w/2,w/2,z0,z1,y0,y1,'betonf','nervures',rg,.16,4.1)
        for s in(-1,1):
            k.boite('laque',s*(w/2-.4),(y0+y1)/2,z1+.5,2.2,y1-y0+2,1.6,0);k.boite('neonx',s*(w/2-.4),(y0+y1)/2,z1+1.34,.34,y1-y0-2,.08,0);LUMV.append(((s*(w/2+2),(y0+y1)/2,z1+6),4200,(1,.16,.10)))
        k.boite('laque',0,y1+.6,(z0+z1)/2,w+2.4,1.8,z1-z0+2.4,0);k.boite('neonx',0,y1+.2,z1+1.24,w+1.6,.22,.08,0)
    k.cyl('gris',(0,132,-110),(0,168,-110),.8,.12,n=10);[k.boite('ledr',0,y,-109.2,.7,.7,.7,0) for y in(140,154,168)]
    k.boite('laque',0,50.,-96.5,25,8.6,.5,0);neon(k,'neonx','ORDRE',(0,50.,-96.2),(0,0,1),6.2,.19,pose=.5);LUMV.append(((0,50,-86),7000,(1,.16,.10)))
    # ville haute : deux dalles sur pylônes, tours au-dessus
    tablier(k,-190,190,122,184,82,rg);tablier(k,-196,-112,-120,122,74,rg)
    for x in(-150,-84,-28,28,84,150): pylone(k,x,133,82);pylone(k,x,172,82)
    for z in(-96,-40,16,72): pylone(k,-124,z,74)
    for i,x in enumerate(np.arange(-170,176,26.)): w=rg.uniform(15,21);h=rg.uniform(26,74);z=rg.uniform(132,160);corps(k,x-w/2,x+w/2,z,z+w,87.2,87.2+h,str(rg.choice(['blancm','betonm','beton'])),str(rg.choice(['bandes','nervures'])),rg,.55,4.,cotes='nwe');toiture(k,x-w/2,x+w/2,z,z+w,87.2+h,rg,i%2==0)
    for z in np.arange(-108,110,27.): w=rg.uniform(15,20);h=rg.uniform(24,58);corps(k,-158-w/2,-158+w/2,z,z+w,79.2,79.2+h,'betonm','bandes',rg,.55,4.,cotes='nse');toiture(k,-158-w/2,-158+w/2,z,z+w,79.2+h,rg,rg.random()<.5)
    # ligne suspendue qui franchit la rue, rame éclairée
    Z=-6.;Y=35.5;k.boite('betons',0,Y,Z,220,1.5,2.4,0);k.boite('gris',0,Y+.95,Z,220,.4,1.0,0);k.boite('neona',0,Y-.2,Z+1.24,220,.10,.06,0);k.boite('neona',0,Y-.2,Z-1.24,220,.10,.06,0)
    for x in(-88,-46,-22.6,22.6,48,92): k.boite('betonf',x,Y/2-.4,Z,1.6,Y-.7,2.0,0);k.boite('betons',x,Y-1.6,Z,3.4,1.8,2.9,0)
    for i in range(4):
        x=-18+i*13.2;k.boite('blancm',x,Y+2.85,Z,12.6,3.0,2.9,.35);k.boite('laquer',x,Y+1.75,Z,12.62,.34,2.94,.0);k.boite('noir',x+6.6,Y+2.6,Z,.7,2.4,2.3,0)
        for s in(-1,1): [k.boite('fenc2',x-4.9+j*1.96,Y+3.25,Z+s*1.47,1.5,.95,.03,0) for j in range(6)]
    # câbles et linge tendus entre les toits de l'arrière-rang
    for _ in range(26): z=rg.uniform(-55,75);s=rg.choice([-1,1]);y=rg.uniform(22,27);k.cyl('cable',(s*19,y,z),(s*26,y+rg.uniform(1,7),z+rg.uniform(-4,4)),.03,n=4,bouts=False)
    # sol des cours et avenues : bitume et trottoirs lointains, au-dehors du parcours
    for a,b,c,d in((-200,-21,-160,79),(21,200,-81,79),(63,200,-160,-81),(-200,-41,-160,-81),(-200,-31,79,190),(47,200,79,190),(-31,47,99,190),(-41,63,-160,-125)):
        k.tri('asphs',np.array([[[a,-.14,d],[b,-.14,d],[b,-.14,c]],[[a,-.14,d],[b,-.14,c],[a,-.14,c]]],'f4'))
    return fin(k)
def observateurs(): return [(x,y,z) for x in(-11,0,11) for y in(1.7,) for z in(-58,-40,-22,-4,14,32,50,68,77)]+[(x,13.7,z) for x in(-8,0,8) for z in(-14,-18,-22)]+[(0,1.7,-66),(-12,6,-66),(12,6,-66),(0,6,40),(0,6,-30)]
def lumieres(g):
    nuitville(g,.07)
    for p,w,c in LUMV: lampe(g,p,w*.62,c,1.6)
