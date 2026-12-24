from zones.n3 import *
from zones.meubles import mou,R,chaisebureau,litmed,touret
# Gare de fret : halle métallique, trois quais, train sanitaire 7 à quai, cabine de régulation, tunnel de départ.
CENTRE=(-2.8,3.4,-194.);DMAX=70;SALE=1.15;MOUILLE=.35;EXPO=4.4;COUPE=1.2;POSE=0
X0,X1,Z0,Z1,H=-16.62,11.18,-218.6,-169.5,8.6
Q=.962;VT=-5.35;VO=-10.4;VE=5.16                                                        # hauteur de quai, axes des voies
def geometrie():
    k=debut();rg=np.random.default_rng(400)
    k.mat('magenta','ff4d9d','lueur',em=5.)
    k.mat('vertsoin','17805a','peint',.42)
    k.boite('ballast' if 'ballast' in k.T else 'betonm',(X0+X1)/2,-.08,-206.,X1-X0+.4,.12,100.,0);k.boite('dalle',(X0+X1)/2,-.02,-166.75,X1-X0+.4,.06,5.5,0)
    ballast(k,rg);quais(k,rg);halle(k,rg);voies(k);train(k,rg);rampe(k);cabine(k,rg);portiques(k);tunnel(k,rg);fret(k,rg);acces(k)
    geometrie.lum=list(LUM);return fin(k)
def acces(k):
    """fermeture entre les murs de l'échangeur et la halle : portail de service coulissant, cadenassé, sous un bardage"""
    z0,z1=-164.3,-169.5;zm=(z0+z1)/2;L=z0-z1
    for x,s in((X0-.02,-1),(X1+.02,1)):
        for z in(z0-.21,z1+.21): k.boite('betons',x,3.4,z,.44,6.8,.42,.02);k.boite('betons',x,.18,z,.56,.36,.54,.02)
        k.ipe('charp',(x,3.52,z0-.4),(x,3.52,z1+.4),.30,.18,.014);k.boite('tole',x,5.22,zm,.07,3.1,L-.8,0);[k.boite('charp',x-s*.06,h,zm,.06,.10,L-.8,.004) for h in(3.9,5.2,6.6)];k.boite('betons',x,6.86,zm,.52,.16,L+.3,.02)
        k.boite('tolev' if 'tolev' in k.T else 'tole',x,1.78,zm,.05,3.0,L-1.0,0);[k.boite('charp',x-s*.045,h,zm,.05,.10,L-.9,.006) for h in(.30,1.75,3.24)];[k.boite('charp',x-s*.045,1.77,float(z),.05,3.0,.09,.006) for z in np.linspace(z0-.5,z1+.5,4)]
        k.boite('acier',x-s*.02,.03,zm,.10,.06,L,.004);[k.cyl('noir',(x-s*.05,.13,z),(x+s*.05,.13,z),.10,n=16) for z in(z0-1.2,z1+1.2)];k.boite('laquer',x-s*.078,2.45,zm,.008,.26,L-1.2,0)
        k.boite('noir',x-s*.10,1.22,z0-.62,.06,.16,.12,.02);k.cyl('acier',(x-s*.11,1.30,z0-.66),(x-s*.11,1.30,z0-.58),.05,n=12)
def ballast(k,rg):
    for i in range(1500):
        v=float(rg.choice([VT,VO,VE]));x=v+float(rg.uniform(-1.4,1.4));z=float(rg.uniform(-222,-170.2));r=float(rg.uniform(.04,.09))
        if v==VE and -194.2<z<-186.2: continue
        k.boite(str(rg.choice(['betonm','gris','betons'])),x,.0,z,r*1.5,r,r*1.2,0,ry=float(rg.uniform(0,3)),rz=float(rg.uniform(-.4,.4)))
def voies(k):
    for v,z0,z1 in((VT,-255.,-170.),(VO,-255.,-170.),(VE,-185.2,-170.),(VE,-255.,-195.)):
        for z in np.arange(z0+.3,z1,.62): k.boite('planches',v,.045,float(z),2.35,.13,.24,.008)
        for e in(-.755,.755): k.profil('acier',[(-.065,0),(.065,0),(.065,.02),(.012,.04),(.012,.11),(.036,.12),(.036,.155),(-.036,.155),(-.036,.12),(-.012,.11),(-.012,.04),(-.065,.02)],(v+e,.11,z0),(v+e,.11,z1))
    # heurtoirs de la voie est
    for z,s in((-185.9,1),(-194.4,-1)): [k.boite('laquer',VE+e*.8,.62,z,.22,1.0,.5,.03) for e in(-1,1)];k.boite('laquer',VE,1.02,z+s*.12,2.3,.30,.26,.03);[k.cyl('caout',(VE+e*.8,1.02,z+s*.25),(VE+e*.8,1.02,z+s*.45),.18,n=20,ch=.02) for e in(-1,1)]
def quais(k,rg):
    """quais ouest, central, est : murs, nez antidérapant, bandes de guidage, raccord de la cabine"""
    for x0,x1,cotes in((X0+.06,-12.75,(1,)),(-2.105,3.605,(-1,1)),(6.72,10.92,(-1,))):
        k.boite('betonf',(x0+x1)/2,Q/2-.02,(Z0+Z1)/2,x1-x0,Q-.02,Z1-Z0,0);k.boite('dalle',(x0+x1)/2,Q-.012,(Z0+Z1)/2,x1-x0+.04,.024,Z1-Z0+.02,0)
        for s in cotes: e=x1 if s>0 else x0;k.boite('blanc',e-s*.09,Q+.002,(Z0+Z1)/2,.14,.004,Z1-Z0,0);k.boite('jauneu',e-s*.62,Q+.002,(Z0+Z1)/2,.18,.004,Z1-Z0,0);[k.boite('jauneu',e-s*(.56+j*.06),Q+.007,(Z0+Z1)/2,.018,.010,Z1-Z0,0) for j in range(3)];k.boite('betons',e+s*.01,Q-.10,(Z0+Z1)/2,.10,.18,Z1-Z0,.01);[k.boite('noir',e+s*.004,.36,float(z),.012,.42,1.2,0) for z in np.arange(-215,-171,4.4)]
        [k.boite('joint',(x0+x1)/2,Q+.0012,float(z),x1-x0,.002,.012,0) for z in np.arange(Z0+1.6,Z1,1.6)]
    # comblement au droit de la cabine
    k.boite('betonf',(3.605+6.72)/2,Q/2-.02,-190.24,6.72-3.605,Q-.02,7.6,0);k.boite('dalle',(3.605+6.72)/2,Q-.012,-190.24,6.72-3.605+.02,.024,7.6,0)
    # rampe d'accès au quai central x −1,32..2,18, z −165,39 → −169,56
    k.profil('betonf',[(0,0),(4.17,0),(4.17,Q)],(-1.32,0,-165.39),(2.18,0,-165.39)) if 0 else k.solide('betonf',(-1.32,2.18),lambda u:0) if 0 else rampe_beton(k)
    # escaliers des quais ouest et est
    for x0,x1 in((-15.6,-13.4),(7.6,9.8)): [k.boite('betons',(x0+x1)/2,(i+.5)*Q/6-.0,Z1+1.74-i*.29,x1-x0,(i+1)*Q/6 if 0 else Q/6+.01,.31,.008) for i in range(6)];[k.boite('betonf',(x0+x1)/2,(i)*Q/12,Z1+1.74-i*.29,x1-x0,(i)*Q/6+.001,.31,0) for i in range(1,6)];[(k.cyl('gris',(x,.95,Z1+1.8),(x,Q+.95,Z1+.05),.022,n=8),k.cyl('gris',(x,0,Z1+1.8),(x,.95,Z1+1.8),.022,n=8),k.cyl('gris',(x,Q,Z1+.05),(x,Q+.95,Z1+.05),.022,n=8)) for x in(x0,x1)]
def rampe_beton(k):
    A=[(-1.32,0,-165.39),(2.18,0,-165.39),(2.18,Q,-169.56),(-1.32,Q,-169.56)];k.quad('dalle',*A)
    k.tri('betonf',[[(2.18,0,-165.39),(2.18,0,-169.56),(2.18,Q,-169.56)],[(-1.32,0,-169.56),(-1.32,0,-165.39),(-1.32,Q,-169.56)]])
    for x in(-1.28,2.14): [k.cyl('gris',(x,t*Q+.0,-165.39-t*4.17),(x,t*Q+.95,-165.39-t*4.17),.02,n=8) for t in(.02,.35,.68,.99)];k.cyl('gris',(x,.95,-165.45),(x,Q+.95,-169.5),.022,n=8)
    for i in range(7): t=(i+.5)/7;k.boite('jauneu',.43,t*Q+.004,-165.39-t*4.17,3.3,.004,.07,0,rx=np.arctan2(Q,4.17)*1)
def halle(k,rg):
    """portiques à treillis, allèges de béton, bardage troué, verrière centrale, luminaires"""
    for x,s in((X0,-1),(X1,1)):
        for i,z in enumerate(np.arange(Z0+.0,Z1-.5,4.0)):
            zz=float(z);k.boite('betonf',x,.62,zz+2.,.22,1.24,3.96,.012);trou=(s<0 and i in(4,8)) or (s>0 and i==6)
            if not trou: k.boite('tole',x,3.95,zz+2.,.07,5.4,3.96,0);[k.boite('charp',x-s*.06,h,zz+2.,.06,.10,3.96,.004) for h in(1.6,4.0,6.4)]
            else:
                k.boite('tole',x,2.2,zz+2.,.07,1.9,3.96,0);k.boite('tole',x,6.0,zz+.8,.07,1.3,1.6,0);[k.quad('tole',(x,3.15,zz+u),(x,3.15,zz+u+.6),(x-s*.5,3.15+float(rg.uniform(.3,1.)),zz+u+.5),(x-s*.4,3.1+float(rg.uniform(.5,1.2)),zz+u+.1)) for u in(.2,1.2,2.2,3.2)]
            k.ipe('charp',(x-s*.22,0,zz),(x-s*.22,H-1.0,zz),.30,.22,.014,haut=(1,0,0));k.boite('betons',x-s*.22,.20,zz,.52,.40,.46,.02)
    xm=(X0+X1)/2;W=X1-X0
    for z in np.arange(Z0,Z1+.2,4.0):
        z=float(z);h=lambda x:H+1.15*(1-abs(x-xm)/(W/2));N=12
        for i in range(N):
            a=X0+.2+(W-.4)*i/N;b=X0+.2+(W-.4)*(i+1)/N;m=(a+b)/2;k.ipe('charp',(a,h(a),z),(b,h(b),z),.13,.10,.008);k.ipe('charp',(a,H-1.0,z),(b,H-1.0,z),.13,.10,.008);k.cyl('charp',(a,H-1.0,z),(m,h(m)-.05,z),.030,n=6);k.cyl('charp',(m,h(m)-.05,z),(b,H-1.0,z),.030,n=6)
    for i in range(15): x=X0+.4+(W-.8)*i/14;k.boite('charp',x,H+1.15*(1-abs(x-xm)/(W/2))+.10,(Z0+Z1)/2,.08,.12,Z1-Z0,0)
    a=np.arctan2(1.15,W/2)
    for s in(-1,1): k.boite('tole',xm+s*(W/4+1.0),H+.22+1.15*(.5-1.0/(W/2)),(Z0+Z1)/2,W/2-2.0,.05,Z1-Z0+.6,0,rz=-s*a);k.boite('verres',xm+s*1.05,H+1.30-.09,(Z0+Z1)/2,2.05,.02,Z1-Z0,0,rz=-s*a)
    for x in(-9.0,-1.6 if 0 else .75,8.8):
        for i,z in enumerate((-174.5,-181.5,-189.,-196.5,-204.,-212.)):
            if (x,i) in((-9.0,3),(8.8,1),(.75,4)): on=0
            else: on=1
            k.cyl('noir',(x,H-1.0,z),(x,H-1.55,z),.010,n=5);k.boite('gris',x,H-1.58,z,.40,.11,1.6,.02);k.boite('tubec' if on else 'opale',x,H-1.645,z,.32,.02,1.5,0)
            if on: LUM.append(((x,H-1.78,z),210,(1,.80,.56)))
    # pignon sud : linteau, nom de la gare, horloge arrêtée
    k.boite('tole',xm,H+.35,Z1+.35,W+.4,1.5,.08,.01);k.boite('noir',xm,H+.30,Z1+.44,9.4,1.05,.10,.01);image(k,'ens-gare',(xm,H+.30,Z1+.50),(0,0,1),9.0,.95,eclat=.8,d=.006);LUM.append(((xm,H+.1,Z1+1.6),40,(1,.84,.62)))
    k.cyl('noir',(.75,6.2,-176.6),(.75,6.2,-176.3),.52,n=36);k.cyl('ivoire',(.75,6.2,-176.3),(.75,6.2,-176.28),.46,n=36);[k.boite('noir',.75+.38*np.sin(t),6.2+.38*np.cos(t),-176.27,.03,.09,.006,0,rz=-t) for t in np.arange(12)*.5236];k.boite('noir',.75+.09,6.2+.09,-176.265,.03,.26,.006,0,rz=-.8);k.boite('noir',.75-.16,6.2+.02,-176.262,.02,.36,.006,0,rz=1.45);k.cyl('noir',(.75,6.7,-176.45),(.75,H-1.0,-176.45),.02,n=8)
    k.chemin('grisc',(X0+.6,5.4,Z0+.4),(X0+.6,5.4,Z1-.4),.30,.06,cables=[('cable',.014),('noir',.018),('rouges',.012)]);k.tuyau('rouille',[(X1-.45,5.1,Z0+.4),(X1-.45,5.1,Z1-.4)],.06,10)
def train(k,rg):
    """train sanitaire 7 (pièce mobile « train ») : locomotive au nord, deux voitures à croix, wagon plat pour l'ambulance"""
    N='train';piece(k,['laque','laqueb','charp','acier','noir','caout','vitre','magenta','rouge','vertsoin','tubec','jauneu','gris','planche','rouillev','opale','blanc','ardo'] if 'ardo' in k.T else ['laque','laqueb','charp','acier','noir','caout','vitre','magenta','rouge','vertsoin','tubec','jauneu','gris','planche','rouillev','opale','blanc'],N);q=lambda m:m+'@'+N
    def bogie(z):
        for dz in(-.95,.95):
            for e in(-1,1): k.cyl(q('acier'),(VT+e*.70,.70,z+dz),(VT+e*.80,.70,z+dz),.44,n=30,ch=.02);k.cyl(q('acier'),(VT+e*.67,.70,z+dz),(VT+e*.70,.70,z+dz),.48,n=30);k.boite(q('charp'),VT+e*.98,.72,z+dz,.18,.26,.34,.03)
            k.cyl(q('acier'),(VT-.7,.70,z+dz),(VT+.7,.70,z+dz),.07,n=12)
        for e in(-1,1): k.boite(q('charp'),VT+e*.95,.80,z,.12,.22,2.7,.03);[k.cyl(q('gris'),(VT+e*.98,.86,z+u),(VT+e*.98,1.06,z+u),.09,n=14) for u in(-.25,.25)]
    def caisse(z0,z1,m,h0=1.10,h1=3.62,w=1.62):
        G=[]
        for z in(z0,z0+.08,z1-.08,z1): t=.96 if z in(z0,z1) else 1;G.append([(VT+x*w*t,y,z) for x,y in((-.96,h0),(-1,h0+.10),(-1,h1-.62),(-.93,h1-.24),(-.72,h1-.05),(-.40,h1),(.40,h1),(.72,h1-.05),(.93,h1-.24),(1,h1-.62),(1,h0+.10),(.96,h0))])
        coque(k,q(m),G,42)
    # wagon plat z −186,6 → −172,89 : plancher bois à 1,135
    k.boite(q('charp'),VT,.98,-179.75,3.05,.20,13.7,.02);[k.boite(q('planche'),VT,1.105,-172.98-.20*i,2.95,.06,.19,.004) for i in range(68)];[k.boite(q('jauneu'),VT+e*1.50,1.15,-179.75,.06,.10,13.7,.01) for e in(-1,1)];[k.boite(q('charp'),VT+e*1.54,1.02,float(z),.07,.34,.12,.01) for e in(-1,1) for z in np.arange(-186,-173,1.5)];bogie(-175.4);bogie(-184.2)
    [k.boite(q('caout'),VT+e*.86,1.22,z,.40,.16,.24,.03) for e in(-1,1) for z in(-176.75,-181.2)]                                                                    # cales
    for z in(-187.0,-198.6,-210.4): k.boite(q('noir'),VT,.86,z,.24,.20,.9,.03);[k.tuyau(q('noir'),[(VT+e*.35,.95,z-.4),(VT+e*.35,.60,z),(VT+e*.35,.95,z+.4)],.03,8,.1) for e in(-1,1)]
    # voitures sanitaires
    for z0,z1 in((-198.3,-187.35),(-210.1,-198.95)):
        caisse(z0,z1,'laqueb');c=(z0+z1)/2;bogie(z0+2.1);bogie(z1-2.1);k.boite(q('charp'),VT,.98,c,2.9,.22,z1-z0-.2,.02);[k.boite(q('charp'),VT+e*1.0,.66,c,.70,.50,2.6,.04) for e in(-1,1)];k.boite(q('noir'),VT,1.9,z1+.18,1.3,2.0,.40,.04)
        for e in(-1,1):
            X=VT+e*1.625;k.boite(q('magenta'),X,1.34,c,.012,.07,z1-z0-.3,0);k.boite(q('rouge'),X,3.06,c,.008,.10,z1-z0-.3,0)
            for u in np.arange(z0+1.1,z1-.8,1.62):
                if abs(u-c)<1.2: continue
                k.boite(q('noir'),X,2.36,float(u),.02,.82,1.16,.02,3);k.boite(q('vitre') if rg.random()<.4 else q('opale'),X+e*.008,2.36,float(u),.012,.72,1.06,.02,3);k.boite(q('tubec'),X+e*.015,2.55,float(u),.004,.20,1.0,0) if rg.random()<.45 else None
            k.boite(q('gris'),X+e*.015,2.02,c+.62,.03,1.86,1.12,.02);k.boite(q('noir'),X+e*.035,2.5,c+.62,.012,.60,.62,.01);k.cyl(q('acier'),(X+e*.06,1.5,c+.12),(X+e*.06,2.5,c+.12),.018,n=8);k.boite(q('vertsoin'),X+e*.02,2.36,c-.62,.012,.70,.22,0);[k.boite(q('vertsoin'),X+e*.02,2.36,c-.62+h_*.23,.012,.22,.24,0) for h_ in(-1,1)];[k.boite(q('acier'),X+e*.05,1.0-.28*j,c+.62,.30,.03,.90,.006) for j in range(2)]
        for u in np.arange(z0+1.6,z1-1,2.6): k.boite(q('gris'),VT,3.70,float(u),1.3,.18,1.2,.04);k.cyl(q('noir'),(VT,3.79,float(u)),(VT,3.81,float(u)),.38,n=22)
        [k.boite(q('tubec'),VT,1.7+.9,z1+.02,.5,.08,.02,0) for _ in(0,)]
    # locomotive
    z0,z1=-221.3,-210.8;caisse(z0+1.6,z1,'laque',1.10,3.40);G=[]
    for z,h,w in((z0+1.62,3.34,1.0),(z0+.9,3.16,.98),(z0+.35,2.62,.95),(z0,1.90,.90)): G.append([(VT+x*1.60*w,y,z) for x,y in((-.96,1.0),(-1,1.2),(-1,min(h-.5,1.9)),(-.90,h-.18),(-.6,h),(.6,h),(.90,h-.18),(1,min(h-.5,1.9)),(1,1.2),(.96,1.0))])
    coque(k,q('laque'),G,42);k.quad(q('vitre'),(VT-1.15,2.70,z0+.40),(VT-1.05,3.12,z0+.86),(VT+1.05,3.12,z0+.86),(VT+1.15,2.70,z0+.40));bogie(z0+2.4);bogie(z1-2.2);k.boite(q('charp'),VT,.92,(z0+z1)/2,2.9,.30,z1-z0-.4,.03);k.boite(q('noir'),VT,.62,(z0+z1)/2,2.4,.60,3.0,.06)
    for e in(-1,1): k.boite(q('tubec'),VT+e*.92,1.62,z0+.02,.34,.16,.06,.03);k.boite(q('rouge'),VT+e*1.622,2.6,(z0+z1)/2+.6,.010,.30,z1-z0-2.4,0);k.boite(q('magenta'),VT+e*1.625,1.34,(z0+z1)/2+.6,.012,.07,z1-z0-2.,0);[k.boite(q('noir'),VT+e*1.62,1.95,float(u),.02,.60,1.3,.01) for u in np.arange(z0+4.,z1-1,1.7)];[k.boite(q('gris'),VT+e*1.635,1.75+j*.10,float(u),.02,.03,1.24,0) for u in np.arange(z0+4.,z1-1,1.7) for j in range(5)]
    [k.cyl(q('noir'),(VT,3.42,z),(VT,3.56,z),.44,n=26) for z in(-217.,-214.4)];k.boite(q('gris'),VT,3.50,-212.2,1.8,.22,1.6,.04)
    LUM.append(((VT+2.4,2.4,-193.),30,(1,.74,.52)));LUM.append(((VT-2.4,2.4,-204.),30,(1,.74,.52)));LUM.append(((VT,1.5,-222.4),40,(1,.94,.84)))
def rampe(k):
    """rampe métallique d'embarquement (pièce « rampe », charnière à z −172,89)"""
    N='rampe';piece(k,['gris','jauneu','larm','charp'],N);q=lambda m:m+'@'+N;L=8.89;a=np.arctan2(1.119,L);n=30
    for i in range(n): t=(i+.5)/n;k.boite(q('larm'),VT,.016+1.119*t-.02,-164.-L*t,3.0,.03,L/n/np.cos(a)+.004,0,rx=a)
    for e in(-1,1): k.ipe(q('jauneu'),(VT+e*1.52,.05,-164.0),(VT+e*1.52,1.15,-172.89),.20,.08,.010);[k.boite(q('charp'),VT+e*1.2,(.016+1.119*t)/2-.05,-164.-L*t,.10,max(.02,1.119*t-.12),.10,.004) for t in(.35,.7,.96)]
    for i in range(14): t=(i+.5)/14;k.boite(q('jauneu'),VT,.016+1.119*t+.002,-164.-L*t,2.9,.012,.05,0,rx=a)
def cabine(k,rg):
    """cabine de régulation sur socle (6,22 ; −189,59) : baies au sud et à l'ouest, pupitre synoptique"""
    x0,x1,z0,z1=4.09,8.17,-192.6,-187.9;y=1.034;xm,zm=(x0+x1)/2,(z0+z1)/2;Hc=2.9
    k.boite('larm' if 0 else 'pvc',xm,y-.036,zm,x1-x0+.1,.072,z1-z0+.1,.004);k.boite('acier',3.93,y-.03,-190.24,.76,.05,1.88,.004)
    for z in(z0,z1): k.boite('ivoireu',xm,y+.45,z,x1-x0+.1,.90,.16,.01);k.boite('verref',xm,y+1.72,z,x1-x0-.1,1.62,.016,0);k.boite('ivoireu',xm,y+2.72,z,x1-x0+.1,.40,.16,.01);[k.boite('charp',float(x),y+1.72,z,.07,1.66,.12,.006) for x in np.linspace(x0,x1,4)]
    k.boite('ivoireu',x1,y+Hc/2,zm,.20,Hc,z1-z0,.01)
    for a,b in((z0,-191.24),(-189.24,z1)): c=(a+b)/2;k.boite('ivoireu',x0,y+.36,c,.14,.80,b-a,.01);k.boite('verref',x0,y+1.60,c,.016,1.66,b-a-.1,0);[k.boite('charp',x0,y+1.55,e,.12,1.9,.07,.006) for e in(a+.03,b-.03)]
    k.boite('ivoireu',x0,y+2.66,zm,.16,.50,z1-z0,.01);k.boite('charp',xm,y+Hc+.05,zm,x1-x0+.7,.12,z1-z0+.7,.02);k.boite('laquer',x0-.36,y+Hc+.02,zm,.03,.20,z1-z0+.7,.004);k.boite('noir',x0-.10,y+2.66,zm,.04,.34,2.0,.006);image(k,'p-regul',(x0-.125,y+2.66,zm),(-1,0,0),1.8,.30,d=.004,alpha=True)
    # pupitre synoptique contre le mur du fond (est)
    k.boite('laque',x1-.52,y+.42,zm,.80,.84,3.4,.03);k.boite('gris',x1-.56,y+.88,zm,.96,.05,3.5,.012,rz=-.12 if 0 else .12);[(k.boite('noir',x1-.22,y+1.40,zm+u,.05,.62,1.02,.012),image(k,i_,(x1-.25,y+1.40,zm+u),(-1,0,0),.94,.56,eclat=2.1,d=.006)) for u,i_ in((-1.1,'ecr-regul'),(0,'ecr-carte'),(1.1,'ecr-regul'))]
    for i in range(18): k.cyl(str(rg.choice(['vVert','ambre','ledr','noir','ivoire'])),(x1-.72+(i%3)*.10,y+.90,zm-1.4+(i//3)*.52),(x1-.72+(i%3)*.10,y+.935,zm-1.4+(i//3)*.52),.018,n=10)
    k.boite('jauneu',x1-.80,y+.93,zm+.62,.16,.03,.16,.004);k.cyl('gris',(x1-.80,y+.94,zm+.62),(x1-.84,y+1.14,zm+.62),.014,n=8);k.cyl('rouge',(x1-.84,y+1.14,zm+.62),(x1-.848,y+1.18,zm+.62),.028,n=14);LUM.append(((x1-1.0,y+1.5,zm),30,(.50,.86,1)))
    k.boite('gris',xm,y+Hc-.06,zm,.24,.06,1.3,.01);k.boite('tubec',xm,y+Hc-.10,zm,.16,.014,1.2,0);LUM.append(((xm,y+Hc-.24,zm),52,(1,.84,.62)));chaisebureau(R(k,x1-1.55,y,zm-1.35,-1.2),rg);k.boite('noyer',xm-.4,y+.4,z0+.42,1.5,.80,.44,.01);k.cyl('acier',(xm-.7,y+.80,z0+.42),(xm-.7,y+1.02,z0+.42),.075,n=20);k.cyl('ivoireu',(xm-.35,y+.80,z0+.38),(xm-.35,y+.89,z0+.38),.036,.04,n=14);k.boite('drapv' if 'drapv' in k.T else 'vertc',xm+.9,y+1.3,z0+.16,.5,.9,.10,.04,3)
def portiques(k):
    """deux portiques roulants à l'arrêt, palans"""
    for z in(-179.65,-204.33):
        for x in(-10.37,7.09): k.boite('charp',x,1.0,z,.92,.18,.86,.02);k.boite('jauneu',x,3.9,z,.36,5.7,.36,.02);[k.cyl('acier',(x+a*.34,1.06,z+b*.30),(x+a*.34,1.14,z+b*.30),.03,n=6) for a in(-1,1) for b in(-1,1)];[k.boite('noir',x,1.3+i*.34,z,.37,.16,.37,.0) for i in range(3)]
        k.boite('jauneu',-1.64,6.85,z,17.9,.52,.42,.02);[k.boite('charp',-1.64,6.55+u*.6,z,17.9,.05,.50,0) for u in(0,1)];x=-4.45 if z<-200 else 2.4;k.boite('charp',x,6.4,z,.9,.36,.7,.03);[k.cyl('noir',(x+e*.06,6.3,z),(x+e*.06,4.86,z),.008,n=5) for e in(-1,1)];k.boite('jauneu',x,4.74,z,.24,.28,.14,.03,2);k.tuyau('acier',[(x,4.6,z),(x,4.44,z),(x+.10,4.34,z),(x,4.24,z),(x-.10,4.34,z)],.022,10,.06)
        image(k,'mc3t',(-1.64,6.85,z+.215),(0,0,1),1.6,.40,d=.006,alpha=True)
def tunnel(k,rg):
    """portail nord : mur de tête, voûte de maçonnerie sur trois voies, feux, coffrets"""
    xm=(X0+X1)/2;zp=-224.2;W=X1-X0
    k.boite('dalle',xm,-.045,-221.4,W+.4,.05,5.6,0)
    for s,x in((-1,X0),(1,X1)): k.boite('betonf',x,3.2,-221.4,.40,6.4,5.8,.02);k.boite('betons',x,6.46,-221.4,.6,.16,5.8,.02)
    R0=9.4;yc=-3.6;n=30;a0=np.arcsin(-yc/R0);A=np.linspace(a0,np.pi-a0,n+1);P=[(xm-1.0+R0*np.cos(t),yc+R0*np.sin(t)) for t in A]
    for (xa,ya),(xb,yb) in zip(P,P[1:]):                                                 # voussoirs, mur de tête au-dessus, intrados
        d=np.array([xa+xb-2*(xm-1.0),ya+yb-2*yc]);d/=np.linalg.norm(d);m=np.array([(xa+xb)/2,(ya+yb)/2])+d*.30;k.boite('pierre',m[0],m[1],zp+.10,np.hypot(xb-xa,yb-ya)-.02,.58,.44,.02,rz=float(np.arctan2(yb-ya,xb-xa)))
        k.quad('briquea',(xb,yb,zp),(xa,ya,zp),(xa,8.6,zp),(xb,8.6,zp));k.quad('briquea',(xa,ya,zp),(xb,yb,zp),(xb,yb,-256.),(xa,ya,-256.)) ;k.quad('briquea',(xb,yb,zp),(xa,ya,zp),(xa,ya,-256.),(xb,yb,-256.))
    xl,xr=min(p[0] for p in P),max(p[0] for p in P)
    k.boite('briquea',(X0-.2+xl)/2,4.3,zp-.15,xl-X0+.2,8.6,.3,0);k.boite('briquea',(X1+.2+xr)/2,4.3,zp-.15,X1+.2-xr,8.6,.3,0);k.boite('betons',xm,8.66,zp+.06,W+1.,.20,.70,.02);k.boite('noir',xm-1,2.6,-255.9,18.,7.,.1,0)
    k.boite('noir',xm-1.0,6.9 if 0 else 7.3,zp+.14,7.6,.86,.08,.01);image(k,'ens-voie',(xm-1.0,7.3,zp+.19),(0,0,1),7.2,.80,eclat=.6,d=.006)
    for z in(-230.,-238.,-246.): k.boite('noir',xl+1.1,2.6,z,.12,.24,.5,.03);k.boite('tubec',xl+1.17,2.6,z,.02,.16,.4,0);LUM.append(((xl+1.7,2.6,z),44,(1,.74,.44)))
    for x,on in((-7.7,'ledr'),(-12.3 if 0 else -3.1,'vVert')): k.cyl('gris',(x,0,-222.6),(x,3.2,-222.6),.05,n=10);k.boite('noir',x,3.3,-222.6,.34,.86,.24,.03);[k.cyl('noir',(x,3.55-j*.26,-222.47),(x,3.55-j*.26,-222.36),.10,n=18,bouts=False) for j in range(3)];k.cyl(on,(x,(3.55 if on=='ledr' else 3.03),-222.47),(x,(3.55 if on=='ledr' else 3.03),-222.45),.08,n=18)
    for x,z in((-15.53,-223.4),(8.88,-223.6)): k.boite('vertl',x,.82,z,.70,1.64,.74,.03);k.boite('noir',x,.9,z+.375,.004,1.4,.004,0);image(k,'danger',(x,1.1,z+.38),(0,0,1),.26,.26,d=.004,alpha=True)
    k.boite('gris',9.33,.30,-220.8,.62,.60,1.36,.03)
def fret(k,rg):
    """ce que le Directoire chargeait : caisses, civières, brassards, wagons couverts, bancs d'attente"""
    y=Q
    def wag(z0,z1,v,m):
        c=(z0+z1)/2;k.boite(m,v,2.35,c,2.9,2.45,z1-z0,.04);[k.boite(m,v+e*1.47,2.35,float(u),.07,2.3,.10,.01) for e in(-1,1) for u in np.arange(z0+.3,z1,.85)];k.boite('charp',v,1.02,c,2.8,.22,z1-z0,.02);k.boite('tole',v,3.66,c,3.0,.18,z1-z0+.1,.06,3)
        for zz in(z0+1.6,z1-1.6):
            for dz in(-.8,.8): [k.cyl('acier',(v+e*.70,.70,zz+dz),(v+e*.80,.70,zz+dz),.44,n=26) for e in(-1,1)]
        for e in(-1,1): k.boite('charp',v+e*1.52,2.3,c,.05,2.2,2.2,.01);k.boite('acier',v+e*1.55,3.44,c+.8,.05,.06,4.2,.004);k.boite('laquer',v+e*1.55,2.6,c-3.0 if z1-z0>8 else c,.01,.30,1.6,0)
    wag(-184.6,-175.6,VE,'rouille');wag(-206.6,-196.2,VE,'vertl');wag(-217.6,-208.2,VO,'laque');wag(-206.2,-196.4,VO,'rouille');wag(-190.0,-179.8 if 0 else -181.6,VO,'vertl')
    # quai central : caisses basses (couverts), espacées pour circuler
    for x,z,w,d,h,a in((2.35,-178.1,1.1,2.1,.92,.04),(-.9,-183.6,1.2,.9,.9,.1),(2.3,-184.9,1.1,.9,1.2,-.05),(-.7,-197.6,1.6,1.0,1.0,.02),(2.2,-200.2,1.1,1.8,.95,.0),(-.6,-206.8,1.2,1.2,1.1,.06),(2.2,-211.6,1.2,1.0,.95,-.08)):
        palette_bois(k,x,y,z,a) if 0 else [k.boite('planche',x+e*w*.36,y+.06,z,.12,.12,d,.004,ry=a) for e in(-1,0,1)];k.boite('laque',x,y+.12+h/2,z,w,h,d,.03,ry=a);k.boite('laquer',x,y+.12+h*.72,z,w+.006,.08,d+.006,.0,ry=a);[k.boite('gris',x,y+.12+h*q,z,w+.02,.05,d+.02,.004,ry=a) for q in(.08,.94)]
    # rangée de civières et brassards numérotés, quai ouest
    for i,z in enumerate((-174.2,-177.0,-179.8,-186.2,-192.0,-200.6,-207.4)):
        def br(q):
            q.boite(str(['couv','grisl','drap'][i%3]),0,.42,0,.56,.08,1.9,.03,3);q.boite('drap',0,.48,-.7,.42,.09,.36,.04,3);[q.cyl('acier',(e*.28,.36,-.98),(e*.28,.36,.98),.018,n=8) for e in(-1,1)];[q.cyl('acier',(e*.26,.36,a_*.7),(e*.26,.0,a_*.55),.014,n=6) for e in(-1,1) for a_ in(-1,1)];q.boite('ivoire',.30,.40,.4,.01,.10,.16,0)
        tourne(k,br,-14.9+float(rg.normal(0,.1)),z,float(rg.normal(0,.08)),y)
    for z in(-175.,-181.,-203.,-211.):
        k.boite('boisf',9.7,y+.44,z,.46,.05,2.0,.012);k.boite('boisf',9.95,y+.80,z,.05,.40,2.0,.012);[k.boite('charp',9.7,y+.22,z+e*.8,.40,.42,.06,.01) for e in(-1,1)]
    for x,z,m in((10.4,-214.8,'bleu'),(10.4,-215.6,'rouille'),(-16.,-171.4,'vertc')): bidon(k,x,y,z,m)
    totem(k,-15.8,-194.6,np.pi/2,'convoi3',1.30,.66) if 0 else None
    for x,z,i_ in((X1-.06,-198.4,'recens'),(X1-.06,-199.2,'consigne2'),(X1-.06,-173.2,'disparus')): image(k,i_,(x,2.3,z),(-1,0,0),1.0 if i_=='disparus' else .62,.74 if i_=='disparus' else .88,d=.03) if __import__('os').path.exists(f'img/{i_}.png') else None
    for i in range(40): x=float(rg.choice([rg.uniform(-1.9,3.4),rg.uniform(-16,-13),rg.uniform(7,10.6)]));k.boite('papier',x,y+.004,float(rg.uniform(-217,-171)),float(rg.uniform(.1,.24)),.003,float(rg.uniform(.14,.30)),0,ry=float(rg.uniform(0,3)))
    [k.boite(str(rg.choice(['bord','bleu','boisf','roset'])),float(rg.uniform(-16,-13.4)),y+.18,float(rg.uniform(-216,-171)),.5,.36,.2,.03,ry=float(rg.uniform(0,3)),seg=3) for _ in range(9)]
    k.extincteur('rouge','noir',X1-.04,y+.75,-186.2,(-1,0,0));image(k,'g-ouson',(X0+.12,2.2 if 0 else .75,-190.),(1,0,0),2.0,.52,d=.012,alpha=True)
def contexte():
    k=Kit();palette(k);k.boite('dalle',-3.5,-.08,-146,52,.12,36,0);k.boite('betonm',0,11,-137.8,68,1.2,5.6,0);k.boite('betonm',0,12.8,-150.,68,1.4,6.,0);return fin(k)
def observateurs(): return [(x,1.4 if x in(-5.35,-10.4) else 2.66,z) for x in(-14.6,-10.4,-1.2,1.6,8.6) for z in(-172.5,-180.5,-188.,-195.5,-203.,-210.5,-217.)]+[(-2.7,1.7,-166.5),(-7.6,1.7,-168),(6,1.7,-166),(6.0,2.7,-190.4),(-2.7,1.7,-160),(0,1.7,-221.5),(-9,1.7,-221.5),(-5,2.,-234.),(3.,1.7,-181.)]
def lumieres(g): pose_lumieres(g,.10);lampes_zone(g,geometrie.lum)
