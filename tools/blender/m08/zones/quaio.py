# terminal de fret, moitié ouest : portique, guérite des badges, camion, quais Q1 à Q5
from zones.n8 import *
CENTRE=(14.,2.4,80.);DMAX=26;SALE=1.15;MOUILLE=.55;EXPO=4.8;COUPE=1.3;POSE=0;KVU=2
QX=[(i+.5)*60/7 for i in range(7)]
def quais(k,x0,x1,rg):
    """quai surélevé, rideaux, niveleurs, butoirs, numéros"""
    a,b=max(0,x0),min(60,x1);k.entre('coules',(a,0,94.78),(b,1.36,97.4),0);dalle1(k,'hang',a,b,94.62,97.2,1.40,.02);k.boite('galva',(a+b)/2,1.33,94.63,b-a,.14,.09,.008);zebra(k,a,b,94.72,94.95,y=1.403)
    F=Face(k,'x',97.25,-1);T=[(x,4.4,5.2) for x in QX if a<x<b];pan(F,a,b,6.4,HD,5,'voils',4.,None);F.e('graph',a,b,6.25,6.5,0,.5,.02)
    for u0,u1 in bouts(a,b,T): bac(F,u0,u1,1.4,6.3,'bacs');F.e('coules',u0,u1,1.4,2.2,-.1,.13,.02)
    for i,x in enumerate(QX):
        if not a<x<b: continue
        ouvert=i in(1,4);F.e('noir',x-2.2,x+2.2,1.4,5.3,-.32,-.28,0)
        y0=3.7 if ouvert else 1.42
        for h in np.arange(y0,5.15,.24): F.e('vol',x-2.05,x+2.05,h,h+.225,-.08,-.03,.02)
        F.e('graph',x-2.12,x+2.12,y0-.08,y0,-.10,-.0,.01)
        for s in(-1,1): F.e('jaunep',x+s*2.2-.12,x+s*2.2+.12,1.4,5.35,-.1,.17,.02);[F.e('noir',x+s*2.2-.122,x+s*2.2+.122,1.55+j*.5,1.8+j*.5,.1,.173,.018) for j in range(8)];F.e('caout',x+s*1.55-.16,x+s*1.55+.16,.55,1.25,2.6,2.86,.03)
        F.e('graph',x-2.35,x+2.35,5.2,5.62,-.1,.42,.03);F.e('noir',x-.62,x+.62,5.64,6.18,.1,.2,.02);F.img(f's8-Q{i%4+1}',x,5.9,.86,.46,.21,1.2,True)
        F.e('larm',x-1.2,x+1.2,1.402,1.425,.35,2.35,.006);[F.e('jaunep',x+s*1.22-.03,x+s*1.22+.03,1.402,1.42,.35,2.35,.002) for s in(-1,1)]
        projo(F,x+2.9,5.5,520 if i%3 else 760,WA if i!=4 else RO,'sod' if i!=4 else 'ledr',(x+1.6,1.4,2.2),100)
        F.e('noir',x-2.62,x-2.46,2.6,3.3,.10,.2,.02);[F.cyl(m,(x-2.54,2.72+j*.22,.2),(x-2.54,2.72+j*.22,.225),.055,12) for j,m in enumerate(('ledr' if not ouvert else 'opale','opale','ledg' if ouvert else 'opale'))]
        if ouvert:
            F.e('coules',x-2.1,x+2.1,1.38,1.40,-3.,-.3,0);charge(k,x-.6,98.6,.1,1.4);charge(k,x+.7,98.9,-.2,1.4)
            for s in(-1,1): k.quad('coules',*[(x+s*2.1,h,z) for h,z in ((1.4,97.5),(1.4,100.2),(5.4,100.2),(5.4,97.5))][::s])
            k.quad('coules',(x-2.1,1.4,100.2),(x+2.1,1.4,100.2),(x+2.1,5.4,100.2),(x-2.1,5.4,100.2)) ;k.quad('coules',(x+2.1,1.4,100.2),(x-2.1,1.4,100.2),(x-2.1,5.4,100.2),(x+2.1,5.4,100.2));lum((x,4.8,98.9),30,FR);k.boite('tubf',x,5.0,99.2,1.4,.06,.1,.01)
def guerite(k,rg):
    """guérite des badges : soubassement, guichet, vitrages, comptoir, plafonnier"""
    e=k.entre;e('coules',(9.6,0,62.02),(14.35,.24,65.95),.02);dalle1(k,'dal',9.66,14.31,62.05,65.92,.26,.004);e('larm',(14.31,0,64.54),(14.52,.17,65.75),.006);e('larm',(14.52,0,64.54),(14.75,.085,65.75),.006)
    for x in(9.66,14.30):
        for z in(62.1,65.9): k.boite('graph',x,1.6,z,.17,2.75,.17,.02)
    e('laqg',(9.60,.26,62.19),(9.77,1.32,65.8),.02);e('verres',(9.67,1.32,62.2),(9.70,2.42,65.8),0);e('laqg',(9.60,2.42,62.19),(9.77,2.78,65.8),.02)
    e('laqg',(9.77,.26,65.82),(14.22,1.32,65.98),.02);e('verres',(9.8,1.32,65.88),(14.2,2.42,65.91),0);e('laqg',(9.77,2.42,65.82),(14.22,2.78,65.98),.02)
    e('laqg',(14.22,.26,62.19),(14.38,1.32,64.50),.02);e('verres',(14.29,1.32,62.2),(14.32,2.42,64.5),0);e('laqg',(14.22,2.29,62.19),(14.38,2.78,65.82),.02);e('graph',(14.21,.26,64.46),(14.39,2.3,64.53),.01);e('graph',(14.21,.26,65.76),(14.39,2.3,65.88),.01)
    e('laqg',(9.75,.26,62.01),(14.25,1.05,62.18),.02);e('acm',(9.75,.92,61.995),(14.25,1.0,62.02),.003)
    for a,b in((9.75,11.28),(12.72,14.25)): e('laqg',(a,1.05,62.01),(b,1.20,62.18),.01);e('verres',(a,1.2,62.08),(b,2.19,62.11),0)
    e('laqg',(9.75,2.19,62.01),(14.25,2.78,62.18),.02);e('verres',(11.29,1.49,62.085),(12.71,2.2,62.115),0);[e('graph',(x-.03,1.05,62.0),(x+.03,2.2,62.19),.006) for x in(11.28,12.72)];e('inox',(11.2,1.03,61.86),(12.8,1.07,62.3),.008)
    e('graph',(9.45,2.78,61.7),(14.55,2.94,66.2),.03);e('tole',(9.55,2.94,61.8),(14.45,3.0,66.1),.01);k.boite('noir',12,3.35,64,.9,.7,.7,.04);k.grille('graph','noir',12,3.35,63.64,.7,.5,(0,0,-1),7);reglette8(k,12,2.72,63.6,1.6,'x','tubw',None,95,WA)
    # éclairage du comptoir, sous l'avancée du toit : c'est ici que l'on prend le badge
    for x in(10.5,12.,13.5): k.boite('graph',x,2.755,61.84,.62,.05,.12,.01);k.boite('tubw',x,2.722,61.84,.54,.02,.07,.006);lum((x,2.60,61.62),26,WA,150,(x,0.,61.0))
    image(k,'j-quai',(12,2.50,62.0),(0,0,-1),2.6,.5,1.3,.015);image(k,'j-arret',(10.5,1.72,62.06),(0,0,-1),.5,.5,1.,.02)
    e('laqn',(10.33,.93,64.505),(12.87,.975,65.095),.01);[e('graph',(x,.26,64.55),(x+.10,.93,65.05),.01) for x in(10.43,12.69)];
    pose(k,'desktop-monitor@2',11.3,.975,64.85,ry=math.pi,ech=.9);image(k,'e8-badge',(11.3,1.262,64.78),(0,0,-1),.50,.28,1.5,.0);pose(k,'desktop-monitor@2',12.2,.975,64.9,ry=math.pi-.25,ech=.9);pose(k,'office-chair@2',11.7,.26,63.9,ry=2.6);e('riv',(11.265,.26,62.785),(11.575,1.72,64.155),.02)
    k.boite('noir',11.75,.985,64.66,.42,.02,.14,.004);tasse(k,12.6,.975,64.7,plein=False) if 'tasse' in globals() else None
def geometrie():
    k=debut();rg=np.random.default_rng(81);x0,x1,z0,z1=-4.75,48.,30.25,98.66
    C=[(-4.75,48,55.0,55.36),(16.4,16.76,55.36,94.6)];dallage(k,('hangs','hangs','hang'),decoupe([(x0,x1,z0,94.6),(-4.75,0,94.6,98.66)],C+[(9.6,14.35,62.02,65.95)]),6.);[caniveau(k,*c) for c in C]
    W=Face(k,'z',-4.85,1);voile(W,30.25,98.9,HD,[(60,6,5),(83,12,5.42)],4.4,'voils',3.6);cadre(W,60,6,5,.42,'graph',lum_='ledm');W.img('j-ateliers',60,6.6,6.4,1.28,.16,1.4);W.img('j-scelle',54.4,2.3,1.9,1.5,.12,1.1)
    for u in(35,44,70.5,92.8): projo(W,u,5.6,620,SO,'sod')
    reseau(W,30.6,56.4,8.6,rg,n=4,d=.62);reseau(W,63.8,76.6,8.6,rg,n=4,d=.62);cables(W,30.6,98.4,9.6,rg);coffretmural(W,51.2,.5,rg,'junction-cabinet@1');coffretmural(W,66.,.2,rg,'utility_box_01');W.pose('korean_fire_extinguisher_01',66.8,.0,.30,cible=900);camera8(W,64.2,5.3);W.pose('wall-exhaust-fan@1',39.5,4.6,.24,ech=1.7);W.pose('louvred-wall-vent@1',48.2,4.4,.2,ech=1.8)
    # auvent entre la cour et le terminal
    k.entre('graph',(-7.07,4.98,77.03),(-2.93,5.38,88.97),.03);[k.ipe('grisc',(-7.0,5.0,z),(-3.0,5.0,z),.2,.1,.008) for z in np.arange(78,89,2.4)];[k.boite('tubf',-3.4,4.93,z,.12,.05,1.8,.01) for z in(80,86)];[lum((-3.4,4.8,z),45,FR) for z in(80,86)];cadre(W,83,12,5.0,.34,'graph',True)
    N=Face(k,'x',30.35,1);voile(N,-4.75,45,HD,(),4.4,'voils',3.6);N.img('j-complexe',14,9.2,12.,2.4,.16,1.7);[N.e('ledm',14-6.2,14+6.2,h,h+.05,.12,.2,.01) for h in(7.85,10.5)];reseau(N,-4.4,44.6,6.7,rg,n=3,d=.6);[projo(N,u,5.2,620,FR,'blch') for u in(4,25,38)];N.pose('steel-pallet-rack@2',34,0,.95,dims=(8.6,4.6,1.3));[charge(k,30.6+i*1.35,31.25,0,y) for i in range(6) for y in(.02,) if i!=2];N.pose('utility_box_02',9.2,0,.36,cible=900,ech=1.5);N.img('j-plan',18.4,2.2,2.6,1.68,.13,1.1);k.boite('graph',18.4,1.32,30.5,2.8,.06,.08,.01);N.pose('louvred-wall-vent@1',22,4.2,.2,ech=2)
    E=Face(k,'z',45.1,-1);voile(E,30.25,40.35,HD,(),4.4,'voils',3.6);S2=Face(k,'x',40.35,1);voile(S2,45,48,HD,(),3,'voils',3.6);P=Face(k,'z',45.0,1);X4=Face(k,'z',48.06,-1);voile(X4,40.3,45.12,HD,(),2.4,'voils',3.6)
    S=Face(k,'x',98.76,-1);voile(S,-4.75,0,HD,(),4.4,'voils',3.6);R=Face(k,'z',0.,-1);voile(R,94.8,98.9,HD,(),4.4,'voils',3.6);k.boite('graph',-.05,HD/2,94.72,.22,HD,.22,.02);quais(k,x0,x1,rg)
    dalle_station(k,-5,48,30,97.4,(50,72,90),rg);puits_haut(k,PUITS[0],rg)
    for x,z in PILES:
        if x<48: pile(k,x,z,HD)
    guerite(k,rg);camion(k,40,78,math.pi)
    # marchandises et engins
    for x,z,r in((23.45,51.4,0),(24.55,51.4,.03),(23.45,52.62,.02),(24.55,52.62,0)): charge(k,x,z,r)
    for x,z,r in((4.95,39.5,0),(6.05,39.5,.05),(5.0,40.6,-.03)): charge(k,x,z,r)
    pose(k,'old_military_crate',6.1,0,40.6,ry=1.57,cible=900);bidons(k,-3.6,47.6,rg,3);pose(k,'waste-bin@2',9.0,0,61.4,ry=math.pi);pose(k,'forklift@2',31.5,0,40.5,ry=2.2);pose(k,'blue-hand-trolley@1',-3.9,0,68.4,ry=1.5);pose(k,'container-twistlock-bin@1',20.2,0,70.55,ry=.0);pose(k,'portable_generator',-3.7,0,93.4,ry=1.6,ech=1.4,cible=1500)
    for x in(8.2,15.9): pose(k,'round-concrete-bollard@1',x,0,59.6)
    for a,z in((8.2,77.4),(8.2,88.6)): pose(k,'round-concrete-bollard@1',-3.4,0,z)
    # peinture au sol
    for x in(36.6,43.4): bande(k,'jaunep',x,x+.12,60,94);
    for z in np.arange(60,94,4.5): bande(k,'jaunep',28.,28.12,z,z+2.4)
    zebra(k,9.4,14.6,60.7,61.3);plan(k,'s8-stop',12,.004,59.6,2.4,1.0) ;plan(k,'s8-LA' if 0 else 's8-fleche',2.,.004,60,2.6,1.3,math.pi) ;plan(k,'s8-N3',4.6,.004,83,4.2,2.1,math.pi/2);cadre_sol(k,'jaunep',22.2,25.8,50.4,53.6);zebra(k,-4.6,-3.9,57,63)
    [plan(k,f's8-Q{i%4+1}',x,.004,91.8,1.9,1.0) for i,x in enumerate(QX) if x<48]
    pluie_flaques(k,[(33,66,3.4,2.),(36,76.5,2.2,3.4),(30,81,2.4,1.5),(40.2,60,2.0,1.4),(8,78,2.2,1.2),(24,60,1.6,1.1),(2,86,2.6,1.2)],rg)
    [gamelle(k,x,9.6,z,HD-.9,'blch',150,FR,.42) for x,z in((2,42),(14,44),(2,72),(9,90))];geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,1.7,z) for x in(-3.,3.5,12.,18.3,25.,33.,45.5) for z in(33.,43.,54.,60.,69.,77.,85.,92.5)]+[(12,1.95,63.5),(36,6,70),(12,7,80),(93,8.2,86),(93,8,54),(-20,1.7,84),(-9,1.7,60),(56,1.7,58),(60,1.7,86),(4,2.6,95.6)]
def lumieres(g):
    nuit8(g,.045);a,b,c,d=PUITS[0];g['surface'](((a+b)/2,27.5,(c+d)/2),((a+b)/2,0,(c+d)/2),5200,(.62,.76,1.),14,26);lampes8(g,geometrie.lum)
