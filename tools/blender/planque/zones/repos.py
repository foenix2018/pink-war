from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.abri import *
# Salle de repos du refuge : salon de noyer, canapés, coin lecture, fenêtres sur l'allée (niveau -4,60)
CENTRE=(-18.4,-2.9,32.4);DMAX=18;SALE=.45;MOUILLE=.0;EXPO=3.0;COUPE=.7
Y=-4.60;H=-.72;X0=-25.65;X1=-11.15;Z0=28.65;Z1=36.15
FEN=((-24.6,-21.4),(-20.6,-17.4),(-16.6,-13.4))
GB=[]
def geometrie():
    k=Kit();palette(k);abri(k,'ocre');rg=np.random.default_rng(151)
    k.boite('coffs',(X0+X1)/2,H+.05,(Z0+Z1)/2,X1-X0,.10,Z1-Z0,0);lames(k,X0,X1,Z0,Z1,rg,y=Y)
    mur(k,'endg',(X0,28.5),(X1,28.5),Y,H,.28,[(5.75,8.55,Y,Y+2.65)]);mur(k,'endc',(-25.80,28.5),(-25.80,36.3),Y,H,.28,[]);mur(k,'endc',(-11.0,28.5),(-11.0,36.3),Y,H,.28,[]);mur(k,'endg',(X0,36.30),(X1,36.30),Y,H,.28,[(a-X0,b-X0,Y+1.05,Y+2.45) for a,b in FEN])
    for x,e in((-19.90,1),(-17.10,-1)): k.boite('acierb',x-e*.004,Y+1.325,28.5,.06,2.65,.30,.006)
    k.boite('acierb',-18.5,Y+2.68,28.5,2.9,.07,.30,.006);[k.boite('led',-18.5,Y+2.638,28.5+e*.154,2.6,.014,.006,0) for e in(-1,1)];k.boite('acierc',-18.5,Y+.003,28.5,2.8,.008,.30,.001)
    poutres(k,X0,X1,np.arange(Z0+1.,Z1-.3,2.2),H);soubassement(k,X0,X1,Z0,Z1,Y,[('n',-19.94,-17.06)])
    # fenêtres : châssis d'acier, vitrage, tablette de noyer, plantes retombantes
    for a,b in FEN:
        m=(a+b)/2
        for z in(36.17,36.43): k.boite('acierb',m,Y+1.05,z,b-a+.08,.06,.05,.004);k.boite('acierb',m,Y+2.45,z,b-a+.08,.06,.05,.004);[k.boite('acierb',x,Y+1.75,z,.05,1.46,.05,.004) for x in(a,b)]
        [k.boite('acierb',x,Y+1.75,36.30,.035,1.4,.05,.004) for x in(a+(b-a)/3,b-(b-a)/3)];k.boite('verref',m,Y+1.75,36.30,b-a,1.4,.008,0);k.boite('noyer',m,Y+1.075,36.10,b-a+.16,.035,.24,.006,seg=2)
        k.boite('noyer',m,Y+2.62,36.02,b-a+.3,.17,.22,.008,seg=2);[liane(k,a+.15+i*(b-a-.3)/6,Y+2.66,35.98,float(rg.uniform(.25,.7)),rg) for i in range(7)];k.boite('led',m,Y+2.53,35.94,b-a,.010,.012,0)
        [k.cyl(('terrec','bleul','ocrel')[i%3],(a+.4+i*(b-a-.8)/2,Y+1.094,36.09),(a+.4+i*(b-a-.8)/2,Y+1.19,36.09),.045,.058,n=20) or buisson(k,a+.4+i*(b-a-.8)/2,Y+1.24,36.09,.09,.22,rg,13) for i in range(3)]
    # salon ouest : grand tapis, canapé de cuir, table basse, mur média
    tapis(k,-22.9,32.9,4.6,3.2,'bordt','lainef',('lainec','ocrel'),Y,0,rg)
    canape(k,-23.0,34.90,0,3.80,'cuirn','noyer',[(-1.35,'bordt',.12),(-.8,'lainec',-.10),(1.35,'bleut',-.14)],rg,.86,Y,(.75,'laine'))
    canape(k,-15.0,34.90,0,3.80,'bleut','noyer',[(-1.3,'ocrel',.10),(1.25,'bordt',-.12),(.75,'lainec',.08)],rg,.86,Y,(-.55,'bordt'))
    x,z=-22.80,32.70
    k.boite('noyer',x,Y+.485,z,2.08,.045,.88,.012,seg=3);k.boite('noyerf',x,Y+.17,z,1.80,.03,.66,.006,seg=2);[k.tuyau('acierb',[(x+e*.88,Y+.01,z-.34),(x+e*.92,Y+.46,z-.36),(x+e*.92,Y+.46,z+.36),(x+e*.88,Y+.01,z+.34)],.014,10,.04,3) for e in(-1,1)]
    y=Y+.508;tasse(k,x-.62,y,z+.18,'bordl',1.2);tasse(k,x+.58,y,z-.20,'bleul',4.);vase(k,x+.05,y,z-.05,.20,'terrec',rg,8);[k.boite(m,x-.35+.02*i,y+.012+i*.022,z-.16,.24,.020,.17,.002,ry=.14*i) for i,m in enumerate(('bleul','ocrel','bordl'))];k.boite('noir',x+.36,y+.010,z+.20,.17,.018,.05,.006,seg=2,ry=.5);[k.boite('chene',x+.72,y+.012+(i//3)*.024,z+.16+(i%3)*.03,.09,.022,.026,.002,ry=0 if (i//3)%2 else .0) for i in range(12)]
    [k.boite(m,x-.4+i*.45,Y+.20,z,.30,.03,.22,.003,ry=.1*i) for i,m in enumerate(('papier','kraft','bleul'))]
    k.boite('noyerf',-22.85,Y+1.55,Z0+.010,4.4,2.75,.018,0);ondulee(k,(-25.05,Y+.18,Z0+.036),(1,0,0),(0,1,0),4.4,2.75,np.random.default_rng(64),(0,0,1),('tole','galva','tole','grisc'))
    k.boite('noir',-22.85,Y+1.44,Z0+.16,1.86,1.08,.07,.012,seg=2);image(k,'photo3',(-22.85,Y+1.44,Z0+.1965),(0,0,1),1.80,1.02,eclat=1.2,d=.002);k.boite('noyer',-22.85,Y+.42,Z0+.22,2.6,.05,.40,.008,seg=2);k.boite('noyerf',-22.85,Y+.25,Z0+.21,2.5,.29,.36,.006);[k.boite('laiton',-22.85+e*.62,Y+.33,Z0+.396,.18,.012,.014,.003) for e in(-1,1)]
    k.boite('noir',-22.85,Y+.49,Z0+.24,.80,.08,.09,.016,seg=2);k.boite('led',-22.85,Y+2.0,Z0+.10,1.7,.010,.012,0);[k.cyl(m,(-23.85+i*.08,Y+.446,Z0+.24),(-23.85+i*.08,Y+.56+.03*(i%2),Z0+.24),.03,n=16) for i,m in enumerate(('terrec','ocrel'))]
    lampadaire(k,-20.65,35.0,(-21.4,Y+.6,34.2),1.92,'noir','chaud',Y);fauteuil(k,-25.0,31.4,-np.pi/2,'bordt','noyerf',Y) if 0 else None
    # desserte à café, console d'entrée, bibliothèque, chariot, casiers, culture
    r=R(k,-25.32,Y,33.475,np.pi/2);r.b('noyer',0,.46,0,1.53,.84,.56,.010,2);[r.b('noyerf',u,.46,.287,.72,.76,.014,.005,2) for u in(-.375,.375)];[r.b('laiton',u,.58,.304,.014,.18,.016,.004) for u in(-.06,.06)];r.b('laqueb',0,.90,0,1.56,.035,.61,.006,2);r.b('noir',0,.03,0,1.44,.06,.46,.003)
    r.b('acierc',-.42,1.10,-.04,.38,.36,.36,.030,3);r.b('noir',-.42,1.02,.15,.24,.10,.06,.008);r.b('ecranb',-.42,1.20,.143,.14,.04,.004,0);[r.c('ivoireu',(-.56+i*.10,1.28,-.04),(-.56+i*.10,1.36,-.04),.034,.040,n=16) for i in range(4)];r.c('acierc',(.10,.918,-.06),(.10,1.10,-.06),.085,.07,n=26,ch=.006);r.c('noir',(.10,1.10,-.06),(.10,1.125,-.06),.03,n=14);[r.c(m,(.36+i*.11,.918,-.10),(.36+i*.11,1.08,-.10),.045,n=18) for i,m in enumerate(('ocrel','bordl','vertl'))];[r.k.cyl('ivoireu',r.M(.40+.10*i,.918,.12),r.M(.40+.10*i,.995,.12),.032,.038,n=16) for i in range(3)]
    k.boite('noyer',X0+.13,Y+1.55,33.475,.24,.03,1.5,.005,seg=2);k.boite('noyer',X0+.13,Y+1.92,33.475,.24,.03,1.5,.005,seg=2);livres(k,X0+.13,Y+1.935,32.8,33.5,.17,1,rg,.24);[k.cyl(m,(X0+.13,Y+1.566,32.9+i*.14),(X0+.13,Y+1.70,32.9+i*.14),.045,n=18) for i,m in enumerate(('passp','ocrel','passp','bordl','passp'))];buisson(k,X0+.13,Y+2.03,33.95,.12,.26,rg,16)
    r=R(k,-14.74,Y,28.89,0);r.b('noyer',0,.92,0,2.06,.045,.46,.010,2);r.b('noyer',0,.70,-.02,1.9,.30,.38,.008,2);[r.b('noyerf',u,.70,.175,.60,.24,.014,.005,2) for u in(-.63,0,.63)];[r.b('laiton',u,.70,.190,.14,.012,.014,.003) for u in(-.63,0,.63)];[r.t('acierb',[(e*.92,.02,-.18),(e*.96,.88,-.18),(e*.96,.88,.18),(e*.92,.02,.18)],.014,10,.04,3) for e in(-1,1)]
    vase(k,-15.45,Y+.945,28.88,.24,'bleul',rg,9);k.boite('planche',-14.6,Y+.955,28.90,.50,.022,.30,.006,seg=2);[tasse(k,-14.72+i*.13,Y+.967,28.90+.04*(i%2),('ivoireu','ocrel','bordl')[i],i*1.) for i in range(3)];lampebureau(k,-14.02,Y+.945,28.84,np.pi/2)
    cadre(k,'affrefuge',(-15.3,Y+1.95,Z0+.004),(0,0,1),.70,1.0,'noir',.0,False);cadre(k,'photo1',(-13.9,Y+1.95,Z0+.004),(0,0,1),1.1,.8,'noyerf',.05);[cadre(k,n,(X0+.004,Y+1.75,zz),(1,0,0),1.0,.72,'noyerf',.05) for n,zz in(('photo4',30.0),('photo2',31.3))]
    F=pose(k,rg,X0,X1,Z0,Z1,Y,faces={'rayonnage':'n','retours':'n','culture':'n','sac-rose':'n'})
    r=R(k,-11.70,Y,34.20,-np.pi/2)
    for j in range(6):   # casiers personnels en noyer, niches ouvertes au-dessus
        u=-1.35+.225+j*.45;r.b('noyerf',u,1.22,-.01,.446,2.42,.60,.006,2);r.b('noyer' if j%2 else 'chene',u,.93,.302,.424,1.72,.022,.006,2);r.b('laiton',u+.15,.98,.318,.014,.16,.016,.004);r.b('noir',u,2.12,.292,.40,.52,.006,0);r.b('papier',u,1.62,.3145,.16,.05,.003,0)
        q=int(rg.integers(4));q==0 and r.m(str(rg.choice(['bordt','bleut','laine'])),u,2.0,.20,.34,.18,.20,3,8,plis=.004,graine=j);q==1 and r.b(str(rg.choice(['kraft','ocrel'])),u,1.98,.20,.28,.22,.18,.006,2);q==2 and [r.b(str(rg.choice(['bleul','bordl','ocrel','vertl'])),u-.13+i*.04,1.98,.22,.034,.22,.15,.002) for i in range(6)]
    for x_ in(-24.40,-15.60): cachepot(k,x_,Y,35.80,.27,rg,.48,'terrec');buisson(k,x_,Y+.80,35.80,.36,1.35,rg,28)
    # coin est : tapis, table ronde de jeu, deux fauteuils, suspension
    tapis(k,-15.0,32.6,3.6,2.8,'bleut','lainef',('lainec','bordt'),Y,.03,rg)
    for x_ in(-22.8,-15.0): [suspension(k,x_+u,Y+2.08,32.7,H,'noir',.20) for u in(-.55,.55)]
    k.gaine('galva',(X0+.1,H-.30,30.0),(X1-.1,H-.30,30.0),.15,1.8,'acier');GB[:]=guirlande(k,(X0+.1,H-.38,31.0),(X1-.1,H-.38,31.0),.30,.62,'guirl',None,rg)
    for x_ in(-20.6,-13.6): reglette(k,x_,30.4,1.9,H,'x','tubec')
    k.extincteur('rouge','noir',-16.6,Y+.85,Z0,(0,0,1));interrupteur(k,(-16.85,Y+1.2,Z0),(0,0,1))
    [print('non modélisé',f) for f in F if not f[2]];garnir(k,rg,X0,X1,28.64,36.16,Y,8,types=(2,1,0,2,1,4,2,3));return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betcirc',-18.4,Y-.05,39.5,15,.1,6,0);k.boite('coffs',-18.4,Y+4.3,39.5,15,.1,6,0);k.boite('betcirc',-18.4,Y-.05,26.0,15,.1,4.6,0);k.boite('led',-18.4,Y+3.6,39.8,8,.05,.05,0);return fin(k)
def observateurs(): return [(x,Y+y,z) for y in(.6,1.7,2.7) for x,z in((-24.8,29.6),(-22.9,30.2),(-20.6,30.2),(-18.5,29.6),(-16.4,30.2),(-14.2,30.2),(-12.2,29.8),(-25.0,31.9),(-22.9,31.5),(-20.7,32.6),(-18.4,32.0),(-17.4,33.6),(-15.0,32.6),(-12.8,32.2),(-20.0,34.2),(-12.8,34.6),(-18.5,27.4),(-18.5,38.4))]
def lumieres(g):
    for x,y,z in GB: lampe(g,(x,y,z),9,(1,.72,.44),.05)
    g['nuit'](.05,(.5,.5,.6))
    for x in(-22.8,-15.0):
        for u in(-.55,.55): lampe(g,(x+u,Y+2.06,32.7),18,(1,.72,.42),.06)
    for a,b in FEN: g['surface'](((a+b)/2,Y+2.52,35.93),((a+b)/2,Y+1.0,35.6),7,(1,.76,.5),b-a,.03);g['surface'](((a+b)/2,Y+1.75,36.6),((a+b)/2,Y+1.2,34),12,(1,.82,.64),b-a,1.3)
    lampe(g,(-21.0,Y+1.72,34.5),14,(1,.74,.44),.07);g['surface']((-22.85,Y+1.44,28.88),(-22.85,Y+1.2,31),14,(.80,.55,.80),1.8,1.0)
    for x in(-20.6,-13.6): g['surface']((x,H-.30,30.4),(x,Y,30.4),30,(1,.86,.68),1.8,.12)
    lampe(g,(-13.9,Y+1.32,28.9),4,(1,.72,.42),.05);g['surface']((-18.5,Y+3.2,26.6),(-18.5,Y+1.2,29.4),24,(1,.80,.60),2.6,.5)
