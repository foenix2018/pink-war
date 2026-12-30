from zones.n3 import *
# Avenue au-delà du barrage : la file des évacués s'est arrêtée là. Immeubles ouverts, voitures abandonnées, tentes, valises.
CENTRE=(0,2.4,-108.);DMAX=66;SALE=1.1;MOUILLE=.8;EXPO=4.4;COUPE=1.15;POSE=0
Z0,Z1=-126.,-88.
def geometrie():
    k=debut();rg=np.random.default_rng(380);R=lambda n=None,e=None:('rideau',n,e);D=('porte',None,None);Mu=('mur',None,None)
    chaussee(k,Z0,Z1,rg);crateres(k,((-4.6,-99.,1.3),(3.4,-107.6,.8),(-3.0,-115.4,1.0),(4.6,-121.2,.7)),rg)
    for x,z in((3.4,-96.),(-2.6,-111.)): plaque(k,x,z)
    immeuble(k,-1,-107.4,-93.4,'sombre',5,[R('x'),D,R(),Mu],np.random.default_rng(61),x=11.);immeuble_ruine(k,-1,-121.6,-107.6,'ocre',5,[Mu,R('x'),D,R()],[None,(-120.4,-112.6),(-120.0,-111.4),(-121.6,-110.2),(-121.6,-109.)],np.random.default_rng(62),x=11.)
    immeuble_ruine(k,1,-102.2,-88.2,'bleu',5,[R(),Mu,D,R('x')],[None,None,(-98.4,-92.6),(-99.6,-91.2),(-102.2,-90.)],np.random.default_rng(63),x=11.);immeuble(k,1,-121.6,-102.4,'rose',4,[D,R('x'),R(),Mu,R()],np.random.default_rng(64),x=11.)
    f=Face(k,-1,11.);g=Face(k,1,11.);rafales(f,-120.,-95.,1.0,8.,16,rg);rafales(g,-120.,-90.,1.,8.,16,rg);obus(f,-100.6,8.2,1.3,rg);obus(g,-111.4,6.4,1.1,rg);suie(f,-104.6,9.2,2.6,5.);suie(g,-95.4,6.4,3.,5.);etais(f,(-114.4,-118.2),rg);etais(g,(-91.6,-96.8),rg)
    gravats(k,-9.7,-116.4,1.7,3.6,1.05,rg,64,9);gravats(k,9.6,-95.4,1.6,3.0,.85,rg,54,8)
    image(k,'g-convoi',(-11.195,1.75,-98.6),(1,0,0),3.9,.69,d=.03,alpha=True);image(k,'g-nuit',(11.015,1.7,-106.6),(-1,0,0),2.7,.88,d=.03,alpha=True)
    for x,z,e in((-8.62,-96.4,'on'),(8.62,-103.6,'on'),(-8.62,-110.8,'couche'),(8.62,-117.8,'on')): reverbere(k,x,z,e)
    # la file arrêtée : couloir libre x −3 → 3 pour l'ambulance
    for x,z,a,m,e in((5.9,-92.6,1.52,'bord','epave'),(6.1,-98.4,1.70,'marinem','brulee'),(-5.9,-104.6,1.50,'vertc','epave'),(5.8,-111.6,1.62,'ivoireu','epave'),(-5.7,-120.2,1.30,'bleu','toit')): voiture(k,x,z,a,rg,m,e)
    camionnette(k,-6.0,-93.6,1.55,rg);tentes(k,rg);valises(k,rg)
    for x,z,a in((-4.9,-111.4,.1),(4.9,-116.8,-.12)): barrageordre(k,x,z,a,rg,2.0)
    herisson(k,-4.2,-88.8 if 0 else -97.2,.6,rg)
    totem(k,9.7,-108.6,-np.pi/2,'convoi3',1.30,.66)
    for z,h in((-94.,9.2),(-105.,8.6),(-118.,9.)): cable(k,(-10.9,h,z),(10.9,h+.5,z-1.),1.3,.018)
    # fanions d'une rue commerçante d'avant, déchirés
    for i in range(16):
        u=-9.8+i*1.3;h=8.9-1.0*(1-((u)/10.9)**2)
        if rg.random()<.62: k.tri(str(rg.choice(['bord','bleu','ocrel','vertc'])),[[(u,h,-101.),(u+.36,h,-101.),(u+.18,h-.5,-100.96)],[(u+.36,h,-101.02),(u,h,-101.02),(u+.18,h-.5,-100.98)]])
    k.cyl('noir',(-10.9,8.92,-101.),(10.9,8.92,-101.),.006,n=4) if 0 else cable(k,(-10.9,8.9,-101.),(10.9,8.9,-101.),1.0,.008)
    eclats(k,'betons',0,-106,7.2,17,120,rg,0.,(.03,.15));eclats(k,'briques',-8.6,-116,2.2,4.6,80,rg,TR,(.04,.16));eclats(k,'briques',8.6,-95,2.2,4.,60,rg,TR,(.04,.16))
    for i in range(30): z=float(rg.uniform(-125,-89));s=float(rg.choice([-1,1]));k.boite(str(rg.choice(['papier','papier','kraft'])),s*float(rg.uniform(3.4,7.8)),.004,z,float(rg.uniform(.1,.3)),.003,float(rg.uniform(.14,.36)),0,ry=float(rg.uniform(0,3)))
    geometrie.lum=list(LUM);return fin(k)
def camionnette(k,x,z,a,rg):
    """fourgon de secours AEGIS criblé, portes arrière ouvertes, brancard sorti"""
    def f(q):
        G=[]
        for u,y0,y1,w in((-2.6,.36,2.40,.96),(-2.55,.34,2.44,.99),(1.0,.34,2.44,.99),(1.12,.34,2.42,.985),(1.75,.34,1.52,.95),(2.45,.36,1.18,.90),(2.62,.40,1.05,.80)): G.append([(u,y0,w*.9),(u,y0+.14,w),(u,y1-.22,w),(u,y1-.04,w*.90),(u,y1,w*.7),(u,y1,-w*.7),(u,y1-.04,-w*.90),(u,y1-.22,-w),(u,y0+.14,-w),(u,y0,-w*.9)])
        coque(q,'ivoireu',G,40)
        for e in(-1,1):
            q.boite('bleu',-.8,1.24,e*.992,3.5,.20,.012,0);q.quad('vitre',*([(1.18,1.50,e*.99),(1.78,1.50,e*.965),(1.36,2.20,e*.95),(1.18,2.20,e*.95)][::1 if e>0 else -1]))
            for u in(-1.6,1.75): q.cyl('noir',(u,.38,e*.74),(u,.38,e*1.0),.42,n=26);q.cyl('caout',(u,.34,e*.74),(u,.34,e*1.008),.335,n=24,ch=.02);q.cyl('acier',(u,.34,e*1.008),(u,.34,e*1.016),.20,n=18)
            q.boite('ivoireu',-2.9,1.40,e*1.30,.62,1.86,.05,.01,ry=e*.5);[q.cyl('noir',(float(rg.uniform(-2.3,.9)),float(rg.uniform(.8,2.2)),e*.985),(float(rg.uniform(-2.3,.9)),float(rg.uniform(.8,2.2)),e*.985),.02,n=6) for _ in range(0)]
            [q.cyl('noir',(u,h,e*.988),(u,h,e*.996),.022,n=7) for u,h in zip(rg.uniform(-2.3,.9,9),rg.uniform(.8,2.1,9))]
        q.quad('vitre',(1.72,1.58,.84),(1.72,1.58,-.84),(1.14,2.36,-.76),(1.14,2.36,.76));q.boite('noir',-2.605,1.36,0,.02,1.7,1.7,0);q.boite('rougev' if 'rougev' in q.T else 'rouge',.2,2.52,0,.34,.14,1.3,.04,3);q.boite('noir',2.63,.72,0,.03,.22,1.2,.01);[q.boite('opale',2.58,.90,e*.62,.08,.16,.28,.03) for e in(-1,1)];q.boite('gris',2.64,.46,0,.10,.18,1.7,.03)
    tourne(k,f,x,z,a)
    def br(q):
        q.boite('couv',0,.62,0,1.9,.07,.54,.03,3);q.boite('drap',-.72,.68,0,.40,.09,.44,.04,3);[q.cyl('acier',(-.95,.56,e*.27),(.95,.56,e*.27),.018,n=8) for e in(-1,1)];[q.cyl('acier',(a_*.6,.56,e*.25),(-a_*.55,.06,e*.25),.014,n=6) for a_ in(-1,1) for e in(-1,1)];[q.cyl('caout',(a_*.6,.06,e*.24),(a_*.6,.06,e*.27),.055,n=14) for a_ in(-1,1) for e in(-1,1)]
    tourne(k,br,x+.25,z+4.0,a+.25)
def tentes(k,rg):
    """trois abris de bâche contre la façade est, brasero éteint, couvertures"""
    from zones.meubles import mou
    y=TR
    for z,m,s in((-113.8,'bleu',1.),(-116.6,'vertc',.94),(-119.2 if 0 else -110.6,'ocrel',.9)):
        x=9.75;L,W,h=2.1*s,1.7*s,1.35*s;P=lambda u,t,v:(x+u,y+t,z+v);A,B=[P(-L/2,h,0),P(L/2,h,0)],None
        n=7
        for i in range(n):
            u0=-L/2+L*i/n;u1=-L/2+L*(i+1)/n;c0=.10*np.sin(np.pi*i/n);c1=.10*np.sin(np.pi*(i+1)/n)
            for e in(-1,1):
                Q=[P(u0,h-c0,0),P(u1,h-c1,0),P(u1,.02,e*W/2),P(u0,.02,e*W/2)];q=Q if e<0 else Q[::-1];k.quad(m,*q);k.quad(m,*[tuple(np.array(p)-[0,.012,0]) for p in q[::-1]])
        k.cyl('planche',P(-L/2,0,0),P(-L/2,h+.04,0),.022,n=7);k.cyl('planche',P(L/2,0,0),P(L/2,h+.04,0),.022,n=7);mou(k,'grisl',x,y+.05,z,1.8*s,.09,.62,7,6,plis=.006);mou(k,'couv',x+.2,y+.13,z,1.3*s,.08,.66,7,7,plis=.012)
    k.cyl('rouille',(9.0,y+.02,-112.2),(9.0,y+.62,-112.2),.27,.29,n=22,bouts=False);k.cyl('noir',(9.0,y+.40,-112.2),(9.0,y+.42,-112.2),.26,n=20);[k.cyl('noir',(9.0+.27*np.cos(a),y+.2,-112.2+.27*np.sin(a)),(9.0+.285*np.cos(a),y+.2,-112.2+.285*np.sin(a)),.03,n=7) for a in np.arange(8)*.785]
def valises(k,rg):
    y=0
    L=[(-8.9,-102.),(-9.3,-102.7),(-8.8,-103.5),(8.9,-99.6),(9.4,-100.3),(-6.9,-108.),(-4.8,-108.8),(4.7,-104.),(5.4,-104.8),(6.4,-114.4),(-9.1,-122.6),(9.2,-121.4),(8.6,-122.3)]
    for x,z in L:
        yy=TR if abs(x)>8 else 0;w,h,d=float(rg.uniform(.46,.68)),float(rg.uniform(.34,.48)),float(rg.uniform(.17,.24));m=str(rg.choice(['bord','bleu','boisf','noir','vertc','roset']));a=float(rg.uniform(0,3));c=rg.random()<.45
        if c: k.boite(m,x,yy+d/2,z,w,d,h,.03,ry=a,seg=3)
        else: k.boite(m,x,yy+h/2,z,w,h,d,.03,ry=a,seg=3);k.tuyau('noir',[(x-.08*np.cos(a),yy+h,z+.08*np.sin(a)),(x-.08*np.cos(a),yy+h+.05,z+.08*np.sin(a)),(x+.08*np.cos(a),yy+h+.05,z-.08*np.sin(a)),(x+.08*np.cos(a),yy+h,z-.08*np.sin(a))],.010,6,.02)
        if rg.random()<.5: k.boite(str(rg.choice(['drap','bleul','ocrel','bordl'])),x+.4,yy+.02,z+.3,.4,.03,.3,.012,ry=a+.5)
    # poussette renversée
    def p(q):
        q.boite('marinem' if 'marinem' in q.T else 'bleu',0,.55,0,.62,.26,.38,.10,4);[q.cyl('acier',(-.3,.10,e*.2),(.42,.86,e*.2),.012,n=6) for e in(-1,1)];[q.cyl('acier',(.3,.10,e*.2),(-.2,.60,e*.2),.012,n=6) for e in(-1,1)];q.cyl('noir',(.42,.86,-.2),(.42,.86,.2),.016,n=8);[q.cyl('caout',(a*.3,.10,e*.2),(a*.3,.10,e*.235),.10,n=18) for a in(-1,1) for e in(-1,1)]
    tourne(k,p,-4.4,-101.6,.8)
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.06,-76,16,.12,24,0);k.boite('betonf',-20,-.06,-140,70,.12,28,0);k.boite('briquea',-14,8,-80,6,16,16,0);k.boite('briquea',20,8,-80,6,16,16,0);k.boite('betonm',0,11,-137.8,76,1.2,5.6,0);return fin(k)
def observateurs(): return [(x,1.7,z) for x in(-9.6,-5,0,5,9.6) for z in(-90,-95,-100,-105,-110,-115,-120,-125)]+[(0,1.7,z) for z in(-76,-82,-132,-140)]
def lumieres(g): pose_lumieres(g,.10);lampes_zone(g,geometrie.lum)
