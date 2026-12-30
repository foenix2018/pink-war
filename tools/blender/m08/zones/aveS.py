from zones.n3 import *
# Avenue des Secours, moitié nord : façades meurtries, viaduc de la route haute, barrage 03, pylône d'ORDRE, relais A3 sur sa terrasse.
CENTRE=(0,2.6,-60.);DMAX=72;SALE=1.;MOUILLE=.75;EXPO=4.2;COUPE=1.15;POSE=0
Z0,Z1=-88.,-39.
RETIRE_MATIERE=[((3.3, 1.14, -52.9, 8.7, 2.3, -47.5),('terre','tige','petale','petaleb','jaune','fruitr','feuille'))] # verdure de l'épilogue sur le blindé brûlé
def geometrie():
    k=debut();rg=np.random.default_rng(311);R=lambda n=None,e=None:('rideau',n,e);D=('porte',None,None);Mu=('mur',None,None)
    chaussee(k,Z0,Z1,rg);crateres(k,((4.8,-46.4,.9),(-4.9,-57.6,.8),(3.9,-66.2,.6),(-3.6,-81.4,.7)),rg)
    for x,z in((-3.4,-49.),(4.2,-72.4),(-2.,-83.)): plaque(k,x,z)
    for x,z in((-7.75,-45.),(7.75,-62.)): avaloir(k,x,z)
    immeuble(k,-1,-52.4,-39.,'ocre',5,[R('x'),D,R(),R()],np.random.default_rng(51),x=11.)
    immeuble(k,-1,-65.5,-52.4,'sombre',4,[R(),D,R('x')],np.random.default_rng(52),x=11.)
    immeuble_ruine(k,1,-52.6,-39.05,'rose',5,[R('x'),D,Mu,R()],[None,(-48.9,-43.4),(-49.8,-42.6),(-50.6,-41.6),(-52.6,-41.0)],np.random.default_rng(53),x=11.)
    immeuble(k,1,-65.6,-52.6,'bleu',4,[D,R(),R('x')],np.random.default_rng(54),x=11.)
    f=Face(k,-1,11.);g=Face(k,1,11.);rafales(f,-64.,-40.,1.2,8.,11,rg);rafales(g,-64.,-53.,1.2,8.,7,rg);obus(f,-46.2,7.4,1.0,rg);obus(g,-58.8,9.2,1.2,rg);suie(f,-60.4,9.6,2.6,4.6);etais(g,(-44.2,-46.6),rg)
    image(k,'g-convoi',(-10.985,1.75,-62.2),(1,0,0),3.9,.69,d=.03,alpha=True)
    gravats(k,9.9,-45.9,1.5,2.7,.75,rg,46,9)
    viaduc(k,rg);barrage(k);pylone_ordre(k,-9.6,-79.0);relais(k,rg)
    for x,z,e in((-8.62,-50.4,'on'),(8.62,-43.4,'mort'),(8.62,-57.4,'on'),(-8.62,-64.4,'mort')): reverbere(k,x,z,e)
    # couverts de l'escorte : le couloir de l'ambulance (x −4,6 → 0) reste libre
    for x,z,a in((5.7,-40.2,.12),(4.6,-54.6,-.15),(6.6,-67.4,.05)): barrageordre(k,x,z,a,rg,2.0)
    blinde(k,6.0,-50.2,1.45,rg,False);voiture(k,-6.95,-52.6,1.5,rg,'bord','brulee');voiture(k,-6.75,-66.4,-1.42,rg,'vertc');herisson(k,3.9,-62.6,.4,rg);herisson(k,5.6,-61.6,1.2,rg)
    sacs(k,-6.4,-40.2,.10,4,3,rg);benne(k,-10.1,-57.2,1.57,'vertc',rg)
    totem(k,-9.7,-68.0,np.pi/2,'convoi3',1.30,.66)
    eclats(k,'betons',0,-60,7.4,20,80,rg,0.,(.03,.13));eclats(k,'briques',8.6,-46,2.2,4.,60,rg,TR,(.04,.16))
    for i in range(18): z=float(rg.uniform(-86,-40));s=float(rg.choice([-1,1]));k.boite('papier',s*float(rg.uniform(5.4,7.7)),.004,z,float(rg.uniform(.1,.3)),.003,float(rg.uniform(.14,.36)),0,ry=float(rg.uniform(0,3)))
    for z,h in((-43.,9.),(-54.,8.4)): cable(k,(-10.9,h,z),(10.9,h+.4,z-1.),1.2,.018)
    # mur de l'usine et du poste, côté trottoir ouest, au nord du viaduc
    k.boite('betonf',-11.16,1.7,-78.9,.34,3.4,3.9,.012);k.boite('betons',-11.16,3.46,-78.9,.46,.14,3.9,.02);barbele(k,(-11.16,3.5,-77.2),(-11.16,3.5,-80.7),.20)
    usine_facade(k)
    geometrie.lum=list(LUM);return fin(k)
def viaduc(k,rg):
    """route haute : piles à chevêtre, poutres, dalle, rive ébréchée, éclairage de sous-face"""
    Y=8.9;z0,z1=-73.6,-66.4;zc=-70.
    for s in(-1,1):
        k.boite('betonf',s*10.2,Y/2-.4,zc,1.56,Y-.8,2.0,.06);k.boite('betons',s*10.2,.5,zc,1.62,1.0,2.06,.05);k.profil('betonf',[(-3.4,.0),(3.4,.0),(3.4,-.55),(1.05,-1.35),(-1.05,-1.35),(-3.4,-.55)],(s*10.2-.8,Y,zc),(s*10.2+.8,Y,zc))
        [k.boite('jauneu' if i%2 else 'noir',s*10.2,1.05+i*.24,zc,1.575,.24,2.015,.0) for i in range(4)]
        k.cyl('zinc',(s*9.36,.2,zc-.7),(s*9.36,Y-1.3,zc-.7),.07,n=12)
    for z in(-72.3,-70.75,-69.25,-67.7): k.boite('betonm',0,Y+.55,z,76,1.1,.62,.02)
    k.boite('betons',0,Y+1.28,zc,76,.36,z1-z0,.01)
    for e,z in((-1,z0),(1,z1)):
        a=-38.
        while a<38: b=min(38,a+3.0);casse=(e>0 and 1.<a<4.5);(k.boite('betonm',(a+b)/2,Y+1.86,z+e*.10,b-a-.04,.86,.22,.015) if not casse else [k.cyl('rouillev',(a+.3+i*.5,Y+1.4,z),(a+.3+i*.5+float(rg.normal(0,.2)),Y+1.75+float(rg.uniform(0,.3)),z+e*float(rg.uniform(0,.35))),.012,n=5) for i in range(5)]);a=b
        k.boite('gris',0,Y+2.42,z+e*.10,76,.06,.06,0);[k.boite('gris',float(u),Y+2.34,z+e*.10,.05,.2,.05,0) for u in np.arange(-37.5,38,1.5)]
    k.tuyau('rouille',[(-38,Y+.3,-66.9),(38,Y+.3,-66.9)],.14,10);k.chemin('grisc',(-38,Y-.12,-73.1),(38,Y-.12,-73.1),.3,.06)
    for x in(-5.2,0,5.2): k.boite('gris',x,Y-.03,-70.,.24,.10,1.7,.01);k.boite('tubec' if x<=0 else 'opale',x,Y-.09,-70.,.14,.03,1.5,0);(LUM.append(((x,Y-.3,-70.),110,(1,.80,.56))) if x<=0 else None)
    # travée est : pile de rive, palissade de chantier du Directoire
    k.boite('betonf',27.6,Y/2-.4,zc,1.56,Y-.8,2.0,.06)
    for i,z in enumerate(np.arange(-73.1,-65.7,.92)): k.boite('tole',11.24,1.62,float(z)+.46,.05,2.96,.90,.006);k.boite('charp',11.30,1.5,float(z),.07,3.0,.07,.004)
    k.boite('laquer',11.20,2.92,-69.5,.03,.24,7.3,.003);image(k,'g-nuit',(11.205,1.6,-69.4),(-1,0,0),2.6,.85,d=.012,alpha=True)
    # portique de signalisation accroché à la rive sud
    k.boite('noir',0,Y+.62,-66.18,8.2,1.24,.10,.01);image(k,'p-anneau',(0,Y+.62,-66.12),(0,0,1),7.4,1.02,d=.006,alpha=True)
    k.boite('jauneu',5.6,Y+.5,-66.16,1.5,.62,.06,.01);image(k,'p-hauteur',(5.6,Y+.5,-66.12),(0,0,1),1.3,.50,d=.006,alpha=True)
def barrage(k):
    """barrage 03 : deux bras lestés sur mécanisme, coffrets, feux, chicane de blocs ; les bras sont des pièces mobiles"""
    z=-77.32
    for s,n in((-1,'brasG'),(1,'brasD')):
        k.boite('betons',s*7.26,.17,z,.88,.34,1.14,.03);k.boite('jauneu',s*7.26,.36,z,.80,.05,1.06,.008);k.boite('laque',s*7.40,.86,z+.02,.50,.98,.74,.025);k.boite('noir',s*7.40,.92,z+.40,.40,.72,.02,.004);[k.boite('gris',s*7.40,.70+i*.07,z+.412,.32,.03,.012,.002) for i in range(4)]
        k.cyl('gris',(s*7.26,1.16,z-.42),(s*7.26,1.16,z+.42),.16,n=22);k.boite('laque',s*7.40,1.40,z,.42,.10,.60,.02);k.cyl('laque',(s*7.46,1.45,z),(s*7.46,1.62,z),.09,n=16);k.cyl('ledr',(s*7.46,1.62,z),(s*7.46,1.74,z),.075,n=16);LUM.append(((s*7.3,1.8,z+.3),8,(1,.20,.14)))
        piece(k,['blanc','laquer','gris','ledr','noir'],n);q=lambda m:m+'@'+n
        for i in range(12): a=7.10-i*.60;b=a-.60;k.boite(q('laquer' if i%2 else 'blanc'),s*(a+b)/2,1.16,z,.60,.24-.008*i,.10,0)
        k.boite(q('gris'),s*7.95,1.16,z,1.1,.34,.30,.02) ;k.boite(q('noir'),s*8.30,1.16,z,.5,.52,.46,.03);[k.cyl(q('ledr'),(s*u,1.30,z),(s*u,1.33,z),.03,n=10) for u in(1.2,3.6,6.0)]
        k.boite(q('gris'),s*3.4,.98,z,.05,.16,.05,.004)
    image(k,'p-barrage',(7.40 if 0 else -7.40,1.02,z+.415),(0,0,1),.36,.10,d=.004,alpha=True)
    k.boite('coffret' if 'coffret' in k.T else 'grisc',6.46,.72,-77.02,.34,.9,.26,.02);k.boite('jauneu',6.46,1.0,-76.88,.24,.20,.02,.004);k.cyl('ledr',(6.46,.66,-76.89),(6.46,.66,-76.87),.03,n=12);k.tuyau('caout',[(6.62,.5,-77.0),(6.9,.3,-77.1),(7.05,.35,-77.2)],.025,8)   # prise du vérin
    k.boite('jauneu',0,.0035,z+1.5,14.4,.003,.30,0);k.boite('laquer',0,.0035,z+2.1,14.4,.003,.16,0)
    for x,zz,a in((-9.6,-75.3,1.57),(3.2,-86.2,.05),(-5.4,-86.4,-.06)): k.profil('betons',[(-.34,0),(.34,0),(.34,.12),(.20,.34),(.13,1.0),(-.13,1.0),(-.20,.34),(-.34,.12)],(x-np.cos(a),0,zz+np.sin(a)),(x+np.cos(a),0,zz-np.sin(a)))
def pylone_ordre(k,x,z):
    """pylône de surveillance : fût à facettes, bagues rouges, têtes de capteurs, antennes"""
    y=TR;k.boite('betonf',x,y+.35,z,1.7,.70,1.7,.06);[k.cyl('gris',(x+a*.66,y+.70,z+b*.66),(x+a*.66,y+.80,z+b*.66),.06,n=8) for a in(-1,1) for b in(-1,1)]
    H=19.;k.cyl('laque',(x,y+.70,z),(x,y+7.,z),.52,.42,n=8);k.cyl('laque',(x,y+7.,z),(x,y+14.,z),.40,.30,n=8);k.cyl('laque',(x,y+14.,z),(x,y+H,z),.28,.16,n=8)
    for q,r in((3.2,.52),(7.0,.50),(10.6,.42),(14.,.38)): k.cyl('gris',(x,y+q,z),(x,y+q+.22,z),r+.05,n=8);k.cyl('neonx',(x,y+q+.22,z),(x,y+q+.28,z),r+.02,n=8);LUM.append(((x+.9,y+q+.2,z),13,(1,.20,.12)))
    for a in(.6,2.7,4.8): d=np.array([np.cos(a),0,np.sin(a)]);p=np.array([x,y+12.2,z]);k.cyl('gris',tuple(p),tuple(p+d*1.1),.06,n=8);k.boite('laque',*(p+d*1.35),.62,.42,.42,.05,ry=-a);k.cyl('noir',tuple(p+d*1.62),tuple(p+d*1.86),.15,n=16);k.cyl('ledr',tuple(p+d*1.86),tuple(p+d*1.87),.07,n=12)
    k.boite('laque',x,y+16.2,z,1.5,.9,1.5,.10);k.boite('neonx',x,y+16.2,z,1.53,.10,1.53,0);[k.cyl('gris',(x+a,y+16.6,z+b),(x+a,y+19.6+c,z+b),.03,.012,n=6) for a,b,c in((-.5,-.4,0),(.45,-.3,1.4),(0,.5,.6))]
    k.boite('gris',x+.60,y+1.7,z,.18,1.1,.62,.03);k.boite('ecranb',x+.70,y+1.95,z,.012,.26,.40,0);[k.tuyau('noir',[(x+.62,y+1.15,z+a),(x+.70,y+.9,z+a*1.3),(x+.86,y+.5,z+a*1.5),(x+.92,y+.01,z+a*1.5)],.022,6) for a in(-.2,0,.2)]
    LUM.append(((x+1.2,y+16.,z+1.),60,(1,.20,.12)))
def relais(k,rg):
    """relais A3 : terrasse de caillebotis sur poteaux, escalier droit, cabine ouverte sous auvent, baies et armoire du palier"""
    H=3.402;P=lambda x,z:k.boite('acierb',x,H/2+TR/2-.1,z,.18,H-TR-.18,.18,.01)
    # terrasse : palier 8,82..11,7 × −81,5..−79,31 ; plateforme 8,82..15,49 × −84,85..−80,30
    for a,b,c,d in((8.82,11.72,-80.36,-79.33),(8.82,15.49,-84.85,-80.36)): k.boite('larm',(a+b)/2,H-.02,(c+d)/2,b-a,.04,d-c,0);k.boite('gris',(a+b)/2,H-.06,(c+d)/2,b-a-.1,.03,d-c-.1,0)
    for x0,x1,z in((8.82,15.49,-84.80),(8.82,15.49,-80.42),(8.82,11.72,-79.38),(8.82,15.49,-82.6)): k.ipe('acierb',(x0,H-.20,z),(x1,H-.20,z),.24,.12,.010)
    for x in(8.88,11.68,15.43): k.ipe('acierb',(x,H-.20,-84.85),(x,H-.20,-79.33 if x<12 else -80.36),.24,.12,.010)
    for x,z in((8.98,-84.7),(8.98,-79.5),(11.6,-84.7),(11.6,-79.5),(15.35,-84.7),(15.35,-80.5)): P(x,z);k.boite('acier',x,TR+.012,z,.34,.024,.34,.004)
    for a,b in(((8.98,TR+.1,-84.7),(8.98,H-.4,-81.4)),((15.35,TR+.1,-84.7),(15.35,H-.4,-81.6)),((8.98,H-.4,-84.7),(8.98,TR+.1,-81.4))): k.cyl('acierb',a,b,.022,n=6)
    # escalier : limons, marches de caillebotis, garde-corps
    z0,z1=-73.88,-79.35;n=19;L=z1-z0
    for x in(8.86,10.66): k.profil('laquer' if 0 else 'charp',[(-.012,-.15),(.012,-.15),(.012,.15),(-.012,.15)],(x,TR+.06,z0+.05),(x,H-.02,z1));k.cyl('gris',(x,TR+1.05,z0+.1),(x,H+1.05,z1),.022,n=8);k.cyl('gris',(x,TR+.58,z0+.1),(x,H+.58,z1),.014,n=6);[k.cyl('gris',(x,TR+t*(H-TR),z0+t*L),(x,TR+t*(H-TR)+1.05,z0+t*L),.018,n=6) for t in np.linspace(.02,.99,6)]
    for i in range(n): t=(i+1)/n;k.boite('larm',9.76,TR+t*(H-TR)-.022,z0+(i+.5)*L/n,1.76,.036,abs(L/n)+.03,.004);k.boite('jauneu',9.76,TR+t*(H-TR)-.002,z0+i*L/n-.02,1.76,.006,.05,0)
    # garde-corps de la terrasse
    def gc(a,b):
        a,b=np.array(a,float),np.array(b,float);d=b-a;l=np.linalg.norm(d)
        for h in(1.05,.56): k.cyl('gris',(a[0],H+h,a[1]),(b[0],H+h,b[1]),.021 if h>1 else .014,n=8)
        m=max(1,int(round(l/1.3)));[k.cyl('gris',(*(a+d*t)[:1],H,(a+d*t)[1]),((a+d*t)[0],H+1.05,(a+d*t)[1]),.02,n=8) for t in np.linspace(0,1,m+1)];k.boite('jauneu',(a[0]+b[0])/2,H+.07,(a[1]+b[1])/2,abs(d[0])+.012,.14,abs(d[1])+.012,.003)
    gc((8.86,-84.80),(8.86,-79.36));gc((8.86,-84.82),(15.45,-84.82));gc((15.44,-84.82),(15.44,-80.36));gc((11.74,-80.38),(15.44,-80.38)) if 0 else gc((11.70,-80.34),(15.44,-80.34));gc((11.70,-80.34),(11.70,-79.36));gc((10.72,-79.36),(11.70,-79.36))
    # auvent et cabine : poteaux, toit incliné, cloison nord vitrée
    for x in(9.1,15.25):
        for z in(-84.6,-80.6): k.boite('acierb',x,H+1.45,z,.09,2.9 if z<-82 else 2.7,.09,.006)
    k.boite('tole',12.17,H+2.92,-82.6,6.95,.07,4.9,.01,rx=.045);[k.boite('acierb',12.17,H+2.80,z,6.6,.12,.08,.004) for z in(-84.6,-82.6,-80.6)];k.boite('laquer',12.17,H+2.86,-80.16,6.95,.24,.05,.006)
    k.boite('tole',13.4,H+.55,-84.58,3.7,1.05,.05,.004);k.boite('verref',13.4,H+1.85,-84.58,3.7,1.5,.014,0);[k.boite('acierb',x,H+1.4,-84.57,.06,2.75,.07,.004) for x in(11.55,12.8,14.05,15.22)]
    # pupitre du relais, face au sud (12,80 ; −83,12)
    k.boite('laque',12.80,H+.44,-83.86,1.9,.88,.62,.03);k.boite('gris',12.80,H+.91,-83.80,2.0,.05,.74,.012,rx=.10);image(k,'ecr-relais',(12.42,H+1.32,-83.94),(0,.12,1),.74,.49,eclat=2.2,d=.01);image(k,'ecr-carte',(13.24,H+1.32,-83.94),(0,.12,1),.74,.49,eclat=2.2,d=.01)
    for x in(12.42,13.24): k.boite('noir',x,H+1.32,-83.98,.80,.55,.05,.012);k.cyl('gris',(x,H+.93,-84.0),(x,H+1.06,-84.0),.03,n=8)
    clavier_(k,12.80,H+.945,-83.62);LUM.append(((12.8,H+1.4,-83.4),15,(.50,.86,1)));k.boite('papier',13.52,H+.945,-83.60,.21,.004,.29,0,ry=.3)
    # baies radio au nord-ouest, câbles, mât d'antenne
    for i,x in enumerate((9.62,10.42)): k.boite('laque',x,H+1.02,-84.32,.74,2.04,.52,.02);k.boite('noir',x,H+1.05,-84.05,.62,1.86,.02,.004);[k.boite('grisc',x,H+.24+j*.17,-84.035,.58,.13,.02,.004) for j in range(10)];[k.boite(str(rg.choice(['ledb','ledv','ledr','ledb'])),x-.2+q*.07,H+.27+j*.17,-84.022,.025,.018,.006,0) for j in range(10) for q in range(int(rg.integers(1,5)))]
    LUM.append(((10.,H+1.2,-83.5),6,(.45,.80,1)));k.chemin('grisc',(9.2,H+2.62,-84.2),(15.2,H+2.62,-84.2),.24,.05,cables=[('cable',.012),('bleu',.010),('rouges',.010)])
    k.cyl('gris',(15.1,H+2.9,-84.4),(15.1,H+7.6,-84.4),.045,.02,n=10);[k.cyl('gris',(15.1-l,H+h,-84.4),(15.1+l,H+h,-84.4),.012,n=5) for l,h in((.7,6.9),(.55,6.3),(.4,5.7))];k.cyl('ledr',(15.1,H+7.6,-84.4),(15.1,H+7.7,-84.4),.04,n=10)
    # armoire de liaison du pylône sur le palier (13,45 ; −81,89)
    k.boite('grisc',13.98,H+.80,-81.40,.52,1.60,.90,.02);k.boite('noir',13.712,H+.95,-81.40,.012,1.1,.72,.003);image(k,'danger',(13.70,H+1.42,-81.40),(-1,0,0),.18,.18,d=.004,alpha=True);[k.boite('ledr' if j else 'ambre',13.70,H+1.12,-81.62+j*.12,.012,.04,.04,0) for j in range(4)];k.boite('ecranb',13.70,H+.86,-81.38,.012,.18,.34,0)
    [k.tuyau('noir',[(14.0+.1*j,H+1.6,-81.4),(14.0+.1*j,H+2.5,-81.5),(14.9,H+2.6,-83.0+.1*j)],.018,6,.15) for j in range(3)];LUM.append(((13.3,H+1.2,-81.4),6,(1,.45,.30)))
    # vie du poste : tabouret, thermos, manteau, tracts de Ravel
    k.cyl('gris',(11.75,H,-82.95),(11.75,H+.46,-82.95),.03,n=8);k.cyl('boisf',(11.75,H+.46,-82.95),(11.75,H+.50,-82.95),.17,n=20);k.cyl('gris',(11.75,H,-82.95),(11.75,H+.02,-82.95),.20,n=20);k.cyl('vertc',(12.05,H+.94,-83.70),(12.05,H+1.18,-83.70),.045,n=14)
    k.boite('gris',11.13,H+1.28,-80.41,.72,.52,.03,.006) ;k.boite('papier',11.05,H+1.30,-80.43,.21,.29,.004,0,rz=.06);k.boite('papier',11.32,H+1.24,-80.43,.15,.21,.004,0,rz=-.1)
    k.boite('gris',12.17,H+2.72,-82.0,1.5,.05,.14,.01);k.boite('tubec',12.17,H+2.69,-82.0,1.4,.02,.09,0);LUM.append(((12.17,H+2.55,-82.0),60,(1,.84,.62)))
    k.boite('noir',9.85,H+2.86 if 0 else TR+2.75,-79.28 if 0 else -73.62,2.0,.42,.06,.01);image(k,'ens-relais',(9.85,TR+2.75,-73.585),(0,0,1),1.9,.40,d=.006,eclat=.5);[k.boite('charp',x,TR+1.5,-73.66,.08,3.0,.08,.006) for x in(8.88,10.86)];LUM.append(((9.8,TR+2.4,-73.0),14,(1,.80,.56)))
    # sous la terrasse et derrière : cage grillagée, immeuble mitoyen
    k.boite('betons',11.14,.62,-79.6,.22,1.24,12.7,.012);[k.boite('charp',11.14,2.2,float(z),.06,2.0,.06,.004) for z in np.arange(-85.8,-73.3,1.55)];k.boite('grillage' if 'grillage' in k.T else 'verres',11.14,2.2,-79.6,.012,1.9,12.6,0);k.boite('dallet',13.6,.03,-79.6,4.9,.2,12.7,0)
    for x,z,m in((12.2,-83.6,'vertc'),(12.9,-83.9,'rouille'),(14.2,-83.2,'bleu')): bidon(k,x,TR,z,m)
    corps(k,16.2,30.,-88.,-74.4,0,17.,'briquea','grille',np.random.default_rng(77),.10,cotes='wse');toiture(k,16.2,30.,-88.,-74.4,17.,np.random.default_rng(78));k.boite('briquea',13.7,2.6,-73.45,5.0,5.2,.3,.01)
    k.boite('briquea',13.6,1.9,-86.1,5.2,3.8,.3,.01)
def clavier_(k,x,y,z,w=.44,d=.15):
    k.boite('noir',x,y+.008,z,w,.016,d,.004);[k.boite('sombre',x-w/2+.03+i*(w-.06)/12,y+.019,z-d/2+.025+j*.033,.026,.006,.024,0) for i in range(13) for j in range(4)]
def usine_facade(k):
    """pignon de l'usine sur l'avenue : béton banché, porte de halle levée, enseigne du Directoire"""
    f=Face(k,-1,11.1);z0,z1=-93.2,-80.85;H=9.0
    for a,b in((z0,-86.5),(-82.3,z1)): f.b('betonf',(a+b)/2,H/2,-.18,b-a,H,.36,.01)
    f.b('betonf',-84.4,(4.3+H)/2,-.18,4.2,H-4.3,.36,.01);f.b('laquer',-87.0,6.0,.02,12.35,.34,.05,.004);f.b('betons',-87.,H+.1,.02,12.35,.24,.52,.02);[f.b('betons',u,H/2,.05,.42,H,.14,.01) for u in(-93.0,-89.6,-81.05)]
    [f.b('gris',u,2.15,.02,.16,4.3,.40,.01) for u in(-86.56,-82.24)];f.b('gris',-84.4,4.40,.02,4.5,.22,.42,.01);[f.b('jauneu' if i%2 else 'noir',-86.4+.21+i*.42,4.40,.236,.42,.20,.006,0) for i in range(10)]
    f.b('noir',-88.6,7.4 if 0 else 5.1,.06,.1,.1,.1,0);k.boite('noir',-10.99,7.35,-87.6,.10,1.25,6.4,.01);image(k,'ens-usine',(-10.93,7.35,-87.6),(1,0,0),6.1,1.2,eclat=.9,d=.004);LUM.append(((-10.0,7.2,-87.6),24,(1,.30,.22)))
    for u in(-87.6,-91.4): f.b('noir',u,3.3,.012,2.2,.9,.02,0);[f.b('grisc',u-1.0+i*.2,3.3,.03,.03,.9,.03,0) for i in range(11)]
    for u in(-86.9,-81.9): k.cyl('laque',f.P(u,4.75,.02),f.P(u,4.75,.14),.10,n=14);k.cyl('ambre',f.P(u,4.75,.14),f.P(u,4.75,.20),.075,n=14);LUM.append((f.P(u,4.7,.6),12,(1,.62,.24)))
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.06,-20.,16.,.12,38.,0);k.boite('asph',0,-.06,-100.,16.,.12,24.,0)
    for s in(-1,1): k.boite('briquea',s*14.,8.,-20.,6.,16.,38.,0);k.boite('dallet',s*9.5,.06,-20.,3.,.14,38.,0)
    k.boite('briquea',-32.,7.,-71.5,5.,14.,12.,0);k.boite('betonf',-20.5,-.02,-71.3,18.,.2,11.,0);k.boite('dalle',-29.,TR-.06,-87.,35.,.12,12.,0);k.boite('betonm',-29.,8.6,-87.,35.,.2,12.,0);return fin(k)
def observateurs(): return [(x,1.7,z) for x in(-9.6,-5,0,5,9.6) for z in(-41,-48,-56,-63,-70,-76,-82,-87)]+[(0,1.7,z) for z in(-10,-24,-34,-96,-108)]+[(-14,1.7,-71.),(-20,1.7,-71),(-14,1.7,-84.2)]+[(x,5.1,z) for x in(9.3,11.2,13.,15.) for z in(-81.,-82.6,-84.4)]+[(9.76,y,z) for y,z in((2.4,-75.4),(3.6,-77.4))]
def lumieres(g): pose_lumieres(g,.10);lampes_zone(g,geometrie.lum)
