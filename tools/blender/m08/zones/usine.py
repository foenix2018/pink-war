from zones.n3 import *
from zones.meubles import R,rayonbacs,touret,clavier,ecran
# Usine de reconditionnement : la chaîne remet debout les machines d'ORDRE. Trois bras soudeurs, une navette, des carcasses suspendues.
CENTRE=(-29.,2.6,-86.6);DMAX=42;SALE=1.2;MOUILLE=0.;EXPO=3.4;COUPE=1.;POSE=0
X0,X1,Z0,Z1,H=-47.1,-11.3,-93.05,-81.05,7.9
BRAS=((-21.95,2.17),(-30.74,1.59),(-38.77,1.59))
def geometrie():
    k=debut();rg=np.random.default_rng(370);y=TR
    k.mat('ocre','c98a24','metal',.42);k.mat('roseu','ff4fa8','lueur',em=5.);k.mt[k.T['tube']]['vif']=1;k.mat('arc','cfe6ff','lueur',em=30.);k.mat('coque','3b4148','metal',.42);k.mat('coquec','8b9298','metal',.40)
    k.boite('solp',(X0+X1)/2,y-.06,-87.05,X1-X0,.12,Z1-Z0,0);[k.boite('joint',float(x),y+.0012,-87.05,.012,.002,Z1-Z0,0) for x in np.arange(X0+4,X1,4.)]
    [k.boite('jauneu',-29.2,y+.002,z,35.,.003,.10,0) for z in(-85.75,-81.95)];[k.boite('jauneu' if i%2 else 'noir',-15.6-i*.5,y+.0025,-86.0,.5,.003,.22,0,ry=0) for i in range(58)]
    enveloppe(k,rg);convoyeur(k,rg);[bras(k,i,rg) for i in range(3)];navette(k);pupitre(k);baies(k,rg);stock(k,rg)
    for i,x in enumerate((-15.,-20.4,-25.8,-31.2,-36.6,-42.)):
        for z in(-83.7,-89.6): k.cyl('noir',(x,H-.9,z),(x,H-1.3,z),.010,n=5);k.boite('gris',x,H-1.33,z,1.6,.10,.34,.02);k.boite('tube',x,H-1.39,z,1.5,.02,.26,0);LUM.append(((x,H-1.5,z),150,(.80,.92,1),'v'))
    # secours rouge : reste allumé quand la chaîne s'arrête
    for x,z in((-13.4,-81.2),(-24.4,-81.2),(-35.2,-81.2),(-45.6,-81.2)): k.boite('charp',x,3.6,z-.02,.36,.20,.10,.02);k.boite('neonx',x,3.6,z-.08,.28,.12,.03,0);LUM.append(((x,3.5,z-.5),46,(1,.16,.10)))
    geometrie.lum=list(LUM);return fin(k)
def enveloppe(k,rg):
    y=TR
    for z,n in((Z0,1),(Z1,-1)): k.boite('betonf',(X0+X1)/2,(H+.4)/2,z-n*.16,X1-X0+.6,H+.4,.32,0);[k.boite('betons',float(x),H/2,z+n*.10,.46,H,.24,.012) for x in np.arange(X0+.2,X1,5.92)];k.boite('laquer',(X0+X1)/2,y+1.46,z+n*.006,X1-X0,.16,.012,0);k.boite('noir',(X0+X1)/2,y+.10,z+n*.012,X1-X0,.20,.03,0)
    k.boite('betonf',X0-.16,(H+.4)/2,-87.05,.32,H+.4,Z1-Z0+.6,0)
    for z0,z1 in((Z0,-86.5),(-82.3,Z1)): k.boite('betonf',X1+.10,(H+.4)/2,(z0+z1)/2,.10,H+.4,z1-z0,0)
    k.boite('betonf',X1+.10,(4.3+H+.4)/2,-84.4,.10,H+.4-4.3,4.3,0)
    k.cyl('acier',(X1-.10,4.72,-86.6),(X1-.10,4.72,-82.2),.30,n=24);k.boite('gris',X1-.10,4.72,-82.1,.5,.7,.16,.02);[k.boite('acier',X1+.02,2.3,z,.10,4.4,.12,.006) for z in(-86.52,-82.28)]
    # châssis hauts, vitrage fêlé, charpente, gaines
    for x in np.arange(X0+3.1,X1-2,5.92): k.boite('noir',float(x),5.9,Z1-.02,4.4,1.3,.05,.004);k.boite('verres',float(x),5.9,Z1-.05,4.3,1.2,.012,0);[k.boite('charp',float(x)+u,5.9,Z1-.06,.05,1.3,.04,.003) for u in(-1.45,0,1.45)]
    for x in np.arange(X0+.2,X1,5.92):
        k.ipe('charp',(float(x),H-.30,Z0),(float(x),H-.30,Z1),.44,.22,.016);k.boite('charp',float(x),H-.62,Z0+.4,.12,.7,.6,.01)
    for z in np.arange(Z0+.8,Z1,1.7): k.boite('charp',(X0+X1)/2,H-.02,float(z),X1-X0,.14,.09,0)
    k.boite('tole',(X0+X1)/2,H+.10,-87.05,X1-X0+.4,.05,Z1-Z0+.4,0);k.boite('betonf',(X0+X1)/2,H+.4,-87.05,X1-X0+.6,.06,Z1-Z0+.6,0)
    k.gaine('galva',(X0+.4,H-1.0,-82.1),(X1-.6,H-1.0,-82.1),.30);[k.boite('galva',float(x),H-1.34,-82.1,.5,.16,.34,.01) for x in np.arange(X0+4,X1,5.)]
    k.chemin('grisc',(X0+.3,5.0,Z0+.42),(X1-.4,5.0,Z0+.42),.36,.07,cables=[('cable',.016),('bleu',.013),('rouges',.013),('noir',.018)],pend=H-.2);k.tuyau('jauneu',[(X0+.3,4.6,Z0+.30),(X1-.4,4.6,Z0+.30)],.05,10);k.tuyau('bleu',[(X0+.3,4.35,Z0+.28),(X1-.4,4.35,Z0+.28)],.035,10)
    k.boite('noir',-29.,5.6,Z0+.02,9.0,1.0,.05,.006) if 0 else None;image(k,'ens-usine',(X0+.2+5.92*2.5,6.2,Z0+.03),(0,0,1),5.0,1.0,eclat=.5,d=.01)
def carcasse(k,x,y,z,ry,rg,n=0,bras_=True):
    """châssis de Mark en réfection : bassin, colonne, cage, cardans d'épaules, tête à visière éteinte"""
    r=R(k,x,y,z,ry);S=float(rg.uniform(.96,1.04))
    r.b('coque',0,.10,0,.40,.18,.26,.05,3);r.c('acier',(0,.18,0),(0,.42,0),.06,n=14);[r.c('noir',(0,.22+i*.05,0),(0,.245+i*.05,0),.085,n=16) for i in range(4)]
    r.b('coque',0,.66,.02,.52,.44,.32,.09,4);r.b('coquec',0,.72,.17,.40,.26,.06,.05,3);r.b('noir',0,.52,.17,.24,.10,.05,.02,2);r.b('coque',0,.90,-.02,.34,.10,.24,.04,3);r.b('gris',0,.66,-.20,.34,.36,.12,.04,3)
    r.c('acier',(0,.94,0),(0,1.04,0),.05,n=12)
    if n!=1: r.b('coquec',0,1.16,.02,.22,.26,.26,.08,4);r.b('noir',0,1.17,.14,.18,.07,.05,.02,3);r.b('rouge',0,1.17,.168,.13,.018,.006,0)
    for e in(-1,1):
        r.c('acier',(e*.26,.80,0),(e*.36,.80,0),.07,n=16)
        if bras_ and not(n==2 and e>0): r.b('coque',e*.41,.78,0,.17,.22,.22,.06,4);r.c('acier',(e*.41,.68,0),(e*.42,.44,.03),.040,n=12);r.b('coquec',e*.42,.52,.03,.12,.20,.13,.04,3);r.c('noir',(e*.42,.42,.0),(e*.42,.42,.07),.055,n=14);r.b('coque',e*.42,.24,.07,.10,.28,.11,.035,3,rx=-.15);r.b('noir',e*.42,.07,.10,.07,.10,.05,.015,2)
        else: r.t('noir',[(e*.36,.80,0),(e*.44,.72,.03),(e*.42,.56,.06)],.012,6);r.t('rouges',[(e*.36,.80,0),(e*.47,.70,0),(e*.46,.60,.02)],.009,6)
        r.c('acier',(e*.13,.02,0),(e*.14,-.16,.01),.05,n=12)
def convoyeur(k,rg):
    """chaîne aérienne et table à rouleaux ; carcasses accrochées, arrêtées à la hauteur du joueur"""
    y=TR;x0,x1=-45.2,-17.4
    for z in(-87.9,-86.9): k.boite('ocre',(x0+x1)/2,y+.62,z,x1-x0,.16,.07,.008)
    for i in range(int((x1-x0)/.32)): x=x0+.16+i*.32;k.cyl('acier',(x,y+.66,-87.86),(x,y+.66,-86.94),.055,n=12)
    for x in np.arange(x0+.3,x1,2.7): [k.boite('charp',float(x),y+.28,z,.10,.56,.08,.006) for z in(-87.9,-86.9)];k.boite('charp',float(x),y+.20,-87.4,.07,.07,1.0,.004)
    k.ipe('jauneu',(x0,4.62,-87.4),(x1,4.62,-87.4),.22,.14,.012);[k.boite('charp',float(x),6.0,-87.4,.08,2.6,.08,.004) for x in np.arange(x0+1.2,x1,5.92)]
    for i,x in enumerate((-19.4,-24.57,-28.2,-36.2,-39.6,-43.6)):
        if abs(x+33.4)<1.6: continue
        k.boite('noir',x,4.46,-87.4,.34,.16,.22,.02);[k.cyl('acier',(x,4.38,-87.4),(x+e*.24,2.0 if i!=1 else 2.0,-87.4),.010,n=5) for e in(-1,1)];k.boite('jauneu',x,1.99,-87.4,.62,.05,.06,.006)
        carcasse(k,x,1.02,-87.4,np.pi*.0+float(rg.normal(0,.05)),rg,i%3);[k.boite('gris',x+e*.14,y+.76,-87.4,.10,.14,.16,.01) for e in(-1,1)]
    # bout de chaîne : portique de contrôle
    [k.boite('laque',-17.0,y+1.3,z,.40,2.6,.24,.03) for z in(-88.35,-86.45)];k.boite('laque',-17.0,y+2.66,-87.4,.40,.24,2.14,.03);k.boite('neonx',-16.79,y+2.66,-87.4,.012,.06,1.7,0);[k.boite('ledr',-16.79,y+.6+i*.3,z,.012,.05,.05,0) for i in range(6) for z in(-88.35,-86.45)];LUM.append(((-16.3,y+2.4,-87.4),14,(1,.20,.14)))
def bras(k,i,rg):
    """bras soudeur : socle fixe, quatre pièces articulées par le jeu (mêmes points que la cinématique)"""
    y=TR;x,yc=BRAS[i];ph=.28*np.sin(i*1.6);a=np.array([x,.79,-91.18]);b=np.array([x-.99,2.92+ph,-90.27]);c=np.array([x-2.64,yc+ph,-87.94])
    k.cyl('charp',(x,y,-91.18),(x,y+.10,-91.18),.62,n=36,ch=.02);k.cyl('ocre',(x,y+.10,-91.18),(x,y+.46,-91.18),.42,.36,n=32,ch=.02);k.cyl('noir',(x,y+.46,-91.18),(x,y+.52,-91.18),.38,n=32);[k.cyl('acier',(x+.53*np.cos(t),y+.10,-91.18+.53*np.sin(t)),(x+.53*np.cos(t),y+.14,-91.18+.53*np.sin(t)),.025,n=6) for t in np.arange(8)*.785]
    k.boite('ocre',x+.62,y+.55,-92.0,.7,1.1,.5,.03);k.boite('noir',x+.62,y+.80,-91.745,.5,.4,.012,.003);k.boite('ledv',x+.44,y+.90,-91.735,.03,.03,.01,0);k.tuyau('noir',[(x+.3,y+.4,-91.9),(x,y+.3,-91.9),(x-.1,y+.35,-91.6)],.04,8)
    # garde-corps de cellule
    for u in(-2.9,1.35):
        k.boite('jauneu',x+u,y+.55,-90.3,.06,1.1,.06,.006);k.boite('jauneu',x+u,y+.55,-92.7,.06,1.1,.06,.006);[k.cyl('jauneu',(x+u,y+h,-92.7),(x+u,y+h,-90.3),.022,n=8) for h in(.56,1.08)]
    def seg(nom,p,q,mats,f): piece(k,mats,nom);f(lambda m:m+'@'+nom,np.array(p,float),np.array(q,float))
    def poutre(q,p,r,w0,w1,mt):
        d=r-p;L=np.linalg.norm(d);d/=L;s=np.array([1.,0,0]);s-=d*s@d;s/=np.linalg.norm(s);n=np.cross(d,s)
        G=[]
        for t in(0,.05,.16,.5,.84,.95,1): w=(w0+(w1-w0)*t)*(.72 if t in(0,1) else 1);C=p+d*L*t;G.append([tuple(C+s*w*u+n*w*v) for u,v in((-.5,-.32),(-.32,-.5),(.32,-.5),(.5,-.32),(.5,.32),(.32,.5),(-.32,.5),(-.5,.32))])
        coque(k,q(mt),G,40);k.tuyau(q('noir'),[tuple(p+d*L*.06+n*w0*.62),tuple(p+d*L*.5+n*w0*.82),tuple(p+d*L*.95+n*w1*.66)],.028,8,.2);[k.boite(q('noir'),*(p+d*L*t+n*w0*.60),.10,.05,.10,.01) for t in(.25,.72)]
    M=['ocre','noir','acier','jauneu']
    seg(f'PW_FactoryArm_{i}_base',a,b,M,lambda q,p,r:(k.cyl(q('ocre'),tuple(p-[.30,0,0]),tuple(p+[.30,0,0]),.27,n=28,ch=.02),k.cyl(q('noir'),tuple(p-[.34,0,0]),tuple(p+[.34,0,0]),.17,n=24),poutre(q,p,r,.40,.30,'ocre')))
    seg(f'PW_FactoryArm_{i}_elbow',b,b,M,lambda q,p,r:(k.cyl(q('acier'),tuple(p-[.21,0,0]),tuple(p+[.21,0,0]),.20,n=26,ch=.015),k.cyl(q('noir'),tuple(p-[.25,0,0]),tuple(p+[.25,0,0]),.12,n=22)))
    seg(f'PW_FactoryArm_{i}_forearm',b,c,M,lambda q,p,r:poutre(q,p,r,.27,.18,'ocre'))
    seg(f'PW_FactoryArm_{i}_wrist',c,c,M,lambda q,p,r:(k.cyl(q('acier'),tuple(p-[.15,0,0]),tuple(p+[.15,0,0]),.12,n=22,ch=.01),k.cyl(q('noir'),tuple(p-[.17,0,0]),tuple(p+[.17,0,0]),.07,n=18)))
    seg(f'PW_FactoryArm_{i}_torch',c,c+[0,-.31,.11],M,lambda q,p,r:(k.cyl(q('noir'),tuple(p),tuple(p+(r-p)*.55),.055,.045,n=16),k.cyl(q('acier'),tuple(p+(r-p)*.55),tuple(r),.028,.014,n=14)))
    if i==0:
        N='PW_FactorySpark_0';piece(k,['arc'],N);t=c+[0,-.31,.11];k.cyl('arc@'+N,tuple(t),tuple(t+[0,-.05,.02]),.035,.004,n=10);[k.boite('arc@'+N,*(t+np.array([np.cos(w)*u,-.02+.5*u-1.2*u*u,np.sin(w)*u])),.008,.008,.03,0,ry=-w) for w in np.arange(0,6.2,.7) for u in(.10,.18,.27)]
def navette(k):
    """navette de pièces, déplacée par le jeu : plateau, vérins, torse posé"""
    N='PW_FactoryShuttle_0';piece(k,['ocre','charp','acier','noir','coque','coquec','jauneu'],N);q=lambda m:m+'@'+N;x,z=-33.97,-87.4
    k.boite(q('charp'),x,.90,z,1.9,.10,1.5,.02);k.boite(q('ocre'),x,1.00,z,1.7,.10,1.3,.02);[k.cyl(q('acier'),(x+a*.6,.95,z+b*.45),(x+a*.6,1.22,z+b*.45),.05,n=14) for a in(-1,1) for b in(-1,1)];k.boite(q('acier'),x,1.24,z,1.5,.05,1.1,.01);[k.boite(q('jauneu'),x+a*.86,1.0,z,.02,.09,1.2,0) for a in(-1,1)]
    k.boite(q('coque'),x,1.42,z,.60,.30,.46,.08,4);k.boite(q('coquec'),x+.05,1.52,z,.36,.14,.34,.05,3);[k.cyl(q('acier'),(x,1.42,z+e*.23),(x,1.42,z+e*.36),.07,n=16) for e in(-1,1)]
def pupitre(k):
    """pupitre de chaîne (−42,95 ; −83,35), tourné vers le couloir ; voyant « PW_FactoryStopLens »"""
    y=TR;x,z=-42.95,-84.25
    k.boite('laque',x,y+.44,z,1.6,.88,.66,.03);k.boite('laquer',x,y+.62,z+.335,1.58,.10,.010,0);k.boite('gris',x,y+.92,z+.04,1.7,.05,.80,.012,rx=-.12 if 0 else .12);image(k,'ecr-usine',(x-.36,y+1.34,z-.12),(0,.1,1),.74,.49,eclat=2.2,d=.01);k.boite('noir',x-.36,y+1.34,z-.16,.80,.55,.05,.012);k.cyl('gris',(x-.36,y+.93,z-.18),(x-.36,y+1.06,z-.18),.03,n=8)
    k.boite('jauneu',x+.48,y+.955,z+.08,.26,.04,.26,.008);k.cyl('noir',(x+.48,y+.97,z+.08),(x+.48,y+1.02,z+.08),.05,n=16);k.cyl('rouge',(x+.48,y+1.02,z+.08),(x+.48,y+1.06,z+.08),.085,.075,n=24,ch=.01);N='PW_FactoryStopLens';piece(k,['roseu'],N);k.cyl('roseu@'+N,(x+.16,y+.97,z+.10),(x+.16,y+1.0,z+.10),.032,n=16);LUM.append(((x,y+1.4,z+.5),13,(.55,.85,1)))
    k.boite('charp',x+.95,y+1.5,z,.08,3.0,.08,.006);[k.cyl(m,(x+.95,y+2.5+i*.14,z),(x+.95,y+2.62+i*.14,z),.06,n=18) for i,m in enumerate(('vVert','ambre','ledr'))]
def baies(k,rg):
    """baies de données d'ORDRE, repérées par leurs câbles"""
    y=TR
    for x in(-26.40,-25.16): k.boite('laque',x,y+1.04,-92.42,.86,2.08,.70,.03);k.boite('noir',x,y+1.06,-92.06,.72,1.90,.02,.004);[k.boite('grisc' if j%3 else 'charp',x,y+.24+j*.17,-92.045,.68,.14,.02,.004) for j in range(10)];[k.boite(str(rg.choice(['ledr','ledr','ambre'])),x-.26+u*.07,y+.27+j*.17,-92.03,.024,.016,.006,0) for j in range(10) for u in range(int(rg.integers(1,6)))];[k.tuyau('noir',[(x+u,y+2.08,-92.4),(x+u,4.4,-92.5),(x+u,4.95,-92.6)],.022,6,.1) for u in(-.2,0,.2)]
    LUM.append(((-25.8,y+1.4,-91.5),10,(1,.24,.18)))
def stock(k,rg):
    """fournitures : bacs de membres, caisses, têtes alignées, presse, armoires"""
    y=TR
    for x in(-45.4,): rayonbacs(R(k,x,y,-92.5,0.),2.4,.60,2.3,rg)
    # étagère des têtes
    x,z=-13.4,-92.55;[k.boite('charp',x+a*1.2,y+1.05,z+b*.22,.05,2.1,.05,.004) for a in(-1,1) for b in(-1,1)]
    for h in(.40,1.0,1.6):
        k.boite('gris',x,y+h,z,2.4,.03,.50,.004)
        for i in range(6):
            if rg.random()<.85: r=R(k,x-1.0+i*.40,y+h+.015,z,float(rg.normal(0,.15)));r.b('coquec' if i%2 else 'coque',0,.13,0,.22,.24,.24,.07,4);r.b('noir',0,.14,.11,.18,.07,.05,.02,3)
    # bacs grillagés de bras et de jambes
    for x,z in((-33.6,-82.0),(-19.9 if 0 else -28.6,-82.0)):
        k.boite('gris',x,y+.10,z,1.5,.06,1.0,.01);[k.boite('gris',x+a*.74,y+.46,z+b*.49,.04,.80,.04,.004) for a in(-1,1) for b in(-1,1)];[(k.boite('grillage' if 'grillage' in k.T else 'verres',x,y+.48,z+b*.49,1.46,.70,.01,0),k.boite('grillage' if 'grillage' in k.T else 'verres',x+b*.74,y+.48,z,.01,.70,.96,0)) for b in(-1,1)]
        for i in range(14): p=np.array([x+float(rg.uniform(-.5,.5)),y+.20+.035*i,z+float(rg.uniform(-.3,.3))]);t=float(rg.uniform(0,6.28));d=np.array([np.cos(t),float(rg.normal(0,.2)),np.sin(t)])*.28;k.cyl('coque' if i%2 else 'coquec',tuple(p-d),tuple(p),.06,.05,n=12);k.cyl('acier',tuple(p),tuple(p+d),.035,n=10)
    # presse à redresser contre le mur ouest
    x,z=-45.9,-88.4;k.boite('vertl',x,y+.40,z,1.5,.80,1.5,.03);[k.cyl('acier',(x+a*.55,y+.8,z+b*.55),(x+a*.55,y+2.6,z+b*.55),.07,n=16) for a in(-1,1) for b in(-1,1)];k.boite('vertl',x,y+2.8,z,1.6,.50,1.6,.04);k.cyl('acier',(x,y+2.55,z),(x,y+1.75,z),.16,n=24);k.boite('gris',x,y+1.62,z,1.0,.22,1.0,.02);k.boite('gris',x,y+.86,z,1.1,.12,1.1,.02);k.boite('coque',x,y+1.02,z,.5,.20,.36,.05,3)
    for x,z,a,n in((-14.6,-89.6,.08,2),(-31.9 if 0 else -42.,-90.8,-.05,2)):
        palette_bois(k,x,y,z,a);[k.boite('laque',x,y+.42+h*.60,z,1.0,.56,.78,.03,ry=a) for h in range(n)];[k.boite('laquer',x,y+.54+h*.60,z,1.01,.08,.79,.004,ry=a) for h in range(n)]
    for x,m in((-37.4,'rouille'),(-36.8,'bleu'),(-22.8,'vertc')): bidon(k,x,y,-81.55,m)
    # caisse de ravitaillement du joueur : socle dégagé (−18,15 ; −83,5)
    eclats(k,'coque',-24.5,-86.2,2.4,.5,20,rg,y,(.02,.07));k.extincteur('rouge','noir',X1-.02,y+.75,-81.7,(-1,0,0))
    image(k,'consigne2',(-20.6,1.95,Z1-.012),(0,0,-1),.62,.88,d=.006);image(k,'recens',(-19.8,1.95,Z1-.012),(0,0,-1),.62,.88,d=.006)
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.06,-84,16,.12,24,0);k.boite('dallet',-9.5,.06,-84,3,.14,24,0);k.boite('briquea',14,8,-84,6,16,24,0);return fin(k)
def observateurs(): return [(x,1.7,z) for x in(-12.6,-16.5,-21.,-25.,-29.,-33.,-37.,-41.,-45.) for z in(-85.2,-83.2)]+[(x,1.7,-89.4) for x in(-16.,-26.5,-35.,-43.)]+[(-8,1.7,-84.4),(-42.95,1.7,-83.1)]
def lumieres(g):
    pose_lumieres(g,.08);g['surface']((-10.9,2.6,-84.4),(-16,0,-84.4),10,(1,.72,.45),4.1,3.4)
    for q in geometrie.lum:
        p,w,c=q[:3];lampe(g,p,w,c,.18,vif=len(q)>3)
