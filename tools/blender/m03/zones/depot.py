from zones.n3 import *
from zones.meubles import mou,R,chaisebureau,fiches,touret,clavier
# Dépôt 24 : rayonnages lourds du Directoire. Les cellules d'énergie attendent sur leur chariot, au fond.
CENTRE=(25.,2.6,-32.1);DMAX=36;SALE=1.15;MOUILLE=0.;EXPO=3.2;COUPE=1.;POSE=0
X0,X1,Z0,Z1,H=11.2,39.35,-37.86,-26.34,7.6
def geometrie():
    k=debut();rg=np.random.default_rng(350);y=TR
    k.boite('solp',(X0+X1)/2,y-.06,-32.1,X1-X0,.12,Z1-Z0,0);[k.boite('joint',float(x),y+.0012,-32.1,.012,.002,Z1-Z0,0) for x in np.arange(X0+4.2,X1,4.2)]
    [k.boite('jauneu',24.3,y+.002,z,24.8,.003,.10,0) for z in(-29.25,-34.95)];[k.boite('blanc',12.6+i*.52,y+.002,-32.1,.26,.003,2.4,0) for i in range(5)]
    # enveloppe : soubassement de béton, bardage, poteaux, fermes, lanterneaux
    for z,n in((Z0,1),(Z1,-1)): k.boite('betonf',(X0+X1)/2,y+.8,z-n*.14,X1-X0+.6,1.6,.28,.01);k.boite('tole',(X0+X1)/2,(y+1.6+H+.2)/2,z-n*.12,X1-X0+.6,H+.2-y-1.6,.10,0);[k.boite('charp',(X0+X1)/2,h,z-n*.03,X1-X0,.12,.10,.004) for h in(3.4,5.6)]
    k.boite('betonf',X1+.14,y+.8,-32.1,.28,1.6,Z1-Z0+.5,.01);k.boite('tole',X1+.12,(y+1.6+H+.2)/2,-32.1,.10,H+.2-y-1.6,Z1-Z0+.5,0)
    for z0,z1 in((Z0,-34.46),(-29.74,Z1)): k.boite('betonf',X0+.05,H/2,(z0+z1)/2,.10,H,z1-z0,0)
    k.boite('betonf',X0+.05,6.0,-32.1,.10,3.5,4.74,0);k.boite('gris',X0+.24,4.36,-32.1,.34,.44,4.9,.02);[k.boite('acier',X0+.16,2.1,z,.10,4.0,.12,.006) for z in(-34.42,-29.78)]
    for x in(12.1,17.1,22.3,27.55,32.8,38.16):
        for z in(Z0+.24,Z1-.24): k.ipe('charp',(x,y,z),(x,H-.5,z),.30,.24,.014,haut=(0,0,1));k.boite('charp',x,y+.02,z,.48,.04,.48,.004);[k.boite('jauneu' if i%2 else 'noir',x,y+.12+i*.2,z,.30,.2,.34,.004) for i in range(5)]
        k.boite('charp',x,H-.12,-32.1,.14,.16,Z1-Z0-.4,.006);k.boite('charp',x,H-.98,-32.1,.12,.12,Z1-Z0-.4,.006)
        for i in range(8): a=Z0+.3+i*1.365;k.cyl('charp',(x,H-.98,a),(x,H-.12,a+.68),.032,n=6);k.cyl('charp',(x,H-.12,a+.68),(x,H-.98,a+1.365),.032,n=6)
    for z in np.arange(Z0+.7,Z1,1.45): k.boite('charp',(X0+X1)/2,H,float(z),X1-X0,.12,.08,0)
    for z0,z1 in((Z0,-34.4),(-32.9,-31.3),(-29.8,Z1)): k.boite('tole',(X0+X1)/2,H+.10,(z0+z1)/2,X1-X0,.05,z1-z0,0)
    for z in(-33.65,-30.55): k.boite('verres',(X0+X1)/2,H+.13,z,X1-X0,.02,1.5,0)
    k.boite('betonf',(X0+X1)/2,H+.5,-32.1,X1-X0+.4,.06,Z1-Z0+.4,0)
    racks(k,rg);cellules(k);expe(k,rg);chariotelev(k,29.8,-31.2,2.65,rg)
    for x,z,on in((15.4,-32.1,1),(20.6,-32.1,0),(25.8,-32.1,0),(31.,-32.1,0),(36.6,-32.1,0)):   # la réserve est sans courant : seul le quai est éclairé
        k.cyl('noir',(x,H-.98,z),(x,H-1.5,z),.010,n=5);k.boite('gris',x,H-1.52,z,1.5,.10,.36,.02);k.boite('tubec' if on else 'opale',x,H-1.58,z,1.4,.02,.28,0)
        if on: LUM.append(((x,H-1.7,z),330 if x<30 else 260,(1,.82,.60)))
    # blocs de secours sur batterie : ils tiennent quand le courant est coupé
    k.mat('blocsec','8affc0','lueur',em=9.)
    for p,n in(((X1-.06,3.3,-32.1),(-1,0,0)),((27.2,3.0,Z1-.10),(0,0,-1)),((X0+.16,4.95,-32.1),(1,0,0))): a_=np.arctan2(n[0],n[2]);k.boite('ivoire',*p,.36,.16,.07,.012,ry=a_);k.boite('blocsec',p[0]+n[0]*.04,p[1],p[2]+n[2]*.04,.30,.10,.012,0,ry=a_);LUM.append(((p[0]+n[0]*.3,p[1]-.05,p[2]+n[2]*.3),16,(.45,1,.70)))
    # caisse éventrée, bâche, gravats d'un impact au nord
    k.cyl('noir',(24.2,5.1,Z0-.02),(24.2,5.1,Z0+.01),.42,n=11);[k.tri('tole',[[(24.2+.40*np.cos(a),5.1+.40*np.sin(a),Z0+.012),(24.2+.40*np.cos(a+.5),5.1+.40*np.sin(a+.5),Z0+.012),(24.2+.62*np.cos(a+.25),5.1+.62*np.sin(a+.25),Z0+.18)]]) for a in np.arange(0,6.2,.62)]
    for x,z in((22.6,-34.0),(18.2,-30.2)): eclats(k,'planche',x,z,.8,.6,14,rg,y,(.04,.16))
    for i in range(16): k.boite('papier',float(rg.uniform(12.4,38.4)),y+.004,float(rg.uniform(-34.8,-29.4)),.21,.003,.297,0,ry=float(rg.uniform(0,3)))
    k.extincteur('rouge','noir',X0+.13,y+.75,-28.8,(1,0,0));image(k,'g-ouson',(X0+.115,2.0,-36.2),(1,0,0),2.4,.62,d=.01,alpha=True)
    geometrie.lum=list(LUM);return fin(k)
def racks(k,rg):
    """palettiers : montants perforés, lisses orange, caillebotis, caisses, fûts et bacs"""
    y=TR
    for zc,s in((-27.58,1),(-36.62,-1)):
        X=(14.95,18.75,22.57,26.39,30.21,33.70)
        for x in X:
            for z in(zc-.64,zc+.64): k.boite('bleu',x,y+2.65,z,.09,5.3,.07,.006);k.boite('acier',x,y+.012,z,.18,.024,.14,.002);[k.boite('noir',x+.047,y+.3+i*.30,z,.003,.05,.02,0) for i in range(17)]
            for i in range(4): k.cyl('bleu',(x,y+.3+i*1.25,zc-.62),(x,y+1.4+i*1.25,zc+.62),.018,n=6)
        for x0,x1 in zip(X,X[1:]):
            for h in(.56,2.15,3.75):
                [k.boite('orange',(x0+x1)/2,y+h-.05,z,x1-x0-.09,.13,.05,.006) for z in(zc-.62,zc+.62)];k.boite('larm',(x0+x1)/2,y+h+.028,zc,x1-x0-.10,.012,1.20,0)
                for j in(0,1):
                    x=x0+(x1-x0)*(.27+.46*j);t=rg.random();b=y+h+.036;w=float(rg.uniform(.96,1.12))
                    if t<.13: continue
                    [k.boite('planche',x,b+.05,zc+e*.38,w,.10,.10,.003) for e in(-1,0,1)];k.boite('planche',x,b+.112,zc,w,.024,.96,.003);b+=.124
                    if t<.45: caisse_(k,x,b,zc,w-.06,float(rg.choice([.55,.72])),.84,rg)
                    elif t<.62: [k.cyl(str(rg.choice(['bleul','vertl','rouille','grisl'])),(x+a*.24,b,zc+c*.22),(x+a*.24,b+.66,zc+c*.22),.205,n=18,ch=.015) for a in(-1,1) for c in(-1,1)]
                    elif t<.84: [k.boite(str(rg.choice(['kraft','kraft','cartonf' if 'cartonf' in k.T else 'kraft'])),x+(a-.5)*w*.47,b+.16+c*.31,zc+(d-.5)*.44,w*.46,.30,.42,.005,ry=float(rg.normal(0,.03))) for a in(0,1) for c in range(int(rg.integers(1,3))) for d in(0,1)]
                    else: k.boite('laque',x,b+.30,zc,w-.1,.60,.80,.03);k.boite('laquer',x,b+.44,zc-s*.402 if 0 else zc+(-.402 if s>0 else .402),w-.12,.08,.008,0)
                k.boite('ivoire',(x0+x1)/2,y+h-.05,zc-s*.648,.30,.09,.004,0)
        [k.boite('jauneu',x,y+.22,zc-s*.80,.14,.44,.12,.02) for x in(X[0],X[-1])]
def caisse_(k,x,b,z,w,h,d,rg):
    """caisse de bois cerclée : planches jointives, cadres, pochoir"""
    n=5
    for i in range(n): hh=h/n;m='planche' if (i+int(x*7))%3 else 'planches';k.boite(m,x,b+hh*(i+.5),z,w-.03,hh-.008,d-.03,.004)
    for e in(-1,1):
        for f in(-1,1): k.boite('planches',x+e*(w/2-.03),b+h/2,z+f*(d/2-.012),.07,h,.03,.004)
        [k.boite('planches',x,b+q,z+e*(d/2-.010),w-.02,.07,.028,.004) for q in(.035,h-.035)]
    k.boite('planches',x,b+h+.012,z,w,.024,d,.004)
def cellules(k):
    """chariot des cellules d'énergie (pièce mobile « cellules ») (34,15 ; −35,23)"""
    y=TR;x,z=35.28,-35.23
    k.boite('gris',x,y+.34,z,1.75,.06,1.26,.012);[k.cyl('charp',(x-.86,y+.36,z+e*.52),(x-.86,y+1.05,z+e*.52),.022,n=10) for e in(-1,1)];k.cyl('charp',(x-.86,y+1.05,z-.52),(x-.86,y+1.05,z+.52),.022,n=10)
    for a in(-.62,.62):
        for c in(-.46,.46): k.cyl('caout',(x+a,y+.11,z+c-.03),(x+a,y+.11,z+c+.03),.11,n=20,ch=.01);k.boite('charp',x+a,y+.24,z+c,.10,.18,.09,.006)
    N='cellules';piece(k,['laque','noir','acier','jauneu','neonb','caout'],N);q=lambda m:m+'@'+N
    k.mt[k.T['neonb@cellules']]['c']=(np.array(k.mt[k.T['neonb@cellules']]['c'])*.45).tolist()
    for a in(-.41,.41):
        for c in(-.32,.32):
            X,Z=x+a,z+c;k.cyl(q('caout'),(X,y+.37,Z),(X,y+.43,Z),.21,n=26);k.cyl(q('laque'),(X,y+.43,Z),(X,y+.60,Z),.20,.215,n=8);k.cyl(q('neonb'),(X,y+.60,Z),(X,y+.92,Z),.150,n=24);[k.boite(q('acier'),X+.185*np.cos(t),y+.76,Z+.185*np.sin(t),.035,.34,.035,.006,ry=-t) for t in np.arange(4)*1.571+.785];k.cyl(q('laque'),(X,y+.92,Z),(X,y+1.06,Z),.215,.19,n=8);k.boite(q('jauneu'),X,y+.98,Z+.205,.10,.05,.008,0);k.tuyau(q('noir'),[(X-.09,y+1.06,Z),(X-.09,y+1.15,Z),(X+.09,y+1.15,Z),(X+.09,y+1.06,Z)],.014,8,.03)
    LUM.append(((x-.4,y+1.0,z+.95),26,(.40,.76,1)));k.boite('jauneu',x,y+.002,z,2.3,.003,1.8,0) if 0 else [k.boite('jauneu',x+e*1.15,y+.002,z,.08,.003,1.9,0) for e in(-1,1)];image(k,'danger',(x-.6,1.72,Z0+.02),(0,0,1),.5,.5,d=.006,alpha=True)
def expe(k,rg):
    """bureau d'expédition : le bon de commande des 41, tampon, balance, cloison grillagée"""
    y=TR;x,z=36.05,-27.67
    k.boite('noyer',x,y+.72,z,1.62,.05,.92,.01,2);[k.boite('charp',x+a*.74,y+.35,z+b*.38,.05,.70,.05,.004) for a in(-1,1) for b in(-1,1)];k.boite('gris',x+.52,y+.42,z,.46,.52,.72,.01)
    k.boite('noir',x-.30,y+1.05,z+.22,.60,.40,.05,.012);image(k,'ecr-manifeste',(x-.30,y+1.05,z+.19),(0,0,-1),.54,.34,eclat=2.,d=.008);k.cyl('gris',(x-.30,y+.75,z+.24),(x-.30,y+.88,z+.24),.03,n=8);LUM.append(((x-.3,y+1.1,z-.3),9,(.50,.86,1)))
    for i in range(5): k.boite('papier',x+.30+i*.004,y+.752+i*.004,z-.14+i*.006,.21,.003,.297,0,ry=.1*i)
    k.boite('rouge',x+.62,y+.78,z-.22,.05,.06,.05,.008);k.cyl('ivoireu',(x-.62,y+.745,z-.2),(x-.62,y+.84,z-.2),.038,.042,n=14);chaisebureau(R(k,x-.1,y,z-1.05,.2),rg)
    fiches(R(k,38.7,y,-27.0,np.pi),.80,.50,1.30,rg);k.boite('boisf',37.4,2.0,Z1-.03,1.2,.8,.03,.004);[k.boite('papier',37.0+(i%4)*.26,2.2-(i//4)*.36,Z1-.05,.20,.28,.004,0,rz=float(rg.normal(0,.05))) for i in range(8)]
    k.tuyau('gris',[(x,H-1,z),(x,2.6,z)],.01,5);k.cyl('vertc',(x,2.6,z),(x,2.38,z),.07,.24,n=22,bouts=False);k.cyl('chaud',(x,2.46,z),(x,2.42,z),.10,n=16);LUM.append(((x,2.36,z),34,(1,.80,.54)))
def chariotelev(k,x,z,a,rg):
    """chariot élévateur frontal, fourches au sol"""
    def f(q):
        q.boite('jauneu',-.30,.62,0,1.5,.62,1.0,.08,3);q.boite('jauneu',-.95,.78,0,.42,.80,.98,.12,3);q.boite('noir',-.30,1.0,0,.55,.16,.50,.05,3);q.boite('noir',-.58,1.30,0,.12,.50,.48,.05,3,rz=.12)
        for u,r in((.55,.30),(-.85,.24)): [q.cyl('caout',(u,r,e*.40),(u,r,e*.56),r,n=26,ch=.02) for e in(-1,1)];[q.cyl('gris',(u,r,e*.56),(u,r,e*.57),r*.5,n=18) for e in(-1,1)]
        for e in(-1,1): q.boite('charp',.78,1.25,e*.30,.10,2.4,.09,.006);q.boite('acier',1.30,.06,e*.24,1.10,.045,.12,.006);q.boite('acier',.80,.36,e*.24,.05,.64,.12,.006);q.boite('noir',-.72,1.72,e*.44,.06,.90,.05,.006,rz=.1);q.boite('noir',.40,1.66,e*.44,.06,1.06,.05,.006,rz=.18)
        q.boite('noir',-.16,2.18,0,1.1,.05,.96,.02);[q.boite('charp',.78,h,0,.06,.10,.60,.006) for h in(.5,1.4,2.4)];q.boite('charp',.86,.64,0,.05,.10,.86,.006);q.tuyau('noir',[(.10,1.0,0),(.02,1.24,0)],.02,8);q.cyl('noir',(.02,1.25,0),(-.01,1.28,0),.16,n=22);q.boite('laquer',-1.17,.80,0,.012,.10,.90,0)
    tourne(k,f,x,z,a,TR)
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.06,-32,16,.12,24,0);k.boite('dallet',9.5,.06,-32,3,.14,24,0);k.boite('briquea',-14,8,-32,6,16,24,0);return fin(k)
def observateurs(): return [(x,1.7,z) for x in(12.8,16.,19.5,23.,26.5,30.,33.5,36.8) for z in(-34.3,-32.1,-29.8)]+[(8,1.7,-32.1),(4,1.7,-32.1),(37.,1.7,-36.5),(36.,1.7,-28.9)]
def lumieres(g): pose_lumieres(g,.10);g['surface']((10.8,2.8,-32.1),(16,0,-32.1),16,(1,.72,.45),4.6,3.4);lampes_zone(g,geometrie.lum)
