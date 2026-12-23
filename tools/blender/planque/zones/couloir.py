from zones.bas import *
from zones.roche import rocher,rochers
# Couloir technique du niveau -9,20 : façades des cinq salles, quai, palier du grand escalier, sas du stand de tir, lac souterrain
CENTRE=(-2.0,-7.2,36.6);DMAX=34;SALE=.7;MOUILLE=.25;EXPO=3.4*.9;COUPE=.8
P=((-19.8,3.3,'STAND DE TIR','PROTECTIONS OBLIGATOIRES'),(-7.45,3.2,'ARMURERIE','PRÉPARATION DES ARMES'),(4.15,3.2,'ÉQUIPEMENT','TENUES  ·  PROTECTIONS'),(14.85,3.2,'LOGISTIQUE','RÉSERVES  ·  MATÉRIEL'),(23.55,2.9,'DÉPART','SAS DE MISSION'))
def coque_(k,rg):
    dallage(k,-26.71,26.71,32.95,41.5,2.1,Y);k.boite('betonf',0,Y-.24,37.2,53.7,.40,8.7,0);k.boite('betonf',23.36,Y-.24,46.1,7.0,.40,9.3,0);k.boite('acierb',23.36,Y-.02,46.1,6.98,.04,9.2,0);k.boite('grille',23.36,Y+.004,46.1,6.8,.010,9.0,0)
    for x0,x1 in((-26.6,19.8),): k.boite('acierb',(x0+x1)/2,Y-.17,41.52,x1-x0,.34,.03,.004);k.boite('led',(x0+x1)/2,Y-.03,41.55,x1-x0,.012,.012,0)
    T=[(x-w/2+26.71,x+w/2+26.71,Y,Y+2.65) for x,w,_,_ in P];mur(k,'endg',(-26.71,32.95),(26.71,32.95),Y,H,.05,T,bas='betcirc',hb=Y+1.05,plinthe='acierb')
    mur(k,'briquea',(-26.85,32.8),(-26.85,41.5),Y,H,.28,[],bas='betcirc',hb=Y+1.05,plinthe='acierb');mur(k,'briquea',(26.85,32.8),(26.85,50.7),Y,H,.28,[],bas='betcirc',hb=Y+1.05,plinthe='acierb')
    k.boite('coffs',0,H+.05,37.2,53.7,.10,8.7,0)
    for x in np.arange(-25.4,26.6,3.25): k.ipe('acierb',(float(x),H-.14,33.0),(float(x),H-.14,41.5),.26,.14,.012);k.ipe('acierb',(float(x),Y,41.28),(float(x),H-.2,41.28),.18,.18,.012,(0,0,1)) if x<19.5 and abs(x-6.4)>-1 else None
    for x0,x1 in((-26.6,-21.6),(-18.0,-9.2),(-5.7,2.4),(5.9,13.1),(16.6,21.9)): lattis(k,x0+.1,x1-.1,32.975,-1,1.1,2.95);k.boite('acierb',(x0+x1)/2,Y+1.07,33.02,x1-x0-.1,.04,.08,.004);k.boite('led',(x0+x1)/2,Y+2.99,33.03,x1-x0-.2,.010,.03,0)
    for x,w,a,b in P:
        for e in(-1,1): k.boite('acierb',x+e*(w/2+.045),Y+1.38,33.03,.12,2.78,.14,.008,seg=2);k.boite('led',x+e*(w/2+.045),Y+1.38,33.104,.022,2.3,.006,0)
        k.boite('acierb',x,Y+2.72,33.03,w+.20,.12,.14,.008,seg=2);enseigne_(k,x,a,b,33.02,1,3.5);k.boite('bordt',x,Y+.010,33.75,1.6,.016,.8,.006,seg=2)
        k.boite('noir',x+w/2+.32,Y+1.45,33.06,.22,.34,.05,.012,seg=3);k.boite('ledb',x+w/2+.32,Y+1.52,33.087,.15,.10,.003,0);[k.boite('grisc',x+w/2+.26+i*.06,Y+1.36-j*.05,33.088,.035,.03,.006,.003) for i in range(3) for j in range(2)]
    # gaines, tuyauteries et chemins de câbles
    k.gaine('galva',(-26.4,H-.62,34.6),(26.4,H-.62,34.6),.24,2.4,'acierb')
    for j,(m,r) in enumerate((('bordl',.055),('bleul',.045),('acierc',.035))): k.cyl(m,(-26.6,H-.40,40.2+j*.17),(26.6,H-.40,40.2+j*.17),r,n=14);[k.cyl('acierb',(float(x),H-.40,40.2+j*.17),(float(x)+.05,H-.40,40.2+j*.17),r+.012,n=14) for x in np.arange(-25.4,26.5,3.25)]
    k.boite('acierb',0,H-.42,36.6,53,.02,.34,.002);[k.boite('acierb',0,H-.39,36.6+e*.17,53,.08,.012,.002) for e in(-1,1)];[k.cyl(('caoutn','caoutn','bleul','ocrel')[i],(-26.4,H-.395,36.50+i*.06),(26.4,H-.395,36.50+i*.06),.020,n=8,bouts=False) for i in range(4)]
    [reglette(k,float(x),37.9,2.6,H-.28,'x','tubec') for x in np.arange(-23.6,26,6.4)]
    # sas du stand, derrière sa porte
    k.boite('caoutn',-19.8,Y-.02,29.6,12.6,.04,6.0,0);[k.boite('endb',-19.8+e*6.35,(Y+H)/2,29.6,.1,H-Y,6.0,0) for e in(-1,1)];k.boite('noyerf',-19.8,(Y+H)/2,26.6,12.6,H-Y,.1,0);k.boite('coffs',-19.8,H,29.6,12.6,.1,6,0);lattis(k,-25.9,-13.7,26.66,-1,0,3.6)
    for i,x in enumerate((-23.4,-19.8,-16.2)): k.boite('noir',x,Y+1.9,26.80,1.5,1.7,.05,.012,seg=2);[k.cyl(('passp','rouge')[j%2],(x,Y+1.9,26.826+j*.003),(x,Y+1.9,26.829+j*.003),.62-j*.115,n=40) for j in range(5)];k.boite('led',x,Y+2.80,26.86,1.4,.02,.04,0)
    lettres(k,'laiton','STAND DE TIR',(-19.8,Y+3.12,26.74),(0,0,1),.24,.018)
def garde(k):
    rampe(k,(-26.7,41.5),(19.86,41.5),Y);rampe(k,(19.88,50.7),(26.7,50.7),Y);rampe(k,(19.88,41.6),(19.88,44.9),Y)
def mobilier(k,rg):
    # accueil du stand
    x,z=-24.65,34.55;k.boite('noyerf',x,Y+.48,z,2.28,.94,.74,.012,seg=2);[k.cyl('noyer',(float(a),Y+.06,z+.382),(float(a),Y+.92,z+.382),.024,n=10) for a in np.arange(x-1.10,x+1.12,.054)];k.boite('noir',x,Y+.96,z,2.44,.045,.88,.012,seg=3);k.boite('led',x,Y+.932,z+.42,2.2,.010,.02,0)
    y=Y+.983;ecran(k,'ecransys',x-.6,y,z-.1,np.pi,.50,.30);clavier(k,x-.6,y,z-.30,np.pi)
    for i in range(4): u=x+.05+i*.24;k.tuyau('noir',[(u-.08,y+.05,z+.1),(u-.07,y+.18,z+.1),(u+.07,y+.18,z+.1),(u+.08,y+.05,z+.1)],.010,8,.05,4);[k.cyl(('bordl','bleul','ocrel','noir')[i],(u+e*.065,y+.05,z+.1),(u+e*.105,y+.05,z+.1),.042,n=18) for e in(-1,1)]
    k.boite('papier',x+.55,y+.005,z-.22,.30,.010,.21,.001,ry=.1);cadre(k,'cartemur',(-26.705,Y+1.95,34.6),(1,0,0),1.5,1.05,'acierb',.0,False);lettres(k,'laiton','ACCUEIL DU STAND',(-26.69,Y+2.72,34.6),(1,0,0),.13,.012)
    # tracteur de fret et sa borne de charge
    x,z=17.65,35.2;r=R(k,x,Y,z,0);r.b('ocrel',0,.46,-.30,1.42,.46,1.95,.05,4);r.b('noir',0,.24,0,1.50,.16,2.70,.03,3);r.b('ocrel',0,.62,.98,1.42,.62,.62,.06,4);r.b('noir',0,.95,.72,1.20,.05,.30,.02,3,);r.b('noir',0,.70,1.30,.9,.22,.02,.01,2);[r.c('noir',(e*.60,.26,q),(e*.78,.26,q),.26,n=30) or r.c('acierc',(e*.77,.26,q),(e*.79,.26,q),.13,n=24) for e in(-1,1) for q in(-.86,.86)]
    [k.boite('led',x+e*.52,Y+.70,z+1.30,.20,.08,.012,.004) for e in(-1,1)];r.m('cuirn',0,.76,.12,.62,.14,.50,3.4,9);r.m('cuirn',0,1.02,-.14,.62,.46,.12,3.4,9);r.t('noir',[(0,.92,.72),(0,1.08,.56)],.020,8);k.tuyau('noir',[(x+.17*np.cos(a),Y+1.10+.10*np.sin(a),z+.52-.10*np.sin(a)) for a in np.linspace(0,6.283,17)],.016,8,.01,2);r.b('noir',0,.71,-.86,1.34,.05,.86,.012,2);r.t('acierb',[(-.66,.72,-1.26),(-.66,1.12,-1.26),(.66,1.12,-1.26),(.66,.72,-1.26)],.020,10,.05,3);[r.b('noir',e*.60,.62,.66,.09,.10,.02,.0) for e in()];r.b('ambre',0,1.27,-1.26,.12,.07,.12,.02,3) if 0 else None
    r=R(k,17.65,Y,33.02,0);r.b('noir',0,.77,0,.62,1.54,.26,.03,4);r.b('ledb',0,1.18,.135,.34,.20,.006,0);r.b('ledv',0,.98,.135,.34,.020,.006,0);r.t('caoutn',[(-.2,.75,.14),(-.2,.40,.30),(-.12,.20,.42),(-.05,.45,.62)],.018,10,.08,4);lettres(k,'passp','CHARGE',(17.65,Y+1.36,33.158),(0,0,1),.06,.004)
    [k.boite('ocrel',17.65+e*.98,Y+.004,35.2,.07,.005,3.2,0) for e in(-1,1)];k.boite('ocrel',17.65,Y+.004,36.8,2.03,.005,.07,0)
    for x in(-14.2,-1.6,9.4): [k.boite('noyer',x,Y+.44,33.50+j*.12,2.0,.036,.105,.010,seg=2) for j in range(-1,3)];[k.tuyau('acierb',[(x+e*.8,Y+.02,33.36),(x+e*.8,Y+.41,33.36),(x+e*.8,Y+.41,33.78),(x+e*.8,Y+.02,33.78)],.016,8,.04,3) for e in(-1,1)]
    for x,m in((-12.7,'terren'),(-2.95 if 0 else .9,'terrec'),(11.6,'terren'),(-26.1,'terrec')): z=33.55 if x>-26 else 40.6;cachepot(k,x,Y,z,.25,rg,.46,m);buisson(k,x,Y+.80,z,.32,1.1,rg,22)
    for x,n in((-15.4,'affaegis'),(-.4 if 0 else -3.6,'affrefuge'),(8.0,'affaegis')): cadre(k,n,(x,Y+1.95,33.03),(0,0,1),.74,1.05,'noir',.0,False)
    [k.extincteur('rouge','noir',x,Y+.85,33.02,(0,0,1)) for x in(-10.0,12.4)];cadre(k,'cartemur',(26.705,Y+1.95,36.2),(-1,0,0),1.7,1.15,'acierb',.0,False)
    # réserves au bord du vide : malles, fûts, sacs de sable, eau, groupe
    for i,(x,m) in enumerate(((-21.6,'kaki'),(-20.7,'sable'),(-19.8,'vertm'),(-8.9,'kaki'),(-8.0,'vertm'),(4.0,'sable'),(4.9,'kaki'))): malle(k,x,Y,40.86,.04*(-1)**i,.80,.34,.46,m);i%2==0 and malle(k,x+.03,Y+.35,40.86,-.05,.66,.28,.40,'sable' if m!='sable' else 'kaki')
    citerne(k,-18.0,Y,40.62);groupe(k,-6.4,Y,40.75);[bidon(k,x,Y,40.80,m,.88,.29) for x,m in((6.0,'orangem'),(6.65,'grisl'),(7.3,'kaki'))];sacs(k,-22.9,40.7,0,3,4,rg,Y,'jute');[lit_camp(k,x,Y,33.75,np.pi/2,rg,True) for x in(11.9,)];affiche(k,'garde',11.9,Y+1.95,33.02,1,1.15,.79);linge(k,(7.2,Y+2.4,40.9),(12.4,Y+2.4,40.9),rg,.12,('toile','toilek','couv'),.5);[k.cyl('alub',(x,Y,40.9),(x,Y+2.45,40.9),.022,n=10) for x in(7.2,12.4)]
def lac(k,rg):
    """sous les salles de service : berge rocheuse, eau immobile, faisceaux qui en éclairent le fond"""
    U=np.linspace(-29.5,20.5,52);V=np.linspace(41.9,53.4,13);G_=np.array([[(u,-11.9-.9*np.sin((v-41.9)/11.5*np.pi)*(1 if u<19 else .3)+(1.5 if v>52 else 0),v) for v in V] for u in U]);rocher(k,'roche',G_,.8,lambda p:np.array([0,1.,0]),.9,.3,31.)
    T,N=k.P[-1],k.N[-1]
    if np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,1].mean()<0: k.P[-1]=T[:,[0,2,1]];k.N[-1]=-N[:,[0,2,1]]
    k.tri('eau',[[(-29.5,-11.75,41.7),(20.3,-11.75,53.4),(20.3,-11.75,41.7)],[(-29.5,-11.75,41.7),(-29.5,-11.75,53.4),(20.3,-11.75,53.4)]]);rochers(k,'roche',[(float(x),-12.0,float(rg.uniform(43,52)),float(rg.uniform(.35,1.1))) for x in np.arange(-27,19,2.6)],rg)
    k.boite('betonf',0,-10.6,41.36,46.6,2.6,.3,0);[k.cyl('betonf',(x,-12.9,46.9),(x,-5.0,46.9),.34,n=26) for x in(-20.8,-9.0,2.3,13.9)];[k.cyl('acierb',(x,-5.32,46.9),(x,-5.0,46.9),.52,n=26) for x in(-20.8,-9.0,2.3,13.9)];k.boite('betonf',-3.5,-4.95,47.1,47.0,.24,8.1,0);[k.ipe('acierb',(-26.8,-5.2,z),(19.8,-5.2,z),.26,.16,.012) for z in(44.2,46.9,49.8)]
    [k.boite('ledb',x,-11.9,z,.6,.02,.10,0) for x in(-24,-15,-5,6,16) for z in(42.4,)]
def geometrie():
    k=Kit();palette(k);refuge(k,betcirc='betonm',endg='betons',endb='betons');rg=np.random.default_rng(263);coque_(k,rg);garde(k);mobilier(k,rg);lac(k,rg)
    F=pose(k,rg,-26.7,-13.3,32.9,41.4,Y);print('non modélisés',sorted({f[0] for f in F if not f[2]}));return fin(k)
def contexte():
    k=Kit();palette(k);B=k.boite;B('endg',0,-7.2,20,53,4,.2,0);B('roche',0,-6,54.6,62,16,.5,0);[B('roche',e*30.8,-6,46,.5,16,18,0) for e in(-1,1)];B('betcirc',0,-4.7,40,53,.14,6,0);return fin(k)
def observateurs(): return [(float(x),Y+y,z) for y in(.6,1.7,2.7) for x in np.arange(-25.4,26.2,4.6) for z in(34.4,37.2,40.4)]+[(x,Y+1.7,30.2) for x in(-23,-19.8,-16.4)]+[(x,Y+1.7,z) for x,z in((20.8,43.6),(25.4,44.0),(23.2,49.8),(25.4,48.0))]+[(21.7,y,z) for y,z in((-7.0,45.4),(-5.4,41.4))]+[(x,-10.4,46.5) for x in(-24,-14,-4,6,16)]
def lumieres(g):
    g['nuit'](.08,(.46,.44,.60))
    for x in np.arange(-23.6,26,6.4): g['surface']((float(x),H-.60,37.9),(float(x),Y,37.9),30,(1,.84,.64),2.4,.12)
    for x0,x1 in((-26.6,-21.6),(-18.0,-9.2),(-5.7,2.4),(5.9,13.1),(16.6,21.9)): g['surface'](((x0+x1)/2,Y+2.97,33.08),((x0+x1)/2,Y+1.6,33.0),2.4*(x1-x0),(1,.78,.54),x1-x0-.3,.03)
    for x,w,_,_ in P: g['surface']((x,Y+2.80,33.10),(x,Y,33.8),9,(1,.76,.5),3.0,.04);[g['surface']((x+e*(w/2+.045),Y+1.38,33.13),(x+e*(w/2+.045),Y+1.2,35),3,(1,.78,.52),.05,2.2) for e in(-1,1)]
    g['surface']((-24.65,Y+.925,34.99),(-24.65,Y,35.1),3,(1,.76,.5),2.1,.03);[g['surface']((x,Y+2.78,26.92),(x,Y+1.6,26.8),10,(1,.86,.68),1.3,.05) for x in(-23.4,-19.8,-16.2)];g['surface']((-19.8,H-.1,30.2),(-19.8,Y,30.2),40,(1,.80,.60),6,.3)
    for x in(-24,-15,-5,6,16): g['surface']((x,-11.70,42.6),(x+.8,-9.6,50.5),34,(.55,.70,1.0),.6,.12);g['surface']((x,-5.4,45.4),(x,-12,48),24,(1,.70,.44),1.6,.1)
    for e in(-1,1):
        for t in(.06,.2,.34,.48,.62): lampe(g,(21.7+e*1.80,-9.2+4.6*t+1.02,49.2-12.2*t),2.8,(1,.80,.56),.03)
    for z in(43.4,48.6): lampe(g,(26.55,Y+2.4,z),14,(1,.72,.42),.08)
