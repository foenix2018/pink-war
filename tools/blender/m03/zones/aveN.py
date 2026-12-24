from zones.n3 import *
# Avenue des Secours, moitié sud : barricade derrière le départ, couvre-feu, dispensaire à l'ouest, atelier et dépôt à l'est.
CENTRE=(0,2.6,-8.);DMAX=70;SALE=1.;MOUILLE=.75;EXPO=4.2;COUPE=1.15;POSE=0
Z0,Z1=-39.,23.
RETIRE_MATIERE=[((-0.1, 1.14, 19.3, 5.3, 2.3, 24.7),('terre','tige','petale','petaleb','jaune','fruitr','feuille'))] # verdure de l'épilogue sur le blindé brûlé
def geometrie():
    k=debut();rg=np.random.default_rng(303);R=lambda n=None,e=None:('rideau',n,e);D=('porte',None,None);Mu=('mur',None,None);X=('vide',None,None)
    chaussee(k,Z0,Z1,rg);[passage_(k,z) for z in(-12.2,)];crateres(k,((4.9,-4.6,.8),(-3.2,6.4,1.1),(2.6,-26.5,.7),(-1.2,-33.6,.55)),rg)
    for x,z in((3.4,1.5),(-4.4,-24.),(5.4,-15.5)): plaque(k,x,z)
    for x,z in((-7.75,3.),(7.75,-9.),(-7.75,-28.)): avaloir(k,x,z)
    # ouest
    immeuble(k,-1,12.,23.,'ocre',5,[R('x'),D,R()],np.random.default_rng(31),x=11.)
    immeuble(k,-1,-.5,12.,'sombre',5,[R(),D,R('x')],np.random.default_rng(32),x=11.,vert=('HÔTEL','neonr',2.))
    immeuble(k,-1,-13.42,-.5,'rose',4,[R('x'),D,R()],np.random.default_rng(33),x=11.)
    immeuble(k,-1,-25.38,-13.42,'beton',4,[X,X,X,X],np.random.default_rng(34),x=11.)
    immeuble(k,-1,-39.,-25.38,'brique',5,[R(),D,R('x')],np.random.default_rng(35),x=11.)
    # est
    immeuble(k,1,11.,23.,'vert',4,[R(),R('x'),D],np.random.default_rng(41),x=11.)
    immeuble_ruine(k,1,-1.,11.,'brique',5,[R('x'),D,R()],[None,(3.0,8.4),(2.2,9.2),(1.4,10.0),(.2,10.6)],np.random.default_rng(42),x=11.) if 0 else immeuble(k,1,-1.,11.,'brique',5,[R('x'),D,R()],np.random.default_rng(42),x=11.)
    immeuble(k,1,-13.42,-1.,'bleu',5,[R(),D,('mur',None,None)],np.random.default_rng(43),x=11.)
    dispensaire(k);atelier(k,rg);depot(k,rg)
    # la guerre sur les murs
    f=Face(k,-1,11.);g=Face(k,1,11.)
    rafales(f,-12.5,11.,1.2,7.5,9,rg);rafales(f,-38.,-26.,1.2,8.,6,rg);rafales(g,-12.5,10.,1.4,8.5,10,rg);obus(g,4.8,8.6,1.1,rg);obus(f,-6.4,6.2,.8,rg);obus(f,17.5,9.4,1.2,rg)
    suie(g,-4.2,9.4,2.4,4.2);suie(f,-31.6,11.6,2.6,5.);etais(g,(1.6,3.6),rg)
    image(k,'g-ouson',(-10.985,1.75,-34.6),(1,0,0),3.9,.92,d=.03,alpha=True);image(k,'g-rendez',(11.015,1.72,-3.05),(-1,0,0),2.5,1.17,d=.03,alpha=True)
    # réverbères : un sur deux tient encore
    for x,z,e in((-8.62,18.,'on'),(8.62,11.,'mort'),(-8.62,3.,'mort'),(8.62,-3.6,'on'),(-8.62,-11.6,'on'),(8.62,-25.6,'on'),(-8.62,-37.4,'mort')): reverbere(k,x,z,e)
    totem(k,-9.75,-7.2,np.pi/2,'couvrefeu');abribus(k,9.35,6.0,1,rg)
    # barricade : tram renversé, façade tombée, barbelés, blocs d'ORDRE
    gravats(k,-5.2,19.4,5.6,2.6,1.9,rg,90,14);gravats(k,6.4,20.0,4.6,2.4,1.5,rg,70,10)
    for x,z,a in((-1.6,17.4,.18),(.9,17.1,-.10),(3.5,17.5,.22)): barrageordre(k,x,z,a,rg)
    barbele(k,(-7.4,0,16.4),(7.6,0,16.2),.34);voiture(k,-1.0,20.6,.35,rg,'bord','toit');blinde(k,2.6,22.0,1.35,rg,False)
    for x,z,a in((-6.4,15.0,.3),(6.6,14.6,1.1)): herisson(k,x,z,a,rg)
    # rue abandonnée au couvre-feu
    voiture(k,6.35,3.4,1.52,rg,'marinem');voiture(k,-6.45,9.6,-1.60,rg,'bord','brulee');voiture(k,6.30,-31.6 if 0 else -8.4,1.62,rg,'ivoire')
    benne(k,10.1,14.2,1.57,'vertc',rg);benne(k,-10.15,-30.4,1.57,'gris',rg);pilecaisses(k,-10.1,9.6,rg) if 0 else None
    sacs(k,6.2,-12.9 if 0 else -36.6,.0,5,3,rg)
    for x,z,a in((5.9,-37.3 if 0 else -23.9,0.),): barrageordre(k,x,z,a,rg,1.9)
    for i in range(26): z=float(rg.uniform(-38,20));s=float(rg.choice([-1,1]));k.boite('papier' if i%3 else 'carton',s*float(rg.uniform(5.2,7.7)),.004,z,float(rg.uniform(.1,.3)),.003,float(rg.uniform(.14,.36)),0,ry=float(rg.uniform(0,3)))
    eclats(k,'betons',0,6,7.5,14,70,rg,0.,(.03,.12))
    # câbles en travers, caméras d'ORDRE
    for z,h in((14.,9.2),(1.4,8.6),(-10.4,9.4),(-24.6,8.4),(-36.,9.2)): cable(k,(-10.9,h,z),(10.9,h+.5,z-1.2),1.1,.018)
    for z in(9.5,-22.8): k.boite('gris',0,7.55 if z>0 else 7.35,z,.5,.16,.3,.03)
    geometrie.lum=list(LUM);return fin(k)
def passage_(k,z):
    for a in np.arange(-7.5,7.6,.95): k.boite('passp',float(a),.0032,z,.48,.004,2.6,0)
def dispensaire(k):
    """façade de l'annexe médicale : faïence, large sas vitré, croix verte, marquise ; l'intérieur est dans la zone annexe"""
    f=Face(k,-1,11.);y=TR
    for a,b in((-25.38,-21.45),(-17.35,-13.42)):
        c=(a+b)/2;w=b-a;f.b('faience',c,.55,-.17,w,1.10,.34,.004);f.b('faience',c,3.30,-.17,w,1.36,.34,.004);[f.b('faience',e,1.86,-.17,.52,1.54,.34,.004) for e in(a+.26,b-.26)]
        f.b('vert',c,1.12,.02,w,.05,.06,.01);f.q('vitre',a+.52,b-.52,1.14,2.62,-.10);[f.b('grisc',u,1.88,-.08,.06,1.5,.08,.006) for u in(a+.55,c,b-.55)];[f.b('grisc',c,h,-.08,w-1.04,.06,.08,.006) for h in(1.16,2.60)]
        for i in range(7): f.b('grisc',c,2.52-i*.09,-.045,w-1.1,.075,.02,.002)       # rideau anti-effraction à moitié baissé
    f.b('faience',-19.4,3.52,-.17,4.1,.92,.34,.004);f.b('gris',-19.4,3.02,-.10,4.1,.10,.30,.01);[f.b('gris',u,1.55,-.10,.10,3.0,.26,.01) for u in(-21.40,-17.40)]
    f.b('vert',-19.4,3.14,.72,5.0,.12,1.5,.02);[k.cyl('gris',f.P(u,3.18,1.36),f.P(u,3.98,.02),.016,n=6) for u in(-21.6,-17.2)];f.b('opale',-19.4,3.07,.70,4.2,.02,1.1,0)
    k.boite('noir',-10.93,3.72,-19.4,.10,.62,2.62,.01);image(k,'ens-soins',(-10.87,3.72,-19.4),(1,0,0),2.5,.58,eclat=.5,d=.004)
    # croix : tubes verts, un bras éteint
    X=-10.30
    for q in(-1,1):
        for a,b in(((-.10,.42),(.10,.42)),((.10,.42),(.10,.10)),((.10,.10),(.42,.10)),((.42,.10),(.42,-.10)),((.42,-.10),(.10,-.10)),((.10,-.10),(.10,-.42)),((.10,-.42),(-.10,-.42)),((-.10,-.42),(-.10,-.10)),((-.10,-.10),(-.42,-.10)),((-.42,-.10),(-.42,.10)),((-.42,.10),(-.10,.10)),((-.10,.10),(-.10,.42))): k.cyl('neonj',(X+a[0],4.55+a[1],-14.6+q*.10),(X+b[0],4.55+b[1],-14.6+q*.10),.014,n=6)
    k.boite('laque',X,4.55,-14.6,.24,.94,.16,.01);k.boite('laque',X,4.55,-14.6,.94,.24,.16,.01);k.cyl('gris',(X-.47,4.55,-14.6),(-11.,4.55,-14.6),.025,n=8);LUM.append(((X+.3,4.4,-14.0),16,(.36,1,.62)));LUM.append(((X+.3,4.4,-15.2),16,(.36,1,.62)))
    [f.b('drapb' if i%2 else 'drapr',-24.4+i*.0,0,0,.01,.01,.01,0) for i in range(0)]
def atelier(k,rg):
    """atelier technique : halle de brique basse, grande porte à rail, imposte vitrée, pignon à redents, pont de levage visible"""
    f=Face(k,1,11.);z0,z1=-25.38,-13.42;H=5.5
    for a,b in((z0,-21.66),(-17.14,z1)):
        c=(a+b)/2;w=b-a;f.b('brique',c,1.85,-.17,w,3.70,.34,.004);f.b('pierre',c,.30,.02,w+.02,.60,.06,.01);f.q('vitre',a+.7,b-.7,1.5,2.9,.004);[f.b('grisc',float(u),2.2,.03,.05,1.44,.06,.004) for u in np.linspace(a+.7,b-.7,5)];[f.b('grisc',c,h,.03,w-1.36,.05,.06,.004) for h in(1.5,2.2,2.9)];f.b('pierre',c,1.40,.05,w-1.1,.12,.16,.01)
    f.b('brique',-19.4,4.62,-.17,z1-z0,1.90,.34,.004);f.b('acierb' if 'acierb' in k.T else 'gris',-19.4,3.42,.10,8.9,.20,.16,.01);f.b('gris',-19.4,3.60,-.10,4.6,.22,.42,.01)
    f.b('vert',-14.96 if 0 else -23.3,1.78,.17,3.1,3.2,.09,.01);[f.b('vertc',-23.3,h,.23,3.0,.08,.03,.004) for h in(.35,1.75,3.2)];[f.b('vertc',-23.3+e*1.44,1.78,.23,.08,3.1,.03,.004) for e in(-1,1)];[k.cyl('gris',f.P(-23.3+e,3.42,.12),f.P(-23.3+e,3.42,.22),.09,n=14) for e in(-1.1,1.1)]
    f.b('pierre',-19.4,H+.10,.02,z1-z0+.2,.16,.50,.02)
    for i,(a,b,h) in enumerate(((-24.8,-14.0,.55),(-23.3,-15.5,1.1),(-21.6,-17.2,1.65))): f.b('brique',(a+b)/2,H+.18+h-.27,-.17,b-a,.55,.34,.004);f.b('pierre',(a+b)/2,H+.18+h+.03,-.15,b-a+.12,.06,.46,.01)
    k.boite('noir',10.92,4.72,-19.4,.08,.72,5.4,.01);image(k,'p-atelier',(10.875,4.72,-19.4),(-1,0,0),5.1,.66,d=.004,alpha=True);image(k,'recens',(11.015,2.1,-16.2 if 0 else -14.0),(-1,0,0),.52,.74,d=.03)
    for u in(-21.0,-17.8): k.cyl('gris',f.P(u,4.05,.02),f.P(u,4.12,.62),.022,n=8);X,Y,Z=f.P(u,4.08,.66);k.cyl('fonte',(X,Y,Z),(X,Y+.12,Z),.20,.07,n=18);k.cyl('tubec',(X,Y-.02,Z),(X,Y,Z),.13,.15,n=16);LUM.append(((X,Y-.12,Z),26,(1,.80,.56)))
    k.boite('sombre',14.2,H-.2,-19.4,6.2,.14,11.9,0)
    for z in(z0+.10,z1-.10): k.boite('brique',14.,(H+.2)/2,z,6.,H+.2,.2,0)
def depot(k,rg):
    """dépôt logistique du Directoire : bardage nervuré, portail relevé, quai, projecteurs rouges"""
    f=Face(k,1,11.);z0,z1=-39.,-25.38;H=7.95
    for a,b in((z0,-34.42),(-29.78,z1)): f.b('betonf',(a+b)/2,.62,-.18,b-a,1.24,.40,.01);f.b('tole',(a+b)/2,(1.24+H)/2,-.20,b-a,H-1.24,.30,0)
    f.b('tole',-32.1,(4.2+H)/2,-.20,4.64,H-4.2,.30,0)
    for u in np.arange(z0+.15,z1,.30):
        lo=1.24 if not -34.5<u<-29.7 else 4.3;f.b('tole',float(u),(lo+H)/2,-.03,.10,H-lo,.05,.004)
    f.b('laquer',(z0+z1)/2,6.92,.02,z1-z0,.46,.05,.004);f.b('gris',(z0+z1)/2,H+.08,.0,z1-z0+.1,.20,.56,.02);k.boite('sombre',14.2,H-.1,(z0+z1)/2,6.2,.14,z1-z0,0);k.boite('tole',14.,H/2,z0+.1,6.,H,.2,0)
    image(k,'p-depot',(10.955,5.60,-27.7),(-1,0,0),3.9,1.06,d=.02,alpha=True);image(k,'p-directoire',(10.955,5.52,-36.6),(-1,0,0),4.2,.48,d=.02,alpha=True)
    [f.b('jauneu',u,1.9,.02,.16,3.8,.10,.01) for u in(-34.40,-29.80)];[f.b('noir',u,.4+i*.55,.075,.165,.20,.006,0,rx=.6) for u in(-34.40,-29.80) for i in range(7)]
    # rideau relevé : lames enroulées sous le linteau
    k.cyl('grisc',(11.24,4.10,-34.4),(11.24,4.10,-29.8),.24,n=22);[f.b('grisc',-32.1,3.94-i*.09,-.12,4.5,.078,.03,0) for i in range(4)]
    for u in(-35.2,-29.0): k.boite('gris',10.62,6.2,u,.72,.05,.05,.004);k.boite('laque',10.24,6.14,u,.20,.24,.42,.02,rz=.5);k.boite('tube',10.16,6.05,u,.02,.18,.34,0,rz=.5);LUM.append(((10.0,5.95,u),46,(.86,.94,1)))
    for u in(-34.7,-29.5): k.cyl('laque',f.P(u,4.36,.06),f.P(u,4.36,.16),.10,n=14);k.cyl('ledr',f.P(u,4.36,.16),f.P(u,4.36,.22),.075,n=14);LUM.append((f.P(u,4.3,.5),7,(1,.20,.14)))
def contexte():
    """volumes que la lumière rencontre : sols et murs des pièces ouvertes sur l'avenue"""
    k=Kit();palette(k)
    for x0,x1,z0,z1,h in((-21.5,-11.35,-25.2,-13.6,3.1),(11.35,31.2,-25.2,-13.6,4.9),(11.4,39.3,-38.,-26.3,7.7)): k.boite('dalle',(x0+x1)/2,TR-.06,(z0+z1)/2,x1-x0,.12,z1-z0,0);k.boite('betonm',(x0+x1)/2,h+.1,(z0+z1)/2,x1-x0,.2,z1-z0,0);[k.boite('mur',(x0+x1)/2,h/2,z,x1-x0,h,.1,0) for z in(z0,z1)];k.boite('mur',x1 if x0>0 else x0,h/2,(z0+z1)/2,.1,h,z1-z0,0)
    k.boite('asph',0,-.06,-60.,16.,.12,42.,0);[k.boite('briquea',s*14.,8.,-55.,6.,16.,32.,0) for s in(-1,1)];return fin(k)
def observateurs(): return [(x,1.7,z) for x in(-9.6,-5,0,5,9.6) for z in(15,8,0,-8,-16,-24,-32,-38)]+[(0,1.7,z) for z in(-46,-58,-70)]+[(-14,1.7,-19.4),(16,1.7,-19.4),(16,1.7,-32.)]
def lumieres(g): pose_lumieres(g,.10);lampes_zone(g,geometrie.lum)
