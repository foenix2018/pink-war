from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.abri import *
# Aile ouest d'AEGIS : commandement (table tactique, mur d'écrans) et renseignement (baies réseau, poste d'écoute)
CENTRE=(-19,1.7,-5);DMAX=26;SALE=.55;MOUILLE=.0;EXPO=2.7;COUPE=.7
X0=-26.85;X1=-11.05;H=3.62
def porte(k,z,x0,x1,h=2.65,ep=.30):
    m=(x0+x1)/2
    for x,e in((x0,1),(x1,-1)): k.boite('acierb',x-e*.004,h/2,z,.06,h,ep,.006)
    k.boite('acierb',m,h+.03,z,x1-x0+.1,.07,ep,.006);[k.boite('led',m,h-.012,z+e*(ep/2+.004),x1-x0-.2,.014,.006,0) for e in(-1,1)];k.boite('acierc',m,.003,z,x1-x0,.008,ep,.001)
def coque(k,z0,z1,mur_,sol,pas):
    dalles_sol(k,sol,X0,X1,z0,z1,pas);k.boite('coffs',(X0+X1)/2,H+.05,(z0+z1)/2,X1-X0,.10,z1-z0,0)
    k.boite(mur_,X0-.05,H/2,(z0+z1)/2,.10,H,z1-z0,0);k.boite(mur_,X1+.05,H/2,(z0+z1)/2,.10,H,z1-z0,0);poutres(k,X0,X1,np.arange(z0+1.2,z1-.4,2.2),H)
def commandement(k,rg):
    z0,z1=-11.40,-2.37;coque(k,z0,z1,'endg','betcire',1.36);k.boite('endg',(X0+X1)/2,H/2,z0-.05,X1-X0,H,.10,0);mur(k,'endg',(X0,-2.25),(X1,-2.25),0,H,.24,[(6.85,9.85,0,2.65)]);porte(k,-2.25,-20.,-17.)
    soubassement(k,X0,X1,z0,z1,trous=[('s',-20.06,-16.94)])
    # mur nord : bardage de noyer sombre et mur d'écrans cintré au-dessus des postes
    k.boite('noyerf',-18.95,1.80,z0+.012,15.3,3.5,.02,0)
    ondulee(k,(-26.6,.03,z0+.040),(1,0,0),(0,1,0),15.3,1.85,rg,(0,0,1),('tole','galva','tole','grisc'))
    k.boite('acierb',-18.9,2.62,z0+.10,14.0,1.36,.14,.010,seg=2)
    I=('ecrancarte','ecransys','ecrancarte','ecranonde','ecranradio','ecranarch','ecransys')
    for i,x in enumerate(np.linspace(-24.9,-12.9,7)): k.boite('noir',float(x),2.62,z0+.185,1.88,1.14,.03,.010,seg=2);image(k,I[i],(float(x),2.62,z0+.2015),(0,0,1),1.82,1.08,eclat=1.15,d=.002)
    k.boite('led',-18.9,1.925,z0+.12,13.8,.012,.02,0);k.boite('acierb',-18.9,3.33,z0+.14,14.0,.05,.24,.006)
    # îlot central : moquette sombre, table tactique au relief de Vesper, couronne lumineuse
    k.boite('lainef',-19,.006,-7.5,7.2,.014,4.4,.004);k.boite('acierc',-19,.004,-7.5,7.28,.014,4.48,.002)
    x,z=-19.,-7.5
    k.boite('acierb',x,.40,z,2.9,.66,.9,.03,seg=2);k.boite('noyer',x,.42,z,2.94,.46,.94,.012,seg=2);k.boite('led',x,.075,z,2.7,.012,.86,0);k.boite('acierb',x,.80,z,3.84,.12,1.74,.03,seg=3);k.boite('noyer',x,.875,z,3.84,.035,1.74,.012,seg=2);k.boite('noir',x,.888,z,3.30,.018,1.26,.004)
    plan(k,'ecrancarte',x,.8985,z,3.22,1.18)
    for i in range(210):
        u,v=float(rg.uniform(-1.52,1.52)),float(rg.uniform(-.52,.52))
        if abs(v-.18*np.sin(u*2.2))<.07 or abs(u-.35)<.05: continue
        q=float(rg.uniform(.035,.085));w=float(rg.uniform(.035,.085));hh=float(rg.uniform(.02,.07))*(1+2.1*np.exp(-((u+.5)**2+v**2)*3));k.boite(str(rg.choice(['verreopa','grisc','verreopa','opale'])),x+u,.899+hh/2,z+v,q,hh,w,.002)
    for u,v,m in((-.9,.25,'lrose'),(.2,-.30,'lbleu'),(1.1,.1,'ledr')): k.cyl(m,(x+u,.90,z+v),(x+u,1.02,z+v),.004,n=6);mou(k,m,x+u,1.03,z+v,.028,.028,.028,2.,4)
    for i,(u,v,r) in enumerate(((-1.72,.55,.2),(1.70,-.50,-.3),(1.72,.45,.1))): k.boite(('kraft','bleul','bordl')[i],x+u*.97,.905,z+v,.21,.014,.29,.002,ry=r)
    tasse(k,x-1.74,.893,z-.35,'ivoireu',.8);tasse(k,x+1.76,.893,z+.02,'bordl',2.)
    for a,b,c,d in((-2.2,-1.1,2.2,-1.1),(2.2,-1.1,2.2,1.1),(2.2,1.1,-2.2,1.1),(-2.2,1.1,-2.2,-1.1)):
        w,l=(abs(c-a)+.14,.14) if b==d else (.14,abs(d-b)+.14);k.boite('acierb',x+(a+c)/2,2.92,z+(b+d)/2,w,.09,l,.008,seg=2);k.boite('neutre',x+(a+c)/2,2.872,z+(b+d)/2,max(.05,w-.10),.008,max(.05,l-.10),0)
    [k.cyl('acierb',(x+a,2.95,z+b),(x+a,H,z+b),.006,n=6,bouts=False) for a in(-2.1,2.1) for b in(-1.05,1.05)]
    # panneaux acoustiques, réglettes
    for xx in np.arange(-25.4,-12,2.7):
        if abs(xx+19)>2.8:
            for j in range(4): k.boite('lainef',float(xx)+j*.34-.5,3.18,-6.9,.05,.34,4.6,.006,seg=2)
    for xx in(-24.6,-13.4): reglette(k,xx,-4.6,1.9,H,'z','tubec')
    F=pose(k,rg,X0,X1,z0,z1,faces={'bureau assis':'s','chaise de bureau':'n','table tactique':'s','retours':'s'},themes={'bureau assis0':('ecransys','ecrancarte'),'bureau assis1':('ecranarch','ecransys'),'bureau assis2':('ecrancarte','ecranradio'),'bureau assis3':('ecranonde','ecransys'),'bureau assis4':('ecransys','ecranarch')},sauf=('table tactique',))
    # mur est : organigramme du refuge ; mur ouest : emblème ; mur sud : tableau de service
    k.boite('noyer',X1-.02,1.80,-6.9,.03,1.7,3.6,.006,seg=2);k.boite('liege',X1-.038,1.80,-6.9,.006,1.58,3.48,0);image(k,'tableau',(X1-.042,1.80,-7.5),(-1,0,0),2.0,1.2,d=.002);image(k,'cartemur',(X1-.042,1.85,-5.85),(-1,0,0),1.0,1.0,d=.002)
    k.boite('acierb',X0+.02,2.0,-5.2,.03,1.9,1.9,.01,seg=2);image(k,'aegis',(X0+.036,2.0,-5.2),(1,0,0),1.5,1.5,alpha=True,d=.002);k.boite('led',X0+.03,2.97,-5.2,.03,.014,1.8,0)
    cadre(k,'affrefuge',(-21.6,1.85,z1-.004),(0,0,-1),.70,1.0,'noir',.0,False);interrupteur(k,(-16.7,1.2,z1),(0,0,-1));k.extincteur('rouge','noir',-16.2,.85,z1,(0,0,-1))
    for x_,z_ in((-26.3,-10.9),(-11.6,-10.9),(-11.6,-2.95)): cachepot(k,x_,0,z_,.22,rg,.44,'terren');buisson(k,x_,.70,z_,.38,1.15,rg,24)
    k.chemin('galva',(X0+.1,H-.30,-3.1),(X1-.1,H-.30,-3.1),.26,.05,[('cable',.012),('noir',.016),('cable',.010)],H,1.8);k.gaine('galva',(X0+.1,H-.32,-3.7),(X1-.1,H-.32,-3.7),.15,1.8,'acier')
    return F
def renseignement(k,rg):
    z0,z1=2.37,11.40;coque(k,z0,z1,'coffs','resineg',1.36);mur(k,'coffs',(X0,2.25),(X1,2.25),0,H,.24,[(6.85,9.85,0,2.65)]);porte(k,2.25,-20.,-17.);mur(k,'coffs',(X0,11.55),(X1,11.55),0,H,.30,[(6.75,9.95,0,2.65)]);porte(k,11.55,-20.1,-16.9,ep=.36)
    soubassement(k,X0,X1,z0,z1,trous=[('n',-20.06,-16.94),('s',-20.16,-16.84)])
    F=pose(k,rg,X0,X1,z0,z1,faces={'baie réseau0':'e','baie réseau1':'e','baie réseau2':'e','baie réseau3':'e','baie réseau4':'o','baie réseau5':'o','baie réseau6':'o','baie réseau7':'o','bureau assis':'s','chaise de bureau':'n'},themes={'bureau assis0':('ecranradio',),'bureau assis1':('ecranonde',),'bureau assis2':('ecrancarte',)})
    # allée technique : caillebotis lumineux devant les baies, chemins de câbles
    for x in(-23.9,-14.0): k.boite('grille',x,.004,7.45,.5,.012,6.6,0);k.boite('lbleu',x,-.004,7.45,.05,.006,6.2,0);[k.boite('acierc',x+e*.26,.003,7.45,.03,.014,6.66,.002) for e in(-1,1)]
    for x in(-24.7,-13.2): k.chemin('galva',(x,3.02,2.6),(x,3.02,11.2),.40,.06,[('cable',.014),('noir',.018),('cable',.012),('caoutn',.016)],H,1.6)
    # paravent des écoutants : verre et noyer, casques accrochés, onde murale au-dessus des trois postes
    k.boite('noyer',-19,.55,8.02,4.9,1.06,.05,.008,seg=2);k.boite('acierb',-19,1.09,8.02,4.94,.03,.07,.004);k.boite('verref',-19,1.42,8.02,4.86,.62,.010,0);[k.boite('acierb',x,1.40,8.02,.03,.66,.04,.004) for x in(-21.43,-19.8,-18.2,-16.57)]
    for x in(-20.63,-19.0,-17.37): k.tuyau('noir',[(x+.42-.07,1.00,8.06),(x+.42-.07,1.10,8.10),(x+.42+.07,1.10,8.10),(x+.42+.07,1.00,8.06)],.009,8,.05,4);[mou(k,'cuirn',x+.42+e*.075,.98,8.07,.035,.085,.075,3,6) for e in(-1,1)]
    k.boite('acierb',-19,2.62,5.0,5.6,1.0,.10,.012,seg=2);[image(k,n,(-19+u,2.62,5.053),(0,0,1),1.74,.90,eclat=1.15,d=.002) for n,u in(('ecranradio',-1.84),('ecranonde',0.),('ecrancarte',1.84))];[k.cyl('acierb',(-19+u,3.1,5.0),(-19+u,H,5.0),.02,n=10) for u in(-2.3,2.3)];k.boite('led',-19,2.108,5.0,5.4,.012,.05,0)
    for x in(-21.6,-16.4): reglette(k,x,6.9,2.4,H,'z','tube')
    for x in(-19.,): reglette(k,x,10.3,2.8,H,'x','tubec')
    k.boite('noyer',-12.0+.4,1.75,2.40,.9,1.3,.03,.006) if 0 else None;cadre(k,'affaegis',(-22.6,1.85,z0+.004),(0,0,1),.70,1.0,'noir',.0,False);k.boite('liege',-12.6,1.75,z0+.012,2.2,1.2,.014,.004);[k.boite('papier',-13.4+i*.33,1.75+.16*((i*7)%3-1),z0+.021,.21,.29,.002,0,rz=.05*((i*5)%3-1)) for i in range(6)]
    k.extincteur('rouge','noir',-20.6,.85,z0,(0,0,1));interrupteur(k,(-16.7,1.2,z0),(0,0,1));k.gaine('galva',(X0+.1,H-.32,3.0),(X1-.1,H-.32,3.0),.15,1.8,'acier')
    return F
def passage(k,rg):
    """liaison entre les deux salles"""
    z0,z1=-2.13,2.13;dalles_sol(k,'betcirc',X0,X1,z0,z1,1.36);k.boite('coffs',(X0+X1)/2,H+.05,0,X1-X0,.10,z1-z0,0);k.boite('ends',X0-.05,H/2,0,.10,H,z1-z0,0);k.boite('ends',X1+.05,H/2,0,.10,H,z1-z0,0);soubassement(k,X0,X1,z0,z1,trous=[('n',-20.06,-16.94),('s',-20.06,-16.94)])
    for x in(-24.,-18.5,-13.): reglette(k,x,0,2.6,H,'x','tubec')
    for i,n in enumerate(('photo0','photo3','photo1')): cadre(k,n,(-25.4+i*1.7,1.75,z0+.004),(0,0,1),1.2,.85,'noyerf',.05)
    r=R(k,-14.3,0,1.78,np.pi);banquette_(r,2.0,.46,.50,rg);r=R(k,-24.2,0,1.78,np.pi);banquette_(r,2.0,.46,.50,rg);cachepot(k,-26.3,0,1.6,.22,rg,.44,'terren');buisson(k,-26.3,.70,1.6,.36,1.1,rg,22);cadre(k,'affrefuge',(-14.3,1.85,z1-.004),(0,0,-1),.70,1.0,'noir',.0,False)
    k.chemin('galva',(X0+.1,H-.30,-1.6),(X1-.1,H-.30,-1.6),.30,.05,[('cable',.014),('noir',.018),('cable',.012)],H,1.8)
def geometrie():
    k=Kit();palette(k);abri(k,'gris');rg=np.random.default_rng(113);F=commandement(k,rg)+renseignement(k,rg);passage(k,rg)
    garnir(k,rg,-26.85,-11.05,-11.40,-2.37,0,5,types=(1,2,0,3,2));garnir(k,rg,-26.85,-11.05,2.37,11.40,0,4);garnir(k,rg,-26.85,-11.05,-2.13,2.13,0,4,types=(3,1,2,0),marge=1.1)
    [print('non modélisé',f) for f in F if not f[2]];return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betcirc',-18.5,-.05,14.5,16,.1,5.4,0);k.boite('coffs',-18.5,3.4,17.4,16,7,.1,0);k.boite('led',-18.5,3.2,12.6,8,.05,.05,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(-25.4,-23.0,-20.6,-17.4,-15.2,-12.4) for y in(.55,1.7,2.7) for z in(-9.1,-6.2,-4.0,0.,3.6,6.4,9.9,10.9)]+[(-18.5,1.7,13.6)]
def lumieres(g):
    g['nuit'](.04,(.5,.5,.6))
    for a,b,w,h in((0,-1.1,4.3,.05),(0,1.1,4.3,.05),(-2.2,0,.05,2.1),(2.2,0,.05,2.1)): g['surface']((-19+a,2.86,-7.5+b),(-19+a,0,-7.5+b),44,(1,.88,.72),w,h)
    g['surface']((-18.9,2.62,-11.12),(-18.9,1.2,-6),85,(.55,.72,.86),13.4,1.0);g['surface']((-18.9,1.90,-11.26),(-18.9,0,-11.0),26,(1,.74,.46),13.6,.03)
    for x in(-24.6,-13.4): g['surface']((x,3.33,-4.6),(x,0,-4.6),50,(1,.88,.72),.12,1.8)
    lampe(g,(-26.6,2.9,-5.2),8,(1,.76,.5),.1);lampe(g,(-19,.10,-6.3),5,(1,.76,.5),.05);lampe(g,(-19,.10,-8.7),5,(1,.76,.5),.05)
    for x in(-24.,-18.5,-13.): g['surface']((x,3.33,0),(x,0,0),40,(1,.88,.72),2.5,.12)
    for x in(-21.6,-16.4): g['surface']((x,3.33,6.9),(x,0,6.9),46,(.88,.94,1),.12,2.3)
    g['surface']((-19,3.33,10.3),(-19,0,10.3),44,(1,.88,.72),2.7,.12);g['surface']((-19,2.62,5.09),(-19,1.0,8),22,(.55,.75,.9),5.3,.9)
    for x in(-23.9,-14.0): g['surface']((x,.03,7.45),(x,2,7.45),18,(.36,.76,1),.10,6.2)
    g['surface']((-18.5,3.1,12.7),(-18.5,1.2,10.6),30,(1,.80,.60),3.,.5)
