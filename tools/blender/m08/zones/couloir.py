# couloir de sécurité : quarante mètres sous scanners, béton moulé et caissons
from zones.n8 import *
CENTRE=(-25.,2.2,-10.);DMAX=24;SALE=1.;MOUILLE=.25;EXPO=2.8;COUPE=1.1;POSE=0;KVU=2
HK=5.
def geometrie():
    k=debut();rg=np.random.default_rng(86);x0,x1,z0,z1=-45.,-5.15,-19.85,-.15;C=[(x0,x1,-16.2,-15.84),(x0,x1,-4.16,-3.8)];dallage(k,('hangs','hang','hangs'),decoupe([(x0,x1,z0,z1)],C),4.);[caniveau(k,*c) for c in C]
    N=Face(k,'x',z0,1);S=Face(k,'x',z1,-1);E=Face(k,'z',x1,-1);voile(N,x0,x1,HK,(),4.,'voils',2.5,8.);voile(S,x0,x1,HK,(),4.,'voils',2.5,8.);voile(E,z0,z1,6.6,[(-10,6,5)],3.4,'voils',2.5);cadre(E,-10,6,5,.4,'graph',lum_='ledr');E.img('j-centre',-15.8,3.2,2.9,.6,.14,1.4)
    n=10
    for i in range(n+1):
        x=x0+.3+(x1-x0-.6)*i/n;k.boite('coules',x,HK-.22,(z0+z1)/2,.5,.44,z1-z0,.04)
        if i<n: a,b=x+.25,x+(x1-x0-.6)/n-.25;[k.quad('coffs',(a,HK,c),(b,HK,c),(b,HK,d),(a,HK,d)) for c,d in zip(np.linspace(z0,z1,6)[:-1],np.linspace(z0,z1,6)[1:])]
    k.quad('voils',(x1-.3,6.6,z0),(x1,6.6,z0),(x1,6.6,z1),(x1-.3,6.6,z1)) if 0 else None
    for z,m in((-6.4,'galva'),(-13.6,'galva')): gaine8(k,(x0+.2,4.12,z),(x1-1.,4.12,z),1.0,.5,m,HK);[k.grille('graph','noir',float(x),3.86,z,.6,.4,(0,-1,0),6) for x in np.arange(x0+4,x1-3,8.)]
    reseau(N,x0+.3,x1-.3,4.3,rg,n=5,d=.62,rmax=.12);reseau(S,x0+.3,x1-.3,4.3,rg,n=4,d=.62,rmax=.12);cables(N,x0+.3,x1-.3,3.0,rg,d=.5);cables(S,x0+.3,x1-.3,3.2,rg,d=.5)
    # portiques de contrôle : quatre arches, lecteurs, voyants
    for i,x in enumerate((-38.5,-29.5,-20.5,-11.5)):
        for z in(-17.4,-2.6): k.boite('graph',x,2.2,z,.62,4.4,.5,.04);k.boite('laqn',x,2.0,z+(.26 if z<-10 else -.26),.40,3.2,.04,.01);[k.boite('ledr' if i%2 else 'ledm',x+s*.17,2.0,z+(.285 if z<-10 else -.285),.03,2.9,.01,.002) for s in(-1,1)];k.boite('coules',x,.12,z,.9,.24,.8,.03);lum((x,2.0,z+(.8 if z<-10 else -.8)),26,RO if i%2 else MA)
        k.boite('graph',x,4.34,-10,.62,.34,14.4,.04);k.boite('noir',x,4.15,-10,.30,.06,9.,.01);k.boite('tubf',x,4.11,-10,.16,.03,8.4,.004);[lum((x,3.95,z),66,FR,120) for z in(-13,-7)];zebra(k,x-.35,x+.35,-17.,-3.)
        k.boite('noir',x,4.02,-3.6,.36,.2,.3,.02)
    plan(k,'s8-stop',-8.6,.004,-10,3.,1.2,math.pi/2);plan(k,'s8-fleche',-24.6,.004,-10,2.8,1.3,math.pi);plan(k,'s8-fleche',-15.6,.004,-10,2.8,1.3,math.pi)
    N.img('j-secu',-34,2.2,2.8,.58,.14,1.4);S.img('j-instr',-24.8,1.9,1.5,1.2,.14,1.2);S.img('j-video',-15.4,1.9,1.2,.95,.14,1.2);N.pose('korean_fire_extinguisher_01',-24.6,0,.36,cible=900);coffretmural(N,-15.8,.8,rg,'junction-cabinet@1');coffretmural(S,-33.4,.9,rg,'power_box_01');[camera8(F,u,3.7) for F,u in((N,-42.8),(S,-7.4))]
    pose(k,'round-concrete-bollard@1',-7.2,0,-15.);pose(k,'round-concrete-bollard@1',-7.2,0,-5.);pose(k,'old_military_crate',-42.6,0,-18.4,cible=900);pose(k,'old_military_crate',-41.4,0,-18.5,ry=.2,cible=900);charge(k,-33.6,-1.6,0);charge(k,-24.9,-18.3,.05);pose(k,'waste-bin@2',-12.8,0,-1.0,ry=math.pi);bidons(k,-6.3,-18.6,rg,2)
    pluie_flaques(k,[(-31,-6.6,2.2,.8),(-17.6,-14.4,1.7,.7),(-42,-11,1.3,1.)],rg);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(float(x),1.7,z) for x in np.arange(-43,-6,5.2) for z in(-14.8,-10.,-5.2)]+[(-49,1.7,-10),(-54,1.7,-16),(-54,1.7,-4),(-1,1.7,-10),(3,1.7,-7),(3,1.7,-13)]
def lumieres(g): nuit8(g,.008);lampes8(g,geometrie.lum)
