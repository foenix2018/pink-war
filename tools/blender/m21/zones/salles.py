# salles du Secteur Zéro : énergie, relais radio, archives
from zones.zero import *
PLAN=(.10,1.0);CENTRE=(0.,2.2,66.);DMAX=30;SALE=.5;MOUILLE=.06;EXPO=3.0;COUPE=.9;POSE=0;KVU=2
HS=5.25
def coque(k,x0,x1,z0,z1,trous):
    """pièce de béton : trous = {côté: (centre, largeur, hauteur)}"""
    for n,ax,f,s,a,b in(('n','x',z0,1,x0,x1),('s','x',z1,-1,x0,x1),('w','z',x0,1,z0,z1),('e','z',x1,-1,z0,z1)):
        T=[trous[n]] if n in trous else [];mursz(k,Face(k,ax,f,s),a,b,HS,T,3.2)
    dallage(k,('betz','betz'),[(x0,x1,z0,z1)],3.4,.014,.004);k.boite('betz',(x0+x1)/2,HS+.10,(z0+z1)/2,x1-x0+.3,.20,z1-z0+.3,0)
    X=(x1-x0)>(z1-z0)
    for t in np.arange(1.2,(x1-x0 if X else z1-z0)-.4,1.9): k.boite('acierz',x0+t if X else (x0+x1)/2,HS-.22,(z0+z1)/2 if X else z0+t,.16 if X else x1-x0-.1,.44,z1-z0-.1 if X else .16,.008)
def armoire(k,F,u,w,h,d,rg,nom=None,lum_='ledza'):
    """cellule de puissance : deux portes, ouïes, sectionneur, voyants"""
    F.e('acierz3',u-w/2,u+w/2,0,.14,0,d-.02,.004);F.e('acierz2',u-w/2+.004,u+w/2-.004,.14,h,0,d,.014);F.e('acierz',u-w/2+.05,u+w/2-.05,.22,h*.56,d,d+.02,.008);F.e('acierz',u-w/2+.05,u+w/2-.05,h*.58,h-.08,d,d+.02,.008)
    [F.e('acierz3',u-w*.32,u+w*.32,.34+j*.055,.36+j*.055,d+.018,d+.026,.001) for j in range(7)];F.e('acierz3',u-w*.30,u+w*.30,h*.64,h*.82,d+.018,d+.03,.004);[F.cyl('acierz2',(u-w*.18+j*w*.18,h*.73,d+.028),(u-w*.18+j*w*.18,h*.73,d+.05),.035,14) for j in range(3)]
    F.e(lum_,u+w*.24,u+w*.34,h*.88,h*.90,d+.02,d+.026,.001);F.b('jaunep',u-w*.28,h*.89,d+.024,.10,.09,.004,.001);F.cyl('acierz2',(u+w*.34,h*.46,d+.02),(u+w*.34,h*.46,d+.07),.018,8);F.e('acierz2',u+w*.33,u+w*.35,h*.38,h*.46,d+.055,d+.07,.004)
def energie(k,rg):
    x0,x1,z0,z1=-23.,-14.24,38.,48.;coque(k,x0,x1,z0,z1,{'e':(43,3.72,3.32)});N=Face(k,'x',z0,1);S=Face(k,'x',z1,-1);E=Face(k,'z',x1,-1);cadrez(E,43,3.72,3.32)
    for F in(N,S):
        for i in range(4): u=-21.31+i*1.04;armoire(k,F,u,1.02,2.32,1.30,rg)
        for i in range(4):
            u=-21.31+i*1.04
            for j in range(3): v=u-.26+j*.26;F.cyl(('laitonm','cuivre' if 'cuivre' in k.T else 'laitonm','laitonm')[j],(v,2.32,.55+.1*j),(v,3.75,.55+.1*j),.022,8);[F.cyl('emailb',(v,2.34+q*.05,.55+.1*j),(v,2.365+q*.05,.55+.1*j),.045,12) for q in range(4)]
        for j in range(3): F.e('laitonm',-22.6,-15.6,3.74,3.80,.535+.1*j,.565+.1*j,.003)
        for u in(-22.4,-19.2,-16.): F.e('acierz',u-.03,u+.03,3.62,HS-.4,.45,.52,.004);F.e('acierz',u-.03,u+.03,3.62,3.70,.45,.86,.004)
    # transformateurs à ailettes, au fond des deux rangs
    for F,u in((N,-16.4),(S,-16.4)):
        F.e('acierz3',u-.80,u+.80,0,.16,.35,1.45,.01);F.e('ferp',u-.70,u+.70,.16,1.75,.45,1.35,.03);[F.e('ferp',u-.66+j*.12,u-.64+j*.12,.34,1.55,1.34,1.52,.003) for j in range(12)];[F.cyl('emailb',(u-.42+j*.42,1.75+q*.06,.9),(u-.42+j*.42,1.79+q*.06,.9),.075-.004*q,14) for j in range(3) for q in range(6)];[F.cyl('laitonm',(u-.42+j*.42,2.1,.9),(u-.42+j*.42,3.75,.55+.1*j),.018,7) for j in range(3)]
    W=Face(k,'z',x0,1);console(k,-21.29,43,math.pi/2,rg);W.img('p-r01',43-2.2,2.0,.01,.01,.1) if 0 else None;cables(W,38.4,41.4,3.4,rg,d=.4);cables(W,44.6,47.6,3.4,rg,d=.4)
    k.boite('jaunep',-19.2,.003,41.25,7.2,.002,.09,0);k.boite('jaunep',-19.2,.003,44.75,7.2,.002,.09,0)
    rampelum(k,-18.6,HS-.62,43,3.6,'x',150,susp=HS-.1);k.boite('urg',-22.7,3.0,46.9,.08,.10,.10,.01);lum((-22.4,2.9,46.7),6,RO,r=.1);lum((-20.6,2.0,43),7,(1.,.72,.40),r=.2)
def console(k,x,z,ry,rg,larg=1.25):
    """pupitre d'acier scellé au sol ; le tableau de commande du jeu se pose dessus"""
    M=repere(x,0,z,ry);b=lambda m,u,h,v,w,H,d,c=.01,rx=0:k.boite(m,*M(u,h,v),w,H,d,c,ry=ry,rx=rx);b('acierz3',0,.06,0,larg-.1,.12,.70);b('acierz2',0,.50,0,larg,.80,.76,.02);b('acierz',0,.94,.03,larg+.10,.10,.90,.02);b('acierz3',0,.46,.385,larg-.2,.56,.012,.004);[b('acierz',0,.28+j*.07,.392,larg-.34,.018,.008,.001) for j in range(6)];b('acierz2',0,1.38,-.24,larg-.06,.78,.20,.02)
def radio(k,rg):
    x0,x1,z0,z1=14.24,23.,44.,54.;coque(k,x0,x1,z0,z1,{'w':(49,3.72,3.32)});N=Face(k,'x',z0,1);S=Face(k,'x',z1,-1);W=Face(k,'z',x0,1);E=Face(k,'z',x1,-1);cadrez(W,49,3.72,3.32)
    for F in(N,S):
        for i in range(4):
            u=16.09+i*1.53;F.e('acierz3',u-.70,u+.70,0,3.05,0,1.28,.01);tiroirs(k,F,u-.66,u+.66,.22,2.96,1.29,rg,.09,.07,.12);F.e('acierz',u-.72,u+.72,3.0,3.12,0,1.36,.01)
            [F.cyl('cable2',(u-.4+j*.2,3.1,.5+.1*(j%3)),(u-.4+j*.2,HS-.45,.5+.1*(j%3)),.030+.008*(j%2),7) for j in range(5)]
    # mur du fond : pavillons d'écoute, un par secteur du désert
    for r in range(3):
        for c in range(8):
            u=45.0+c*1.143;y=2.55+r*.72
            if abs(u-49)<1.1 and y<2.6: continue
            E.cyl('acierz2',(u,y,.10),(u,y,.20),.26,20);E.cyl('acierz3',(u,y,.20),(u,y,.205),.225,20);[E.cyl('acierz',(u,y,.205),(u,y,.215+q*.006),.19-q*.05,16) for q in range(3)];E.e('voixf' if (r*8+c)%5 else 'voixz',u-.02,u+.02,y-.335,y-.325,.1,.108,0)
    console(k,21.28,49,-math.pi/2,rg);cables(W,44.4,46.8,3.9,rg,d=.4)
    rampelum(k,18.4,HS-.62,49,3.6,'x',130,susp=HS-.1);k.boite('urg',22.7,2.1,53.4,.08,.10,.10,.01);lum((22.4,2.1,53.2),6,RO,r=.1)
CASE=('acierc','acierc2','acierc','acierc3','acierc')
def archives(k,rg):
    x0,x1,z0,z1=-9.,9.,61.24,72.;coque(k,x0,x1,z0,z1,{'n':(0,4.04,3.5)});N=Face(k,'x',z0,1);S=Face(k,'x',z1,-1);W=Face(k,'z',x0,1);E=Face(k,'z',x1,-1);cadrez(N,0,4.04,3.5)
    tiroirs(k,S,-8.7,-2.2,.16,4.6,.86,rg,.10,.075,.16,True,CASE);tiroirs(k,S,2.2,8.7,.16,4.6,.86,rg,.10,.075,.16,True,CASE);tiroirs(k,S,-1.75,1.75,3.1,4.6,.86,rg,.10,.075,.16,True,CASE);[S.e('acierz3',a,b,h,4.62,0,.84,.004) for a,b,h in((-8.75,-2.15,0),(2.15,8.75,0),(-2.15,2.15,3.05))];S.e('acierz2',-2.15,2.15,0,3.05,.05,.10,.006)
    tiroirs(k,W,62.6,69.6,.16,4.6,.62,rg,.10,.075,.13,True,CASE);W.e('acierz3',62.55,69.65,0,4.62,0,.60,.004);tiroirs(k,E,65.4,69.6,.16,4.6,.62,rg,.10,.075,.13,True,CASE);E.e('acierz3',65.35,69.65,0,4.62,0,.60,.004)
    # échelle roulante des rayonnages, tables basses de lecture : sans chaise
    for x,s in((-7.95,1),): [k.cyl('acierz2',(x+.25*(q>0),.05,67.2+e*.24),(x-.12,4.3,67.2+e*.24),.022,n=8) for e in(-1,1) for q in(1,)];[k.cyl('acierz2',(x+.25-.37*t/4.25,.05+t,66.96),(x+.25-.37*t/4.25,.05+t,67.44),.014,n=6) for t in np.arange(.3,4.2,.31)]
    for x in(-4.7,4.7): k.boite('acierz2',x,.48,66.4,1.3,.86,2.4,.02);k.boite('acierz',x,.93,66.4,1.4,.05,2.5,.01);k.boite('ledv21',x,.02,66.4,1.12,.012,2.22,0);k.boite('acierz3',x,.06,66.4,1.1,.12,2.2,.004)
    k.boite('acierz2',0,.50,69.34,2.4,.92,1.10,.02);k.boite('acierz3',0,.06,69.34,2.3,.12,1.0,.004);k.boite('acierz',0,1.0,69.32,2.5,.10,1.28,.014)          # poste de lecture : écran et clavier posés par le jeu
    for x in(-3.8,3.8): rampelum(k,x,HS-.62,66.4,4.2,'z',95,susp=HS-.1)
    # rasants ambrés au-dessus des casiers : la seule lumière chaude du Secteur Zéro est là où dorment les voix
    for x,z in [(x,69.75) for x in(-7.4,-5.4,-3.4,3.4,5.4,7.4)]+[(-7.2,z) for z in(63.6,65.8,68.)]+[(7.2,z) for z in(66.4,68.6)]: lum((x,4.45,z),30,(1.,.66,.36),110,vif=True,r=.12)
    lum((0,3.2,67.6),26,FZ,120,vif=True);k.boite('urg',-8.86,4.8,62.0,.08,.10,.10,.01);lum((-8.5,4.7,62.2),7,RO,r=.1);N.e('acierz3',4.2,8.6,1.15,2.75,.06,.11,.01) if 0 else None
def geometrie():
    k=debutz();k.mat('cuivre','a5633c','metal',.35,.8) if 'cuivre' not in k.T else None;[k.mat(n,c,'peint',r) for n,c,r in(('acierc','4a4f57',.55),('acierc2','42474f',.5),('acierc3','555a61',.6))];k.mat('laitonz','8d6f42','metal',.4,.9);k.mat('etiq','cfc7b2','peint',.9);rg=np.random.default_rng(806);energie(k,rg);radio(k,rg);archives(k,rg);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,h,z) for x in(-20.,-17.5,-15.2) for z in(41.,43.,45.) for h in(1.,1.75)]+[(x,h,z) for x in(15.2,17.5,20.) for z in(47.,49.,51.) for h in(1.,1.75)]+[(x,h,z) for x in(-6.8,-2.6,0,2.6,6.8) for z in(62.6,65.,68.) for h in(1.,1.75)]+[(-12,1.7,43),(12,1.7,49),(0,1.7,59)]
def lumieres(g): g['nuit'](.006,(.42,.52,.75));lampes8(g,geometrie.lum)
