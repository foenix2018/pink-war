from zones.n3 import *
from zones.meubles import mou,R,litmed,fiches,chaisebureau,rayonbacs,ecran,interrupteur
# Cour logistique : deux modules de rétention du Directoire, guérite de garde, quai de chargement. R-01 est vide, R-02 porte encore les couvertures.
CENTRE=(41.5,2.4,-19.4);DMAX=34;SALE=1.1;MOUILLE=.9;EXPO=3.6;COUPE=1.;POSE=0
X0,X1,Z0,Z1=31.4,53.0,-28.4,-11.2
def geometrie():
    k=debut();rg=np.random.default_rng(340);y=TR
    k.boite('betonf',42.2,y-.06,-19.8,21.8,.12,17.4,0);[k.boite('joint',x,y+.0012,-19.8,.014,.002,17.2,0) for x in np.arange(34.6,53,3.6)];[k.boite('joint',42.2,y+.0012,z,21.6,.002,.014,0) for z in(-25.2,-21.6,-18.0,-14.4)]
    for x,z in((37.2,-19.6),(48.8,-26.2)): avaloir(k,x,z) if 0 else k.boite('fonte',x,y+.004,z,.6,.012,.6,.002)
    # flaques de lumière et marquage : couloir des détenus
    [k.boite('jauneu',37.0,y+.002,z,11.4,.003,.09,0) for z in(-18.62,-20.38)];[k.boite('blanc',x,y+.002,-19.5,.07,.003,1.3,0) for x in(33.4,36.2,39.0)]
    murs(k,rg);module(k,'R1',-16.15,'ens-r01' if 0 else 'p-r01',rg,False);module(k,'R2',-22.65,'p-r02',rg,True);guerite(k,rg);quai(k,rg)
    for x,z in((34.2,-14.0),(51.6,-19.6)): projecteur(k,x,z)
    couvre(k,rg);geometrie.lum=list(LUM);return fin(k)
def murs(k,rg):
    y=TR
    # mur ouest = dos de l'atelier (repris de l'extérieur), sud et est : béton banché couronné de barbelés
    for z0,z1 in((Z0-.0,-20.62),(-18.18,Z1)): k.boite('briquea',X0+.10,2.9,(z0+z1)/2,.22,5.8,z1-z0,0)
    k.boite('briquea',X0+.10,4.45,-19.4,.22,2.8,2.5,0);[k.boite('jauneu',X0+.20,y+1.36,z,.06,2.72,.10,.006) for z in(-20.60,-18.20)];k.boite('jauneu',X0+.20,2.88,-19.4,.06,.12,2.5,.006);k.boite('betons',X0+.10,5.86,(Z0+Z1)/2,.44,.14,Z1-Z0,.02)
    image(k,'p-atelier',(X0+.225,3.35,-19.4),(1,0,0),1.7,.44,d=.006,alpha=True) if __import__('os').path.exists('img/p-atelier.png') else None
    for x in np.arange(31.6,53,3.05): k.boite('betonf',x+1.5,2.2,Z1+.14,3.02,4.4,.26,.012);k.boite('betonm',x,2.2,Z1+.02,.24,4.5,.14,.01)
    k.boite('betons',42.2,4.46,Z1+.14,21.8,.14,.40,.02);barbele(k,(31.6,4.5,Z1+.14),(53.0,4.5,Z1+.14),.24)
    for z in np.arange(Z0,Z1,2.9): k.boite('betonf',X1+.14,2.2,min(z+1.43,Z1-.5),.26,4.4,2.86,.012);k.boite('betonm',X1+.02,2.2,z,.14,4.5,.24,.01)
    k.boite('betons',X1+.14,4.46,(Z0+Z1)/2,.40,.14,Z1-Z0,.02);barbele(k,(X1+.14,4.5,Z0),(X1+.14,4.5,Z1),.24)
    # caméras fixes du mur
    for x,z in((52.7,-13.2),(52.7,-26.4)): k.tuyau('gris',[(X1,3.7,z),(X1-.45,3.8,z)],.03,8);k.boite('laque',X1-.62,3.72,z,.40,.18,.18,.03,ry=.3);k.cyl('noir',(X1-.84,3.70,z+.03),(X1-.90,3.70,z+.04),.06,n=14);k.cyl('ledr',(X1-.90,3.70,z+.04),(X1-.905,3.70,z+.04),.02,n=10)
def module(k,n,zc,img,rg,plein):
    """conteneur de rétention : ossature, tôles nervurées, porte coulissante (pièce mobile), banquettes, anneaux, WC"""
    y=TR;xa,xb=43.0,50.2;za,zb=zc-2.75,zc+2.75;H=2.86;dz=.99                              # porte au centre du long pan ouest
    k.boite('acierb',(xa+xb)/2,y+.06,zc,xb-xa,.12,zb-za,.01);k.boite('larm',(xa+xb)/2,y+.121,zc,xb-xa-.16,.004,zb-za-.16,0);k.boite('laque',(xa+xb)/2,y+H,zc,xb-xa+.10,.14,zb-za+.10,.02);[k.boite('laque',xa+.4+i*.72,y+H+.09,zc,.36,.05,zb-za-.2,.01) for i in range(10)]
    for x in(xa+.06,xb-.06): [k.boite('charp',x,y+H/2,z,.14,H,.14,.012) for z in(za+.07,zb-.07)]
    def tole(a,b,ax,c,s):                                                              # bardage nervuré
        L=b-a;m=max(1,int(L/.28));w=L/m
        for i in range(m):
            u=a+(i+.5)*w
            if ax=='x': k.boite('laque',u,y+H/2+.05,c,w,H-.18,.05,0);k.boite('charp',u,y+H/2+.05,c+s*.04,w*.46,H-.30,.05,.012)
            else: k.boite('laque',c,y+H/2+.05,u,.05,H-.18,w,0);k.boite('charp',c+s*.04,y+H/2+.05,u,.05,H-.30,w*.46,.012)
    tole(xa+.14,xb-.14,'x',za+.04,-1);tole(xa+.14,xb-.14,'x',zb-.04,1);tole(za+.14,zb-.14,'z',xb-.04,1);tole(za+.14,zc-dz-.05,'z',xa+.05,-1);tole(zc+dz+.05,zb-.14,'z',xa+.05,-1)
    k.boite('charp',xa+.05,y+2.42,zc,.12,.12,2*dz+.2,.01);k.boite('laque',xa+.05,y+2.62,zc,.06,.34,2*dz+.1,0);[k.boite('charp',xa+.05,y+1.2,zc+e*(dz+.05),.12,2.4,.10,.01) for e in(-1,1)]
    S=1 if plein else -1;k.boite('acier',xa-.09,y+2.46,zc+S*.98,.10,.07,4.10,.006);k.boite('acier',xa-.07,y+.035,zc+S*.98,.07,.05,4.10,.004)
    # vantail coulissant
    N='porte'+n;piece(k,['laquer','charp','gris','verref','noir','jauneu','blanc'],N);q=lambda m:m+'@'+N;X=xa-.10
    k.boite(q('charp'),X,y+1.22,zc,.07,2.34,2*dz+.10,.012);k.boite(q('laquer'),X-.02,y+.66,zc,.06,.94,2*dz-.16,.012);k.boite(q('laquer'),X-.02,y+2.12,zc,.06,.36,2*dz-.16,.012);k.boite(q('verref'),X-.032,y+1.54,zc,.02,.62,1.30,0);[k.cyl(q('gris'),(X-.05,y+1.22,zc+u),(X-.05,y+1.88,zc+u),.012,n=8) for u in np.linspace(-.6,.6,9)]
    k.boite(q('noir'),X-.05,y+1.12,zc-.82,.05,.34,.12,.01);k.cyl(q('gris'),(X-.12,y+1.0,zc-.82),(X-.12,y+1.26,zc-.82),.016,n=8);[k.boite(q('jauneu'),X-.052,y+.66+(i%2)*.0,zc-.7+i*.28,.006,.70,.10,0,rx=.6) for i in range(6)]
    [k.cyl(q('gris'),(X,y+2.43,zc+e*.7),(X-.06,y+2.43,zc+e*.7),.05,n=14) for e in(-1,1)]
    image(k,img,(xa-.02,y+2.63,zc),(-1,0,0),1.5,.30,d=.012,alpha=True)
    k.boite('noir',xa-.07,y+1.45,zc-S*1.42,.10,.30,.22,.012);piece(k,['ledr'],'ferme');piece(k,['vVert'],'ouvert');k.boite('ledr@ferme',xa-.125,y+1.53,zc-S*1.42,.008,.05,.12,0);k.boite('vVert@ouvert',xa-.126,y+1.53,zc-S*1.42,.008,.05,.12,0);k.boite('ecran' if 'ecran' in k.T else 'ecranb',xa-.125,y+1.42,zc-S*1.42,.008,.10,.15,0);LUM.append(((xa-.5,y+1.6,zc-S*1.42),2.5,(1,.22,.16)))
    # intérieur
    for z,s in((za+.36,1),(zb-.36,-1)):
        k.boite('gris',(xa+xb)/2+.5,y+.46,z,5.4,.05,.46,.01);[k.boite('charp',x,y+.28,z,.06,.34,.40,.006) for x in(44.6,46.6,48.6,49.4)];[k.tuyau('acier',[(x,y+.92,z-s*.27),(x,y+.88,z-s*.20),(x+.05,y+.84,z-s*.20),(x+.05,y+.92,z-s*.27)],.010,8,.02) for x in np.arange(44.4,49.6,.86)]
    k.boite('platre',(xa+xb)/2+.1,y+1.5,za+.095,xb-xa-.5,2.4,.01,0);k.boite('platre',(xa+xb)/2+.1,y+1.5,zb-.095,xb-xa-.5,2.4,.01,0);k.boite('platre',xb-.10,y+1.5,zc,.01,2.4,zb-za-.3,0)
    k.boite('inox' if 'inox' in k.T else 'acier',49.7,y+.24,zc,.42,.44,.40,.05,3);k.cyl('noir',(49.62,y+.462,zc),(49.62,y+.468,zc),.13,n=22);k.boite('gris',49.95,y+.80,zc,.12,.30,.40,.02)
    k.boite('blanc',46.6,y+H-.10,zc,1.3,.05,.18,.004);k.boite('tube',46.6,y+H-.13,zc,1.2,.012,.12,0);LUM.append(((46.6,y+H-.22,zc),46 if plein else 34,(.82,.92,1)))
    # traces : bâtons de décompte, prénoms, couvertures, gobelets
    for j in range(3 if plein else 1):
        for i in range(5): k.boite('noir',46.0+j*.34+i*.045,y+1.55,za+.104,.008,.16,.003,0,rz=.0 if i<4 else 1.1)
    if plein:
        for i in range(7): x=float(rg.uniform(44.2,49.0));z=float(rg.choice([za+.40,zb-.40]));mou(k,str(rg.choice(['couv','grisl','vertc'])),x,y+.52,z,.56,.09,.38,4,8,ry=float(rg.normal(0,.2)),plis=.008)
        for i in range(9): x,z=float(rg.uniform(44.,49.2)),zc+float(rg.uniform(-1.6,1.6));k.cyl('ivoireu',(x,y+.14 if i%2 else y+.16,z),(x+(.09 if i%2 else 0),y+.14 if i%2 else y+.24,z),.034,.028,n=12)
        k.boite('roset',48.4,y+.16,zc+1.5,.13,.18,.08,.03,3) ;k.cyl('roset',(48.4,y+.24,zc+1.5),(48.4,y+.34,zc+1.5),.055,.05,n=14)          # doudou oublié
        for i in range(5): k.boite('papier',float(rg.uniform(44,49)),y+.127,zc+float(rg.uniform(-1.6,1.6)),.10,.003,.15,0,ry=float(rg.uniform(0,3)))
    else:
        for z in(za+.36,zb-.36): mou(k,'couv',49.0,y+.53,z,.5,.10,.36,4,8,plis=.004)
        k.boite('gris',47.6,y+.20,zc+1.2,.34,.30,.34,.02);k.boite('noir',47.6,y+.36,zc+1.2,.30,.02,.30,0)
def guerite(k,rg):
    y=TR;a,b,c,d=33.3,37.4,-24.9,-22.1;xm,zm=(a+b)/2,(c+d)/2;H=2.7
    k.boite('betons',xm,y+.05,zm,b-a+.2,.10,d-c+.2,.02);k.boite('lino' if 'lino' in k.T else 'pvc',xm,y+.102,zm,b-a-.2,.004,d-c-.2,0)
    for z,s in((c,-1),(d,1)):
        for x0,x1 in(((a,b),) if s<0 else ((a,34.5),(35.6,b))): L=x1-x0;m=(x0+x1)/2;k.boite('laque',m,y+.52,z,L,.94,.10,.01);k.boite('verref',m,y+1.55,z,L,1.12,.02,0);k.boite('laque',m,y+2.38,z,L,.54,.10,.01);[k.boite('charp',u,y+1.55,z,.07,1.2,.11,.006) for u in(x0+.04,m,x1-.04)]
    k.boite('laque',35.05,y+2.44,d,1.1,.42,.10,.01);[k.boite('charp',u,y+1.2,d,.07,2.2,.12,.006) for u in(34.5,35.6)];k.boite('laquer',34.52,y+1.16,d+.50,.05,2.06,.94,.008);k.boite('verref',34.55,y+1.66,d+.50,.02,.7,.6,0)
    for x in(a,b): k.boite('laque',x,y+.52,zm,.10,.94,d-c,.01);k.boite('verref',x,y+1.55,zm,.02,1.12,d-c,0);k.boite('laque',x,y+2.38,zm,.10,.54,d-c,.01);[k.boite('charp',x,y+1.55,u,.11,1.2,.07,.006) for u in(c+.05,zm,d-.05)]
    k.boite('tole',xm,y+H+.02,zm,b-a+.8,.08,d-c+.8,.01);k.boite('laquer',xm,y+H-.02,d+.42,b-a+.8,.16,.04,.004);k.boite('noir',xm,y+H+.34,d+.30,2.6,.46,.06,.01);image(k,'p-cour' if __import__('os').path.exists('img/p-cour.png') else 'p-directoire',(xm,y+H+.34,d+.335),(0,0,1),2.4,.40,d=.006,alpha=True)
    # intérieur : pupitre des portes, écrans, tableau des clés, chaise, thermos
    k.boite('gris',35.9,y+.78,c+.42,2.5,.05,.62,.01);[k.boite('charp',35.9+e*1.15,y+.40,c+.42,.06,.74,.54,.006) for e in(-1,1)];image(k,'ecr-cellule',(35.4,y+1.20,c+.30),(0,.05,1),.60,.40,eclat=2.,d=.01);k.boite('noir',35.4,y+1.20,c+.27,.66,.46,.05,.012);image(k,'ecr-carte',(36.3,y+1.20,c+.30),(0,.05,1),.60,.40,eclat=2.,d=.01);k.boite('noir',36.3,y+1.20,c+.27,.66,.46,.05,.012);[k.cyl('gris',(x,y+.80,c+.26),(x,y+.98,c+.26),.03,n=8) for x in(35.4,36.3)]
    clavier_(k,35.8,y+.805,c+.56);LUM.append(((35.8,y+1.3,c+.9),14,(.50,.86,1)));chaisebureau(R(k,35.7,y+.10,zm+.05,2.9),rg);k.boite('boisf',a+.09,y+1.6,zm,.04,.6,.8,.006);[k.cyl('laiton',(a+.13,y+1.76-(i//5)*.2,zm-.3+(i%5)*.15),(a+.13,y+1.66-(i//5)*.2,zm-.3+(i%5)*.15),.010,n=6) for i in range(13)]
    k.cyl('vertc',(36.9,y+.80,c+.40),(36.9,y+1.06,c+.40),.045,n=14);k.boite('tubec',xm,y+H-.06,zm,1.1,.02,.10,0);LUM.append(((xm,y+H-.2,zm),40,(1,.86,.64)));LUM.append(((xm,y+2.3,d+.9),16,(1,.84,.60)))
def clavier_(k,x,y,z): k.boite('noir',x,y+.008,z,.44,.016,.15,.004);[k.boite('sombre',x-.19+i*.032,y+.019,z-.05+j*.033,.026,.006,.024,0) for i in range(13) for j in range(4)]
def projecteur(k,x,z):
    y=TR;k.boite('betons',x,y+.2,z,.5,.4,.5,.03);k.cyl('gris',(x,y+.4,z),(x,y+6.2,z),.085,.055,n=14);k.boite('gris',x,y+6.1,z,1.3,.08,.10,.01)
    for e in(-.45,.45): s=1 if x<40 else -1;k.boite('noir',x+e,y+6.32,z,.40,.30,.18,.03,ry=.3*e,rx=0);k.boite('tubec',x+e,y+6.30,z-.10,.32,.22,.012,0);
    LUM.append(((x,y+6.0,z-.6),2400,(1,.76,.50)))
def quai(k,rg):
    """angle nord-est : palettes de rations, chariot de transport, sangles, bennes"""
    y=TR
    for x,z,a,n in((39.6,-26.6,.05,3),(51.8,-25.0 if 0 else -27.0,-.08,2)):
        palette_bois(k,x,y,z,a)
        for h in range(n):
            for i in range(2):
                for j in range(2): k.boite('kraft' if (h+i+j)%3 else 'ivoireu',x-.28+i*.56,y+.30+h*.32,z-.22+j*.44,.54,.30,.42,.006,ry=a*.6)
    k.boite('bleuc',39.6,y+1.12,-26.6,1.2,.012,.95,.002);benne(k,34.6,-26.8,0.,'vertc',rg)
    for x,z in((38.3,-12.2),(39.0,-12.1),(41.9,-12.3)): bidon(k,x,y,z,str(rg.choice(['rouille','bleu','vertc'])))
    k.boite('gris',36.4,y+1.4,Z1-.06,.8,1.1,.16,.02);[k.boite('ledr',36.2+i*.2,y+1.7,Z1-.145,.05,.05,.01,0) for i in range(3)];k.tuyau('gris',[(36.4,y+1.95,Z1-.08),(36.4,y+4.3,Z1-.08)],.03,8)
def couvre(k,rg):
    y=TR
    for i in range(26): k.boite('papier',float(rg.uniform(32.4,42.5)),y+.004,float(rg.uniform(-27.5,-12.)),float(rg.uniform(.1,.24)),.003,float(rg.uniform(.14,.30)),0,ry=float(rg.uniform(0,3)))
    eclats(k,'betons',38,-20,4.,7,40,rg,y,(.02,.08));image(k,'g-41' if __import__('os').path.exists('img/g-41.png') else 'g-convoi',(45.8,1.6,Z1-.002),(0,0,-1),2.7,.88,d=.012,alpha=True)
    for x,z in((40.6,-12.4),(41.3,-12.2)): k.boite('drapv' if 'drapv' in k.T else 'vertc',x,y+.12,z,.5,.22,.34,.08,4,ry=.4)
def contexte():
    k=Kit();palette(k);k.boite('solp',26.,TR-.06,-19.4,10.,.12,11.,0);k.boite('brique',26.,5.6,-19.4,10.,.3,11.4,0);k.boite('brique',26.,2.7,-13.6,10.,5.4,.3,0);k.boite('brique',26.,2.7,-25.2,10.,5.4,.3,0);k.boite('dalle',35.5,TR-.06,-34.,11.,.12,11.,0);k.boite('briquea',62.,8.,-20.,12.,16.,26.,0);k.boite('briquea',42.,8.,-4.,26.,16.,8.,0);return fin(k)
def observateurs(): return [(x,1.7,z) for x in(32.4,34.5,37.2,40.,42.2) for z in(-27.2,-21.2,-19.4,-16.6,-13.)]+[(x,1.7,z) for x in(44.2,46.6,49.) for z in(-16.15,-22.65)]+[(28.,1.7,-19.4),(35.8,1.7,-23.4),(41.4,1.7,-25.8),(48.,1.7,-26.8)]
def lumieres(g): pose_lumieres(g,.10);lampes_zone(g,geometrie.lum)
