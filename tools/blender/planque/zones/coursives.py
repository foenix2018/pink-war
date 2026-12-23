from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.rue import lettres,enseigne,panneau
from zones.refuge import *
# Coursives hautes : escaliers suspendus, belvédère et logements au-dessus de l'appartement, atelier et dépôt des Archives, toitures
CENTRE=(12.,6.2,15.5);DMAX=34;SALE=.7;MOUILLE=.0;EXPO=3.2;COUPE=.8
def poteau(k,x,z,y0,y1,r=.07): k.boite('acierb',x,(y0+y1)/2,z,2*r,y1-y0,2*r,.010,seg=2);[k.boite('acierb',x,y,z,.26,.02,.26,.004) for y in(y0+.01,y1-.01)];[k.cyl('acierc',(x+u,y0+.02,z+v),(x+u,y0+.036,z+v),.011,n=6) for u in(-.1,.1) for v in(-.1,.1)]
def fenetre(k,x0,x1,y0,y1,z,rg,chaud=True):
    """fenêtre d'habitation éclairée, voilages, tablette et pots"""
    m=(x0+x1)/2;k.boite('fenc' if chaud else 'fenf',m,(y0+y1)/2,z-.035,x1-x0,y1-y0,.01,0);k.boite('verref',m,(y0+y1)/2,z+.012,x1-x0,y1-y0,.006,0)
    for e in(-1,1): mou(k,'lainec',m+e*(x1-x0)*.36,(y0+y1)/2,z-.015,(x1-x0)*.24,y1-y0-.04,.02,7,3,plis=.010,graine=abs(int(m*7)+e))
    [k.boite('noyerf',x,(y0+y1)/2,z+.01,.05,y1-y0+.06,.07,.005,seg=2) for x in(x0,m,x1)];[k.boite('noyerf',m,y,z+.01,x1-x0+.10,.05,.07,.005,seg=2) for y in(y0,y1)];k.boite('noyer',m,y0-.04,z+.08,x1-x0+.18,.03,.18,.006,seg=2)
    [k.cyl(('terrec','bleul','ocrel')[i%3],(m-.32+i*.32,y0-.024,z+.10),(m-.32+i*.32,y0+.06,z+.10),.04,.052,n=16) or buisson(k,m-.32+i*.32,y0+.11,z+.10,.08,.18,rg,11) for i in range(3)]
def logements(k,rg):
    Y=4.95;x0,x1,z0,z1=-8.16,2.56,2.63,7.27;H=7.33
    P=[(-6.35,'terrec'),(-2.80,'vertl'),(.75,'bleul')]
    mur(k,'endc',(x0,2.74),(x1,2.74),Y,H,.22,[]);[mur(k,'endc',(x,z0),(x,z1),Y,H,.16,[]) for x in(-8.05,2.46)]
    mur(k,'endc',(x0,7.17),(x1,7.17),Y,H,.20,[t for x,_ in P for t in((x-.47-x0,x+.47-x0,Y,Y+2.12),(x+.80-x0,x+2.15-x0 if x<0 else x+1.55-x0,Y+.85,Y+2.0))]);k.boite('betcirc',(x0+x1)/2,Y+.20,z1+.012,x1-x0,.40,.024,.003)
    for x,c in P:
        k.boite(c,x,Y+1.055,7.16,.92,2.09,.05,.006);[k.boite(c,x,Y+y,7.19,.66,h,.02,.010,seg=2) for y,h in((.52,.70),(1.42,.84))];k.cyl('laiton',(x+.34,Y+1.02,7.18),(x+.34,Y+1.02,7.245),.014,n=12);k.cyl('laiton',(x+.24,Y+1.02,7.245),(x+.36,Y+1.02,7.245),.010,n=10);k.boite('laiton',x,Y+1.62,7.202,.12,.07,.004,.001)
        [k.boite('noyerf',x+e*.49,Y+1.08,7.20,.07,2.18,.24,.006,seg=2) for e in(-1,1)];k.boite('noyerf',x,Y+2.15,7.20,1.05,.07,.24,.006,seg=2);k.boite('noyer',x,Y+2.36,7.50,1.30,.045,.50,.008,seg=2);[k.tuyau('acierb',[(x+e*.55,Y+2.08,7.29),(x+e*.55,Y+2.33,7.70)],.010,8,.02,2) for e in(-1,1)];k.boite('led',x,Y+2.33,7.52,.9,.010,.02,0)
        k.boite('bordt',x,Y+.012,7.62,.86,.018,.52,.006,seg=2);k.boite('laiton',x-.66,Y+1.50,7.285,.16,.22,.02,.006,seg=2);k.cyl('guirl',(x-.66,Y+1.72,7.36),(x-.66,Y+1.80,7.36),.03,.024,n=12);k.tuyau('laiton',[(x-.66,Y+1.66,7.29),(x-.66,Y+1.68,7.36),(x-.66,Y+1.72,7.36)],.007,8,.02,3)
        fenetre(k,x+.80,x+2.15 if x<0 else x+1.55,Y+.85,Y+2.0,7.22,rg)
        cachepot(k,x+.62,Y,7.52,.16,rg,.34,'terrec');buisson(k,x+.62,Y+.55,7.52,.22,.70,rg,18)
    k.boite('coffs',(x0+x1)/2,H+.09,4.96,x1-x0+.18,.16,z1-z0+.18,.004);k.boite('toitg',(x0+x1)/2,H+.18,4.96,x1-x0,.02,z1-z0,0);k.boite('acierb',(x0+x1)/2,H+.10,7.38,x1-x0+.2,.20,.03,.004)
    for x in(-6.,-1.): climatiseur(k,x,H+.45,4.2,(0,0,1),rg)
    k.boite('noyer',5.6,Y+.44,7.9,2.1,.05,.44,.014,seg=3) if 0 else None
def belvedere(k,rg):
    Y=4.95;plateau(k,-8.70,9.12,2.45,8.52,Y,rg,'betcirc','noe');plateau(k,-8.70,8.23,8.52,10.93,Y,rg,'bois','soe');plateau(k,5.85,8.23,10.93,14.43,Y,rg,'bois','soe','z')
    for a,b in(((5.85,14.43),(8.23,14.43)),((5.85,10.93),(5.85,14.43)),((8.23,8.52),(8.23,12.57)),((-8.7,10.93),(5.85,10.93)),((-8.7,2.45),(-8.7,10.93)),((-8.7,2.45),(9.12,2.45)),((8.23,8.52),(9.12,8.52)),((9.12,2.45),(9.12,8.52))): rampe(k,a,b,Y)
    for x,z in((-8.5,2.7),(8.9,2.7),(-8.5,8.3),(8.9,8.3),(6.0,14.25),(8.05,14.25)): poteau(k,x,z,3.66 if z<9 else 3.86,Y-.21) if z<9 else None
    # terrasse des logements : grande table, bancs, pergola, bacs potagers
    r=R(k,5.9,Y,5.1,0);r.b('noyer',0,.74,0,2.5,.05,.92,.014,3);[r.t('acierb',[(e*.95,.01,-.34),(e*.86,.71,0),(e*.95,.01,.34)],.018,10,.03,3) for e in(-1,1)]
    for s in(-1,1): r.b('noyer',0,.44,s*.80,2.3,.045,.32,.012,3);[r.t('acierb',[(e*.9,.01,s*.80-.11),(e*.9,.41,s*.80-.11),(e*.9,.41,s*.80+.11),(e*.9,.01,s*.80+.11)],.012,8,.03,3) for e in(-1,1)]
    y=Y+.765;[tasse(k,5.0+i*.55,y,5.1+.22*(-1)**i,('ivoireu','ocrel','bleul','bordl')[i],i*1.3) for i in range(4)];vase(k,5.9,y,5.1,.22,'terrec',rg,8);k.boite('planche',6.6,y+.012,5.0,.36,.022,.24,.006,seg=2)
    for x in(4.2,7.6):
        for z in(3.7,6.5): k.boite('noyerf',x,Y+1.2,z,.09,2.4,.09,.006,seg=2);k.boite('acierb',x,Y+.03,z,.14,.06,.14,.004)
    for z in(3.7,6.5): k.boite('noyerf',5.9,Y+2.42,z,3.9,.06,.06,.004)
    filet(k,3.9,7.9,3.4,6.8,Y+2.44,rg,.30);baladeuse(k,5.9,Y+1.85,5.1);k.cyl('noir',(5.9,Y+2.05,5.1),(5.9,Y+2.2,5.1),.008,n=6)
    # poste de guet : sacs de sable, projecteur, malles, radio de campagne
    sacs(k,-7.6,2.86,0,4,6,rg,Y,'jute');sacs(k,-8.36,4.0,np.pi/2,4,6,rg,Y,'jute');projecteur(k,3.4,Y,10.45,3.0);malle(k,.55,Y,10.55,.05);malle(k,.55,Y+.35,10.55,-.1,.66,.28,.40,'sable');paquetage(k,-2.4,Y,10.55,3.0,rg);jerrycan(k,1.5,Y,10.55,.2)
    k.boite('kaki',6.75,Y+.90,5.1,.46,.26,.30,.016,seg=2);[k.cyl('noir',(6.62+i*.09,Y+.92,4.95),(6.62+i*.09,Y+.92,4.93),.024,n=14) for i in range(3)];k.boite('ambre',6.75,Y+.98,4.948,.12,.03,.004,0);k.cyl('acierc',(6.95,Y+1.02,5.2),(6.95,Y+2.0,5.2),.004,n=6)
    for a in(-4.12,-.57): ondulee(k,(a,Y+.42,7.285),(1,0,0),(0,1,0),.74,1.90,rg)
    affiche(k,'garde',-5.0+.0,Y+1.5,2.62,-1,.9,.62) if 0 else None
    for x,w in((3.75,.0),): pass
    for x0,x1,z in((3.2,5.0,2.86),(5.4,7.2,2.86),(7.5,8.9,2.86)):
        m=(x0+x1)/2;k.boite('noyerf',m,Y+.30,z,x1-x0,.58,.50,.012,seg=2);[k.boite('noyer',m,Y+.12+j*.18,z+.256,x1-x0-.04,.15,.016,.005,seg=2) for j in range(3)];k.boite('terre',m,Y+.585,z,x1-x0-.08,.02,.42,0);[buisson(k,x0+.2+i*.30,Y+.76,z+.03*(-1)**i,.17,.40,rg,18) for i in range(int((x1-x0-.2)/.30))]
    for x in(-7.9,-4.4,-.9,3.4): cachepot(k,x,Y,10.62,.19,rg,.36,'terren' if x<-4 else 'terrec');buisson(k,x,Y+.60,10.62,.26,.85,rg,20)
    r=R(k,-6.1,Y,10.55,np.pi);r.b('noyer',0,.44,0,1.7,.05,.40,.012,3);[r.t('acierb',[(e*.7,.01,-.14),(e*.7,.41,-.14),(e*.7,.41,.14),(e*.7,.01,.14)],.013,8,.03,3) for e in(-1,1)];coussin(k,'bleut',-6.6,Y+.56,10.55,.42,.42,.12,rx=-1.5,graine=4)
    linge(k,(-8.55,Y+2.05,8.9),(-8.55,Y+2.05,10.7),rg,.12) if 0 else None
def archives(k,rg):
    # premier niveau : atelier de restauration ouvert sur la coursive
    Y=4.15;plateau(k,16.42,18.54,14.92,18.15,Y,rg,'bois','noe','z');plateau(k,16.42,18.40,18.15,19.79,Y,rg,'bois','oe','z');plateau(k,16.42,25.95,19.79,24.71,Y,rg,'bois','nsoe')
    for a,b in(((16.42,14.92),(18.54,14.92)),((16.42,14.92),(16.42,24.71)),((18.54,16.95),(18.54,18.05)),((18.40,19.79),(25.95,19.79)),((25.95,19.79),(25.95,20.45))): rampe(k,a,b,Y)
    rampe(k,(16.42,24.71),(16.80,24.71),Y)
    mur(k,'briquea',(16.86,24.55),(25.71,24.55),Y,Y+2.47,.18,[(1.2,2.6,Y+1.15,Y+2.0)]);mur(k,'endb',(25.65,20.53),(25.65,24.55),Y,Y+2.47,.18,[]);mur(k,'endb',(22.83,21.0),(25.64,21.0),Y,Y+2.47,.18,[(.5,2.2,Y+1.05,Y+2.05)])
    for a,b in(((18.06,24.55),(19.46,24.55)),): m=(a[0]+b[0])/2;[k.boite('acierb',m,Y+y,24.46,1.46,.05,.05,.004) for y in(1.15,2.0)];[k.boite('acierb',x,Y+1.575,24.46,.05,.90,.05,.004) for x in(a[0],m,b[0])];k.boite('verref',m,Y+1.575,24.55,1.4,.85,.008,0)
    k.boite('noyer',24.18,Y+1.03,21.0,1.86,.04,.34,.008,seg=2);[k.boite('noyerf',x,Y+1.55,21.0,.05,1.04,.22,.005,seg=2) for x in(23.33,25.03)];k.boite('noyerf',24.18,Y+2.07,21.0,1.76,.05,.22,.005,seg=2)
    k.boite('noyer',22.81,Y+.86,24.05,4.72,.055,.64,.014,seg=3);[k.boite('noyerf',x,Y+.42,24.08,.62,.82,.52,.010,seg=2) for x in(20.85,24.75)];[k.boite('noyer',x+0,Y+y,23.81,.56,.22,.018,.006,seg=2) or k.boite('laiton',x,Y+y,23.795,.13,.014,.016,.004) for x in(20.85,24.75) for y in(.20,.45,.70)];k.boite('acierb',22.8,Y+.30,24.2,3.2,.03,.30,.004)
    y=Y+.89
    for i,x in enumerate((21.25,22.3,23.3)): k.boite(('bordl','vertl','ocrel')[i],x,y+.022,23.98,.34,.045,.25,.006,seg=2,ry=.12*(i-1));k.boite('papier',x,y+.047,23.97,.30,.006,.22,.001,ry=.12*(i-1))
    k.boite('acierb',22.75,y+.13,24.16,.30,.26,.22,.012,seg=2);k.cyl('laiton',(22.75,y+.26,24.16),(22.75,y+.42,24.16),.012,n=10);k.cyl('laiton',(22.60,y+.42,24.16),(22.90,y+.42,24.16),.010,n=8);[k.cyl(m,(23.75+i*.10,y,24.20),(23.75+i*.10,y+.11+.03*(i%2),24.20),.034,n=16) for i,m in enumerate(('verreb','ocrel','bordl','verreb','bleul'))];[k.cyl('noyer',(24.4+i*.03,y+.01,23.95+.02*i),(24.42+i*.03,y+.02,24.18+.02*i),.006,n=6) for i in range(5)]
    [lampebureau(k,x,y,24.22,np.pi) for x in(21.8,24.55)];k.boite('planche',22.8,Y+1.62,24.44,2.6,.62,.022,.004);[k.boite('acierc' if i%2 else 'noyer',21.7+i*.20,Y+1.64+.03*(i%3),24.415,.026,.30-.05*(i%3),.018,.004) for i in range(12)];k.boite('led',22.8,Y+1.97,24.38,2.4,.010,.02,0)
    for x in(21.55,23.36): k.cyl('noyer',(x,Y+.52,23.13),(x,Y+.565,23.13),.175,n=26,ch=.010);[k.cyl('acierb',(x+.13*np.cos(a),Y+.52,23.13+.13*np.sin(a)),(x+.18*np.cos(a),Y+.01,23.13+.18*np.sin(a)),.010,n=8) for a in np.arange(4)*np.pi/2+.4]
    rayonnage(k,17.55 if 0 else 17.45,24.28,np.pi,1.05,.30,2.1,rg,5,'noyer','acierb',['livres','boites','livres','livres','objets'],Y);enseigne(k,'ATELIER DES ARCHIVES',24.2,Y+2.24,20.88,2.3,.26) if 0 else None
    lettres(k,'laiton','ATELIER DES ARCHIVES',(24.23,Y+2.26,20.905),(0,0,-1),.105,.014);tapis(k,20.0,22.3,2.4,1.7,'bordt','lainef',('lainec','ocrel'),Y,0,rg);fauteuil_(R(k,19.3,Y,22.2,np.pi/2),.80,.80,.84,'bleut',rg=rg);lampadaire(k,18.65,23.0,(19.3,Y+.6,22.4),1.85,'noir','chaud',Y)
    # second niveau : dépôt fermé, réserve de caisses
    Y=6.95;plateau(k,24.52,26.50,17.93,20.11,Y,rg,'bois','noe','z');plateau(k,18.42,26.50,20.11,24.72,Y,rg,'bois','nsoe')
    for a,b in(((24.52,17.93),(26.5,17.93)),((26.5,17.93),(26.5,24.72)),((18.42,20.11),(24.52,20.11)),((18.42,20.11),(18.42,24.72)),((18.42,24.72),(26.5,24.72))): rampe(k,a,b,Y)
    mur(k,'endb',(18.69,24.5),(26.23,24.5),Y,Y+2.35,.20,[]);[mur(k,'endb',(x,21.92),(x,24.5),Y,Y+2.35,.20,[]) for x in(18.73,26.18)];mur(k,'briquea',(18.72,21.97),(26.27,21.97),Y,Y+2.35,.20,[(2.71,5.26,Y,Y+2.20)])
    [k.boite('acierb',x,Y+1.10,21.97,.06,2.20,.24,.006) for x in(21.46,23.95)];k.boite('acierb',22.70,Y+2.22,21.97,2.6,.07,.24,.006);k.boite('led',22.70,Y+2.18,21.85,2.3,.012,.014,0);lettres(k,'laiton','DÉPÔT HAUT',(20.05,Y+1.85,21.865),(0,0,-1),.13,.014)
    k.boite('coffs',22.46,Y+2.445,23.23,7.86,.16,2.90,.004);k.boite('toitg',22.46,Y+2.535,23.23,7.7,.02,2.75,0);k.boite('acierb',22.46,Y+2.45,21.78,7.9,.20,.03,.004)
    r=R(k,24.30,Y,24.05,np.pi);rayonbacs(r,3.36,.68,1.93,rg);[caisse_(R(k,x,Y,z,a),.80,.52,.46,m) for x,z,a,m in((19.5,24.0,.05,'vertl'),(20.5,24.05,-.06,'grisl'),(19.45,23.2,.1,'bordl'))];reglette(k,22.4,23.2,2.4,Y+2.36,'x','tubec')
    for x,z,a,b in((25.75,20.55,4.15,6.74),(18.65,20.3,4.15,6.74),(16.56,15.1,0,3.93),(18.27,15.1,0,3.93)): poteau(k,x,z,a,b)
def escaliers(k,rg):
    escalier(k,'x',15.77,1.86,8.23,14.18,0,2.475,15);escalier(k,'x',13.5,1.86,14.18,8.23,2.475,4.95,15);plateau(k,14.18,16.15,12.57,16.70,2.475,rg,'bois','nsoe','z')
    for a,b in(((14.18,12.57),(16.15,12.57)),((16.15,12.57),(16.15,16.70)),((14.18,16.70),(16.15,16.70)),((14.18,14.50),(14.18,14.78))): rampe(k,a,b,2.475)
    [poteau(k,15.94,z,0,2.24) for z in(13.03,16.17)]
    escalier(k,'x',16.06,1.68,25.18,18.54,0,4.15,25);escalier(k,'x',18.86,1.86,18.40,24.52,4.15,6.95,17);panneau(k,8.55,2.9,12.05,'ÉTAGE APPARTEMENT','LOGEMENTS  ·  POSTE DE GUET',1.3)
def toitures(k,rg):
    for x0,x1,z0,z1,y in((-26.95,-11.05,-11.6,11.6,3.73),(11.05,26.95,-11.6,11.6,3.73),(-11.05,11.05,-11.6,2.3,3.66),(10.36,16.35,17.0,24.9,3.99)):
        k.boite('toitg',(x0+x1)/2,y+.02,(z0+z1)/2,x1-x0,.04,z1-z0,0)
        for c,(a,b,w,d) in enumerate((((x0+x1)/2,z0,x1-x0,.16),((x0+x1)/2,z1,x1-x0,.16),(x0,(z0+z1)/2,.16,z1-z0),(x1,(z0+z1)/2,.16,z1-z0))): k.boite('acierb',a,y+.09,b,w,.18,d,.006)
    for x,z in((-19,-6),(-19,6),(19,-6),(19,6),(0,-6)):
        k.boite('coffs',x,3.95,z,2.6,.40,1.5,.010);k.boite('verref',x,4.17,z,2.4,.03,1.3,.006);[k.boite('acierb',x+u,4.19,z,.04,.05,1.36,.004) for u in(-1.2,-.4,.4,1.2)];k.boite('fenc',x,4.10,z,2.3,.01,1.2,0)
    for x,z in((-23.5,0),(-14.5,1.5),(23.5,0),(14.5,-1.5),(-6,-8.5),(6.5,-3)): climatiseur(k,x,4.12,z,(0,0,1),rg);k.gaine('galva',(x+.6,4.0,z),(x+2.6,4.0,z),.16,1.2,'acier')
LAMPES_BIB=((9.70,3.62,19.0,'o'),(9.70,3.62,23.0,'o'),(13.2,3.62,25.66,'s'),(18.5,3.62,25.66,'s'),(23.8,3.62,25.66,'s'))
def enveloppe(k,rg):
    """dehors de la bibliothèque : bardage de tôle sur la cour, slogan du refuge au pochoir, descentes d'eau, câbles et lampes à col de cygne"""
    M=('tole','galva','tole','grisc','tole','toler');X,ZS=10.325,25.025
    k.boite('acierb',X+.02,1.80,21.0,.02,4.2,8.1,0);k.boite('acierb',18.6,1.80,ZS-.02,16.6,4.2,.02,0)
    ondulee(k,(X,-.26,17.02),(0,0,1),(0,1,0),8.0,4.12,rg,(-1,0,0),M);ondulee(k,(X,-.26,ZS),(1,0,0),(0,1,0),16.6,4.12,rg,(0,0,1),M)
    for x,z in((X,ZS),(26.93,ZS),(X,17.0)): k.boite('alub',x,1.80,z,.11,4.2,.11,.006)
    for y,h in((-.30,.16),(3.90,.12)): k.boite('alub',X-.012,y,21.0,.07,h,8.1,.005);k.boite('alub',18.6,y,ZS+.012,16.6,h,.07,.005)
    lettres(k,'passp','BIBLIOTHÈQUE',(X-.016,2.72,20.9),(-1,0,0),.52,.004);lettres(k,'passp','SAVOIR · MÉMOIRE · TRANSMISSION',(X-.016,2.22,20.9),(-1,0,0),.15,.004)
    lettres(k,'passp','ON RESTE ENSEMBLE',(18.5,2.05,ZS+.016),(0,0,1),.80,.004);lettres(k,'passp','REFUGE AEGIS · SECTEUR HAUT',(18.5,1.32,ZS+.016),(0,0,1),.20,.004)
    cadre(k,'affaegis',(X-.03,1.10,18.5),(-1,0,0),1.0,1.4,'alub',.0,False)
    # descentes d'eau, coffret, chemin de câbles, bâche de réparation
    k.tuyau('galva',[(X-.09,3.86,17.45),(X-.09,-.36,17.45)],.045,12);[k.boite('acierb',X-.06,y,17.45,.09,.03,.13,.003) for y in(.4,1.8,3.2)]
    k.tuyau('galva',[(26.4,3.86,ZS+.09),(26.4,-.36,ZS+.09)],.045,12);[k.boite('acierb',26.4,y,ZS+.06,.13,.03,.09,.003) for y in(.4,1.8,3.2)]
    k.boite('kaki',X-.10,1.35,23.95,.16,.62,.46,.012,seg=2);k.boite('jauneu',X-.183,1.45,23.95,.003,.13,.13,0);[k.tuyau('cable',[(X-.10,1.66,23.85+i*.07),(X-.07,2.6,23.85+i*.07),(X-.07,3.84,23.85+i*.07)],.012,8,.05,3) for i in range(3)]
    for x,w,h,m in((25.6,1.2,1.7,'galva'),(11.4,1.0,1.3,'vertm')): k.boite(m,x,1.6,ZS+.022,w,h,.012,.003);[k.cyl('acierc',(x+u*(w/2-.06),1.6+v*(h/2-.06),ZS+.026),(x+u*(w/2-.06),1.6+v*(h/2-.06),ZS+.034),.012,n=6) for u in(-1,0,1) for v in(-1,1)]
    for x,y,z,c in LAMPES_BIB:
        d=np.array([-1,0,0.]) if c=='o' else np.array([0,0,1.]);p=np.array([x,y,z]);a=p-d*(p@d-(np.array([X,0,ZS])@d));k.tuyau('acierb',[tuple(a+[0,.10,0]),tuple(a+d*.30+[0,.36,0]),tuple(p+[0,.20,0]),tuple(p+[0,.06,0])],.014,8,.06,3)
        k.cyl('kaki',tuple(p+[0,.08,0]),tuple(p),.05,.17,n=22,bouts=False);k.cyl('guirl',tuple(p+[0,.05,0]),tuple(p-[0,.02,0]),.045,n=14)
BORNES=((-8.35,4.95,3.0),(-8.35,4.95,8.1),(3.3,4.95,8.15),(8.75,4.95,3.0),(8.75,4.95,8.1),(5.55,4.95,9.0),(6.15,4.95,14.15),(7.95,4.95,10.6),(16.72,4.15,15.25),(16.72,4.15,19.4),(25.6,4.15,20.1),(26.2,6.95,18.2),(24.85,6.95,20.35),(18.75,6.95,20.42))
APPLIQUES=((20.2,6.95+1.75,21.855,'n'),(25.2,6.95+1.75,21.855,'n'),(23.1,4.15+1.75,20.895,'n'),(25.2,4.15+1.75,20.895,'n'))
def lumignons(k):
    for x,y,z in BORNES: k.cyl('acierb',(x,y,z),(x,y+.58,z),.045,n=16,ch=.006);k.cyl('guirl',(x,y+.58,z),(x,y+.68,z),.040,n=16);k.cyl('acierb',(x,y+.68,z),(x,y+.71,z),.060,n=16,ch=.006)
    for x,y,z,_ in APPLIQUES: k.boite('laiton',x,y,z,.10,.20,.02,.005,seg=2);k.cyl('noir',(x,y+.02,z-.10),(x,y+.16,z-.10),.06,.045,n=16);k.cyl('guirl',(x,y-.03,z-.10),(x,y+.02,z-.10),.045,n=16);k.boite('laiton',x,y+.06,z-.05,.02,.02,.08,.003)
G=[]
def geometrie():
    k=Kit();palette(k);refuge(k,endc='betons',endb='tole',betcirc='betonm');rg=np.random.default_rng(223);G.clear();escaliers(k,rg);lumignons(k);belvedere(k,rg);logements(k,rg);archives(k,rg);toitures(k,rg);enveloppe(k,np.random.default_rng(224));return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betonf',0,12.5,20,70,.5,80,0);[k.boite('betonf',e*31.5,-4,20,.5,34,80,0) for e in(-1,1)];k.boite('betonf',0,-4,-13.5,64,34,.5,0);k.boite('betonf',0,-4,54,64,34,.5,0)
    k.boite('betcirc',0,-.06,14.2,53.7,.12,5.6,0);k.boite('endc',0,1.8,11.8,53,3.6,.4,0);k.boite('endc',18.6,1.94,17.1,16.4,3.88,.3,0);k.boite('betcirc',0,-4.65,25,54,.1,24,0);k.boite('noyer',-1.6,3.46,13.2,18.4,.12,2.2,0);k.boite('noyer',21.6,3.46,13.,9.7,.12,2.4,0);return fin(k)
def observateurs(): return [(x,4.95+y,z) for y in(.7,1.7) for x,z in((-7.8,9.7),(-4,9.7),(0,9.7),(4,9.7),(7,9.7),(7,12.6),(4.6,5.2),(7.8,5),(3.2,8.0),(-9.6,6))]+[(x,y,z) for x,y,z in((10,2.2,15.8),(12.5,3.2,15.8),(15.2,4.1,14.6),(12,5.4,13.5),(9,6.4,13.5),(23,2.2,16.1),(20,4.2,16.1),(17.5,5.8,16.6),(17.4,5.8,19),(18,5.8,22),(20.5,5.8,21.6),(23,5.8,22.4),(25,5.8,22.4),(20,7.4,18.9),(23,8.4,18.9),(25.5,8.6,19),(25.5,8.6,21),(20,8.6,21),(22.7,8.5,23),(20,8.5,23.1),(25,8.5,23),(12.5,6.2,21),(8.6,1.7,17.6),(6.5,-1.3,25),(9.4,-2.9,30),(0,-2.9,36),(17,-2.9,33),(24.5,-2.9,38),(-9.5,1.7,30),(2,1.7,16))]
def lumieres(g):
    g['nuit'](.26,(.46,.44,.60));Y=4.95
    for x,y,z in BORNES: lampe(g,(x,y+.63,z),9,(1,.74,.46),.05)
    for x,y,z,_ in APPLIQUES: lampe(g,(x,y-.05,z-.12),11,(1,.74,.46),.05)
    # bandeaux sous les mains courantes des quatre volées
    for x0,x1,c,w,y0,y1 in((8.23,14.18,15.77,1.86,0,2.475),(14.18,8.23,13.5,1.86,2.475,4.95),(25.18,18.54,16.06,1.68,0,4.15),(18.40,24.52,18.86,1.86,4.15,6.95)):
        for e in(-1,1):
            for t in(.12,.5,.88): X=x0+(x1-x0)*t;Yh=y0+(y1-y0)*t+.93;lampe(g,(X,Yh,c+e*(w/2-.10)),5,(1,.62,.28),.03)
    for x in(-6.35,-2.80,.75): g['surface']((x,Y+2.31,7.54),(x,Y,7.8),14,(1,.76,.5),.9,.05);lampe(g,(x-.66,Y+1.78,7.42),4,(1,.66,.34),.03)
    for x,w in((-4.88,1.35),(-1.33,1.35),(1.92,.75)): g['surface']((x,Y+1.42,7.34),(x,Y+1.0,9.5),9,(1,.76,.52),w,1.1)
    for x,y,z,c in LAMPES_BIB: lampe(g,(x,y-.05,z),46,(1,.76,.50),.06)
    for x,y,z in G: lampe(g,(x,y,z),5.5,(1,.70,.40),.04)
    y=4.15;g['surface']((22.8,y+1.95,24.34),(22.8,y+.9,24.0),18,(1,.80,.58),2.4,.04);[lampe(g,(x,y+1.30,24.05),6,(1,.74,.46),.05) for x in(21.8,24.55)];lampe(g,(19.3,y+1.68,22.5),16,(1,.72,.42),.07);g['surface']((21.2,6.70,21.6),(21.2,4.2,21.6),26,(1,.84,.64),7,.10)
    y=6.95;g['surface']((22.4,y+2.05,23.2),(22.4,y,23.2),30,(1,.90,.76),2.3,.12);g['surface']((22.7,y+2.16,21.8),(22.7,y,21.2),10,(1,.80,.58),2.3,.04)
    for x,z in((-19,-6),(-19,6),(19,-6),(19,6),(0,-6)): g['surface']((x,4.26,z),(x,8,z),10,(1,.78,.55),2.2,1.1)
    for x,yy,z in((11.2,2.9,16.95),(11.2,5.2,12.3),(21.8,3.6,17.2),(21.5,6.8,19.9)): lampe(g,(x,yy,z),10,(1,.76,.5),.08)
    g['surface']((0,12,26),(4,4,12),1500,(.60,.56,.78),26,14)
