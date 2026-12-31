# mine des Sables : pied du puits n° 3, galeries boisées, lampisterie, vestiaire aux chaînes, passage vers le sas d'ORDRE
from zones.m21 import *
from zones.roche import rochers
PLAN=(.10,1.2);CENTRE=(-1.,2.,15.2);DMAX=26;SALE=.9;MOUILLE=.12;EXPO=3.4;COUPE=.62;POSE=0;KVU=2;VOISINS=1;VOISINS_ROLES=('roche','gres','sable','terre')
HV=6.7;ZS=30.95
def champ(X,Y,Z):
    w=.22*fbm3(X*.45,Y*.45,Z*.45,3);d=galerie(X+w,Y,Z-w,-2.4,2.4,-2.6,18.3,3.75,1.1);d=union(d,galerie(X,Y,Z+w,.9,13.2,7.15,12.05,3.45,.8),.35);d=union(d,galerie(X,Y,Z+w,-12.9,-.9,13.7,18.3,3.7,1.),.35)
    d=union(d,galerie(X+w,Y,Z,-12.9,-8.25,16.4,30.75,HV,1.5),.35);d=union(d,galerie(X,Y,Z+w,-10.1,2.32,26.39,30.75,3.7,.8),.35);d=np.minimum(d,np.maximum(galerie(X,Y,Z,-2.15,2.15,30.2,32.6,3.62,.3),30.2-Z))
    p=np.maximum(np.hypot(X*.92,Z+.95)-1.75-.25*fbm3(X*.5,Y*.3,Z*.5,2),1.5-Y);d=union(d,p,.5)                                  # le puits, ouvert vers le haut
    v,j=cellules(X*1.05,Y*.85,Z*1.05,3);v2,j2=cellules(X*2.6,Y*2.1,Z*2.6,9);hors=np.maximum(np.clip((ZS-.7-Z)/.8,0,1),np.clip((-3.2-X)/.8,0,1))
    d=d-hors*(.13*fbm3(X*.8,Y*1.1,Z*.8,4)+.20*v+.07*v2+.05*fbm3(X*.3,Y*3.4,Z*.3,2)+.06)+hors*.10*np.exp(-(j/.07)**2)
    return np.maximum(d,-Y-.10+hors*.62*np.exp(-np.maximum(-d,0)/.20)*(.45+.55*np.clip(fbm3(X*.7,Y*0,Z*.7,3)+.35,0,1)))              # éboulis au pied des parois
def roche(k):
    T,N=creuse(champ,(-14.6,-.5,-4.2),(14.8,14.,32.3),.19,74000,58,lambda c:((c[:,2]<ZS)|(c[:,0]<-3.2))&(c[:,1]<13.4)&(c[:,1]>-.07));f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n=f/np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-9);c=T.mean(1);bas=(n[:,1]>.55)&(c[:,1]<.75);b=fbm3(c[:,0]*.5,c[:,1]*2.4,c[:,2]*.5,3)>.12
    k.tri('solm',T[bas],N[bas]);k.tri('parois',T[~bas&b],N[~bas&b]);k.tri('paroi',T[~bas&~b],N[~bas&~b])
    for x0,x1,z0,z1 in((-2.9,2.9,-3.2,18.8),(2.9,13.8,6.6,12.6),(-13.5,-2.9,13.2,18.8),(-13.5,-7.75,18.8,31.),(-7.75,2.9,25.9,ZS)): k.boite('solm',(x0+x1)/2,-.05,(z0+z1)/2,x1-x0,.10,z1-z0,0)
def puits(k,rg):
    """pied du puits : guides, cage coincée plus haut, échelle, molette de renvoi, sable tombé"""
    for x in(-1.28,1.28):
        for z in(-2.15,.05): k.boite('poutref',x,6.5,z,.17,13.,.17,.012)
    for y in np.arange(3.9,13,1.5):
        for a,b in(((-1.28,-2.15),(1.28,-2.15)),((-1.28,.05),(1.28,.05)),((-1.28,-2.15),(-1.28,.05)),((1.28,-2.15),(1.28,.05))): k.boite('poutref',(a[0]+b[0])/2,float(y),(a[1]+b[1])/2,abs(a[0]-b[0])+.12,.15,abs(a[1]-b[1])+.12,.012)
    for x in(-.88,.88): k.boite('rail',x,8.2,-1.05,.09,9.5,.09,.006)
    y=5.3;b=lambda *a:k.boite('ferr',*a);[b(x,y+1.05,z,.07,2.1,.07,.006) for x in(-.78,.78) for z in(-1.75,-.35)];[b(0,y+h,-1.05,1.62,.07,1.46,.006) for h in(0,2.1)];[k.boite('fern',s*.78,y+.6,-1.05,.015,1.1,1.36,.002) for s in(-1,1)];k.cyl('cable2',(0,y+2.1,-1.05),(0,13.3,-1.05),.022,n=7);k.boite('jaunep',0,y+1.75,-.31,1.5,.16,.02,.004);k.boite('ferr',.1,y+.02,-.25,1.1,.05,.5,.006,rx=.7)
    for s in(-1,1): k.boite('ferp',s*.24,6.4,-2.36,.055,13.,.035,.005)
    for h in np.arange(.32,12.9,.30): k.cyl('ferp',(-.24,float(h),-2.36),(.24,float(h),-2.36),.016,n=7)
    [k.boite('fern',s*.24,float(h),-2.52,.05,.05,.32,.005) for h in(1.8,4.8,7.8,10.8) for s in(-1,1)]
    n=26;t=np.linspace(0,2*np.pi,n+1)[:-1];R=np.linspace(0,1,9);G=np.array([[(-.15+1.35*r*np.cos(a)*(1+.18*np.sin(3*a+1)),.36*max(0,1-r)**.8*(1+.12*np.sin(5*a+r*6))-.012*r,-1.05+1.05*r*np.sin(a)*(1+.15*np.sin(2*a))) for a in t] for r in R]);q=np.roll(np.arange(n),-1);T=np.concatenate([np.stack([G[:-1],G[:-1][:,q],G[1:][:,q]],2).reshape(-1,3,3),np.stack([G[:-1],G[1:][:,q],G[1:]],2).reshape(-1,3,3)]);s=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,1]<0;T[s]=T[s][:,[0,2,1]];T=T[np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)>1e-7];k.tri('sablem',T,lisse_(T))
    F=Face(k,'x',-2.42,1);k.boite('poutref',1.72,1.86,-.95,.05,.50,1.35,.008);image(k,'m-puits',(1.69,1.88,-.95),(-1,0,0),1.22,.33,1.,.004,True);k.boite('emailv',2.0,1.15,.55,.30,.46,.34,.02,seg=2);k.cyl('laitonm',(1.84,1.15,.55),(1.76,1.15,.55),.07,n=14)     # signalisation du puits
def lisse_(T):
    from zones.roche import lisse_n
    return lisse_n(T,60)
CZ=(1.9,4.2,6.55,12.65,17.85)
def bois(k,rg):
    for z in CZ: boisage(k,0,z,4.05,3.12,'z',rg)
    for a,b in((1.9,4.2),(4.2,6.55),(12.65,17.85)): garnissage(k,-1.75,1.75,a,b,3.12,'z',rg)
    for x in(3.3,6.5,9.7,12.4): boisage(k,x,9.6,4.15,2.92,'x',rg)
    for a,b in((3.3,6.5),(6.5,9.7),(9.7,12.4)): garnissage(k,a,b,7.8,11.4,2.92,'x',rg)
    for x in(-4.,-6.7): boisage(k,x,16.,3.95,3.05,'x',rg)
    garnissage(k,-6.7,-4.,14.3,17.7,3.05,'x',rg)
    for x in(-7.0,-4.7): boisage(k,x,28.57,3.75,3.05,'x',rg)
    garnissage(k,-7.0,-4.7,26.9,30.2,3.05,'x',rg)
    # vestiaire : grands cadres hauts, tirants
    for z in(19.4,22.4,25.0): 
        for x in(-12.72,-8.45):
            if not(x>-9 and z>26): rondin(k,(x,-.05,z),(x+(.06 if x<-10 else -.06),6.05,z),.13,rg)
        rondin(k,(-13.05,6.18,z),(-8.1,6.18,z),.15,rg)
    rondin(k,(-13.05,6.18,29.4),(-8.1,6.18,29.4),.15,rg);rondin(k,(-12.72,-.05,29.4),(-12.66,6.05,29.4),.13,rg);[rondin(k,(x,6.42,18.7),(x,6.42,30.3),.09,rg,'rondinf',7) for x in(-12.1,-11.1,-10.1,-9.1)]
def lampisterie(k,rg):
    """râteliers des lampes et tableau des jetons : onze places nues"""
    nus={7,12,19,23,31,38,44,52,60,71,85};n=0;S=Face(k,'x',7.42,1);N=Face(k,'x',11.72,-1)
    # deux râteliers dos aux parois, 48 places chacun
    for F,u0 in((S,4.1),(N,4.1)):
        F.e('poutre',u0-.06,u0+4.86,.28,2.36,-.06,-.02,.006);[F.e('poutref',u0-.06+i*4.92-.03,u0-.06+i*4.92+.05,0,2.44,-.06,.26,.008) for i in(0,1)];F.e('poutref',u0+2.37,u0+2.43,.2,2.4,-.04,.24,.008)
        for r in range(4):
            y=.42+r*.50;F.e('poutre',u0,u0+4.8,y-.035,y,0,.24,.005);F.e('ferp',u0,u0+4.8,y+.355,y+.385,0,.03,.003)
            for c in range(12):
                n+=1;u=u0+.2+c*.4;p=F.P(u,y,.12);F.e('emailb',u-.045,u+.045,y-.032,y-.004,.238,.246,.002)
                if n in nus: continue
                if rg.random()<.90: lampemine(k,p[0],p[1],p[2],F.ry+rg.normal(0,.12))
    # tableau des jetons, au fond : rangées de crochets, jetons de laiton ; ni lampe ni jeton pour les onze
    E=Face(k,'z',12.78,-1);E.e('poutre',8.0,9.0,.95,2.25,-.10,.0,.008);E.e('emailv',8.04,8.96,1.0,2.2,0,.012,.004)
    j=0
    for r in range(8):
        for c in range(12):
            j+=1;u=8.12+c*.069;y=2.10-r*.135;E.cyl('laitonm',(u,y,.012),(u,y+.008,.034),.0035,5)
            if j not in nus: E.cyl('laitonm',(u,y-.026,.022+rg.uniform(0,.004)),(u,y-.026,.028),.022,12)
    # bureau du chef de poste, registre, radio, tiroir du badge
    b=k.boite;b('poutre',11.72,.92,9.62,1.0,.06,1.66,.012);[b('poutref',11.72+s*.42,.45,9.62+t*.74,.08,.90,.08,.008) for s in(-1,1) for t in(-1,1)];b('poutref',11.72,.78,9.62,.86,.20,1.46,.006);b('poutre',11.25,.78,9.35,.04,.16,.60,.008);b('laitonm',11.215,.78,9.35,.03,.02,.14,.004)
    feuillet(k,'m-registre',11.62,.957,9.92,.36,.42,-math.pi/2+.12);b('cuirm',11.62,.951,9.92,.46,.010,.42,.003,ry=.12);b('papier',11.83,.965,9.30,.22,.004,.30,0,ry=.4)
    posteradio(k,12.0,.95,8.98,-math.pi/2-.2);k.cyl('emailb',(11.52,.95,10.28),(11.52,1.04,10.28),.040,n=14);chaise(k,10.62,9.72,math.pi/2+.35,'poutre')
    image(k,'m-lamp',(2.52,2.62,9.6),(-1,0,0),0.01,.01) if 0 else None
    b('poutre',3.08,2.58,9.6,.05,.42,1.95,.008);image(k,'m-lamp',(3.05,2.60,9.6),(-1,0,0),1.75,.32,1.,.004,True);E.e('poutre',10.35,11.05,1.35,2.2,-.12,-.02,.006);E.img('m-plan',10.70,1.78,.74,.555,-.012)
    F=Face(k,'x',7.42,1);F.e('poutre',9.62,10.22,1.02,1.82,-.12,-.01,.006);F.img('m-consigne',9.92,1.42,.55,.715,-.004)
def posteradio(k,x,y,z,ry):
    """vieux poste émetteur-récepteur : façade, cadran, boutons, combiné"""
    M=repere(x,y,z,ry);b=lambda m,u,h,v,w,H,d,c=.008:k.boite(m,*M(u,h,v),w,H,d,c,ry=ry);b('emailv',0,.17,0,.52,.34,.30,.02);b('noir',0,.18,.152,.47,.28,.012,.004);b('laitonm',-.10,.235,.160,.22,.09,.006,.002);b('filaf',-.10,.235,.164,.20,.07,.002,0);b('rouged' if 'rouged' in k.T else 'rouge',-.06,.235,.166,.003,.066,.002,0)
    for u,h,r in((.13,.245,.032),(.20,.245,.022),(.12,.13,.022),(.185,.13,.022)): k.cyl('noir',M(u,h,.158),M(u,h,.185),r,n=14,ch=.004);k.cyl('emailb',M(u,h+r*.6,.186),M(u,h+r*.6,.187),.003,n=5)
    [b('fern',-.10,.09+i*.022,.160,.22,.008,.008,.002) for i in range(4)];k.tuyau('noir',[M(.30,.36,.02),M(.33,.38,.02),M(.33,.38,.20),M(.30,.36,.20)],.018,8,.03,3);k.tuyau('cable2',[M(.32,.35,.02),M(.37,.18,.04),M(.31,.05,.02),M(.26,.08,0)],.006,5,.06,3);k.cyl('ferp',M(-.22,.34,-.10),M(-.20,1.02,-.16),.004,n=5)
def vestiaire(k,rg):
    """salle des pendus : les vêtements des autres postes sous le plafond, onze chaînes descendues et vides"""
    X=(-12.1,-11.1,-10.1,-9.1);Z=np.arange(19.15,30.4,1.25);L=[(i,j) for j in range(len(Z)) for i in range(4)];bas={(0,1),(0,2),(3,1),(0,4),(3,3),(3,2),(0,5),(0,7),(3,5),(0,6),(3,4)};n=0
    for i,j in L:
        x,z=X[i],float(Z[j])
        if (i,j) in bas:
            y=1.72+.06*math.sin(j*2+i);xx=x+(-.12 if i==0 else .14);k.cyl('ferp',(xx-.03,6.30,z),(xx+.03,6.30,z),.06,n=12);chaine(k,(xx,6.28,z),(xx,y+.20,z));crochet(k,xx,y,z,.3*j);continue
        if rg.random()<.10: continue
        y=5.15+rg.uniform(-.55,.25);k.cyl('ferp',(x-.03,6.30,z),(x+.03,6.30,z),.06,n=12);k.cyl('fern',(x,6.28,z),(x,y+.18,z),.010,n=5,bouts=False);crochet(k,x,y,z,.4*j)
        tenue(k,x+rg.uniform(-.03,.03),y-.02,z,rg.uniform(0,6.28),rg,bottes_=rg.random()<.85,casque_=rg.random()<.8)
    # cadenas : chaînes de rappel fixées au mur ouest, tableau de numéros
    W=Face(k,'z',-12.62,1);W.e('poutref',18.95,30.1,1.22,1.36,-.10,.02,.008)
    for q in range(44):
        u=19.15+q*.248;W.cyl('fern',(u,1.29,.02),(u,1.27,.055),.008,6);W.e('emailb',u-.035,u+.035,1.385,1.43,-.02,.006,.002) if q%2==0 else None
        if q%3: k.cyl('fern',W.P(u,1.29,.05),(X[q%4],6.24,float(Z[min(q//5,8)])),.0045,n=3,bouts=False)
    # bancs de part et d'autre
    for x in(-12.05,-9.02):
        for z0 in((19.6,22.7,25.8) if x<-10 else (19.6,22.7)):
            k.boite('poutre',x,.45,z0+1.2,.34,.05,2.4,.012);[(k.boite('poutref',x,.22,z0+t,.28,.44,.07,.008)) for t in(.25,2.15)];k.boite('poutref',x,.16,z0+1.2,.06,.08,1.9,.006)
    # ce que les onze ont laissé : bleus pliés, une gamelle, un cahier d'enfant ? non : une paire de gants, une photo retournée
    for x,z,m in((-12.05,20.2,'toileb'),(-12.05,21.1,'toilek2'),(-9.02,20.5,'toileg'),(-9.02,23.3,'toileb'),(-12.05,26.4,'toilek2')): [mou(k,m,x+rg.uniform(-.02,.02),.50+q*.045,z,.30,.05,.36,5,4,rg.uniform(-.2,.2),plis=.006,graine=q) for q in range(3)]
    k.cyl('ferp',(-9.02,.475,24.3),(-9.02,.60,24.3),.075,n=16,ch=.01);k.cyl('ferp',(-9.02,.60,24.3),(-9.02,.625,24.3),.08,n=16);k.boite('papier',-12.04,.478,23.7,.10,.004,.14,0,ry=.5)
    # le tableau des neuf jours, sur la paroi du fond, éclairé
    N=Face(k,'x',30.42,-1);N.e('poutre',-11.62,-9.74,1.0,2.36,-.12,-.03,.01);N.img('m-tableau',-10.68,1.70,1.72,1.185,-.022);N.e('poutref',-11.60,-9.76,1.03,1.09,-.03,.06,.006);[N.e('emailb',-10.2+i*.07,-10.15+i*.07,1.09,1.102,.01,.03,.003) for i in range(3)]
    k.boite('poutre',-10.55,3.05,18.45,2.3,.44,.05,.008) if 0 else None;N.e('poutre',-11.45,-9.9,2.52,2.86,-.12,-.03,.008);N.img('m-vest',-10.68,2.69,1.4,.262,-.02,1.,True)
def passage(k,rg):
    """dernière galerie : la roche cède la place à l'acier noir"""
    for x in(-2.6,-1.0,.8):
        for s,z in((1,26.62),(-1,30.5)): k.ipe('acierz2',(x,0,z),(x,3.32,z),.18,.12,.012,haut=(1,0,0));k.boite('acierz2',x,.02,z,.34,.04,.34,.006)
        k.ipe('acierz2',(x,3.36,26.45),(x,3.36,30.65),.20,.12,.012);
    for a,b in((-2.6,-1.),(-1.,.8)): k.boite('acierz3',(a+b)/2,3.50,28.55,b-a+.1,.05,4.1,.006)
    for j in range(9): z=26.86+.075*(j%5);y=2.95-.10*(j//5);k.tuyau(('cable2','cable2','ferr','cable2')[j%4],[(-12.45+.03*j,2.75-.06*j,19.),(-12.45+.03*j,2.75-.06*j,26.9),(-8.4,y+.1*(j%2),26.72),(-2.,y,26.72+.05*j/9),(1.7,y,26.80),(1.9,y,29.6+.05*j),(1.15-.06*j,3.18,30.8)],.022+.010*(j%3==0),6,.25,3) if j<6 else None
    F=Face(k,'x',ZS,-1);w=1.18
    for s in(-1,1): F.e('acierz',s*w,s*2.55,0,3.72,-.30,.10,.02);F.e('acierz2',s*(w+.10),s*(w+.52),.10,2.72,.10,.15,.015);F.e('ledz',s*(w+.60),s*(w+.63),.5,2.4,.10,.108,.002);[F.cyl('acierz2',(s*(w+.18),y,.14),(s*(w+.18),y,.17),.022,8) for y in(.4,.9,1.4,1.9,2.4)]
    F.e('acierz',-2.55,2.55,2.90,3.85,-.30,.12,.02);F.e('acierz2',-1.3,1.3,2.94,3.34,.12,.17,.012);F.img('z-acces',0,3.14,1.62,.36,.176,1.5);F.e('ledzr',-.24,.24,3.41,3.435,.12,.13,.002);[F.e('jaunep' if i%2 else 'noir',-1.18+i*.2145,-1.18+(i+1)*.2145,2.905,2.94,.12,.128,0) for i in range(11)]
    k.boite('acierz3',1.52,1.28,ZS-.13,.22,.40,.10,.012,seg=2);k.boite('ledza',1.52,1.38,ZS-.184,.12,.05,.006,0);[k.boite('acierz2',1.52-.045+i*.045,1.26-j*.05,ZS-.184,.032,.034,.008,.003) for i in range(3) for j in range(3)]
    # tunnel du sas jusqu'au cœur
    for s in(-1,1): k.boite('acierz',s*2.25,1.8,(ZS+32.2)/2,.24,3.6,32.2-ZS,0);k.boite('acierz2',s*1.66,1.5,31.62,.88,3.0,.40,.02);k.boite('acierz3',s*2.10,.12,(ZS+32.2)/2,.08,.24,32.2-ZS,0)
    k.boite('acierz',0,3.66,(ZS+32.2)/2,4.6,.18,32.2-ZS,0);k.boite('acierz2',0,3.22,31.62,4.2,.62,.40,.02);k.boite('acierz2',0,-.045,(ZS+32.2)/2,4.5,.10,32.2-ZS,0);[k.boite('acierz3',0,.008,ZS+.12+i*.16,2.2,.012,.05,.002) for i in range(8)]
    k.boite('ledz',0,3.56,31.95,1.6,.02,.05,.002);lum((0,3.3,31.95),16,FD,130)
def divers(k,rg):
    voie(k,[(0,-1.9),(0,13.2),(-.35,14.6),(-1.4,15.75),(-3.,16.1),(-7.9,16.1)],rg);voie(k,[(.45,9.75),(2.9,9.75)],rg)
    wagonnet(k,0,11.2,0,rg,.10) if 0 else wagonnet(k,-5.35,17.02,math.pi/2+.10,rg,.015);wagonnet(k,-10.9,14.62,.55,rg,.36,rz=1.15,plein=False) if 0 else None
    # atelier de galerie : outils contre la paroi, caisses, tonneau d'eau vide
    for x,z,a in((-2.02,8.6,.16),(-2.04,8.85,.10),(-2.0,9.2,.2)): k.cyl('poutre',(x+.28,0,z),(x,1.18,z+a*.3),.017,n=7);k.boite('fern',x+.02,1.16,z+a*.3,.34 if a>.15 else .06,.05,.05 if a>.15 else .28,.01,ry=.2)
    for x,z,r,h in((-1.95,10.7,.05,0),(-1.98,10.72,.12,.42)): k.boite('poutre',x,h+.21,z,.60,.41,.86,.012,ry=r);[k.boite('fern',x,h+.21,z+s*.28,.612,.42,.04,.006,ry=r) for s in(-1,1)]
    bidon(k,1.98,0,5.4,'ferr');bidon(k,1.92,0,14.6,'emailv');bidon(k,-12.3,0,14.5,'ferr')
    # conduite d'air et câble de galerie, accrochés aux chapeaux
    C=[(1.55,2.72,-.2),(1.55,2.72,17.1),(1.1,2.72,17.72),(-8.6,2.70,17.72)];k.tuyau('ferp',C,.10,12,.5,5);[k.cyl('ferp',(1.55,2.72,z),(1.55,2.72,z+.07),.128,n=14) for z in(1.,4.6,8.2,11.8,15.4)];k.tuyau('cable2',[(-1.62,2.88,.8),(-1.60,2.80,9.),(-1.62,2.88,17.4),(-8.4,2.86,17.6)],.014,5,.3,3)
    rochers(k,'eboul',[(float(x+rg.uniform(-.35,.35)),-.02,float(z+rg.uniform(-.4,.4)),float(rg.uniform(.05,.24))) for x,z in((-2.0,3.2),(2.0,3.4),(1.9,12.9),(-12.2,16.9),(-11.9,18.),(-7.8,30.1),(12.6,11.3),(-2.1,6.6),(2.1,17.6),(1.6,18.),(-5.2,14.2),(-3.4,17.9),(-12.4,30.2)) for _ in range(7)],rg)
    for x,z,l in((-.9,.75,(0,2.55)),): pass
    ampoule(k,-.95,2.46,3.05,3.3,34);ampoule(k,-.95,2.46,8.9,3.3,20,m='filaf');ampoule(k,.9,2.46,14.4,3.3,42);ampoule(k,5.0,2.42,9.6,3.1,40);ampoule(k,8.1,2.42,9.6,3.1,18,m='filaf');ampoule(k,11.3,2.36,9.4,3.1,44);ampoule(k,-5.35,2.44,16.,3.2,30);ampoule(k,-10.6,3.05,20.8,6.1,54);ampoule(k,-10.6,3.05,24.0,6.1,26,m='filaf');ampoule(k,-10.6,2.95,28.7,6.1,60);ampoule(k,-5.85,2.44,28.5,3.2,26)
    lum((-.9,2.75,29.6),14,FD);lum((1.5,2.7,30.3),7,FD)
def geometrie():
    k=debut21();rg=np.random.default_rng(1121);roche(k);puits(k,rg);bois(k,rg);lampisterie(k,rg);vestiaire(k,rg);passage(k,rg);divers(k,rg);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,h,float(z)) for z in np.arange(-1.2,18,1.9) for x in(-1.3,1.3) for h in(1.0,1.8)]+[(float(x),h,z) for x in np.arange(3.4,12.2,1.7) for z in(8.4,10.8) for h in(1.0,1.8)]+[(float(x),h,z) for x in np.arange(-12,-2.6,1.7) for z in(14.6,17.4) for h in(1.0,1.8)]+[(x,h,float(z)) for z in np.arange(19,30.2,1.6) for x in(-11.6,-9.4) for h in(1.0,1.8,3.)]+[(float(x),h,z) for x in np.arange(-7.6,2,1.7) for z in(27.2,29.8) for h in(1.0,1.8)]+[(0,1.7,31.6),(0,4.,-1.),(0,1.7,34.)]
def lumieres(g):
    g['nuit'](.004,(.42,.52,.75));lampes8(g,geometrie.lum)
    g['projecteur']((.95,13.2,-.4),(-.25,0,-1.1),3200,LN,20,.25,.4)
