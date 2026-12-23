from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.rue import lettres,enseigne,panneau
from zones.coursives import poteau
from zones.refuge import *
# Terrasse du forum : bar « Le Ralliement », jardin suspendu, liaison vers la salle de repos et escalier vers la cour (niveau 0)
CENTRE=(-17.6,1.7,18.6);DMAX=26;SALE=.6;MOUILLE=.0;EXPO=3.2;COUPE=.8
def tabouret(k,x,z,h,c): k.cyl(c,(x,h-.045,z),(x,h,z),.175,n=26,ch=.014);k.cyl('noyer',(x,h-.065,z),(x,h-.045,z),.165,n=26);k.cyl('acierb',(x,.02,z),(x,h-.065,z),.022,n=12);k.cyl('acierb',(x,0,z),(x,.02,z),.19,n=26,ch=.006);k.tuyau('acierc',[(x+.15*np.cos(a),.24,z+.15*np.sin(a)) for a in np.linspace(0,2*np.pi,13)],.009,7,.02,2)
def bar(k,rg):
    x0,x1,z0,z1=-18.68,-9.50,20.12,24.83;H=2.55
    lames(k,x0+.08,x1-.05,z0-.05,z1-.05,rg,y=.004) if 0 else None
    mur(k,'briquea',(x0,24.83),(x1,24.83),0,H,.18,[]);mur(k,'briquea',(-9.53,20.06),(-9.53,24.83),0,H,.18,[]);mur(k,'briquea',(-18.66,20.06),(-18.66,24.83),0,H,.18,[(1.3,3.2,.95,2.05)])
    # façade vitrée à petits bois, baie d'entrée ouverte
    z=20.13;k.boite('noyerf',(-15.27-9.53)/2,.42,z,5.74,.80,.14,.008,seg=2);[k.boite('noyer',float(x),.42,z-.078,.80,.62,.018,.008,seg=2) for x in np.arange(-14.75,-9.7,.955)];k.boite('acierb',-12.40,.85,z,5.74,.05,.16,.004);k.boite('acierb',-12.40,2.22,z,5.74,.05,.12,.004);k.boite('noyerf',-14.07,2.40,z,9.2,.32,.16,.008,seg=2)
    for x in np.linspace(-15.24,-9.62,7): k.boite('acierb',float(x),1.55,z,.05,1.36,.10,.004)
    k.boite('acierb',-12.4,1.80,z,5.7,.025,.05,.003);k.boite('verref',-12.40,1.54,z,5.7,1.34,.006,0);k.boite('noyerf',-18.53,1.10,z,.28,2.24,.18,.008,seg=2);k.boite('noyerf',-15.32,1.10,z,.12,2.24,.18,.008,seg=2)
    k.boite('noyerf',-14.12,2.64,22.47,9.34,.18,5.10,.004);k.boite('noyer',-14.1,2.535,22.45,9.0,.02,4.6,0);[k.boite('noyerf',-14.1,2.48,float(z_),9.0,.10,.08,.005,seg=2) for z_ in np.arange(20.7,24.6,.82)];k.boite('toitg',-14.12,2.74,22.47,9.2,.02,4.96,0);k.boite('acierb',-14.12,2.66,19.90,9.4,.24,.03,.004)
    k.boite('noir',-12.4,2.96,19.95,4.6,.46,.07,.010,seg=2);neon(k,'neona','LE RALLIEMENT',(-12.4,2.96,19.93),(0,0,-1),.24,.009,pose=.06);k.boite('led',-14.1,2.53,19.99,8.8,.010,.02,0)
    # comptoir de noyer cannelé, dessus de laiton, repose-pieds ; arrière-bar à miroirs
    x0,x1=-14.32,-9.72;m=(x0+x1)/2;k.boite('noyerf',m,.54,23.45,x1-x0-.10,1.06,.56,.010,seg=2);[k.cyl('noyer',(float(x),.10,23.155),(float(x),1.04,23.155),.030,n=12) for x in np.arange(x0+.09,x1-.05,.066)];k.boite('noyer',m,1.095,23.44,x1-x0,.055,.76,.016,seg=3);k.boite('laiton',m,1.075,23.062,x1-x0,.022,.012,.003);k.cyl('laiton',(x0+.05,.20,22.98),(x1-.05,.20,22.98),.020,n=12);[k.boite('laiton',float(x),.17,23.07,.03,.06,.18,.004) for x in np.linspace(x0+.3,x1-.3,5)];k.boite('led',m,1.045,23.10,x1-x0-.2,.010,.02,0)
    x0,x1=-14.23,-9.67;m=(x0+x1)/2;k.boite('noyerf',m,.46,24.47,x1-x0,.92,.46,.008,seg=2);[k.boite('noyer',x0+.38+i*.76,.46,24.235,.72,.80,.016,.006,seg=2) or k.boite('laiton',x0+.60+i*.76,.56,24.22,.012,.16,.014,.003) for i in range(6)];k.boite('noyer',m,.945,24.46,x1-x0+.04,.04,.50,.008,seg=2)
    k.boite('vitrec',m,1.56,24.726,x1-x0-.2,1.10,.010,0);[k.boite('noyerf',float(x),1.52,24.62,.05,1.14,.22,.005,seg=2) for x in np.linspace(x0+.03,x1-.03,4)]
    for y in(1.34,1.72): k.boite('noyer',m,y,24.60,x1-x0-.08,.028,.20,.005,seg=2);k.boite('led',m,y-.018,24.68,x1-x0-.2,.006,.012,0)
    for y in(.966,1.355,1.735):
        x=x0+.12
        while x<x1-.12:
            if min(abs(x-q) for q in np.linspace(x0+.03,x1-.03,4))>.07:
                h=float(rg.uniform(.16,.27));c=str(rg.choice(['verrebt','ocrel','bordl','verreb','bleul','ambre' if 0 else 'cuivre']));k.cyl(c,(x,y,24.60),(x,y+h*.66,24.60),.034,n=14);k.cyl(c,(x,y+h*.66,24.60),(x,y+h*.80,24.60),.034,.013,n=14);k.cyl(c,(x,y+h*.80,24.60),(x,y+h,24.60),.013,n=10);k.cyl('laiton',(x,y+h,24.60),(x,y+h+.012,24.60),.015,n=10);rg.random()<.4 and k.cyl('papier',(x,y+h*.2,24.60),(x,y+h*.5,24.60),.0350,n=14,bouts=False)
            x+=float(rg.uniform(.085,.13))
    k.boite('acierc',-13.3,1.16+.13,23.62,.46,.34,.34,.022,seg=3);[k.cyl('laiton',(-13.42+i*.12,1.23,23.42),(-13.42+i*.12,1.23,23.36),.020,n=12) for i in range(3)];[tasse(k,-13.45+i*.10,1.465,23.62,('ivoireu','ocrel')[i%2],i,False) for i in range(4)]
    k.boite('acierb',-11.1,1.24,23.55,.05,.24,.05,.006);k.boite('laiton',-11.1,1.38,23.52,.50,.07,.08,.014,seg=2);[k.cyl('noyer',(-11.26+i*.16,1.41,23.46),(-11.26+i*.16,1.55,23.44),.012,.018,n=10) for i in range(3)];[k.cyl('verreb',(-12.6+i*.13,1.123,23.30+.05*(i%2)),(-12.6+i*.13,1.25,23.30+.05*(i%2)),.032,.036,n=16) for i in range(5)];vase(k,-10.1,1.123,23.4,.20,'bleul',rg,8)
    for x in(-13.40,-12.10,-10.52): tabouret(k,x,22.655,.56+.16,'bordt')
    for i,x in enumerate((-13.6,-12.0,-10.4)): suspension(k,x,1.92,23.3,2.52,'cuivre' if 0 else 'noir',.15)
    # grande table d'hôtes, alcôve capitonnée, table ronde
    k.boite('noyer',-16.13,.755,23.15,1.10,.055,2.02,.016,seg=3);[k.boite('noyerf',-16.13,.37,z_,.70,.70,.09,.010,seg=2) for z_ in(22.5,23.8)];k.boite('noyerf',-16.13,.20,23.15,.08,.10,1.3,.006,seg=2)
    for x,z in((-17.02,22.60),(-17.02,23.84),(-15.21,22.60),(-15.21,23.84)): tabouret(k,x,z,.50,'laine' if z>23 else 'bleut')
    y=.7845;[tasse(k,-16.13+.3*(-1)**i,y,22.5+i*.33,('ocrel','ivoireu','bordl','bleul')[i%4],i*1.1) for i in range(5)];k.boite('ardoise' if 'ardoise' in k.T else 'noir',-16.1,y+.010,23.5,.30,.018,.42,.004);[k.cyl(('ivoireu','noir')[i%2],(-16.2+.05*(i%4),y+.02,23.36+.07*(i//4)),(-16.2+.05*(i%4),y+.05,23.36+.07*(i//4)),.014,.009,n=10) for i in range(14)]
    k.boite('noyerf',-16.13,.20,24.50,2.08,.38,.44,.010,seg=2);[mou(k,'bordt',-16.13+u,.45,24.47,.66,.13,.44,6,8,plis=.004,graine=int(u*9+20)) for u in(-.69,0,.69)];[mou(k,'bordt',-16.13+u,.74,24.68,.66,.46,.11,6,8,plis=.004,graine=int(u*9+40)) for u in(-.69,0,.69)];[k.boite('noyer',-17.1+i*.11,1.62,24.725,.05,1.30,.03,.006,seg=2) for i in range(19)];cadre(k,'photo4',(-16.13,1.68,24.705),(0,0,-1),.92,.62,'noir',.05)
    k.cyl('noyer',(-10.42,.725,21.28),(-10.42,.765,21.28),.49,n=40,ch=.012);k.cyl('acierb',(-10.42,.02,21.28),(-10.42,.725,21.28),.030,n=14);k.cyl('acierb',(-10.42,0,21.28),(-10.42,.02,21.28),.28,n=30,ch=.006);tabouret(k,-9.84,21.94,.50,'lainef');tabouret(k,-10.77,22.05,.50,'ocrel') if 0 else tabouret(k,-10.77,22.05,.50,'bleut');vase(k,-10.42,.765,21.28,.16,'terrec',rg,7)
    suspension(k,-10.42,1.86,21.28,2.52,'noir',.17);[suspension(k,-16.13,1.86,z_,2.52,'noir',.17) for z_ in(22.65,23.65)];cadre(k,'affrefuge',(-9.624,1.55,21.5),(-1,0,0),.62,.90,'noir',.0,False);cadre(k,'photo1',(-18.565,1.62,21.0),(1,0,0),.8,.6,'noyerf',.05)
    a=22.31;[k.boite('acierb',-18.66,y_,a,.20,.05,1.96,.004) for y_ in(.95,2.05)];[k.boite('acierb',-18.66,1.5,a+u,.16,1.12,.05,.004) for u in(-.95,0,.95)];k.boite('verref',-18.66,1.5,a,.006,1.08,1.9,0)
def geometrie():
    k=Kit();palette(k);refuge(k,betcirc='betonm');rg=np.random.default_rng(227);G.clear()
    # tabliers : dalles au centre, platelage de chêne en rive et sous le bar
    tolee(k,-26.60,-19.05,17.02,26.95,0,rg,.12);tolee(k,-19.05,-9.03,17.02,19.85,0,rg,.12);lames(k,-19.05,-9.03,19.85,26.95,rg,('chene','cheneb','parq'),(.45,.35,.20),.142,0,'x',(1.6,2.8));lames(k,-21.97,-16.03,26.95,28.5,rg,('chene','cheneb','parq'),(.45,.35,.20),.142,0,'x',(1.6,2.8))
    tolee(k,-25.77,-11.03,28.5,36.27,0,rg,.0);lames(k,-11.03,-7.13,34.97,36.27,rg,('chene','cheneb','parq'),(.45,.35,.20),.142,0,'x',(1.4,2.4))
    for x0,x1,z0,z1 in((-26.65,-9.0,17.0,27.0),(-22,-16,27.0,28.5),(-25.8,-11,28.5,36.3),(-11,-7.1,34.94,36.3)):
        k.boite('coffs',(x0+x1)/2,-.16,(z0+z1)/2,x1-x0-.04,.18,z1-z0-.04,0)
        for a,b,w,d in(((x0+x1)/2,z0,x1-x0,.028),((x0+x1)/2,z1,x1-x0,.028),(x0,(z0+z1)/2,.028,z1-z0),(x1,(z0+z1)/2,.028,z1-z0)): (abs(b-17)>.01 or a>-9) and k.boite('acierb',a,-.155,b,w+.02,.33,d+.02,.004)
    for a,b in(((-26.65,27),(-22,27)),((-16,27),(-9,27)),((-26.65,17),(-26.65,27)),((-9,17),(-9,27)),((-22,27),(-22,28.5)),((-16,27),(-16,28.5)),((-25.8,28.5),(-22,28.5)),((-16,28.5),(-11,28.5)),((-25.8,36.3),(-11,36.3)),((-25.8,28.5),(-25.8,36.3)),((-11,28.5),(-11,34.94)),((-11,34.94),(-9.0,34.94)),((-11,36.3),(-7.1,36.3)),((-7.1,34.94),(-7.1,36.3))): rampe(k,a,b)
    escalier(k,'z',-8.05,1.88,24.73,34.94,-4.6,0,27);[poteau(k,x,z,-4.6,-.34) for x,z in((-7.3,36.1),(-10.8,36.1))]
    bar(k,rg)
    # dos du bar : tôles rapportées, consignes, appliques
    bardage(k,-18.6,-15.9,.10,2.45,24.93,1,rg);bardage(k,-12.6,-9.55,.10,2.45,24.93,1,rg);affiche(k,'rations',-15.35,1.25,24.93,1,.50,.70);affiche(k,'consignes',-13.15,1.25,24.93,1,.50,.70);malle(k,-17.6,0,25.35,.04);malle(k,-17.6,.35,25.35,-.06,.66,.28,.40,'sable');jerrycan(k,-16.7,0,25.3,.1);paquetage(k,-11.2,0,25.35,.2,rg);bidon(k,-10.2,0,25.4,'orangem')
    lettres(k,'laiton','LE RALLIEMENT',(-14.25,2.02,24.925),(0,0,1),.24,.020);lettres(k,'passp','ENTRÉE CÔTÉ RUE',(-14.25,1.70,24.925),(0,0,1),.075,.008)
    for x in(-15.5,-13.0): k.boite('laiton',x,1.92,24.93,.10,.20,.02,.005,seg=2);k.cyl('noir',(x,1.94,25.03),(x,2.08,25.03),.06,.045,n=16);k.cyl('guirl',(x,1.89,25.03),(x,1.94,25.03),.045,n=16);k.boite('laiton',x,1.98,24.98,.02,.02,.08,.003)
    r=R(k,-14.25,0,25.22,0);r.b('noyer',0,.44,0,1.9,.05,.40,.012,3);[r.t('acierb',[(e*.8,.01,-.14),(e*.8,.41,-.14),(e*.8,.41,.14),(e*.8,.01,.14)],.013,8,.03,3) for e in(-1,1)]
    # jardin suspendu à l'ouest : bacs potagers, serre basse, banc, arrosoirs
    for x,z,l in((-25.7,18.6,2.2),(-25.7,21.4,2.2),(-25.7,24.2,2.2)):
        k.boite('noyerf',x,.30,z,.90,.58,l,.012,seg=2);[k.boite('noyer',x+e*.456,.12+j*.18,z,.016,.15,l-.05,.005,seg=2) for j in range(3) for e in(-1,1)];k.boite('terre',x,.585,z,.82,.02,l-.08,0)
        [buisson(k,x+u,.78,z-l/2+.25+i*.42,.18,.42,rg,17) for i in range(int(l/.42)) for u in(-.2,.2)]
        for e in(-1,1): k.cyl('noyer',(x,.58,z+e*.8),(x,1.95,z+e*.8),.016,n=8)
        cable(k,(x,1.9,z-.8),(x,1.9,z+.8),.02,.006);[liane(k,x+.02,1.9,z-.7+i*.2,float(rg.uniform(.4,1.1)),rg) for i in range(8)]
    for x,z,m in((-24.6,19.95,'galva'),(-24.7,22.8,'vertl')): k.cyl(m,(x,.0,z),(x,.24,z),.11,n=22,ch=.006);k.tuyau(m,[(x+.10,.05,z),(x+.24,.20,z),(x+.30,.28,z)],.018,9,.03,3);k.tuyau(m,[(x-.10,.22,z),(x-.18,.30,z),(x-.04,.36,z),(x+.06,.24,z)],.010,8,.04,3)
    # feu de camp : fût percé, malles pour s'asseoir, demi-cercle de sacs de sable
    x,z=-21.8,23.0;k.cyl('rouille',(x,.06,z),(x,.62,z),.29,n=30,bouts=False);k.cyl('noir',(x,.62,z),(x,.10,z),.275,n=30,bouts=False);k.cyl('noir',(x,.40,z),(x,.42,z),.27,n=30);[k.cyl('rouille',(x,h,z),(x,h+.02,z),.298,n=30) for h in(.07,.33,.60)];[k.boite('neonx' if i%3==0 else 'noir',x+.22*np.cos(i*2.4)*(i/16)**.5,.45,z+.22*np.sin(i*2.4)*(i/16)**.5,.09,.07,.07,.02,ry=i*.7) for i in range(16)];[k.boite('neonx',x+.291*np.cos(a),.24,z+.291*np.sin(a),.035,.06,.02,.004,ry=-a+np.pi/2) for a in np.arange(9)*.698];[k.boite('betons',x+.2*np.cos(a),.03,z+.2*np.sin(a),.16,.06,.10,.004,ry=-a) for a in(0,2.1,4.2)]
    for a,m in((.2,'kaki'),(1.45,'sable'),(2.75,'vertm')): malle(k,x+1.55*np.sin(a),0,z+1.55*np.cos(a),a,.90,.38,.46,m)
    for i in range(9): a=3.35+i*.29;sacs(k,x+2.15*np.sin(a),z+2.15*np.cos(a),a,1,4 if 0<i<8 else 2,rg,0,'jute')
    paquetage(k,x+1.3,0,z+2.15,.5,rg);[k.cyl('galva',(x+dx,.385,z+dz),(x+dx,.475,z+dz),.040,n=16) for dx,dz in((.2,1.45),(1.6,.35))];filet(k,-26.2,-19.4,18.2,26.6,3.25,rg,.45,6)
    for x,z in((-19.5,17.6),(-9.5,17.5),(-9.6,26.4),(-26.1,26.4),(-22.4,17.5),(-15.6,26.5)): cachepot(k,x,0,z,.24,rg,.46,'terrec' if z<20 else 'terren');buisson(k,x,.80,z,.34,1.15,rg,24)
    # toit de la salle de repos : tennis de table sur une porte blindée, couchages de l'équipe de garde, séchoir
    [bidon(k,-18.4+e*.95,0,32.4,m,.74,.29) for e,m in((-1,'kaki'),(1,'grisl'))];k.boite('gris',-18.4,.755,32.4,2.74,.035,1.52,.006,seg=2);[k.boite('jauneu',-18.4,.7735,32.4+s*.752,2.74,.002,.018,0) for s in(-1,1)];[k.boite('jauneu',-18.4+s*1.361,.7735,32.4,.018,.002,1.52,0) for s in(-1,1)];k.boite('jauneu',-18.4,.7735,32.4,2.74,.002,.006,0);[k.cyl('acierc',(-18.4,.80+i*.03,31.5),(-18.4,.80+i*.03,33.3),.003,n=4) for i in range(5)];[k.cyl('noir',(-18.4,.77,32.4+s*.80),(-18.4,.95,32.4+s*.80),.010,n=8) for s in(-1,1)]
    for i in(-1,1): k.cyl('rouges' if i>0 else 'noir',(-18.4+i*.8,.774,32.6),(-18.4+i*.8,.788,32.6),.078,n=24);k.boite('planches',-18.4+i*.8,.781,32.72,.028,.014,.11,.004)
    k.cyl('ivoireu',(-18.1,.774,32.1),(-18.1,.812,32.1),.019,n=14);[lit_camp(k,-24.5,0,zz,np.pi/2+a,rg,o) for zz,a,o in((30.2,.03,True),(32.2,-.04,True),(34.2,.02,False))];[paquetage(k,-23.0,0,zz,1.3,rg) for zz in(30.9,33.0)]
    A=[(-25.7,2.75,29.0),(-22.6,2.45,29.0),(-22.6,2.45,35.6),(-25.7,2.75,35.6)];bache(k,*A,'bachev',.22);[k.cyl('alub',(x,0,z_),(x,y_,z_),.024,n=10) for x,y_,z_ in A];citerne(k,-13.6,0,29.6);projecteur(k,-16.2,0,35.6,2.6)
    cable(k,(-12.0,1.95,29.2),(-12.0,1.95,33.6),.06,.006);[k.cyl('noyer',(-12.0,0,z),(-12.0,2.0,z),.030,n=12) for z in(29.2,33.6)];linge(k,(-12.0,1.95,29.4),(-12.0,1.95,33.4),rg,.06)
    for x,z in((-25.3,35.8),(-11.5,35.6),(-15.0,35.8),(-20.5,35.8)): cachepot(k,x,0,z,.24,rg,.46,'terrec');buisson(k,x,.80,z,.34,1.1,rg,24)
    # mâts et guirlandes
    for x,z in((-26.3,18.0),(-26.3,26.7),(-19.3,18.1),(-19.3,26.7),(-9.4,18.6),(-25.5,28.9),(-25.5,36.0),(-11.3,28.9),(-11.3,36.0)): k.cyl('acierb',(x,0,z),(x,3.35,z),.030,n=12);k.cyl('acierb',(x,0,z),(x,.02,z),.10,n=16)
    for a,b in(((-26.3,3.3,18.0),(-19.3,3.3,18.1)),((-19.3,3.3,18.1),(-26.3,3.3,26.7)),((-26.3,3.3,26.7),(-19.3,3.3,26.7)),((-19.3,3.3,18.1),(-9.4,3.3,18.6)),((-26.3,3.3,18.0),(-19.3,3.3,26.7)),((-25.5,3.3,28.9),(-11.3,3.3,36.0)),((-25.5,3.3,36.0),(-11.3,3.3,28.9)),((-25.5,3.3,28.9),(-25.5,3.3,36.0))): G.extend(guirlande(k,a,b,.42,.55,'guirl',.06,rg))
    for x,y,z in BORNES: k.cyl('acierb',(x,y,z),(x,y+.58,z),.045,n=16,ch=.006);k.cyl('guirl',(x,y+.58,z),(x,y+.68,z),.040,n=16);k.cyl('acierb',(x,y+.68,z),(x,y+.71,z),.060,n=16,ch=.006)
    return fin(k)
G=[]
BORNES=((-26.3,0,20.0),(-26.3,0,25.8),(-22.3,0,26.6),(-15.7,0,26.7),(-9.35,0,19.0),(-22.3,0,28.9),(-15.7,0,28.9),(-25.4,0,33.4),(-20.9,0,35.95),(-13.4,0,35.95),(-11.35,0,30.4),(-7.5,0,35.9))
def contexte():
    k=Kit();palette(k);k.boite('betonf',0,12.5,20,70,.5,80,0);[k.boite('betonf',e*31.5,-4,20,.5,34,80,0) for e in(-1,1)];k.boite('betonf',0,-4,54,64,34,.5,0);k.boite('betcirc',0,-4.65,25,54,.1,24,0);k.boite('betcirc',0,-.06,14.2,53.7,.12,5.6,0)
    k.boite('endb',-19,1.8,11.6,16,3.6,.3,0);k.boite('endg',0,1.8,11.9,22,3.6,.3,0);k.boite('noyer',-19,3.46,13.0,15,.12,2.5,0);return fin(k)
def observateurs(): return [(x,y,z) for y in(.6,1.7) for x,z in((-25,17.6),(-24.6,20),(-24.6,23),(-24.6,26),(-20.2,18.2),(-20,21.2),(-21.8,21.8),(-21.8,25.4),(-17.5,18.6),(-14.5,18.6),(-11,18.6),(-17.0,21.2),(-14.4,21.4),(-12.2,21.6),(-14.8,22.9),(-12.0,23.95),(-19,27.6),(-22,29.6),(-16,30),(-13,31.5),(-21,34.4),(-16,34.6),(-23,32),(-9,35.6))]+[(-8.05,-2.8,29),(-8.05,-.8,33),(-6.2,-2.9,26)]
def lumieres(g):
    g['nuit'](.24,(.46,.44,.60))
    for x,y,z in BORNES: lampe(g,(x,y+.63,z),9,(1,.74,.46),.05)
    for x in(-15.5,-13.0): lampe(g,(x,1.86,25.05),11,(1,.74,.46),.05)
    for e in(-1,1):
        for t in(.12,.5,.88): lampe(g,(-8.05+e*.86,-4.6+4.6*t+.93,24.73+10.21*t),5,(1,.62,.28),.03)
    for x in(-13.6,-12.0,-10.4): lampe(g,(x,1.88,23.3),9,(1,.70,.40),.05)
    for x,z in((-10.42,21.28),(-16.13,22.65),(-16.13,23.65)): lampe(g,(x,1.82,z),10,(1,.70,.40),.05)
    g['surface']((-11.95,1.70,24.55),(-11.95,1.0,24.0),9,(1,.72,.42),4.3,.03);g['surface']((-11.95,1.32,24.55),(-11.95,.9,24.0),7,(1,.72,.42),4.3,.03);g['surface']((-12.0,1.04,23.06),(-12.0,0,22.9),8,(1,.72,.42),4.3,.03);g['surface']((-14.1,2.52,19.97),(-14.1,0,19.7),16,(1,.76,.50),8.6,.03);g['surface']((-12.4,2.96,19.80),(-12.4,2.2,18.0),10,(1,.58,.22),3.6,.3)
    for x,y,z in G: lampe(g,(x,y,z),32,(1,.72,.42),.05)
    lampe(g,(-21.8,.98,23.0),95,(1,.46,.18),.14);[lampe(g,(-21.8+.36*np.cos(a),.24,23.0+.36*np.sin(a)),5,(1,.36,.12),.03) for a in(0,1.57,3.14,4.71)];g['surface']((-16.24,1.84,35.53),(-18.4,.9,32.),22,(.86,.92,1),.28,.20)
    for x,z in((-23,32),(-14,31)): lampe(g,(x,2.6,z),14,(1,.76,.52),.10)
    g['surface']((0,12,28),(-14,0,26),1500,(.60,.56,.78),26,14)
