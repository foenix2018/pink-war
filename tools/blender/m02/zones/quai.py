from zones.facades import *
# Quai du convoi : halle de chargement, conteneur, caisses, grande porte et tunnel du convoi
CENTRE=(31,3,-89);DMAX=46;SALE=1.;MOUILLE=.35;EXPO=1.7;COUPE=.9
def caisseq(k,x,z,hx,hz,h,m,rg,nom='epcaisse'):
    """caisse de fret cerclée : cadre, planches, étiquettes"""
    k.boite(m,x,h/2+.05,z,2*hx-.08,h-.12,2*hz-.08,.01)
    for a in(-1,1):
        for b in(-1,1): k.boite('planches',x+a*(hx-.05),h/2,z+b*(hz-.05),.10,h,.10,.008)
        for y in(.09,h-.06): k.boite('planches',x,y,z+a*(hz-.04),2*hx,.12,.08,.006);k.boite('planches',x+a*(hx-.04),y,z,.08,.12,2*hz,.006)
        for u in np.arange(-hx+.55,hx-.2,.7): k.boite('planches',x+u,h/2,z+a*(hz-.045),.09,h-.1,.06,.004)
    for u in(-hx*.45,hx*.45): k.boite('gris',x+u,h+.002,z,.05,.012,2*hz+.01,0);[k.boite('gris',x+u,h/2,z+a*(hz+.002),.05,h,.008,0) for a in(-1,1)]
    for a in(-1,1): image(k,nom,(x+hx*.1,h*.52,z+a*(hz-.02)),(0,0,a),min(1.0,hx),min(.6,h*.5),alpha=True,d=.03)
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(51);LUM.clear();Y=9.3
    k.mat('solq','5a5853','sol',.6);k.boite('solq',30,-.06,-89.05,32.3,.12,14.1,0)
    for z in(-91.15,-86.85): k.boite('jauneu',29.6,.002,z,28.6,.004,.12,0)
    for i in range(18): k.boite('ivoireu',15.8+i*1.62,.002,-89,.85,.004,.10,0)
    for x in np.arange(17.8,46,4.0): k.boite('noir',float(x),.0012,-89.05,.012,.002,13.9,0)
    for i in range(16): k.boite('jauneu' if i%2 else 'noir',45.1,.003,-93.4+i*.55,.5,.004,.55,0)
    # murs : soubassement de béton, bardage nervuré, poteaux métalliques
    for z,s in((-96.12,1),(-82.02,-1)):
        k.boite('betonm',30,1.1,z,32.4,2.2,.34,0);k.boite('tole',30,6.0,z-s*.04,32.4,7.7,.22,0);k.boite('jauneu',30,2.24,z+s*.02,32.2,.08,.36,.006)
        for x in np.arange(14.3,46,.42): k.boite('tole',float(x),6.0,z+s*.09,.16,7.6,.06,.006)
        for x in np.arange(17.6,46,4.0):
            k.ipe('charp',(float(x),0,z+s*.32),(float(x),Y,z+s*.32),.30,.22,.014,(1,0,0));k.boite('betonf',float(x),.14,z+s*.32,.5,.28,.44,.02);[k.boite('jauneu' if i%2 else 'noir',float(x),.42+i*.2,z+s*.32,.236,.2,.316,0) for i in range(6)]
        for q in(2.9,3.15): k.cyl('rouille' if q>3 else 'gris',(14.2,q,z+s*.24),(45.9,q,z+s*.24),.05,n=10)
        for x in np.arange(19.6,44,8.0): k.boite('vitre',float(x),7.3,z+s*.12,2.9,1.3,.05,0);[k.boite('gris',float(x)+e,7.3,z+s*.15,.05,1.3,.05,0) for e in(-1.45,-.48,.48,1.45)];[k.boite('gris',float(x),7.3+e,z+s*.15,2.95,.05,.05,0) for e in(-.65,.65)]
    mur(k,'betonm',(14.33,-96.0),(14.33,-82.1),0,10,.24,[(5.96,10.04,0,3.28)])
    for z in np.arange(-95.6,-82.2,.42): k.boite('tole',14.475,7.2,float(z),.05,5.2,.16,.006)
    # mur de la grande porte (x 46) : baie z −93,95 → −86,05, h 5,7
    mur(k,'betonm',(46.1,-96.1),(46.1,-82.0),0,10,.42,[(2.15,10.05,0,5.7)])
    for z in(-94.05,-85.95): k.boite('charp',45.78,2.95,z,.36,5.9,.34,.02);[k.boite('jauneu' if i%2 else 'noir',45.595,.25+i*.5,z,.012,.5,.33,0) for i in range(11)];k.boite('gris',45.6,4.9,z,.24,.3,.42,.02);LUM.append(((45.0,4.7,z),46,(1,.72,.38)))
    k.boite('charp',45.78,5.95,-90,.44,.5,8.3,.02);k.boite('laque',45.56,6.75,-90,.10,.95,7.0,.02);[k.boite('gris',45.75,6.6,z,.34,.09,.09,.008) for z in(-92.6,-87.4)];neon(k,'neona','CONVOI 03',(45.51,6.75,-90),(-1,0,0),.62,.018,pose=.08);LUM.append(((44.6,6.6,-90),120,COUL['neona']))
    # tunnel du convoi au-delà de la porte
    k.boite('asph',54,-.06,-90,15.8,.12,8.0,0)
    for z,s in((-94.1,1),(-85.9,-1)): k.boite('betonm',54,3.0,z,15.8,6.0,.3,0);k.boite('betonf',54,.35,z+s*.3,15.6,.7,.4,.04);[k.boite('betonf',float(x),3.0,z+s*.2,.4,6.0,.24,.02) for x in np.arange(47.6,62,2.6)]
    k.boite('betonf',54,6.1,-90,15.8,.24,8.3,0);k.boite('noir',61.9,3,-90,.1,6,8,0)
    for x in(49.2,52.4,55.6,58.8): k.boite('gris',x,5.86,-89.3,1.7,.10,.24,.01);k.boite('sodium',x,5.80,-89.3,1.6,.02,.16,.004);LUM.append(((x,5.6,-89.3),90,(1,.62,.26)))
    k.boite('ivoireu',54,.003,-90,15.4,.004,.12,0)
    # charpente : fermes treillis, bacs, lanterneaux, pont roulant
    k.boite('tole',30,10.02,-89.05,32.4,.08,14.2,0)
    for x in np.arange(17.6,46,4.0):
        for y in(8.35,9.55): k.boite('charp',float(x),y,-89.05,.16,.12,13.6,.008)
        P=np.linspace(-95.6,-82.5,11)
        for i in range(10): k.cyl('charp',(x,8.35 if i%2 else 9.55,P[i]),(x,9.55 if i%2 else 8.35,P[i+1]),.036,n=7)
    for z in np.arange(-95.0,-83,2.0): k.boite('charp',30,9.72,float(z),32,.14,.08,.004)
    for x in np.arange(19.6,45,4.0):
        for z in(-92.5,-85.6):
            mort=(x,z)in((27.6,-85.6),(39.6,-92.5));X=float(x);k.cyl('gris',(X,9.99,z),(X,8.0,z),.008,n=5,bouts=False);k.cyl('gris',(X,7.72,z),(X,8.02,z),.30,.09,n=24);k.cyl('opale' if mort else 'froid',(X,7.70,z),(X,7.73,z),.25,n=24)
            if not mort: LUM.append(((X,7.6,z),330,(.86,.93,1),'d',(X,0,z)))
    for z in(-94.7,-83.4): k.boite('jauneu',30,7.0,z,31.6,.26,.16,.01);[k.boite('charp',float(x),6.75,z+(-.4 if z<-90 else .4),.18,.28,.9,.008) for x in np.arange(17.6,46,4.0)]
    k.boite('jauneu',29.2,7.32,-89.05,.42,.50,11.6,.02);k.boite('jauneu',30.1,7.32,-89.05,.42,.50,11.6,.02);k.boite('gris',29.65,7.55,-91.2,1.5,.55,1.1,.03);k.boite('noir',29.65,7.0,-91.2,.5,.4,.5,.03);[k.cyl('cable',(29.55+q*.2,6.8,-91.2),(29.6+q*.1,5.2,-91.2),.012,n=5,bouts=False) for q in range(2)];k.boite('jauneu',29.65,5.05,-91.2,.34,.4,.2,.03);k.tuyau('acier',[(29.65,4.86,-91.2),(29.65,4.66,-91.2),(29.75,4.56,-91.2),(29.65,4.46,-91.2),(29.53,4.56,-91.2)],.032,8,.05)
    image(k,'charge',(29.0,7.32,-88.4) if 0 else (28.985,7.32,-88.4),(-1,0,0),2.2,.36,alpha=True,d=.004)
    # ---- conteneur (35 ; −85,35), portes entrouvertes vers le quai
    X,Z,hx,hz,h=35,-85.35,1.40,2.35,2.62
    for s in(-1,1):
        k.boite('rouges',X+s*(hx-.03),h/2,Z,.05,h-.1,2*hz-.06,0)
        for z in np.arange(Z-hz+.2,Z+hz-.1,.235): k.boite('rouges',X+s*(hx-.005),h/2,float(z),.05,h-.36,.12,.012)
        for b in(-1,1): k.boite('bord',X+s*(hx-.06),h/2,Z+b*(hz-.06),.13,h,.13,.01)
        for y in(.08,h-.07): k.boite('bord',X+s*(hx-.05),y,Z,.12,.15,2*hz,.01)
        k.boite('rouges',X+s*.66,h/2,Z-hz+.02,1.28,h-.2,.05,.004);[k.cyl('acier',(X+s*q,.14,Z-hz-.03),(X+s*q,h-.12,Z-hz-.03),.018,n=8) for q in(.28,1.0)];[k.boite('acier',X+s*q,1.15,Z-hz-.05,.24,.04,.03,.006) for q in(.28,1.0)]
    k.boite('rouges',X,h-.03,Z,2*hx,.05,2*hz,0);k.boite('rouges',X,h/2,Z+hz-.03,2*hx-.1,h-.1,.05,0);[k.boite('bord',X,y,Z-hz+.05,2*hx,.14,.12,.01) for y in(.08,h-.07)]
    for s in(-1,1): image(k,'convoi03',(X+s*hx,1.5,Z),(s,0,0),2.6,1.0,alpha=True,d=.028)
    # caisses, palette, fret, coffre d'outillage
    caisseq(k,25.15,-92.68,2.72,.88,1.44,'planche',rg);caisseq(k,33.16,-94.62,1.39,.90,1.60,'planche',rg,'dircaisse');caisseq(k,39.88,-83.65,.83,.92,1.08,'planches',rg,'dircaisse')
    k.boite('vertc',21.50,.54,-84.43,2.10,1.0,1.54,.03);k.boite('vert',21.50,1.05,-84.43,2.14,.08,1.58,.02);[k.boite('gris',21.5+e,.75,-85.215,.16,.2,.03,.008) for e in(-.6,.6)];[k.boite('vert',21.5+e,.54,-85.205,.06,.96,.02,.004) for e in(-1.0,-.33,.33,1.0)]
    palette_bois(k,25.85,0,-84.4,0);palette_bois(k,25.2,0,-84.4,0) if 0 else None
    for a in(-.52,.0,.52):
        for b in(-.29,.29):
            for q in range(3): caisse(k,25.85+a*1.25,.15+q*.33+0,-84.4+b,.60,.32,.54,float(rg.uniform(-.04,.04)))
    # fret : table de contrôle (18,24 ; −83,66)
    k.boite('gris',18.24,.94,-83.66,2.3,.06,1.24,.01);[k.boite('gris',18.24+a,.46,-83.66+b,.07,.92,.07,.006) for a in(-1.08,1.08) for b in(-.55,.55)];k.boite('grisc',18.24,.30,-83.66,2.1,.04,1.1,.006);k.boite('noir',18.75,1.22,-83.75,.5,.36,.04,.01,rx=.0);k.boite('ecranb',18.75,1.22,-83.775,.45,.31,.006,0);k.boite('noir',18.75,1.0,-83.75,.2,.08,.16,.01);LUM.append(((18.75,1.25,-84.2),12,(.5,.85,1)));k.boite('papier',17.8,.974,-83.6,.21,.004,.297,0,ry=.3);k.boite('papier',18.1,.975,-83.75,.21,.004,.297,0,ry=-.2);caisse(k,17.55,.33,-83.6,.5,.34,.4,.1);caisse(k,18.9,.33,-83.6,.6,.4,.5,-.1)
    # pupitre de commande de la porte (44,25 ; −84,6) : les voyants d'état restent au jeu
    k.boite('jauneu',44.25,.55,-84.60,.78,1.1,.98,.03);k.boite('gris',44.15,1.22,-84.60,.62,.30,.94,.03,rz=.35);k.boite('noir',44.25,.05,-84.6,.84,.10,1.04,.01);[k.cyl(c,(43.93,1.28,-84.85+i*.16),(43.90,1.33,-84.85+i*.16),.035,n=14) for i,c in enumerate(('rouge','vert','noir'))]
    k.tuyau('gris',[(44.5,1.1,-84.2),(44.5,2.6,-84.2),(44.5,2.6,-82.4)],.03,8);k.boite('gris',44.5,2.6,-82.32,.6,.8,.24,.02);image(k,'danger',(44.5,2.6,-82.45),(0,0,-1),.34,.34,d=.004) if 0 else None
    # chariot élévateur garé contre le mur ? non : diable et élingues, à moins de 40 cm du mur
    for x in(20.4,28.6,36.4): k.boite('gris',x,1.9,-95.83,1.4,.05,.24,.006);[k.tuyau('caout',[(x-.5+i*.25,1.88,-95.77),(x-.52+i*.25,1.0,-95.71),(x-.40+i*.25,.95,-95.71),(x-.42+i*.25,1.88,-95.77)],.016,6,.1) for i in range(4)]
    k.extincteur('rouge','noir',42.2,1.0,-95.95,(0,0,1));k.extincteur('rouge','noir',16.0,1.0,-95.95,(0,0,1))
    for x,s in((22.4,-1),(38.4,-1)): image(k,'quai2',(x,4.6,-82.24),(0,0,-1),3.4,.58,alpha=True,d=.02)
    image(k,'convoi03',(30.0,4.7,-95.90),(0,0,1),3.0,1.15,alpha=True,d=.03)
    for x,z,a,b in((20.4,-88.8,1.2,.6),(38.4,-89.4,1.6,.8),(43.2,-91.4,1.0,.7),(50.0,-88.2,1.6,.8)): flaque(k,x,z,a,b,rg,.004,float(rg.uniform(-.4,.4)))
    vantail(k,'convoi',(46.10,0,-90.0),7.86,5.68,'z',.22,'gris')
    geometrie.lum=list(LUM);return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('granit',0,-.06,-88,27,.12,12,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(15.4,18.4,22,26.5,30,33,37.5,41,44.6) for y in(.5,1.7,3.6) for z in(-95,-91,-89,-87.2)]+[(x,1.7,z) for x in(48,54) for z in(-91,-89)]+[(12,1.7,-88),(8,1.7,-88)]
def lumieres(g):
    g['nuit'](.03,(.5,.55,.8));lampes(g,.9)
    for q in geometrie.lum:
        if len(q)>3: g['projecteur'](q[0],q[4],q[1]*4,q[2],112,.15,.7)
        else: lampe(g,*q[:3],.18)
