from zones.n3 import *
from zones.meubles import R,rayonbacs,etabli_,touret,fiches,chaisebureau,ecran,clavier,reglette,soubassement,poutres,dalles_sol,interrupteur
# Atelier technique : maintenance des trains réquisitionnée par le Directoire. Le vérin du barrage attend sur le banc de levage.
CENTRE=(21.,1.9,-19.4);DMAX=30;SALE=1.15;MOUILLE=0.;EXPO=2.8;COUPE=.9;POSE=0
X0,X1,Z0,Z1,H=11.35,31.2,-25.05,-13.75,4.85
def geometrie():
    k=debut();rg=np.random.default_rng(330);y=TR
    k.boite('solp',(X0+X1)/2,y-.06,-19.4,X1-X0,.12,Z1-Z0,0);[k.boite('joint',x,y+.0012,-19.4,.012,.002,Z1-Z0,0) for x in np.arange(X0+3.3,X1,3.3)];[k.boite('joint',21.3,y+.0012,z,X1-X0,.002,.012,0) for z in(-21.8,-17.)]
    [k.boite('jauneu',21.3,y+.002,z,X1-X0-.6,.003,.10,0) for z in(-21.75,-17.05)]
    # murs de brique peinte, poteaux d'acier, treillis, toiture de tôle et lanterneau
    for z,n in((Z0,1),(Z1,-1)): k.boite('briqpv',21.3,y+.70,z-n*.10,X1-X0+.4,1.40,.20,0);k.boite('briquea',21.3,(y+1.4+H+.4)/2,z-n*.10,X1-X0+.4,H+.4-y-1.4,.20,0);k.boite('noir',21.3,y+1.41,z+n*.004,X1-X0,.05,.01,0)
    for z0,z1 in((Z0,-20.62),(-18.18,Z1)): k.boite('briqpv',X1+.12,y+.7,(z0+z1)/2,.24,1.4,z1-z0,0);k.boite('briquea',X1+.12,(y+1.4+H+.4)/2,(z0+z1)/2,.24,H+.4-y-1.4,z1-z0,0)
    k.boite('briquea',X1+.12,(2.86+H+.4)/2,-19.4,.24,H+.4-2.86,2.5,0);[k.boite('jauneu',X1-.01,y+1.36,z,.34,2.72,.10,.008) for z in(-20.60,-18.20)];k.boite('jauneu',X1-.01,2.88,-19.4,.34,.12,2.5,.008)
    for z0,z1 in((Z0,-21.62),(-17.18,Z1)): k.boite('briquea',X0+.02,2.6,(z0+z1)/2,.04,5.2,z1-z0,0)
    k.boite('briquea',X0+.02,4.5,-19.4,.04,1.6,4.5,0)
    for x in(14.2,19.3,24.4,29.5):
        for z in(Z0+.16,Z1-.16): k.ipe('charp',(x,y,z),(x,H-.3,z),.24,.20,.012,haut=(0,0,1));k.boite('charp',x,y+.02,z,.36,.04,.36,.004)
        for a,b in((0,1),): k.boite('charp',x,H-.18,-19.4,.12,.14,Z1-Z0-.3,.006);k.boite('charp',x,H-.80,-19.4,.10,.10,Z1-Z0-.3,.006)
        for i in range(10): za=Z0+.3+i*1.09;k.cyl('charp',(x,H-.80,za),(x,H-.18,za+.545),.026,n=6);k.cyl('charp',(x,H-.18,za+.545),(x,H-.80,za+1.09),.026,n=6)
    for z in np.arange(Z0+.6,Z1,1.4): k.boite('charp',21.3,H-.06,float(z),X1-X0,.10,.07,0)
    k.boite('tole',21.3,H+.02,-22.7,X1-X0+.3,.05,4.9,0);k.boite('tole',21.3,H+.02,-16.1,X1-X0+.3,.05,4.9,0);k.boite('verres',21.3,H+.05,-19.4,X1-X0,.02,1.8,0);k.boite('betonf',21.3,H+.44,-19.4,X1-X0+.3,.06,11.8,0)
    pontroulant(k);manifeste(k);banc(k);machines(k,rg);convoi(k,rg)
    for x,z,l in((15.4,-23.0,'o'),(15.4,-15.9,'o'),(20.9,-21.6,'o'),(21.6,-16.2,'m'),(25.4,-23.2,'o'),(26.7,-18.6,'o'),(29.6,-15.6,'o')): lampeatelier(k,x,z,l=='o')
    for x0,x1,z in((X0+.1,X1-.1,Z0+.42),): k.chemin('grisc',(x0,3.7,z),(x1,3.7,z),.26,.06,cables=[('cable',.014),('bleu',.012),('rouges',.012)],pend=H-.2)
    k.tuyau('rouille',[(X0+.1,3.95,Z1-.38),(X1-.2,3.95,Z1-.38)],.05,10);k.tuyau('bleu',[(X0+.1,3.75,Z1-.34),(24.9,3.75,Z1-.34),(24.9,1.5,Z1-.26)],.03,8)
    geometrie.lum=list(LUM);return fin(k)
def lampeatelier(k,x,z,on):
    h=H-.80;k.cyl('noir',(x,h,z),(x,h-.55,z),.008,n=5);k.cyl('vertc',(x,h-.55,z),(x,h-.66,z),.06,.10,n=18);k.cyl('vertc',(x,h-.66,z),(x,h-.90,z),.10,.27,n=26,bouts=False);k.cyl('tubec' if on else 'opale',(x,h-.80,z),(x,h-.84,z),.16,n=20)
    if on: LUM.append(((x,h-.95,z),150,(1,.80,.54)))
def pontroulant(k):
    y=3.86
    for z in(Z0+.52,Z1-.52): k.ipe('jauneu',(X0+.2,y-.30,z),(X1-.2,y-.30,z),.20,.12,.010);[k.boite('charp',x,y-.46,z+(-.18 if z<-19 else .18),.14,.14,.40,.006) for x in(14.2,19.3,24.4,29.5)]
    x=27.2;[k.boite('jauneu',x+e*.24,y,-19.4,.16,.32,Z1-Z0-.8,.008) for e in(-1,1)];[k.boite('jauneu',x,y-.10,z,1.5,.20,.24,.012) for z in(Z0+.52,Z1-.52)];image(k,'mc3t',(x-.325,y,-22.4),(-1,0,0),1.0,.28,d=.004,alpha=True)
    k.boite('charp',x,y+.12,-20.9,.76,.22,.80,.02);k.cyl('jauneu',(x-.30,y-.12,-20.9),(x+.30,y-.12,-20.9),.12,n=20);[k.cyl('noir',(x+e*.05,y-.12,-20.9),(x+e*.05,2.45,-20.9),.007,n=5) for e in(-1,1)];k.boite('jauneu',x,2.36,-20.9,.18,.22,.10,.03,2);k.tuyau('acier',[(x,2.26,-20.9),(x,2.14,-20.9),(x+.08,2.06,-20.9),(x,1.98,-20.9),(x-.08,2.06,-20.9)],.018,10,.05)
    k.tuyau('noir',[(x+.5,y,-17.8),(x+.5,2.0,-17.8)],.012,6);k.boite('jauneu',x+.5,1.86,-17.8,.09,.30,.07,.012);[k.cyl(m,(x+.45,1.94-i*.06,-17.8),(x+.44,1.94-i*.06,-17.8),.014,n=8) for i,m in enumerate(('vVert','noir','rouge'))]
def manifeste(k):
    """pupitre du manifeste, tourné vers l'allée (−x)"""
    y=TR;k.boite('laque',16.62,y+.44,-15.70,.72,.88,1.02,.03);k.boite('laquer',16.255,y+.60,-15.70,.012,.12,1.0,0);k.boite('gris',16.58,y+.90,-15.70,.84,.05,1.10,.012,rz=.12);image(k,'ecr-manifeste',(16.60,y+1.28,-15.52),(-1,0,-.10),.62,.41,eclat=2.2,d=.006);k.boite('noir',16.64,y+1.28,-15.515,.05,.47,.68,.012,ry=.10);k.cyl('gris',(16.70,y+.92,-15.5),(16.70,y+1.06,-15.5),.03,n=8);clavier(k,16.42,y+.915,-15.62,-np.pi/2);LUM.append(((16.15,y+1.3,-15.6),12,(.50,.86,1)))
    k.boite('papier',16.50,y+.935,-16.08,.29,.004,.21,0,ry=.2);k.boite('vertc',16.62,y+.95,-15.28 if 0 else -16.05,.0,.0,.0,0) if 0 else None;k.boite('boisf',16.40,y+.945,-15.30 if 0 else -16.02,.01,.01,.01,0) if 0 else None
def banc(k):
    """banc de levage et vérin du barrage (pièce mobile « verin »)"""
    y=TR
    for z in(-20.10,-21.07): k.ipe('charp',(24.9,y+.42,z),(28.46,y+.42,z),.24,.14,.012);[k.boite('charp',x,y+.16,z,.22,.32,.22,.01) for x in(25.17,28.22)];[k.boite('acier',x,y+.012,z,.32,.024,.32,.004) for x in(25.17,28.22)]
    for x in(25.4,26.68,28.0): k.ipe('charp',(x,y+.42,-21.07),(x,y+.42,-20.10),.20,.12,.010);k.profil('jauneu',[(-.10,0),(.10,0),(.10,.10),(.05,.20),(-.05,.20),(-.10,.10)],(x,y+.54,-20.75),(x,y+.54,-20.43))
    N='verin';piece(k,['jauneu','acier','acierb','caout','inox','bleu'],N);q=lambda m:m+'@'+N;Y=1.0;z=-20.59
    k.cyl(q('jauneu'),(25.79,Y,z),(27.0,Y,z),.175,n=32,ch=.012);[k.cyl(q('acierb'),(x,Y,z),(x+.06,Y,z),.195,n=32) for x in(25.80,26.36,26.94)];k.cyl(q('acierb'),(25.62,Y,z),(25.80,Y,z),.15,n=28);k.cyl(q('caout'),(27.0,Y,z),(27.07,Y,z),.12,n=26);k.cyl(q('inox'),(27.05,Y,z),(27.92,Y,z),.080,n=26)
    for x in(25.60,27.98): k.cyl(q('acierb'),(x,Y,z-.06),(x,Y,z+.06),.17,n=26);k.cyl(q('caout'),(x,Y,z-.064),(x,Y,z+.064),.085,n=20)
    for x in(26.11,26.80): k.cyl(q('inox'),(x,Y+.17,z),(x,Y+.25,z),.035,n=12)
    k.tuyau(q('caout'),[(26.11,Y+.25,z),(26.11,Y+.44,z),(27.5,Y+.36,z-.7),(28.85,.62,-22.15)],.020,8,.2);k.tuyau(q('caout'),[(26.80,Y+.25,z),(26.80,Y+.40,z),(27.7,Y+.30,z-.6),(28.95,.62,-22.05)],.020,8,.2)
    image(k,'danger',(26.60,Y+.02,z+.180),(0,0,1),.16,.16,d=.002,alpha=True)
    # groupe hydraulique
    k.boite('bleu',29.02,y+.30,-22.24,.68,.48,.52,.03);k.cyl('gris',(28.80,y+.54,-22.24),(28.80,y+.92,-22.24),.12,n=20);k.boite('gris',29.18,y+.62,-22.24,.26,.16,.30,.02);[k.cyl('noir',(29.12+i*.12,y+.70,-22.10),(29.12+i*.12,y+.72,-22.08),.045,n=14) for i in range(2)];k.boite('jauneu',29.02,y+.03,-22.24,.74,.06,.58,.01)
def machines(k,rg):
    y=TR
    # mur nord : bogie de wagon sur chandelles, établi, panneau d'outils
    x,z=20.9,-23.6
    for e in(-.72,.72):
        k.cyl('acier',(x-1.1,y+.50,z+e),(x-1.1,y+.50,z+e+.12),.46,n=34,ch=.02);k.cyl('acier',(x+1.1,y+.50,z+e),(x+1.1,y+.50,z+e+.12),.46,n=34,ch=.02);[k.cyl('rouille',(x+s*1.1,y+.50,z+e+.02),(x+s*1.1,y+.50,z+e+.13),.36,n=28) for s in(-1,1)];k.boite('charp',x,y+.62,z+e*1.28,2.9,.26,.14,.03);[k.cyl('jauneu',(x+a,y+.36,z+e*1.28),(x+a,y+.66,z+e*1.28),.09,n=16) for a in(-.30,-.10,.10,.30)]
    [k.cyl('acier',(x+s*1.1,y+.50,z-.72),(x+s*1.1,y+.50,z+.84),.09,n=16) for s in(-1,1)];k.boite('charp',x,y+.70,z,.70,.30,2.0,.03);[k.cyl('orange',(x+a*.9,y,z+b*1.05),(x+a*.9,y+.46,z+b*1.05),.05,.03,n=10) for a in(-1,1) for b in(-1,1)]
    for u,m in((24.2,0),(29.4 if 0 else 26.6,1)): etabli_(R(k,u,y,Z0+.44,0.),2.2,.74,.92,rg,m)
    k.boite('acierb',25.4,2.1,Z0+.05,3.6,1.1,.04,.006)
    for i in range(18): u=23.8+i*.19;L=float(rg.uniform(.16,.46));k.boite('acier' if i%3 else 'rouges',u,2.45-L/2,Z0+.085,.035,L,.02,.004);k.boite('acier',u,2.45-L,Z0+.085,.07,.05,.018,.004)
    for u in(24.2,26.6): k.boite('gris',u,2.78,Z0+.30,1.7,.06,.20,.008);k.boite('tube',u,2.745,Z0+.30,1.6,.014,.12,0);LUM.append(((u,2.66,Z0+.42),26,(.86,.95,1)));[k.boite('charp',u+e*.6,2.80,Z0+.12,.03,.03,.30,0) for e in(-1,1)]
    # mur sud : tour, perceuse, rayonnages, bouteilles
    k.boite('vertl',21.8,y+.42,Z1-.52,1.9,.84,.62,.03);k.boite('vertl',21.05,y+1.06,Z1-.52,.42,.46,.50,.03);k.cyl('acier',(21.26,y+1.06,Z1-.52),(21.40,y+1.06,Z1-.52),.13,n=22);k.boite('acier',22.0,y+.90,Z1-.52,1.3,.08,.30,.006);k.boite('gris',21.9,y+1.02,Z1-.56,.24,.18,.32,.012);k.boite('vertl',22.6,y+1.02,Z1-.52,.22,.26,.24,.02);k.cyl('acier',(22.28,y+1.06,Z1-.52),(22.5,y+1.06,Z1-.52),.03,n=10)
    k.boite('gris',24.0,y+.02,Z1-.46,.56,.05,.62,.008);k.cyl('acier',(24.0,y,Z1-.36),(24.0,y+1.9,Z1-.36),.05,n=16);k.boite('bleul',24.0,y+1.66,Z1-.52,.34,.42,.62,.04,2);k.boite('gris',24.0,y+.88,Z1-.60,.44,.05,.40,.008);k.cyl('acier',(24.0,y+1.44,Z1-.74),(24.0,y+1.10,Z1-.74),.02,.006,n=10)
    for u in(18.7 if 0 else 18.9,27.6,30.0): rayonbacs(R(k,u,y,Z1-.36,np.pi),1.9,.56,2.15,rg)
    for i,(u,m) in enumerate(((25.4,'bleul'),(25.68,'rouges'),(25.96,'vertl'))): k.cyl(m,(u,y,Z1-.24),(u,y+1.22,Z1-.24),.115,n=20,ch=.02);k.cyl(m,(u,y+1.22,Z1-.24),(u,y+1.38,Z1-.24),.10,.035,n=18);k.cyl('laiton',(u,y+1.38,Z1-.24),(u,y+1.47,Z1-.24),.025,n=10)
    k.boite('noir',25.68,y+.85,Z1-.36,.9,.04,.01,0)
    for u,m in((30.5,'vertc'),(30.5,'rouille')): bidon(k,u-(.62 if m=='rouille' else 0),y,Z0+.50,m)
    touret(R(k,29.0,y,Z0+.52,.0),.62,.8,.80,rg)
    k.extincteur('rouge','noir',X0+.05,y+.75,-16.6,(1,0,0));k.boite('gris',X0+.09,1.5,-22.2,.12,.52,.40,.012);[k.boite('noir',X0+.155,1.62-i*.12,-22.2,.01,.06,.26,0) for i in range(3)]
def convoi(k,rg):
    """la commande du Directoire (bon de commande du classeur) : civières à sangles, colliers d'identification, scanner"""
    y=TR
    for i in range(6):
        h=y+.10+i*.115;k.boite('gris',13.6,h,-24.1,2.0,.03,.05,.006);k.boite('gris',13.6,h,-23.55,2.0,.03,.05,.006);k.boite('toilef' if i%2 else 'couv',13.6,h+.016,-23.83,1.86,.02,.54,.004);[k.boite('noir',13.6+u,h+.032,-23.83,.06,.012,.60,.003) for u in(-.6,0,.6)]
    [k.boite('planche',13.6+u,y+.04,-23.83,.09,.08,.70,.004) for u in(-.7,.7)]
    palette_bois(k,16.2,y,-23.9,.04);k.boite('laque',16.2,y+.44,-23.9,1.06,.58,.72,.02);k.boite('laquer',16.2,y+.60,-23.53,1.07,.10,.006,0);k.boite('laque',16.2,y+.90,-24.0,.9,.32,.5,.02)
    for i in range(7): k.cyl('acier',(15.86+i*.11,y+.735,-23.62),(15.86+i*.11,y+.765,-23.62),.062,n=16,bouts=False);k.boite('ledr',15.86+i*.11,y+.75,-23.556,.02,.014,.006,0)
    image(k,'consigne2' if __import__('os').path.exists('img/consigne2.png') else 'recens',(12.6,2.0,Z0+.012),(0,0,1),.52,.74,d=.006);image(k,'recens',(13.4,2.0,Z0+.012),(0,0,1),.52,.74,d=.006)
    fiches(R(k,17.6,y,Z1-.34,np.pi),.92,.52,1.30,rg)
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.06,-19.4,16,.12,24,0);k.boite('dallet',9.5,.06,-19.4,3,.14,24,0);k.boite('dalle',43.,TR-.06,-19.4,23.,.12,12,0);return fin(k)
def observateurs(): return [(x,1.7,z) for x in(12.6,15.,18.,21.,24.,27.,30.) for z in(-22.4,-19.4,-16.6)]+[(8,1.7,-19.4),(34,1.7,-19.4),(16.,1.7,-15.7),(26.7,1.7,-19.2)]
def lumieres(g):
    pose_lumieres(g,.10);g['surface']((10.9,2.6,-19.4),(14,0,-19.4),14,(1,.72,.45),4.2,2.6);g['surface']((31.6,1.8,-19.4),(28,0,-19.4),6,(.60,.70,1),2.2,2.4)
    lampes_zone(g,geometrie.lum)
