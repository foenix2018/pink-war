# cour de l'entrée de service : fond de fouille à ciel ouvert, sous la pluie
from zones.n8 import *
CENTRE=(-25.,2.6,86.);DMAX=34;SALE=1.2;MOUILLE=.9;EXPO=3.2;COUPE=1.2;POSE=0;KVU=2
HM=27.
def geometrie():
    k=debut();rg=np.random.default_rng(80);C=[(-44.75,-5.25,84.4,84.76),(-17.6,-17.24,70.25,84.4)];dallage(k,('hangs','hang','hangs'),decoupe([(-44.75,-5.25,70.25,98.66)],C+[(-39,-33,75.5,80.5)]),5.);[caniveau(k,*c) for c in C]
    W=Face(k,'z',-44.85,1);S=Face(k,'x',98.76,-1);E=Face(k,'z',-5.15,-1);N=Face(k,'x',70.15 if 0 else 70.15,1)
    for F,a,b,T in((W,70,98.8,()),(S,-45,-5,()),(E,70,98.8,[(83,12,5.42)])): voile(F,a,b,HM,T,4.6,'voils',3.8,pil=None)
    # butons : poutres qui tiennent la fouille ouverte
    for z in(74.5,81.5,92.5): k.cyl('graph',(-44.7,18.5,z),(-5.3,18.5,z),.42,n=20);[k.cyl('galva',(x,18.5,z),(x+.12,18.5,z),.5,n=20) for x in(-44.6,-35,-25,-15,-5.5)];[k.boite('graph',x,18.5,z,.5,1.5,1.5,.04) for x in(-44.6,-5.4)]
    bardage(N,-45,-5,8.4,[(-25,4.2,4.4)],6.6,'bacb',1.2);pan(N,-45,-5,8.4,HM,5.,'voils',4.,None);N.e('graph',-45,-5,8.3,8.7,0,.62,.03)
    cadre(N,-25,4.2,4.4,.44,'graph',lum_='ledm');[N.e('vols',-27.05,-22.95,h,h+.27,.0,.06,.02) for h in np.arange(.02,4.3,.285)];zebra(k,-27.1,-22.9,70.7,71.2);N.img('j-complexe',-25,6.5,9.2,1.84,.5,1.6);[N.e('ledm',-29.8,-20.2,h,h+.05,.46,.52,.01) for h in(5.48,7.5)];N.img('j-scelle',-20.6,2.4,1.7,1.34,.16,1.1)
    for u in(-41,-32.,-18,-9): projo(N,u,5.4,700,SO,'sod')
    for u in(-38,-24,-11): projo(S,u,6.2,700,FR,'blch')
    projo(W,90,6.,600,SO,'sod');projo(E,74,6.2,560,SO,'sod')
    reseau(W,71,98,5.0,rg,n=4,d=.62,rmax=.14);reseau(S,-44.4,-5.6,9.4,rg,n=3,d=.62);cables(S,-44.4,-5.6,7.9,rg);S.e('noir',-32.6,-32.0,2.8,3.4,.1,.36,.02)
    for u in(-18.18,): S.e('graph',u-.16,u+.16,4.29,4.64,.06,.17,.01);S.e('graph',u-.05,u+.05,4.38,4.48,.1,.5,.008);S.e('noir',u+.21,u+.57,3.27,3.66,.08,.32,.02)
    for u in(-43.5,-30.,-14.): S.cyl('zinc',(u,0,.2),(u,HM,.2),.09,14);[S.e('galva',u-.14,u+.14,h,h+.05,.08,.32,.004) for h in np.arange(1.2,HM,3.)]
    # coursives du haut de fouille et tour de la station, vues d'en bas
    for F,a,b in((W,70.6,98.4),(S,-44.6,-5.4)): F.e('graph',a,b,13.4,13.62,.1,1.5,.02);gardecorps(k,[F.P(a,0,1.42)[::2],F.P(b,0,1.42)[::2]],13.62,pas=2.4,m='grisc');[F.e('graph',u-.05,u+.05,12.4,13.4,.1,1.3,.01) for u in np.arange(a+1,b,3.6)];[F.e('tubf',u-.6,u+.6,13.28,13.33,.8,.9,.004) for u in np.arange(a+3,b,7.2)];[lum(F.P(u,13.1,.9),70,FR) for u in np.arange(a+3,b,7.2)]
    # poste de garde
    e=k.entre;e('coules',(-39,0,75.5),(-33,.22,80.5),.03);bx=(-38.9,-33.1,75.6,80.4)
    for x in(bx[0],bx[1]): e('laqg',(x-.09,.22,bx[2]),(x+.09,1.1,bx[3]),.02);e('verres',(x-.02,1.1,bx[2]),(x+.02,2.35,bx[3]),0);e('laqg',(x-.09,2.35,bx[2]),(x+.09,2.95,bx[3]),.02)
    for z in(bx[2],bx[3]): e('laqg',(bx[0],.22,z-.09),(bx[1],1.1,z+.09),.02);e('verres',(bx[0],1.1,z-.02),(bx[1],2.35,z+.02),0);e('laqg',(bx[0],2.35,z-.09),(bx[1],2.95,z+.09),.02)
    for x in np.linspace(bx[0],bx[1],5):
        for z in(bx[2],bx[3]): k.boite('graph',float(x),1.6,z,.12,2.8,.20,.01)
    e('graph',(-39.35,2.95,75.2),(-32.65,3.12,80.8),.03);e('tole',(-39.2,3.12,75.35),(-32.8,3.2,80.65),.02);pose(k,'exterior_aircon_unit',-36,3.2,78,cible=900);k.quad('dal',(-38.8,.225,80.3),(-33.2,.225,80.3),(-33.2,.225,75.7),(-38.8,.225,75.7))
    e('laqn',(-38.2,.95,79.4),(-34.,1.0,80.1),.01);[e('graph',(x,.22,79.45),(x+.1,.95,80.05),.01) for x in(-38.1,-34.2)];pose(k,'desktop-monitor@2',-37,1.0,79.8,ry=math.pi);image(k,'e8-cam5',(-37,1.32,79.68),(0,0,-1),.52,.30,1.4,0);pose(k,'desktop-monitor@2',-35.8,1.0,79.8,ry=math.pi-.2);image(k,'e8-quai',(-36.4,2.6,75.5),(0,0,-1),2.2,.36,1.) if 0 else None;pose(k,'office-chair@2',-36.4,.22,78.6,ry=.4);reglette8(k,-36,2.9,78,2.4,'x','tubw',None,46,WA);image(k,'j-arret',(-33.01+.09,1.7,77.),(1,0,0),.8,.8,1.,.01)
    # barrière levante, marchandises
    pose(k,'road-barrier@1',-25,0,74,dims=(6.,1.15,.45));[pose(k,'round-concrete-bollard@1',x,0,73.2) for x in(-29.2,-20.8)]
    for x,z,r in((-14.65,89.4,0),(-13.4,89.35,.05),(-14.6,90.7,-.04),(-13.35,90.7,0)): charge(k,x,z,r)
    pose(k,'old_military_crate',-14.7,1.32,89.5,ry=.3,cible=900);conteneur(k,-39.6,95.4,0,math.pi/2,(2.6,2.6,8.4),assombrit(.7,(.9,1.,1.1)),1,'shipping-container-20ft')
    pose(k,'cable-riser@1',-43.9,0,83,ry=math.pi/2);pose(k,'portable_searchlight' if 0 else 'portable_generator',-31.4,0,96.6,ech=1.5,cible=1500);bidons(k,-43.4,88.4,rg,3);pose(k,'waste-bin@2',-32.2,0,80.8);pose(k,'concrete-pump-truck@2',0,0,0) if 0 else None;W.pose('junction-cabinet@1',74.4,.4,.24);W.pose('wall-exhaust-fan@1',94,3.2,.24,ech=2.)
    plan(k,'s8-fleche',-13,.004,83,3.2,1.6,0.);plan(k,'s8-fleche',-20,.004,83,3.2,1.6,0.);plan(k,'s8-N3',-25,.004,89.5,4.6,2.3,0);plan(k,'s8-stop',-25,.004,75.8,2.6,1.05,0);[bande(k,'jaunep',x,x+2.2,86.6,86.72) for x in np.arange(-44,-8,4.2)];zebra(k,-6.1,-5.4,77.1,88.9)
    pluie_flaques(k,[(-28,81.6,3.8,2.),(-20,92.6,3.2,2.),(-38,86.6,2.8,1.6),(-11,79.8,2.4,1.8),(-24,96.4,3.,1.1),(-9.6,93.6,1.8,2.2),(-31,73.4,2.,1.)],rg)
    geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,1.7,z) for x in(-42.,-36.,-30.,-25.,-19.,-11.,-6.6) for z in(72.6,82.6,87.,92.,97.)]+[(2,1.7,83),(9,1.7,80),(-36,1.9,78),(-25,8,84),(-3,1.7,86)]
def lumieres(g):
    nuit8(g,.05);g['surface']((-25,HM+3,84),(-25,0,84),5200,(.55,.68,1.),34,24);lampes8(g,geometrie.lum)
