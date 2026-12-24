from zones.facades import *
# Rue des Bas-Niveaux, partie sud : escaliers, passerelle à +12 m et mur du Transit
CENTRE=(0,5,-18);DMAX=80;SALE=1.15;MOUILLE=.92;EXPO=5.4;COUPE=1.1
AJOUT=[('granit',(-12.2,-.05,-60.74,12.2,.003,-60.58)),('noir',(-1.502,-.05,-60.7,-1.476,-.013,8.0)),('noir',(1.476,-.05,-60.7,1.502,-.013,8.0))]   # sol manquant entre deux secteurs, posé à l'emballage
DROITE=dict(x=7.45,a=9.,b=-15.95,haut=True);GAUCHE=dict(x=-7.45,a=-20.05,b=-46.55,haut=False)
def hauteur(f,z):
    run=(f['a']-f['b']-2*.94)/3;t=f['a']-z;q=lambda u:max(0.,min(4.,4*u/run));h=q(t)+q(t-run-.94)+q(t-2*(run+.94));return h if f['haut'] else 12-h
def garde(k,P,pas=1.45,h=1.06,plinthe=True):
    """garde-corps : lisse, sous-lisses, montants, plinthe, le long d'une ligne brisée de points au sol"""
    k.tuyau('fonte',[(x,y+h,z) for x,y,z in P],.026,8,.10)
    for q in(.36,.70): k.tuyau('fonte',[(x,y+q,z) for x,y,z in P],.013,6,.06)
    for a,b in zip(P[:-1],P[1:]):
        a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);n=max(1,int(round(L/pas)))
        for i in range(n+1): p=a+(b-a)*i/n;k.boite('fonte',p[0],p[1]+h/2,p[2],.045,h,.045,.004)
        if plinthe: k.profil('fonte',[(-.006,.02),(.006,.02),(.006,.16),(-.006,.16)],tuple(a),tuple(b))
def escalier(k,f,rg):
    x,run=f['x'],(f['a']-f['b']-1.88)/3;s=1 if f['haut'] else -1;N_=24;L=1.30
    for v in range(3):
        z0=f['a']-v*(run+.94);z1=z0-run;y0=hauteur(f,z0);y1=hauteur(f,z1)
        for i in range(N_):
            zc=z0-(i+.5)*run/N_;y=y0+(y1-y0)*((i+1)/N_ if s>0 else i/N_)
            k.boite('larm',x,y-.018,zc,2*L-.08,.036,run/N_+.05,.004);k.boite('jauneu',x,y+.002,zc+s*(run/N_/2),2*L-.12,.006,.04,0);k.boite('fonte',x,y-.055,zc+s*(run/N_/2+.012),2*L-.08,.05,.012,0)
        for e in(-L-.02,L+.02):
            k.profil('fonte',[(-.035,-.34),(.035,-.34),(.035,.03),(-.035,.03)],(x+e,y0,z0),(x+e,y1,z1))
            for q in(.03,-.34): k.profil('fonte',[(-.06,q-.012),(.06,q-.012),(.06,q+.012),(-.06,q+.012)],(x+e,y0,z0),(x+e,y1,z1))
        for t in(.25,.5,.75): z,y=z0+(z1-z0)*t,y0+(y1-y0)*t;k.boite('fonte',x,y-.30,z,2*L,.06,.06,.006)
        if v<2:
            zp=z1-.47;k.boite('larm',x,y1-.02,zp,2*L,.04,.98,.004);[k.boite('fonte',x+e,y1-.17,zp,.08,.30,.98,.006) for e in(-L-.02,L+.02)];[k.boite('fonte',x,y1-.17,zp+q,2*L,.26,.08,.006) for q in(-.44,.44)];k.boite('jauneu',x,y1+.002,zp+.44,2*L-.1,.004,.06,0)
    Z=[f['a']];[Z.extend([Z[-1]-run,Z[-1]-run-.94]) for _ in range(2)];Z.append(f['b'])
    for e in(-L-.02,L+.02): garde(k,[(x+e,hauteur(f,z),z) for z in Z])
def pilier(k,x,z,h,rg):
    """tour d'appui : quatre cornières, croisillons, massif de béton"""
    k.boite('betonm',x,.25,z,1.0,.62,1.0,.05);k.boite('jauneu',x,.50,z,1.006,.10,1.006,.05)
    q=.30
    for a in(-q,q):
        for b in(-q,q): k.boite('fonte',x+a,h/2+.28,z+b,.10,h-.56,.10,.01);k.boite('gris',x+a,.57,z+b,.2,.03,.2,.005)
    n=max(2,int(h/1.25));y=np.linspace(.62,h-.2,n+1)
    for i in range(n):
        for a in(-q,q): k.cyl('fonte',(x+a,y[i],z-q),(x+a,y[i+1],z+q),.024,n=6);k.cyl('fonte',(x-q,y[i],z+a),(x+q,y[i+1],z+a),.024,n=6)
        for a in(-q,q): k.boite('fonte',x+a,y[i],z,.05,.05,2*q,.004);k.boite('fonte',x,y[i],z+a,2*q,.05,.05,.004)
    k.boite('fonte',x,h-.10,z,2.7,.18,.34,.01)
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(93);LUM.clear()
    sol(k,-60.62,8,rg)
    passage(k,-4.5)
    for x,z in((-8.2,4),(8.2,-8),(-8.2,-26),(8.2,-36)): avaloir(k,x,z)
    for x,z in((3.1,1),(-3.6,-16.5),(2.9,-29)): plaque(k,x,z)
    V=lambda n=None,e=None:('vitrine',n,e);R=lambda n=None,e=None:('rideau',n,e);D=('porte',None,None);M=('mur',None,None)
    # ouest
    immeuble(k,-1,-3.0,8,'sombre',5,[R('x'),D,V('TABAC','neonr')],rg,vert=None)
    immeuble(k,-1,-17.6,-3.0,'vert',4,[R('x'),('bar','MÉTRO','neonc'),D,R('x')],rg,vert=('SAUNA','neonv',1.0))
    immeuble(k,-1,-30.4,-17.6,'brique',6,[D,R('x'),('laverie','PRESSING','neonc')],rg)
    immeuble(k,-1,-42.2,-30.4,'beton',5,[R('x'),M,D],rg,vert=('OUVERT','neona',2.0))
    # est
    immeuble(k,1,-5.4,8,'rose',5,[D,R('x'),('pharma','OPTIQUE','neonj')],rg)
    immeuble(k,1,-18.8,-5.4,'brique',4,[V('KARAOKÉ','neonr'),D,R('x'),R('x')],rg,vert=('BAINS','neonc',2.0))
    immeuble(k,1,-30.6,-18.8,'bleu',5,[R('x'),V('TISSUS','neona'),D],rg)
    immeuble(k,1,-42.2,-30.6,'sombre',5,[D,('bar','LE QUAI','neonv'),R('x')],rg,vert=('HÔTEL','neonr',2.0))
    # ---- passerelle et escaliers
    escalier(k,DROITE,rg);escalier(k,GAUCHE,rg)
    k.boite('larm',0,11.975,-18.0,17.5,.05,4.1,.004)
    for x in np.arange(-8.2,8.3,1.02): k.boite('fonte',float(x),11.83,-18.0,.08,.22,4.0,.006)
    for z in(-19.98,-16.02):
        k.boite('fonte',0,11.86,z,17.6,.34,.10,.008);k.boite('fonte',0,10.62,z,17.6,.14,.14,.008)
        X=np.linspace(-8.6,8.6,13)
        for i in range(12): k.boite('fonte',float(X[i]),11.2,z,.08,1.1,.08,.004);k.cyl('fonte',(X[i],10.66 if i%2 else 11.72,z),(X[i+1],11.72 if i%2 else 10.66,z),.036,n=7);k.boite('gris',float(X[i]),11.72,z,.22,.2,.12,.004)
        k.boite('fonte',8.6,11.2,z,.08,1.1,.08,.004)
    for x in np.linspace(-8.6,8.6,7): k.boite('fonte',float(x),10.62,-18,.08,.08,3.9,.004)
    for i in range(6): a,b=np.linspace(-8.6,8.6,7)[i:i+2];k.cyl('fonte',(a,10.62,-19.9),(b,10.62,-16.1),.022,n=6);k.cyl('fonte',(b,10.62,-19.9),(a,10.62,-16.1),.022,n=6)
    garde(k,[(6.10,12,-15.98),(-8.72,12,-15.98),(-8.72,12,-20.02)]);garde(k,[(-6.10,12,-20.02),(8.72,12,-20.02),(8.72,12,-15.98)])
    for x,z,h in((-7.45,5.2,11.95),(7.45,-10.3,9.15),(-7.45,-29.36,7.1),(-7.45,-39.25,2.9)): pass
    pilier(k,-7.45,5.2,10.5,rg);k.boite('fonte',-7.45,10.55,-5.4,.30,.34,21.4,.01);k.boite('fonte',-7.45,10.55,5.2,2.7,.34,.34,.01)          # console de la passerelle, reprise par la poutre longitudinale
    pilier(k,7.45,-10.3,hauteur(DROITE,-10.3)-.42,rg);pilier(k,-7.45,-29.36,hauteur(GAUCHE,-29.36)-.42,rg);pilier(k,-7.45,-39.25,hauteur(GAUCHE,-39.25)-.42,rg)
    # attaches contre les façades
    for s in(-1,1):
        for z in(-19.6,-16.4): k.boite('fonte',s*11.3,11.5,z,5.3,.22,.18,.008);k.boite('gris',s*13.92,11.4,z,.10,.7,.5,.01);k.cyl('fonte',(s*13.9,9.6,z),(s*9.6,11.4,z),.05,n=8)
    # armoire de relais sur la passerelle (les voyants d'état restent au jeu)
    k.boite('gris',0,12.42,-19.66,.98,.84,.50,.02);k.boite('grisc',0,12.90,-19.62,1.04,.06,.60,.012);k.boite('noir',-.18,12.93,-19.50,.42,.012,.26,.002);k.boite('jauneu',0,12.2,-19.405,.9,.05,.006,0)
    for x in(-.3,.3): [k.boite('noir',x,12.32+i*.05,-19.404,.28,.018,.006,0) for i in range(6)]
    # bandeaux lumineux sous la main courante et réglettes en sous-face
    for x in(-6.2,-2.1,2.1,6.2):
        k.boite('gris',x,10.50,-18,.14,.10,1.5,.008);[k.cyl('gris',(x,10.54,z),(x,11.96,z),.010,n=8) for z in(-18.6,-17.4)];k.boite('tube',x,10.44,-18,.09,.02,1.4,.004);LUM.append(((x,10.3,-18),46,(.80,.90,1)))
    for f in(DROITE,GAUCHE):
        for z in np.linspace(f['a']-2.4,f['b']+2.2,5): s=np.sign(f['x']);X=f['x']-s*1.28;Y=hauteur(f,float(z));k.boite('guirl',X,Y+.92,float(z),.03,.05,.34,.004);LUM.append(((X-s*0,Y+.86,float(z)),9,(1,.70,.40)))
    # caténaire de l'ancien tramway et enseigne suspendue
    for z in(2.0,-9.0,-25.0,-37.0): cable(k,(-14.3,8.6,z),(14.3,8.6,z),.35,.012);y=7.95-.4*(8-z)/50*(1-(8-z)/50);k.cyl('gris',(0,8.27,z),(0,y,z),.02,n=6);k.cyl('gris',(-.75,y,z),(.75,y,z),.014,n=6)
    for x in(-.72,.72): cable(k,(x,7.95,8),(x,7.95,-42),.10,.009)
    k.boite('laque',0,9.2,-15.86,6.2,1.1,.14,.02);neon(k,'neonc','TRANSIT',(0,9.2,-15.76),(0,0,1),.80,.022,pose=.07);cadreneon(k,'neonb',(0,9.2,-15.72),(0,0,1),5.9,.95,.012);[k.cyl('zinc',(x,9.2+e,-15.80),(x,9.2+e,-15.72),.008,n=5,bouts=False) for x in(-2.6,0,2.6) for e in(-.475,.475)];[k.cyl('gris',(x,9.7,-15.88),(x,10.6,-16.0),.03,n=8) for x in(-2.4,2.4)];LUM.append(((0,9.0,-14.9),120,COUL['neonc']))
    # ---- mur du Transit : panneaux de béton banché ouverts sur 20 m, lisse barbelée, marquages du Directoire
    for s in(-1,1):
        a,b=(10.0,13.95);k.boite('betonm',s*(a+b)/2,2.9,-42.48,b-a,5.8,.48,.02);k.boite('betonf',s*(a+b)/2,5.88,-42.48,b-a+.1,.16,.62,.02);k.boite('betonf',s*a,2.95,-42.48,.30,5.9,.62,.02);[k.boite('jauneu' if i%2 else 'noir',s*a,.3+i*.24,-42.48,.31,.24,.63,0) for i in range(6)]
        for i in range(9): x=s*(a+.3+i*.44);k.cyl('gris',(x,5.95,-42.48),(x,6.45,-42.36),.014,n=6)
        for q in(6.1,6.26,6.42): k.cyl('gris',(s*a,q,-42.48+.24*(q-5.95)),(s*b,q,-42.48+.24*(q-5.95)),.007,n=5)
        image(k,'transitz',(s*12.0,3.4,-42.22),(0,0,1),2.9,1.3,alpha=True,d=.01)
        k.boite('gris',s*10.35,4.6,-42.12,.3,.2,.3,.01);k.boite('tube',s*10.35,4.49,-42.08,.2,.02,.22,.004);LUM.append(((s*10.35,4.35,-41.95),70,(.82,.92,1)))
    k.boite('jauneu',0,.004,-42.48,20,.004,.18,0)
    # ---- avant-cour du Transit : murs latéraux et mur de la gare (percé en x = −5)
    for s in(-1,1):
        k.boite('betonm',s*14.05,3.9,-51.7,.34,7.8,18.2,0);k.boite('betonf',s*13.98,7.86,-51.7,.62,.18,18.2,.02)
        for z in np.arange(-59.4,-43,3.2): k.boite('betonf',s*13.80,3.9,float(z),.26,7.8,.42,.02);k.boite('grisc',s*13.86,1.5,float(z)+1.6,.06,.06,2.6,.01)
        for z in(-46.4,-52.8): k.boite('gris',s*13.72,4.9,z,.18,.22,1.3,.02);k.boite('tube',s*13.62,4.8,z,.05,.10,1.2,.006);LUM.append(((s*13.3,4.7,z),70,(.82,.92,1)))
        image(k,'recensl',(s*13.86,2.5,-49.6),(-s,0,0),3.0,1.4,d=.01)
    mur(k,'betonm',(-13.9,-61.0),(13.9,-61.0),0,7.9,.40,[(6.78,11.02,0,4.02)]);k.boite('betonf',0,8.0,-60.9,28,.22,.7,.02)
    for x in(-13.2,-10.6,-8.0,-1.9,.8,3.5,6.2,8.9,11.6,13.4): k.boite('betonf',x,3.95,-60.72,.42,7.9,.24,.02)
    k.boite('ordre' if 'ordre' in k.mt else 'laque',-5,4.9,-60.66,6.6,1.15,.16,.02);neon(k,'neonb','GARE DE TRANSIT',(-5,4.95,-60.56),(0,0,1),.46,.014,pose=.05);k.boite('tuber' if 0 else 'neonx',-5,4.36,-60.57,6.3,.04,.03,.004);LUM.append(((-5,4.7,-59.7),70,(1,.92,.90)));LUM.append(((-5,4.1,-59.9),40,COUL['neonx']))
    for x in(-7.4,-2.6): k.boite('gris',x,3.35,-60.60,.22,.34,.24,.02);k.boite('noir',x,2.0,-60.72,.30,4.0,.12,.01);[k.boite('jauneu',x,.25+i*.5,-60.655,.30,.22,.012,0) for i in range(4)]
    # auvent de la porte
    k.boite('fonte',-5,4.16,-60.1,5.0,.10,1.5,.01);[k.cyl('fonte',(x,5.4,-60.78),(x,4.2,-59.5),.025,n=8) for x in(-7.2,-2.8)];k.boite('tube',-5,4.10,-60.0,4.0,.02,.12,.004);LUM.append(((-5,3.95,-59.9),110,(.86,.93,1)))
    # banc de condensateurs (pupitre du Transit) et abris de béton
    k.boite('gris',-7.90,.55,-60.70,.62,1.1,.22,.02);k.boite('grisc',-7.90,1.24,-60.62,.70,.40,.30,.02);[k.boite('noir',-7.9,.2+i*.06,-60.585,.5,.02,.006,0) for i in range(6)];k.tuyau('gris',[(-7.9,1.4,-60.74),(-7.9,3.6,-60.74),(-7.4,3.6,-60.74)],.025,8)
    for x,z,hx,hz in((9.63,-54.1,1.1,2.1),(-10.28,-50.75,1.15,2.55)):
        k.boite('betonm',x,.62,z,2*hx,1.24,2*hz,.06);k.boite('betonf',x,1.27,z,2*hx+.06,.08,2*hz+.06,.02);[k.boite('jauneu',x+e*(hx+.002),.95,z,.006,.14,2*hz-.2,0) for e in(-1,1)]
        k.boite('gris',x,1.42,z-hz*.4,1.3,.24,1.4,.03);k.boite('rouges',x,1.44,z+hz*.45,.9,.28,.8,.03);k.cyl('gris',(x,1.5,z-hz*.4),(x,1.9,z-hz*.4),.05,n=10)
    k.boite('ivoireu',0,.004,-52.2,.14,.004,10,0);image(k,'transitsol',(1.9,.008,-49.5),(0,1,0),3.0,1.3,alpha=True,d=.002) if 0 else None
    # ---- abris de la rue (mêmes emprises)
    benne(k,3.80,6.0,.0,'gris',rg);pilecaisses(k,-5.65,-11.2,rg);jersey(k,4.5,-21.5,.0);distributeur(k,-3.9,-34.2,.0)
    for x,z,s in((-9.4,5.4,-1),(9.4,5.4,1),(-9.4,-12.1,-1),(9.4,-12.1,1),(-9.4,-28.3,-1),(9.4,-28.3,1)):
        on=(x,z)not in((9.4,5.4),(-9.4,-28.3));p=lampadaire(k,x,z,s,on)
        if p: LUM.append((p,120,(1,.60,.24),'s'))
    banderole(k,-13.86,1.8,11.8,1.6,4.6,'dirban',-1);banderole(k,13.86,-24.2,12.0,1.6,4.6,'dirban',1);banderole(k,-13.86,-36.0,12.0,1.6,4.6,'dirban',-1);banderole(k,-1.3,-60.68+.0,7.6,0.01,.01,'dirban',1) if 0 else None
    for z,y in((-1.6,9.8),(-33.6,9.2)): [cable(k,(-14.3,y+d*.3,z+d*.4),(14.3,y+.6-d*.2,z+1.2-d*.3),.9+.25*d,.013+.004*d) for d in range(3)]
    linge(k,(-14.3,9.6,-26.4),(14.3,9.9,-25.6),rg,.9,rempli=.5)
    for x,z,m in((13.1,-21.2,'vertc'),(-13.05,-24.4,'gris')): benne(k,x,z,1.57,m,rg)
    for i,(x,z) in enumerate(((13.4,2.6),(13.35,-14.8),(-13.4,-6.6),(-13.3,-37.4),(13.4,-38.6))): k.boite('noir',x,.22,z,.52,.46,.48,.17,seg=2,ry=float(rg.uniform(0,3)));eclats(k,'betons',x*.985,z+.9,.5,.6,8,rg,0,(.02,.10))
    for x,z,a,b in((2.2,2.2,2.2,1.0),(-4.8,-6.6,1.8,.9),(4.6,-15.8,2.4,1.0),(-1.4,-23.6,1.7,.8),(5.8,-29.6,1.8,.9),(1.2,-38.4,2.6,1.1),(-4.4,-46.0,2.2,1.0),(4.6,-48.6,2.6,1.2),(-1.0,-56.4,2.0,.9)): flaque(k,x,z,a,b,rg,.004,float(rg.uniform(-.4,.4)))
    for s in(-1,1): [flaque(k,s*8.32,float(z),.24,float(rg.uniform(1.2,2.8)),rg,.004,0) for z in np.arange(-40,8,6.5)]
    for i in range(22): k.boite('papier',float(rg.uniform(-13,13)),.006,float(rg.uniform(-58,7)),.21,.002,.297,0,ry=float(rg.uniform(0,3)))
    # ---- pièces mobiles : barrage escamotable du Directoire (descend dans sa fosse), vantail de la gare de transit
    # au-delà du pied de l'escalier gauche : rien ne le traverse
    BZ=-47.60;k.boite('noir',0,.003,BZ,27.6,.006,.44,0);[k.boite('gris',0,.006,BZ+e,27.6,.012,.06,0) for e in(-.25,.25)]
    for i in range(11):
        x=-12.5+i*2.5;vantail(k,'barrage',(x,0,BZ),2.44,3.3,'x',.20,'gris','grisc',embleme=i in(1,3,5,7,9))
        piece(k,('noir','caill','gris','ledr','acier'),'barrage');k.boite('gris@barrage',x,3.36,BZ,2.44,.10,.26,.02);k.boite('ledr@barrage',x,3.36,BZ+.14,1.5,.035,.012,0)
    vantail(k,'transit',(-5,0,-61.0),4.26,4.0,'x',.14,'laque')
    geometrie.lum=list(LUM);return fin(k)
def contexte():
    k=Kit();palette(k)
    for s in(-1,1): k.boite('briquea',s*17,8,16,6,16,16,0);k.boite('briquea',s*34,14,-20,14,28,90,0)
    k.boite('asph',0,-.06,16,17,.12,16,0);k.boite('betonm',0,8,-84,28,16,5,0);return fin(k)
def observateurs():
    P=[(x,y,z) for x in(-12.6,-4.5,0,4.5,12.6) for y in(.5,1.7) for z in(7,1,-5,-12,-19,-26,-33,-40,-46,-52,-59)]
    for f in(DROITE,GAUCHE): P+=[(f['x'],hauteur(f,z)+1.7,z) for z in np.linspace(f['a'],f['b'],10)]
    return P+[(x,13.7,z) for x in(-8,-4,0,4,8) for z in(-19.2,-17)]+[(0,1.7,14),(6,1.7,20),(-6,1.7,30),(-5,1.7,-64)]
def lumieres(g):
    g['nuit'](.16,(.36,.33,.62));lampes(g,1.5)
    for q in geometrie.lum:
        p,w,c=q[:3]
        if len(q)>3: g['projecteur'](p,(p[0],0,p[2]),w*9,c,128,.12,.75)
        else: lampe(g,p,w,c,.25)
