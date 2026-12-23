from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.abri import *
# Réfectoire du refuge : cuisine ouverte, long comptoir, cinq grandes tables, murs de noyer (niveau -4,60)
CENTRE=(18.3,-2.9,22.5);DMAX=20;SALE=.50;MOUILLE=.0;EXPO=3.0*.82;COUPE=.7
Y=-4.60;H=-.72;X0=10.95;X1=25.75;Z0=16.45;Z1=28.15
FEN=((11.9,15.6),(20.9,23.1))   # vitrines sur la cour
def assiette(k,x,y,z,rg,plein=True):
    k.cyl('ivoireu',(x,y,z),(x,y+.012,z),.075,.125,n=28);k.cyl('ivoireu',(x,y+.012,z),(x,y+.017,z),.125,.128,n=28);k.cyl('laqueb',(x,y+.0125,z),(x,y+.0135,z),.092,n=24)
    if plein: k.cyl('ocrel',(x,y+.0135,z),(x,y+.0150,z),.084,n=20);[mou(k,str(rg.choice(['fruitv','fruito','kraft'])),x+float(rg.uniform(-.045,.045)),y+.020,z+float(rg.uniform(-.045,.045)),.032,.018,.028,2.2,5) for _ in range(3)]
def couverts(k,x,y,z,ry):
    M=repere(x,y,z,ry)
    for u in(-.165,.165,.190): k.boite('acierc',*M(u,.003,.01),.013,.004,.17,.0015,ry=ry);k.boite('acierc',*M(u,.0035,-.085),.022 if u<.18 else .016,.004,.05,.0015,ry=ry)
def table(k,x,z,w,d,h,rg):
    """table de réfectoire : plateau de trois planches épaisses, piètement d'acier en X, chemin de lin, couverts"""
    for i in(-1,0,1): k.boite('noyer',x,Y+h-.024,z+i*d/3,w,.048,d/3-.004,.008,seg=2)
    for u in(-w/2+.34,w/2-.34):
        for s in(-1,1): k.cyl('acierb',(x+u,Y+.02,z+s*(d/2-.10)),(x+u,Y+h-.05,z-s*(d/2-.22)),.022,n=12)
        k.boite('acierb',x+u,Y+.012,z,.07,.024,d-.10,.005,seg=2);k.boite('acierb',x+u,Y+h-.056,z,.08,.016,d-.14,.004)
    k.cyl('acierb',(x-w/2+.34,Y+h*.5,z),(x+w/2-.34,Y+h*.5,z),.016,n=12)
    k.boite('toile',x,Y+h+.0015,z,w+.002,.003,.24,.001);[k.boite('bordt',x,Y+h+.0024,z+s*.095,w+.0025,.003,.012,0) for s in(-1,1)]
    y=Y+h+.001
    for sx in(-.70,.70):
        for s in(-1,1):
            q=x+sx;ry=0 if s>0 else np.pi;m=rg.random();assiette(k,q,y,z+s*(d/2-.20),rg,m<.6);couverts(k,q,y,z+s*(d/2-.20),ry);k.cyl('verre',(q+.20*s,y,z+s*.16),(q+.20*s,y+.10,z+s*.16),.030,.034,n=18)
            if m<.6: tasse(k,q-.22*s,y,z+s*.19,('bordl','bleul','ocrel','vertl')[int(rg.integers(4))],float(rg.uniform(0,6)))
    k.cyl('verrebt',(x-.18,y,z),(x-.18,y+.19,z),.044,n=20);k.cyl('verrebt',(x-.18,y+.19,z),(x-.18,y+.27,z),.044,.016,n=20);k.cyl('laiton',(x-.18,y+.27,z),(x-.18,y+.29,z),.018,n=14)
    k.boite('planche',x+.16,y+.010,z,.34,.020,.19,.006,seg=2);mou(k,'kraft',x+.16,y+.062,z,.27,.09,.12,2.3,10,plis=.004,graine=int(rg.integers(99)));vase(k,x+.0,y,z,.16,('terrec','bleul','ocrel')[int(rg.integers(3))],rg,6)
def cuisine(k,rg):
    # comptoir de service : façade de lattes, plan d'inox et de noyer, vitrine chaude, rail à plateaux
    x0,x1,z0,z1=12.35,24.05,17.19,18.17;h=1.04;xm=(x0+x1)/2;L=x1-x0
    k.boite('acierb',xm,Y+.06,(z0+z1)/2,L-.08,.12,z1-z0-.14,.004);k.boite('vertl',xm,Y+.52,(z0+z1)/2-.02,L-.02,.84,z1-z0-.10,.006);[k.boite('noyer',float(x),Y+.54,z1-.055,.052,.80,.028,.006) for x in np.arange(x0+.05,x1,.082)]
    k.boite('noyer',xm,Y+h-.025,z1-.16,L,.05,.32,.010,seg=2);k.boite('acierc',xm,Y+h-.028,z0+.33,L,.044,.66,.006,seg=2);k.boite('led',xm,Y+.945,z1-.045,L-.1,.010,.012,0);k.boite('acierc',xm,Y+.115,z1-.035,L-.1,.11,.010,.002)
    for i in range(3): k.cyl('acierc',(x0+.4,Y+.80,z1+.05+i*.075),(x0+.4+6.6,Y+.80,z1+.05+i*.075),.0,n=4) if 0 else None
    for i,x in enumerate((14.2,15.0,15.8)):   # bacs gastronomes
        k.boite('acierb',x,Y+h+.001,z0+.34,.62,.010,.48,.004);k.boite(('ocrel','fruitv','bordl')[i],x,Y+h+.004,z0+.34,.54,.012,.40,.002);[mou(k,('ocrel','fruitv','bordl')[i],x+float(rg.uniform(-.22,.22)),Y+h+.012,z0+.34+float(rg.uniform(-.15,.15)),.07,.030,.06,2.2,4) for _ in range(9)];k.tuyau('acierc',[(x+.10,Y+h+.02,z0+.40),(x+.18,Y+h+.12,z0+.62),(x+.24,Y+h+.15,z0+.70)],.007,8,.03,3)
    k.boite('verre',15.0,Y+h+.36,z1-.20,2.7,.42,.010,.002,rx=-.22);[k.boite('acierc',x,Y+h+.28,z1-.24,.03,.56,.03,.004) for x in(13.66,16.34)];k.boite('acierc',15.0,Y+h+.565,z0+.52,2.8,.03,.50,.006,seg=2);k.boite('chaud',15.0,Y+h+.545,z0+.46,2.5,.008,.12,0)
    for i in range(14): assiette(k,17.2+.32*(i//7),Y+h+(i%7)*.017,z0+.34,rg,False)
    k.boite('acierc',18.35,Y+h+.20,z0+.36,.52,.40,.44,.030,seg=3);k.boite('noir',18.35,Y+h+.19,z0+.60,.30,.10,.05,.008);k.boite('ecranb',18.35,Y+h+.32,z0+.582,.20,.05,.004,0);[k.cyl('ivoireu',(18.17+j*.12,Y+h+.40,z0+.32),(18.17+j*.12,Y+h+.48,z0+.32),.036,.042,n=16) for j in range(4)]
    for i,x in enumerate((19.4,20.0)): k.cyl('acierc',(x,Y+h,z0+.36),(x,Y+h+.42,z0+.36),.15,n=32,ch=.012);k.cyl('acierc',(x,Y+h+.42,z0+.36),(x,Y+h+.46,z0+.36),.152,.05,n=32);k.cyl('noir',(x,Y+h+.46,z0+.36),(x,Y+h+.49,z0+.36),.022,n=14);k.tuyau('acierc',[(x,Y+h+.07,z0+.50),(x,Y+h+.07,z0+.56),(x,Y+h+.03,z0+.57)],.011,10,.02,3);k.boite(('ocret','roset')[i],x,Y+h+.24,z0+.512,.12,.07,.004,.001)
    k.boite('planche',21.4,Y+h+.02,z0+.38,.86,.040,.44,.010,seg=2);[mou(k,'kraft',21.1+i*.20,Y+h+.09,z0+.38,.15,.11,.34,2.3,9,plis=.004,graine=i) for i in range(4)]
    for i in range(9): k.cyl('verre',(22.4+(i%3)*.10,Y+h,z0+.24+(i//3)*.10),(22.4+(i%3)*.10,Y+h+.11,z0+.24+(i//3)*.10),.033,.037,n=16)
    k.boite('noyer',23.3,Y+h+.05,z0+.40,.44,.10,.34,.008,seg=2);[k.boite('acierc',23.14+j*.08,Y+h+.115,z0+.40,.014,.05,.22,.002) for j in range(5)]
    # mur du fond : crédence de faïence, plan de cuisson, étagères, hotte ; les cuisiniers gardent leur couloir
    for i,x in enumerate(np.arange(11.12,25.7,.15)): pass
    k.boite('grisc',18.2,Y+1.32,Z0+.006,12.6,.96,.012,0);[k.boite('joint',18.2,Y+float(y),Z0+.0125,12.6,.004,.001,0) for y in np.arange(.90,1.8,.10)];[k.boite('joint',float(x),Y+1.32,Z0+.0127,.004,.96,.001,0) for x in np.arange(12.0,24.5,.20)]
    for y in(1.86,2.20): k.boite('noyer',18.2,Y+y,Z0+.13,12.2,.032,.25,.005,seg=2);[k.boite('acierb',float(x),Y+y-.09,Z0+.05,.02,.16,.08,.003) for x in np.arange(12.3,24.4,1.5)]
    k.boite('led',18.2,Y+1.838,Z0+.20,12.0,.008,.02,0)
    u=12.3
    while u<24.2:
        q=int(rg.integers(5));y=Y+1.877
        if q==0: r=float(rg.uniform(.10,.15));e=float(rg.uniform(.12,.22));k.cyl('acierc',(u+r,y,Z0+.14),(u+r,y+e,Z0+.14),min(r,.115),n=28,ch=.006);k.cyl('acierc',(u+r,y+e,Z0+.14),(u+r,y+e+.02,Z0+.14),min(r,.115)+.003,.03,n=28);u+=2*r+.10
        elif q==1: [k.cyl('ivoireu',(u+.10,y+j*.016,Z0+.13),(u+.10,y+j*.016+.012,Z0+.13),.07,.105,n=22) for j in range(int(rg.integers(4,9)))];u+=.28
        elif q==2: [k.cyl('passp',(u+.05+j*.11,y,Z0+.12),(u+.05+j*.11,y+.16,Z0+.12),.045,n=18) or k.cyl('laiton',(u+.05+j*.11,y+.16,Z0+.12),(u+.05+j*.11,y+.18,Z0+.12),.043,n=18) for j in range(3)];u+=.42
        elif q==3: buisson(k,u+.10,y+.13,Z0+.13,.10,.20,rg,12);k.cyl('terrec',(u+.10,y,Z0+.13),(u+.10,y+.10,Z0+.13),.050,.065,n=20);u+=.30
        else: k.boite(str(rg.choice(['kraft','bordl','vertl'])),u+.10,y+.11,Z0+.12,.16,.22,.15,.006,seg=2);u+=.27
        if rg.random()<.6: [k.cyl(str(rg.choice(['ivoireu','bleul','bordl'])),(u-.12,Y+2.217+j*.05,Z0+.13),(u-.12,Y+2.217+j*.05+.045,Z0+.13),.05,.075,n=18) for j in range(3)]
    for x in(13.4,17.1,22.6): k.cyl('acierb',(x-.6,Y+1.70,Z0+.05),(x+.6,Y+1.70,Z0+.05),.008,n=8);[k.cyl('acierc',(x-.5+j*.17,Y+1.70-.20-.04*(j%3),Z0+.055),(x-.5+j*.17,Y+1.70,Z0+.055),.006,n=8) for j in range(7)]
    k.boite('acierc',18.2,Y+2.66,Z0+.44,5.2,.34,.86,.02,seg=2);k.boite('acierb',18.2,Y+2.48,Z0+.44,5.0,.03,.76,.004);[k.boite('tubec',x,Y+2.462,Z0+.62,1.3,.008,.10,0) for x in(16.6,18.2,19.8)];k.gaine('galva',(18.2,H-.30,Z0+.40),(18.2,H-.30,Z1-.1),.20,1.8,'acier');k.cyl('galva',(18.2,Y+2.83,Z0+.42),(18.2,H-.28,Z0+.42),.18,n=28)
    k.boite('acierb',14.2,Y+2.72,Z0+.05,2.3,.70,.06,.010,seg=2);image(k,'tableau',(14.2,Y+2.72,Z0+.082),(0,0,1),1.9,.62,eclat=1.,d=.002)
def geometrie():
    k=Kit();palette(k);abri(k);rg=np.random.default_rng(149)
    k.boite('coffs',(X0+X1)/2,H+.05,(Z0+Z1)/2,X1-X0,.10,Z1-Z0,0);dalles_sol(k,'betcirc',X0,X1,Z0,18.6,1.36,Y);lames(k,X0,X1,18.6,Z1,rg,y=Y)
    k.boite('acierc',(X0+X1)/2,Y+.002,18.6,X1-X0,.006,.05,.001)
    mur(k,'endg',(X0,16.30),(X1,16.30),Y,H,.28,[]);mur(k,'endg',(10.80,16.3),(10.80,28.3),Y,H,.28,[]);mur(k,'endg',(25.90,16.3),(25.90,28.3),Y,H,.28,[]);mur(k,'endg',(X0,28.30),(X1,28.30),Y,H,.28,[(5.75,9.15,Y,Y+2.65)]+[(a-X0,b-X0,Y+.95,Y+2.45) for a,b in FEN])
    for x,e in((16.70,1),(20.10,-1)): k.boite('acierb',x-e*.004,Y+1.325,28.30,.06,2.65,.30,.006)
    k.boite('acierb',18.4,Y+2.68,28.30,3.5,.07,.30,.006);[k.boite('led',18.4,Y+2.638,28.30+e*.154,3.2,.014,.006,0) for e in(-1,1)];k.boite('acierc',18.4,Y+.003,28.30,3.4,.008,.30,.001)
    for a,b in FEN:
        m=(a+b)/2;n=max(2,round((b-a)/1.15))
        for z in(28.17,28.43): k.boite('acierb',m,Y+.95,z,b-a+.08,.06,.05,.004);k.boite('acierb',m,Y+2.45,z,b-a+.08,.06,.05,.004);[k.boite('acierb',x,Y+1.70,z,.05,1.56,.05,.004) for x in(a,b)]
        [k.boite('acierb',a+(b-a)*j/n,Y+1.70,28.30,.035,1.5,.05,.004) for j in range(1,n)];k.boite('verref',m,Y+1.70,28.30,b-a,1.5,.008,0);k.boite('noyer',m,Y+.975,28.10,b-a+.16,.035,.24,.006,seg=2)
        [k.cyl(('terrec','bleul','ocrel')[i%3],(a+.35+i*(b-a-.7)/3,Y+.994,28.09),(a+.35+i*(b-a-.7)/3,Y+1.09,28.09),.045,.058,n=20) or buisson(k,a+.35+i*(b-a-.7)/3,Y+1.15,28.09,.09,.22,rg,13) for i in range(4)]
    poutres(k,X0,X1,np.arange(Z0+1.0,Z1-.4,2.2),H);soubassement(k,X0,X1,18.6,Z1,Y,[('n',X0,X1),('s',16.66,20.14)])
    cuisine(k,rg)
    for x,z,w,d in((13.40,21.50,2.60,.86),(18.30,20.90,2.60,.86),(23.25,21.50,2.60,.86),(13.45,25.40,2.60,.86),(23.35,25.40,2.60,.86)):
        table(k,x,z,w,d,.81,rg)
        for u in(-.705,.705):
            for s in(-1,1): chaise(k,x+u,z+s*.78,0 if s>0 else np.pi,'noyerf',('bordt','lainef','bleut','laine')[int(rg.integers(4))],Y)
        for u in(-.80,0,.80): suspension(k,x+u,Y+2.04,z,H,'noir',.19)
    # mur est : bardage de noyer, deux grandes fenêtres-écrans sur Vesper, plantes ; mur ouest : photos du refuge
    k.boite('noyerf',X1-.012,Y+1.62,23.4,.022,3.2,9.3,0);[ondulee(k,(X1-.038,Y+.03,a_),(0,0,1),(0,1,0),b_-a_,3.16,np.random.default_rng(66+i_),(-1,0,0),('tole','galva','tole','grisc')) for i_,(a_,b_) in enumerate(((18.8,20.25),(22.95,24.05),(26.75,28.0)))]
    for z,n in((21.6,'photo0'),(25.4,'photo3')):
        k.boite('acierb',X1-.05,Y+1.85,z,.09,1.62,2.72,.010,seg=2);image(k,n,(X1-.098,Y+1.85,z),(-1,0,0),2.56,1.46,eclat=1.2,d=.002);k.boite('noyerf',X1-.09,Y+1.02,z,.18,.03,2.8,.006,seg=2)
        for y in(.35,2.95): k.boite('noyer',X1-.036,Y+y,z,.030,.5,2.60,.004)
        for u in(-1.05,1.05): k.cyl('terrec',(X1-.12,Y+1.035,z+u),(X1-.12,Y+1.12,z+u),.045,.058,n=20);buisson(k,X1-.13,Y+1.18,z+u,.10,.22,rg,14)
    for z in(20.9,22.1,23.3): cadre(k,('photo1','photo2','photo4')[int(round((z-20.9)/1.2))],(X0+.004,Y+1.78,z),(1,0,0),1.0,.72,'noyerf',.05)
    k.boite('ardoise' if 'ardoise' in k.T else 'noir',X0+.02,Y+1.75,26.1,.03,1.2,1.9,.008,seg=2);k.boite('noyer',X0+.028,Y+1.12,26.1,.06,.04,1.95,.004);image(k,'affrefuge',(X0+.0365,Y+1.75,25.7),(1,0,0),.78,1.10,d=.002);[k.boite(('papier','bleuc','kraft')[i%3],X0+.0375,Y+1.45+.28*(i//2),26.45+.30*(i%2),.002,.21,.15,0,rx=.05*(i%3-1)) for i in range(6)]
    r=R(k,11.40,Y,18.95,np.pi/2);epicerie(r,1.82,.50,2.18,rg);r=R(k,24.29,Y,27.80,np.pi);epicerie(r,1.82,.50,2.18,rg);r=R(k,24.75,Y,17.25,0);froid(r,.86,.95,2.18)
    # retour plateaux près de la porte : desserte, bacs, plante ; lierre au-dessus du comptoir
    k.extincteur('rouge','noir',16.0,Y+.85,Z1,(0,0,-1));interrupteur(k,(20.45,Y+1.2,Z1),(0,0,-1));cachepot(k,11.35,Y,27.75,.24,rg,.46,'terrec');buisson(k,11.35,Y+.74,27.75,.38,1.25,rg,26)
    for x in(12.9,23.5): k.boite('noyer',x,Y+2.92,18.35,1.1,.16,.20,.008,seg=2);[liane(k,x-.4+i*.2,Y+2.95,18.42,float(rg.uniform(.35,.8)),rg) for i in range(5)];[k.cyl('noir',(x+e*.5,Y+3.0,18.35),(x+e*.5,H,18.35),.006,n=6,bouts=False) for e in(-1,1)]
    for z in(23.45,): [reglette(k,x,z,2.2,H,'x','tubec') for x in(13.4,18.35,23.3)]
    for x in(13.0,23.6): reglette(k,x,17.5,2.0,H,'x','tube')
    k.chemin('galva',(X0+.1,H-.30,19.3),(X1-.1,H-.30,19.3),.26,.05,[('cable',.014),('noir',.018),('cable',.012)],H,1.8)
    garnir(k,rg,X0,X1,16.44,28.16,Y,9,types=(1,0,3,1,2,0,3,2,1));return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betcirc',18.4,Y-.05,31.0,14,.1,5.2,0);k.boite('coffs',18.4,Y+4.3,33.5,14,8,.1,0);k.boite('led',18.4,Y+3.6,30.5,5,.05,.05,0);return fin(k)
def observateurs(): return [(x,Y+y,z) for y in(.6,1.7,2.7) for x,z in((12.0,16.8),(15.5,16.8),(19.,16.8),(22.5,16.8),(12.3,19.3),(15.8,19.2),(20.8,19.2),(24.6,19.4),(15.8,21.6),(20.8,21.6),(11.7,23.4),(15.8,23.4),(18.3,23.2),(21.,23.4),(24.9,23.4),(16.2,26.0),(18.3,26.4),(20.6,26.2),(12.4,27.4),(22.,27.4),(18.4,29.8))]
def lumieres(g):
    g['nuit'](.05,(.5,.5,.6))
    for x,z in((13.40,21.50),(18.30,20.90),(23.25,21.50),(13.45,25.40),(23.35,25.40)):
        for u in(-.80,0,.80): lampe(g,(x+u,Y+2.02,z),15,(1,.72,.42),.06)
    g['surface']((18.2,Y+1.83,Z0+.20),(18.2,Y,Z0+.35),30,(1,.76,.5),12.0,.03);g['surface']((15.0,Y+1.58,17.65),(15.0,Y+1,17.55),16,(1,.66,.34),2.5,.12)
    for x in(16.6,18.2,19.8): g['surface']((x,Y+2.45,Z0+.62),(x,Y,Z0+.7),16,(1,.90,.76),1.3,.10)
    for x in(13.0,23.6): g['surface']((x,H-.30,17.5),(x,Y,17.5),30,(1,.95,.88),1.9,.12)
    for x in(13.4,18.35,23.3): g['surface']((x,H-.30,23.45),(x,Y,23.45),30,(1,.86,.68),2.1,.12)
    for z in(21.6,25.4): g['surface']((X1-.12,Y+1.85,z),(X1-3,Y+1.2,z),16,(.75,.55,.85),2.5,1.4)
    for a,b in FEN: g['surface'](((a+b)/2,Y+1.70,28.62),((a+b)/2,Y+1.1,26),12,(1,.82,.64),b-a,1.3)
    g['surface']((18.4,Y+3.2,30.4),(18.4,Y+1.2,27.6),30,(1,.80,.60),3.2,.5)
