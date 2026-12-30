# ateliers JANUS, moitié ouest : lignes d'assemblage robotisées, magasin de pièces, atelier de service
from zones.n8 import *
CENTRE=(-74.,2.6,40.);DMAX=30;SALE=1.05;MOUILLE=.12;EXPO=4.7;COUPE=1.3;POSE=0;KVU=2
HA=14.
RO_=[(-70,18,0),(-64,26,1),(-56,18,0),(-50,26,1),(-42,18,0),(-36,26,1),(-70,54,0),(-64,62,1),(-56,54,0),(-50,62,1),(-42,54,0),(-36,62,1)]
def moitie(k,x0,x1,rg):
    """tout ce qui traverse les deux moitiés, coupé en x0..x1"""
    a,b=max(-97.85,x0),min(-5.15,x1);C=[(a,b,31.0,31.36),(a,b,48.6,48.96)];sv=[(-82.3,-75.,20.1,26.5)] if x0<-80 else []
    dallage(k,('hangs','hang','hang'),decoupe([(a,b,10.15,69.85)],C+sv),6.);[caniveau(k,*c) for c in C]
    N=Face(k,'x',10.15,1);S=Face(k,'x',69.85,-1);bardage(N,a,b,HA,(),6.,'bacb',1.4);bardage(S,a,b,HA,(),6.,'bacb',1.4)
    charpente(k,a,b,10.1,69.9,HA,'z',8.,1.25,3.,'bacs')
    for F in(N,S):
        reseau(F,a+.5,b-.5,8.8,rg,n=4,d=.95,rmax=.16);cables(F,a+.5,b-.5,6.4,rg,d=.8)
        for u in np.arange(math.ceil(a/9)*9+3.,b-2,9.): projo(F,float(u),5.2,430,SO if int(u)%2 else FR,'sod' if int(u)%2 else 'blch',d=.85)
    # lignes, bras, corps en montage
    for z0,z1 in((20,24),(56,60)):
        c,d=max(-74,x0),min(-46,x1)
        if d>c:
            convoyeur(k,c,d,z0,z1,1.12,rg);[corps_robot(k,float(x),(z0+z1)/2,1.18,math.pi/2+rg.uniform(-.1,.1),i+int(z0>30)) for i,x in enumerate(np.arange(-71.8,-46.5,4.4)) if c<x<d]
            for x in np.arange(-72,-45,6.): 
                if c<=x<d: k.boite('graph',x,5.1,(z0+z1)/2,5.6,.16,.4,.02);[k.cyl('acier',(x+s,5.18,(z0+z1)/2),(x+s,HA-1.4,(z0+z1)/2),.012,n=5,bouts=False) for s in(-2.4,2.4)];k.boite('tubf' if int(x)%12 else 'tubm',x,5.0,(z0+z1)/2,5.2,.05,.20,.01);lum((x,4.9,(z0+z1)/2),150 if int(x)%12 else 110,FR if int(x)%12 else MA,118)
    for x,z,q in RO_:
        if x0<=x<x1: piedbras(k,x,z);bras(k,x,z+(.25 if not q else -.25),0. if not q else math.pi,1 if int(x)%3==1 else 2)
    # passerelle et poteaux
    c,d=max(-80,x0),min(-18,x1)
    if d>c:
        passerelle(k,c,d,36,42,5.0);gardecorps(k,[(c,36.06),(d if d<-20 else -18.06,36.06)]+([(-18.06,42)] if d>-20 else []),5.0)
        g1=min(d,-24.);gardecorps(k,[(c,41.94),(g1,41.94)],5.0);
        if c<=-79.9: gardecorps(k,[(-79.94,36.06),(-79.94,41.94)],5.0)
        for x in range(-76,-20,8):
            if c<=x<d: k.boite('graph',x,2.4,41.5,.34,4.8,.34,.02);k.boite('coules',x,.12,41.5,.6,.24,.6,.03);[k.boite('jaunep' if j%2 else 'noir',x,.4+j*.22,41.5,.346,.22,.346,.019) for j in range(5)];k.boite('graph',x,2.4,36.35,.24,4.8,.24,.02);k.boite('coules',x,.12,36.35,.5,.24,.5,.03);reglette8(k,x+4,4.62,39,1.6,'x','tubf',None,58,FR)
    for x in(-72,-56,-40,-21):
        if x0<=x<x1: gamelle(k,x,8.6,39 if x<-24 else 47,HA-1.4,'blch',120,FR if x!=-40 else WA,.40)
    # marquage
    for z in(28.6,51.4,34.6): bande(k,'jaunep',a,b,z,z+.10)
    [plan(k,'s8-robot',x,.004,33.2,2.2,2.2) for x in(-88,-58,-30) if a<x<b];[plan(k,'s8-fleche',x,.004,50.2,2.6,1.2,math.pi) for x in(-78,-54,-14) if a<x<b]
    return N,S
def geometrie():
    k=debut();rg=np.random.default_rng(83);N,S=moitie(k,-98,-50,rg);W=Face(k,'z',-97.85,1);bardage(W,10,70,HA,(),6.,'bacs',1.4);reseau(W,10.6,69.4,9.2,rg,n=5,d=.95,rmax=.18);W.img('j-ateliers',40,6.8,9.0,1.8,.55,1.6);[W.e('ledm',35.2,44.8,h,h+.05,.5,.56,.01) for h in(5.75,7.85)];W.img('s8-LA',22,6.2,2.,2.,.55,1.,True);W.img('s8-LB',58,6.2,2.,2.,.55,1.,True)
    for u in(16,29,48,64): projo(W,u,5.,430,SO,'sod',d=.85)
    R=local8(k,-82.36,-74.94,20.0,26.6,'s',-78.67,'s8-ateliers-0-door','j-conserv');A=Face(k,'x',20.11,1);A.pose('tool-chest-bench@1',-78.7,.006,.52);A.pose('tool_cart',-81.3,.006,.6,cible=1500);A.pose('tool-cabinet@1' if 0 else 'metal_tool_chest' if 0 else 'utility_box_02',-75.9,.006,.4,cible=900);A.img('e8-ligne',-76.2,1.75,.9,.55,.12,1.4)
    pose(k,'office-chair@2',-79.2,.006,22.2,ry=.5);bidons(k,-81.6,25.4,rg,2,.006)
    for z,s in((24,0),(48,1)): pose(k,'steel-pallet-rack@1',-88,0,z,ry=math.pi/2,dims=(12.,3.0,1.5));[charge(k,-88+.0,z-4.8+i*1.92,math.pi/2,.02) for i in range(6) if (i+s)%3];[pose(k,('wooden_crate_02' if 0 else 'old_military_crate'),-88,1.42,z-4.6+i*2.3,ry=1.57+rg.uniform(-.1,.1),cible=700) for i in range(5) if (i+s)%2]
    pose(k,'cnc-machine-set@1',-92.6,0,64.6,ry=0.);pose(k,'portable_welding_cart',-84.6,0,62.4,ry=2.,cible=1800);pose(k,'old_military_compressor',-95.4,0,36.8,ry=1.5,cible=2200);bidons(k,-96.2,58.2,rg,4);bidons(k,-84.4,12.4,rg,3);pose(k,'tool-chest-bench@2',-62,0,11.3);pose(k,'tool-chest-bench@2',-56,0,68.9,ry=math.pi)
    for x,z in((-94,14),(-92.4,14.2),(-94.1,15.5),(-79,66.8),(-77.5,66.7)): charge(k,x,z,rg.uniform(-.06,.06),rangs=2 if x==-94 else 1)
    N.img('e8-ligne',-67,3.,3.0,1.8,.62,1.5);S.img('e8-ligneb',-67,3.,3.0,1.8,.62,1.5);[F.e('graph',-68.6,-65.4,2.02,3.98,.5,.61,.02) for F in(N,S)];[lum((x,3.2,z),14,CY) for x,z in((-67,11.6),(-67,68.4))]
    pont(k,-86,HA,rg);[gamelle(k,x,7.6,z,HA-1.4,'blch',170,FR,.45) for x,z in((-90,32),(-76,32),(-60,32),(-90,56),(-66,45),(-80,47))];geometrie.lum=list(LUM);return k.fin()
def pont(k,x,H,rg):
    """pont roulant bipoutre, chariot, crochet"""
    for z in(12.,68.): k.ipe('jauneu',(x-11.5,H-3.6,z),(x+11.5,H-3.6,z),.5,.22,.02)
    for d in(-.7,.7): k.ipe('jauneu',(x+d,H-2.9,12),(x+d,H-2.9,68),.75,.30,.02)
    for z in(12.,68.): k.boite('jauneu',x,H-3.1,z,2.6,.42,.42,.03)
    k.boite('graph',x,H-2.35,45,1.9,.5,1.8,.04);k.boite('laqn',x,H-1.95,45,.9,.45,1.2,.05)
    for s in(-.12,.12): k.cyl('acier',(x+s,H-2.6,45),(x+s,5.7,45),.012,n=6,bouts=False)
    k.boite('jauneu',x,5.5,45,.34,.5,.22,.05);k.tuyau('acier',[(x,5.25,45),(x,5.05,45),(x+.13,4.9,45),(x,4.78,45),(x-.13,4.88,45)],.035,8,.05)
def observateurs(): return [(x,1.7,z) for x in(-95.,-84.,-76.,-68.,-60.,-53.) for z in(12.5,29.8,34.,45.,51.,66.)]+[(-78.6,1.7,23.6),(-78,6.7,39),(-66,6.7,39),(-54,6.7,39),(-40,1.7,32),(-40,6.7,39),(-40,1.7,50)]
def lumieres(g): nuit8(g,.012);lampes8(g,geometrie.lum)
