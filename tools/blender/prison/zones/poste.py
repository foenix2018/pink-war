# de la trappe au collecteur : gaine de ventilation, poste de surveillance, descente
from zones.prison import *
PLAN=(.10,1.0);CENTRE=(0.,9.7,98.5);DMAX=40;SALE=.6;MOUILLE=.05;EXPO=2.8;COUPE=.9;POSE=0;KVU=2
def gaine_(k,rg):
    """conduit de tôle agrafée, 2,3 m de large, 1,32 m sous plafond ; grille donnant sur une cellule"""
    y=8.;
    for i in range(8):
        z0,z1=104.+i,105.+i;k.entre('tolep',(-1.15,y-.05,z0+.006),(1.15,y,z1-.006),.004);k.entre('galv',(-1.15,9.32,z0+.006),(1.15,9.37,z1-.006),.004)
        for s in(-1,1):
            if s<0 and i==2:       # grille d'aération : z 106,1 → 106,9
                k.entre('galv',(s*1.15,y,z0),(s*1.19,y+.24,z1),.003);k.entre('galv',(s*1.15,y+1.0,z0),(s*1.19,9.32,z1),.003);k.entre('galv',(s*1.15,y+.24,z0),(s*1.19,y+1.,z0+.10),.003);k.entre('galv',(s*1.15,y+.24,z1-.10),(s*1.19,y+1.,z1),.003)
                [k.cyl('acps',(-1.17,y+.24,z0+.14+j*.09),(-1.17,y+1.,z0+.14+j*.09),.008,n=6) for j in range(9)];[k.boite('acps',-1.155,y+h,z0+.5,.03,.03,.84,.004) for h in(.24,1.)];continue
            k.entre('galv',(s*1.15,y,z0+.006),(s*1.19,9.32,z1-.006),.004);k.boite('tolep',s*1.145,y+.66,(z0+z1)/2,.012,.9,.012,.002,rx=.9) if (i+(s>0))%2 else None
        for s in(-1,1): k.boite('acps',s*1.135,y+.66,z0,.03,1.32,.05,.004);[k.cyl('acpc',(s*1.118,y+h,z0),(s*1.108,y+h,z0),.010,n=6) for h in np.arange(.15,1.3,.22)]
        k.boite('acps',0,9.305,z0,2.3,.03,.05,.004);k.boite('acps',0,8.006,z0,2.3,.012,.05,.002)
    for x0,z0,z1 in((.92,104.2,111.6),): k.tuyau('cablen',[(x0,8.03,z1),(x0-.05,8.03,109.),(x0+.06,8.03,107.),(x0-.02,8.03,z0)],.020,6,.3,3);k.tuyau('cablen',[(x0-.09,8.02,z1),(x0-.02,8.02,108.4),(x0-.13,8.02,106.),(x0-.08,8.02,z0)],.014,6,.3,3)
    # conduite d'eau qui traverse : c'est sur elle qu'on frappe
    conduite(k,[(.98,9.16,111.9),(.98,9.16,104.05)],.06,'peintv',12,1.9);rochers(k,'galet',[(float(rg.uniform(-1.,1.)),8.,float(rg.uniform(104.3,111.7)),float(rg.uniform(.006,.016))) for _ in range(70)],rg)
    lum((-1.45,8.9,106.5),16,CH,80,(.9,8.1,106.9),r=.1);lum((0,8.7,111.5),5,FD,r=.1);hublot(k,0,9.31,108.9,(0,-1,0),7,(1.,.5,.26),'lampr',r=.07,portee=.2)
def cellule_vue(k,rg):
    """cellule aperçue d'en haut, à travers la grille"""
    x0,x1,z0,z1,y0=-4.6,-1.21,105.,108.4,6.3
    k.entre('bdalle',(x0,y0-.1,z0),(x1,y0,z1),0);k.entre('bprison',(x0-.1,y0,z0),(x0,9.3,z1),0);k.entre('bprison',(x0,y0,z0-.1),(x1,9.3,z0),0);k.entre('bprison',(x0,y0,z1),(x1,9.3,z1+.1),0);k.entre('bprisons',(x0,9.3,z0),(x1,9.4,z1),0);k.entre('bprison',(x1,y0,z0),(x1+.05,7.98,z1),0)
    paillasse(k,-4.05,106.7,0,rg,y0,.72,1.86,'toileg',.8);sanit(k,-1.75,105.35,0,rg,y0);conduite(k,[(-2.5,y0,105.14),(-2.5,8.9,105.14),(-1.3,8.9,105.14)],.045,'peintv',10,1.4,.1);W=Face(k,'z',x0,1);W.img('traits2',107.5,y0+1.35,.62,.33,.01,1.,True)
    hublot(k,-3.0,9.28,106.9,(0,-1,0),24,CH,r=.10);k.boite('acpc',-2.9,y0+.03,107.9,.24,.03,.18,.01);tasse(k,-3.25,y0,107.95,'acpc')
def surveillance(k,rg):
    """poste central : pupitres, murs d'écrans, cloisons vitrées, baies, registre"""
    y=8.;dallage(k,('bdalle','bdalle'),[(-6,6,93.1,104.)],1.9,.010,.004,y=y);N=Face(k,'x',104.,-1);S_=Face(k,'x',93.16,1);W=Face(k,'z',-6.,1);E=Face(k,'z',6.,-1)
    def haut(F,a,b,trous=()):
        for u0,u1 in bouts(a,b,trous): F.e('portepc',u0,u1,y,y+1.02,-.14,.02,.01);F.e('bprison',u0,u1,y+1.02,12.72,-.14,.0,.02);F.e('acps',u0,u1,y+1.0,y+1.06,0,.04,.006);F.e('acps',u0,u1,y,y+.12,0,.035,.006)
    haut(N,-6,6,[(0,2.34,1.32)]);haut(S_,-6,6,[(0,3.24,3.39)]);haut(W,93,104);haut(E,93,104)
    N.e('bprison',-1.17,1.17,9.42,12.72,-.14,0,.02);S_.e('bprison',-1.62,1.62,11.4,12.72,-.14,0,.02);k.boite('bprisons',0,12.82,98.5,12.3,.2,11.2,0)
    for z in(95.,98.5,102.): k.ipe('acps',(-6,12.52,z),(6,12.52,z),.34,.16,.014)
    for s in(-1,1): N.e('acps',s*1.17,s*1.30,y,9.42,-.1,.07,.008);S_.e('acps',s*1.55,s*1.72,y,11.4,-.1,.12,.01)
    N.e('acps',-1.30,1.30,9.32,9.45,-.1,.07,.008);S_.e('acps',-1.72,1.72,11.2,11.5,-.1,.14,.01);S_.img('p-coll',0,11.95,2.3,.27,.01,1.,True)
    # pupitres sous les écrans : quatre postes
    for s,F in((-1,W),(1,E)):
        for c in(101.5,97.8):
            F.e('portep',c-1.33,c+1.33,y+.08,y+.74,.70,1.84,.02);F.e('acps',c-1.28,c+1.28,y,y+.08,.76,1.76,.004);F.e('portepc',c-1.35,c+1.35,y+.74,y+.79,.66,1.96,.012)
            F.e('portep',c-1.33,c+1.33,y+.79,y+.96,.68,1.02,.012)
            for j in range(3): u=c-.84+j*.84;M=F.P(u,y+.80,1.50);clavier(k,*M,F.ry,.40,.135);F.e('acps',u-.30,u+.30,y+.83,y+.93,1.018,1.026,.002);[F.cyl('leda' if (j+q)%3 else 'ledr',(u-.24+q*.08,y+.88,1.02),(u-.24+q*.08,y+.88,1.034),.010,8) for q in range(7)]
            for a in(-.95,0,.95): pass
            pose(k,'office-chair@1',*F.P(c,y,2.66),ry=F.ry+math.pi+rg.uniform(-.5,.5),dims=(.56,.95,.56))
            tasse(k,*F.P(c+.62,y+.79,1.72),'ivoireu') if s>0 else None
    # murs d'écrans : une caméra par cellule
    C=['cam-L01','cam-L02','cam-L03','cam-L04','cam-HALL','cam-MER'],['cam-R01','cam-R02','cam-R03','cam-R04','cam-HALL','cam-MER']
    for F,L in((W,C[0]),(E,C[1])):
        for i,n in enumerate(L):
            u=(102.35,101.05,99.75)[i%3] if i<3 else (102.35,101.05,99.75)[i%3];
            h=y+2.72 if i<3 else y+1.86;F.e('acps',u-.60,u+.60,h-.37,h+.37,.10,.20,.012);F.img(n,u,h,1.10,.62,.206,2.1)
        for h in(y+1.86,y+2.72): F.e('acps',99.0,103.1,h-.03,h+.03,.0,.11,.004)
        for j,z in enumerate((97.0,98.5)): F.e('acps',z-.62,z+.62,y+1.52,y+2.30,.10,.20,.012);F.img('registre-pc' if j==0 else 'cam-HALL',z,y+1.91,1.12,.66,.206,1.9)
        cables(F,93.4,103.6,y+3.5,rg,.3,7,.14)
    lum((-4.9,10.1,101.),44,(.52,.82,.95),150,(-3.2,8.6,101.),vif=False,r=.5);lum((4.9,10.1,101.),44,(.52,.82,.95),150,(3.2,8.6,101.),r=.5);lum((-4.9,9.9,97.8),24,(.52,.82,.95),150,(-3.2,8.6,97.8),r=.4);lum((4.9,9.9,97.8),24,(.52,.82,.95),150,(3.2,8.6,97.8),r=.4)
    # cloisons vitrées des cabines
    for s in(-1,1):
        for z0,z1 in((100.1,103.5),(93.6,96.9)):
            x=s*2.92;k.boite('portep',x,y+.45,(z0+z1)/2,.10,.90,z1-z0,.01)
            n=3
            for i in range(n+1): k.boite('acps',x,y+1.53,z0+(z1-z0)*i/n,.10,3.06,.06,.006)
            for h in(.92,3.03): k.boite('acps',x,y+h,(z0+z1)/2,.11,.06,z1-z0,.006)
            for i in range(n): k.boite('vitrep',x,y+1.97,z0+(z1-z0)*(i+.5)/n,.012,2.05,(z1-z0)/n-.06,0)
    # conduit par où la sphère atteint la caméra
    canal(k,[(4.97,10.6,98.5),(5.45,10.6,98.5),(5.45,11.45,98.5),(5.45,11.45,95.72)],.72);k.boite('acps',4.955,10.6+.40,98.5,.05,.07,.88,.01);k.boite('acps',4.955,10.6-.40,98.5,.05,.07,.88,.01);[k.boite('acps',4.955,10.6,98.5+q*.40,.05,.86,.07,.01) for q in(-1,1)]
    voyant_boite(k,5.06,11.62,94.82,(-.2,0,1),'ind-surv',.22,.24)
    for x,z in((-5.4,93.9),(-4.6,93.9),(4.6,93.9),(5.4,93.9)): k.boite('portep',x,y+1.0,z-.2,.72,2.0,.62,.014);[k.boite('acps',x,y+.25+q*.28,z+.115,.60,.22,.012,.004) for q in range(6)];[k.boite(('ledg','leda','ledg','ledr')[(q+int(x*3))%4],x-.22+.05*(q%5),y+.28+.28*q,z+.123,.018,.018,.004,0) for q in range(6)]
    plafonnier(k,0,12.05,101.3,1.7,'z',50,FD,susp=12.4);plafonnier(k,0,12.05,96.2,1.7,'z',38,FD,susp=12.4);hublot(k,0,11.0,93.2,(0,0,1),0,RO,'lampr',r=.08)
    N.img('p-silence',-3.6,y+2.3,1.5,.56,.012);N.img('p-regle',3.6,y+2.3,1.6,.40,.012);coulures(N,[(-5.2,12.6,1.,2.6,'n'),(2.2,12.6,.9,2.2,'n')],rg,.006)
    k.coffret('portep','acps',-2.4,y+1.25,98.0,.5,.34,.12,(1,0,0),['leda','ledg']) if 0 else None
    # terminal de coupure
    k.boite('portep',-2.4,y+.5,97.55,.66,1.0,.46,.02);k.boite('acps',-2.4,y+1.06,97.52,.74,.12,.54,.014,rx=-.25);image(k,'cam-HALL',(-2.4,y+1.13,97.56),(0,.97,.25),.52,.30,1.5,.02)
def descente(k,rg):
    """rampe du collecteur : 25 m de pente bétonnée, conduites, mains courantes, lampes sous grille"""
    L=25.;n=10;f=lambda z:-3+11*(z-68)/25;t=math.atan2(11,25)
    for i in range(n):
        z0=68+2.5*i;z1=z0+2.5;a,b=f(z0),f(z1)
        def q(m,x0,x1,dy,ep):
            for s,h in((1,dy),): k.tri(m,[[(x0,a+h,z0),(x1,b+h,z1),(x1,a+h,z0)],[(x0,a+h,z0),(x0,b+h,z1),(x1,b+h,z1)]])
        k.quad('bdalle',(-3.5,a,z0),(-3.5,b,z1),(3.5,b,z1),(3.5,a,z0));k.quad('bprisons',(-3.5,a+4.06,z1-2.5),(3.5,a+4.06,z0),(3.5,b+4.06,z1),(-3.5,b+4.06,z1))
        for s in(-1,1):
            x=s*3.5;k.boite('bprisons',x-s*.10,(a+b)/2+2.0,z0,.24,4.3,.34,.03,rx=0) if not(s>0 and i==1) else None   # la bouche du conduit est là
            k.boite('bprisons',x-s*.13,(a+b)/2+.17,(z0+z1)/2,.26,.34,2.72,.02,rx=-t)
        for j in range(4): z=z0+.3+j*.62;k.boite('acps',0,f(z)+.012,z,2.6,.022,.05,.004,rx=-t)          # lattes antidérapantes
        k.boite('bprisons',0,(a+b)/2+4.0-.05,z0,7.,.26,.34,.02,rx=-t)
    for s in(-1,1): mur_rampe(k,'bprison',s*3.5,s,lambda z:f(z)-.1,lambda z:f(z)+4.1,[68+2.5*i for i in range(n+1)],(70.7,-.32,.36) if s>0 else None)
    d=lambda x,h:[(x,f(92.6)+h,92.6),(x,f(68.4)+h,68.4)]
    conduite(k,d(-3.05,3.15),.16,'peintv',14,2.9);conduite(k,d(-3.1,2.72),.09,'rou',10,3.3);conduite(k,d(3.1,3.3),.12,'rou',12,3.1);k.tuyau('cablen',d(3.25,2.9),.03,6);k.tuyau('cablen',d(3.25,2.82),.022,6)
    for s in(-1,1):
        k.tuyau('rou',d(s*3.12,.98),.024,8);[k.cyl('rou',(s*3.12,f(z)+.2,z),(s*3.12,f(z)+.98,z),.018,n=7) for z in np.arange(69.4,92.5,2.9)]
    for i,z in enumerate((90.4,84.6,78.8,73.)): hublot(k,(-1)**i*3.46,f(z)+2.35,z,(-(-1)**i,0,0),46,CH if i!=2 else (1.,.5,.3))
    # conduit de la sphère vers la serrure du collecteur
    canal(k,[(3.40,-.32,70.7),(3.78,-.32,70.7),(3.78,.98,70.2),][:1]+[(3.78,-.32,70.7),(3.78,.98,70.7),(3.78,.98,68.47),(2.95,.98,68.47)],.72);[k.boite('acps',3.44,-.32+q*.40,70.7,.06,.07,.88,.01) for q in(-1,1)];[k.boite('acps',3.44,-.32,70.7+q*.40,.06,.86,.07,.01) for q in(-1,1)]
    voyant_boite(k,2.62,.98,68.30,(0,0,1),'ind-in',.30,.34);S_=Face(k,'x',68.22,1)
    for s in(-1,1): S_.e('bprison',s*1.66,s*3.5,-3.1,2.2,-.3,0,.03);S_.e('acps',s*1.60,s*1.78,-3,.05,-.1,.10,.01)
    S_.e('bprison',-3.5,3.5,-.05,2.2,-.3,0,.03);S_.e('acps',-1.78,1.78,-.07,.16,-.1,.12,.01);S_.img('p-coll',-.6,.62,2.2,.26,.01,1.,True);S_.img('coul-r2',-2.6,-.4,.9,2.4,.01,1.,True);S_.img('coul-n',1.2,1.4,1.,1.5,.01,1.,True)
    for j in range(7): x=float(rg.uniform(-2.6,2.6));z=float(rg.uniform(69,91));k.cyl('flaque',(x,f(z)+.004,z),(x,f(z)+.005,z),.2,n=10) if 'flaque' in k.T else None
def geometrie():
    k=debutp();k.mat('vitrep','b9c6cb','vitre',.06,0,verre=1,o=.16) if 'vitrep' not in k.T else None;rg=np.random.default_rng(1403);gaine_(k,rg);cellule_vue(k,rg);surveillance(k,rg);descente(k,rg);geometrie.lum=list(LUM);return k.fin()
CHEMIN=suite_([(5.1,10.6,98.5),(5.45,10.6,98.5),(5.45,11.45,98.5),(5.45,11.45,95.3),(5.06,11.62,95.4)])+suite_([(3.2,-.32,70.7),(3.78,-.32,70.7),(3.78,.98,70.5),(3.78,.98,68.47),(2.75,.98,68.47),(2.62,.98,68.9)])   # la sphère voit l'intérieur des conduits
GARDE=('v-ind-surv','v-ind-in')
def observateurs():
    f=lambda z:-3+11*(z-68)/25
    return [(x,8.75,z) for x in(-.6,0,.6) for z in np.arange(104.4,112.,1.)]+[(x,8+h,z) for x in(-5,-3.4,-1.6,0,1.6,3.4,5) for z in(93.9,95.6,98.5,101.,103.3) for h in(1.,1.75)]+[(x,f(z)+h,z) for x in(-2.4,0,2.4) for z in np.arange(68.8,92.8,2.6) for h in(1.,2.1)]+CHEMIN
def lumieres(g): g['nuit'](.008,(.42,.52,.75));lampes8(g,geometrie.lum)
