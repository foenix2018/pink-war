# Le sas de sécurité : hall de contrôle ORDRE, portique d'analyse, dérivation latérale, vestiaire et guérite
from zones.commun import *
CENTRE=(0,2.4,69);DMAX=60;SALE=1.05;MOUILLE=.25;EXPO=7.
def geometrie():
    k=K();rg=np.random.default_rng(15);h=6.5
    k.quad('sol',(-12.4,0,83.95),(12.4,0,83.95),(12.4,0,54.4),(-12.4,0,54.4))
    # murs de béton coffré, soubassement peint, plafond à caissons sous poutres
    mur(k,'beton','z',54.2,.5,-12.5,12.5,0,h,[(-2.72,2.72,0,4.7)]);mur(k,'beton','z',83.7,.5,-12.5,12.5,0,h,[(-3.02,3.02,0,4.9)])
    for s in(-1,1):
        mur(k,'beton','x',12.35 if s>0 else -12.85,.5,54.2,84.2,0,h)
        k.boite('enduitv',s*12.33,.75,69,.05,1.5,29.3,.01);k.boite('ferc',s*12.30,1.53,69,.05,.06,29.3,.01)
        for z in(57.8,63.4,69,74.6,80.2): k.boite('betonc',s*12.05,h/2,z,.62,h,.7,.04);k.solide(s*12.05,z,.62,.7,h,0,'concrete');k.boite('jauneu',s*11.73,.55,z,.012,1.1,.5,.003);k.boite('noir',s*11.722,.55,z,.012,.16,.5,.003,rx=.5)
    k.quad('betonf',(-12.4,h,54.4),(12.4,h,54.4),(12.4,h,83.95),(-12.4,h,83.95))
    for z in(57.8,63.4,69,74.6,80.2): k.boite('beton',0,h-.38,z,24.2,.76,.5,.03)
    for x in(-6.2,6.2): k.boite('betonf',x,h-.22,69,.35,.44,29.2,.02)
    porte(k,0,1);porte(k,1,-1)
    # marquage : allée centrale, dérivation, bande d'arrêt
    for s in(-1,1): k.boite('jauneu',s*2.55,.004,69,.09,.006,28,0)
    bandes(k,-2.4,2.4,64.1,64.7);bandes(k,7.6,10,64.1,64.7,.004)
    # cloison d'analyse à z 66 : maçonnerie basse, vitrages blindés, portique au centre, dérivation à droite
    zc=66.;baies=((-12.35,-7.4),(-7.2,-3.0),(3.0,7.2))
    for a,b in baies:
        w=b-a;x=(a+b)/2;k.boite('beton',x,.55,zc,w,1.1,.42,.02);k.boite('ferc',x,1.13,zc,w,.07,.5,.01);k.boite('blindage',x,2.35,zc,w-.12,2.36,.07,0);k.boite('ferc',x,3.6,zc,w,.14,.34,.015);k.boite('beton',x,5.05,zc,w,2.8,.36,.02)
        n=max(1,round(w/1.5))
        for i in range(n+1): k.boite('ferc',a+.05+(w-.1)*i/n,2.35,zc,.09,2.4,.16,.01)
        k.solide(x,zc,w,.42,1.16,0,'concrete');k.solide(x,zc,w,.2,2.6,1.1,'glass');k.solide(x,zc,w,.36,2.9,3.6,'concrete')
    k.boite('beton',0,5.05,zc,6.1,2.8,.36,.02);k.solide(0,zc,6.1,.36,2.8,3.65,'concrete');k.boite('beton',11.15,3.2,zc,2.45,6.5,.36,.02);k.solide(11.15,zc,2.45,.36,6.5,0,'concrete');k.boite('beton',8.75,5.05,zc,2.5,2.8,.36,.02);k.solide(8.75,zc,2.5,.36,2.8,3.65,'concrete')
    k.boite('beton',7.32,2.,zc,.3,4,.42,.02);k.solide(7.32,zc,.3,.42,4,0,'concrete');k.boite('beton',-7.3,2.,zc,.24,4,.42,.02)
    # portique d'analyse : deux montants épais, anneau de capteurs, faisceau bas
    for s in(-1,1):
        k.boite('gris',s*2.5,1.75,zc,.86,3.5,1.7,.05);k.boite('noir',s*2.06,1.7,zc,.03,2.6,1.1,.01);k.boite('ordre',s*2.5,3.0,zc-.86,.7,.3,.02,.005);k.boite('ordre',s*2.5,3.0,zc+.86,.7,.3,.02,.005);k.solide(s*2.5,zc,.88,1.72,3.5,0,'metal')
        for q in range(9): k.boite('ecran',s*2.043,.55+q*.28,zc,.012,.05,.9,0)
        for v in(-.6,0,.6): k.cyl('fer',(s*2.05,3.2,zc+v),(s*1.93,3.12,zc+v),.05,n=14)
        k.boite('fer',s*2.5,.1,zc,.94,.2,1.8,.02);[k.boite('ferc',s*2.945,.7+q*.05,zc,.02,.02,1.0,0) for q in range(14)]
    k.boite('gris',0,3.66,zc,5.86,.42,1.7,.05);k.boite('noir',0,3.44,zc,3.9,.02,1.2,0);[k.boite('ambre' if q in(0,4) else 'ecran',-1.6+q*.8,3.67,zc-.86,.5,.10,.02,.004) for q in range(5)];k.boite('caout',0,.012,zc,4.0,.024,2.6,.004)
    # dérivation : tourniquet neutralisé, chaînes au sol
    k.boite('gris',7.75,.55,zc,.35,1.1,1.3,.03);k.solide(7.75,zc,.35,1.3,1.1,0,'metal');k.cyl('acier',(7.93,.98,zc),(8.02,.98,zc),.09,n=18);[k.cyl('acier',(8.0,.98,zc),(8.0+.12,.98+.42*math.sin(a),zc+.42*math.cos(a)),.018,n=8) for a in(-1.2,.4)];chaine(k,(8.2,.03,64.9),(9.6,.03,65.4),.10,'rouille')
    # guérite à gauche derrière la cloison : comptoir, vitre, écrans éteints
    k.boite('gris',-9.6,.55,70.9,4.6,1.1,.5,.02);k.boite('fer',-9.6,1.12,70.8,4.8,.06,.8,.012);k.solide(-9.6,70.85,4.7,.7,1.15,0,'metal');k.boite('gris',-7.45,.55,69.5,.4,1.1,2.4,.02);k.solide(-7.45,69.5,.4,2.4,1.1,0,'metal')
    for i in range(3):
        x=-10.9+i*1.25;k.boite('plast',x,1.55,70.75,.72,.46,.05,.012,rx=-.12);k.boite('ecran' if i==1 else 'noir',x,1.55,70.72,.66,.40,.01,.002,rx=-.12);k.boite('fer',x,1.24,70.8,.06,.2,.06,.006);k.boite('noir',x,1.165,70.55,.44,.025,.16,.006)
    # vestiaire : rangées de casiers contre les murs, bancs
    def casiers(x,z,n,ry,ouv=()):
        M=pose(ry,x,0,z)
        for i in range(n):
            u=(i-(n-1)/2)*.42;k.boite('vert',*M(u,1.05,0),.405,1.9,.5,.008,ry=ry);k.boite('fer',*M(u,.05,0),.40,.1,.44,0,ry=ry)
            if i in ouv: k.boite('noir',*M(u,1.05,.235),.36,1.8,.03,0,ry=ry);q=pose(ry-1.5,*M(u-.2,0,.25));k.boite('vert',*q(.19,1.05,0),.38,1.84,.018,.004,ry=ry-1.5);k.boite('toile',*M(u+.03,1.2,.2),.26,.8,.06,.02,ry=ry)
            else:
                k.boite('vert',*M(u,1.05,.256),.375,1.84,.016,.005,ry=ry);[k.boite('fer',*M(u,1.7-j*.05,.266),.2,.014,.006,0,ry=ry) for j in range(4)];k.boite('acier',*M(u+.13,1.05,.27),.02,.1,.02,.004,ry=ry)
        k.solide(x,z,n*.42,.5,2.0,0,'metal',ry)
    casiers(11.98,60.6,8,-math.pi/2,(2,));casiers(-11.98,60.6,8,math.pi/2,(5,6));casiers(-11.98,77.4,9,math.pi/2,(3,))
    for x,z in((10.6,59.9),(-10.6,60.2)):
        for i in(-1,0,1): k.boite('bois',x+i*.14,.46,z,.12,.04,2.2,.01)
        for q in(-.85,.85): k.boite('fer',x,.23,z+q,.4,.45,.05,.008)
        k.solide(x,z,.44,2.2,.48,0,'wood')
    # couverts : barrages, caisses, sacs, table de fouille
    muret(k,-5.4,74.6,2.6);muret(k,5.6,75.0,2.6,ry=.12);caissep(k,9.8,72.6,1.5,1.,1.);caissep(k,9.95,72.55,1.1,.7,.8,.25,'vert',y=1.0,col=False);k.solide(9.95,72.55,1.1,.8,.7,1.,'metal',.25);caissep(k,-9.4,81.3,1.6,1.1,1.1,.1,'gris');caissep(k,8.6,81.2,1.7,1.15,1.1,-.12)
    k.boite('acier',3.9,.92,60.4,1.0,.05,2.4,.012);[k.boite('ferc',3.9+a*.42,.45,60.4+b*1.05,.05,.9,.05,.004) for a in(-1,1) for b in(-1,1)];k.boite('ferc',3.9,.28,60.4,.9,.03,2.2,.004);k.solide(3.9,60.4,1.,2.4,.95,0,'metal')
    for i in range(4): k.boite('plast',3.9,.99,59.55+i*.52,.55,.1,.38,.02);k.boite('noir',3.9,1.03,59.55+i*.52,.48,.03,.32,.004)
    # réseaux de plafond
    gaine(k,(-9.2,5.35,54.8),(-9.2,5.35,83.6),.34,haut=6.4)
    k.chemin('galva',(9.0,5.55,54.8),(9.0,5.55,83.6),.45,.08,[('cable',.022),('noir',.018),('rouge',.012),('cable',.02),('noir',.016)],6.45)
    conduite(k,[(10.6,5.75,54.8),(10.6,5.75,83.6)],.09,'rouge',3.2);conduite(k,[(11.1,5.75,54.8),(11.1,5.75,77.5),(11.6,5.75,77.5),(11.6,.05,77.5)],.06,'gris',3.)
    None
    None
    armoire(k,-7.6,83.3,math.pi,2.2,2.1,.55);armoire(k,6.2,83.3,math.pi,1.5,2.1,.55,'vert');reserve(k,RES[1][0],RES[1][1],(1,0,0))
    for i in(1,2,3): pupitre(k,PUP[i])
    for x,z,n in((-6.2,54.75,(0,0,1)),(5.2,83.68,(0,0,-1))): k.extincteur('rouge','noir',x,1.0,z,n);k.boite('rouge',x,1.95,z+n[2]*.02,.26,.26,.01,.003)
    k.boite('ordre',-8.2,3.4,54.72,4.4,1.5,.05,.012);k.image('ordre',(-10.2,2.75,54.755),(4.0,0,0),(0,1.3,0),.42);None
    k.image('analyse',(1.6,4.35,zc-.185),(-3.2,0,0),(0,.62,0),.6);k.image('derivation',(9.75,4.0,zc-.185),(-2.0,0,0),(0,.42,0),.6)
    k.boite('ordre',9.6,3.4,83.66,3.2,1.2,.05,.012);k.image('obeir',(11.1,2.9,83.63),(-3.,0,0),(0,1.,0),.4)
    # lumières : tubes froids, moitié éteints ; ambre au portique ; rouge aux verrous
    for x,z,on in((-3.6,59.6,1),(3.6,59.6,0),(-9.,60.4,0),(9.,60.4,0),(0,71.6,0),(-9.4,72.4,1),(8.6,72.2,0),(-6.4,78.4,0),(4.4,78.4,1),(9.6,78.4,0)):
        reglette(k,x,5.3,z,1.9,'x','froidb' if on else 'papier',6.4)
        if on: k.lum.append(('spot',(x,5.15,z),(x,0,z),78,(.84,.92,1),106,False))
    for s in(-1,1): k.lum.append(('spot',(s*1.2,3.40,zc),(s*.3,0,zc),36,(1,.70,.38),118,False));k.boite('ambre',s*1.1,3.425,zc,.5,.02,.12,0)
    applique(k,-2.95,4.3,83.62,(0,0,-1),'rouges',.10);applique(k,2.95,4.3,83.62,(0,0,-1),'rouges',.10);k.lum.append(('spot',(0,5.2,83.2),(0,0,80.4),30,(1,.30,.20),110,False))
    eclats(k,'betonc',-4.6,73.4,1.6,.9,30,rg,0,(.02,.11));flaque(k,3.0,70.0,1.6,.7,rg,.005,.4);flaque(k,-1.4,79.4,1.1,.5,rg,.005,1.2)
    return fin(k,'securite')
def observateurs(): return grilleobs(-11,11,55.4,83,10,11,(.7,1.75,3.6))
def lumieres(g): g['nuit'](.0);allume(g,'securite')
