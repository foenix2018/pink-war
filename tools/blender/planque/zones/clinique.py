from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.abri import *
# Aile est d'AEGIS : infirmerie (trois lits, pharmacie) et laboratoire (établis, cellules d'essai)
CENTRE=(19,1.7,-5);DMAX=26;SALE=.45;MOUILLE=.0;EXPO=2.3;COUPE=.7
X0=11.05;X1=26.85;H=3.62
def porte(k,z,x0,x1,h=2.65,ep=.30,lum='led'):
    m=(x0+x1)/2
    for x,e in((x0,1),(x1,-1)): k.boite('acierb',x-e*.004,h/2,z,.06,h,ep,.006)
    k.boite('acierb',m,h+.03,z,x1-x0+.1,.07,ep,.006);[k.boite(lum,m,h-.012,z+e*(ep/2+.004),x1-x0-.2,.014,.006,0) for e in(-1,1)];k.boite('acierc',m,.003,z,x1-x0,.008,ep,.001)
def coque(k,z0,z1,mur_,sol,pas):
    dalles_sol(k,sol,X0,X1,z0,z1,pas);k.boite('coffs',(X0+X1)/2,H+.05,(z0+z1)/2,X1-X0,.10,z1-z0,0)
    k.boite(mur_,X0-.05,H/2,(z0+z1)/2,.10,H,z1-z0,0);k.boite(mur_,X1+.05,H/2,(z0+z1)/2,.10,H,z1-z0,0);poutres(k,X0,X1,np.arange(z0+1.2,z1-.4,2.2),H)
def rideau_(k,x,z,l,h,mat,rg):
    """paravent de tissu sur roulettes, plis réguliers"""
    n=26;P=[(x+.035*np.sin(i*1.9),z-l/2+l*i/(n-1)) for i in range(n)]
    for (a,b),(c,d) in zip(P,P[1:]):
        for s in(0,1): q=[(a,.30,b),(c,.30,d),(c,h-.05,d),(a,h-.05,b)];k.quad(mat,*(q if s else q[::-1]))
    for e in(-1,1): k.cyl('acierc',(x,.08,z+e*l/2),(x,h,z+e*l/2),.014,n=10);k.boite('acierc',x,.075,z+e*l/2,.42,.025,.03,.004);[k.cyl('caout',(x+u*.19,.035,z+e*l/2-.012),(x+u*.19,.035,z+e*l/2+.012),.033,n=14) for u in(-1,1)]
    k.cyl('acierc',(x,h-.02,z-l/2),(x,h-.02,z+l/2),.012,n=10)
def infirmerie(k,rg):
    z0,z1=-11.40,-2.37;coque(k,z0,z1,'endc','pvc',1.80);mur(k,'endc',(X0,-2.25),(X1,-2.25),0,H,.24,[(5.95,8.95,0,2.65)]);porte(k,-2.25,17.,20.);k.boite('endc',(X0+X1)/2,H/2,z0-.05,X1-X0,H,.10,0)
    soubassement(k,X0,X1,z0,z1,trous=[('s',16.94,20.06)],m='grisc')
    # tête de lits : panneau de noyer clair, bandeau technique, lumière indirecte ; soubassement carrelé vert d'eau
    k.boite('acierb',18.5,1.10,z0+.012,14.6,2.0,.022,.003);ondulee(k,(11.2,.11,z0+.038),(1,0,0),(0,1,0),14.6,1.98,rg,(0,0,1),('tole','galva','tole','grisc'))
    k.boite('vertm',18.5,1.42,z0+.075,13.0,.20,.11,.014,seg=2);k.boite('led',18.5,2.125,z0+.03,14.4,.014,.02,0);k.boite('laiton',18.5,2.105,z0+.02,14.6,.016,.03,.002)
    for i,x in enumerate((14.2,18.5,22.8)):
        for u in np.arange(-.9,.95,.30): k.boite('grisc',x+float(u),1.42,z0+.134,.11,.10,.008,.003);k.cyl(('ledv','laiton','laiton')[int(abs(u)*10)%3],(x+float(u),1.42,z0+.138),(x+float(u),1.42,z0+.146),.016,n=12)
        ecran(k,'ecranmed',x+.86,1.78,z0+.18,-.25,.46,.30,pied=False);k.tuyau('acierc',[(x+.86,1.76,z0+.02),(x+.86,1.76,z0+.13)],.018,10)
        k.boite('acierb',x,1.86,z0+.10,.50,.05,.16,.010,seg=2);k.boite('chaud',x,1.832,z0+.10,.42,.008,.10,0)
        k.tuyau('acierc',[(x-.55,H,-9.3),(x-.55,2.55,-9.3),(x-.15,2.45,-9.1)],.022,10,.10,4);k.cyl('laqueb',(x-.10,2.44,-9.08),(x-.10,2.36,-9.08),.24,.27,n=36,ch=.012);k.cyl('neutre',(x-.10,2.358,-9.08),(x-.10,2.350,-9.08),.20,n=32)
        k.boite('laqueb',x-.92,.36,-10.98,.46,.66,.46,.014,seg=2);k.boite('noyer',x-.92,.705,-10.98,.48,.025,.48,.006,seg=2);[k.boite('laiton',x-.92,.22+j*.28,-10.742,.14,.012,.016,.003) for j in range(2)];k.cyl('verre',(x-.98,.72,-10.98),(x-.98,.84,-10.98),.032,n=16);k.boite(('bordl','bleul','kraft')[i],x-.82,.73,-11.02,.15,.022,.21,.003,ry=.2)
        for s in(-1,1): k.cyl('acierc',(x+s*1.62 if 0 else x-1.42,3.02,-11.2),(x-1.42,3.02,-7.4),.012,n=8) if s>0 else None
    for c,m in((16.35,'drapv'),(20.65,'drapv')): rideau_(k,c,-9.40,1.54,1.79,m,rg)
    # point d'eau : meuble, cuve d'inox, distributeurs ; pharmacie, chariots et mobilier du jeu
    x,z=24.515,-10.78;k.boite('laqueb',x,.44,z,1.0,.80,.62,.010,seg=2);[k.boite('blancm',x+e*.245,.46,z+.314,.48,.72,.014,.005) for e in(-1,1)];[k.boite('laiton',x+e*.04,.60,z+.328,.012,.16,.014,.003) for e in(-1,1)];k.boite('acierc',x,.862,z,1.03,.04,.66,.006,seg=2);k.boite('sombre',x-.10,.884,z+.02,.50,.004,.36,.001);k.tuyau('acierc',[(x-.10,.88,z-.24),(x-.10,1.24,z-.24),(x-.10,1.24,z-.06),(x-.10,1.18,z-.05)],.014,12,.06,4);[k.boite('laqueb',x+.18+i*.15,1.35,z0+.05,.11,.24,.10,.014,seg=2) for i in range(2)];k.boite('acierc',x,1.02,z0+.02,1.0,.28,.02,.003)
    F=pose(k,rg,X0,X1,z0,z1,faces={'lit médical':'s','armoire médicale':'o','soins':'s','secours':'s','reserve':'o','banquette':'n','fiches':'s'},themes={'lit médical0':'couv','lit médical1':'cremet','lit médical2':'toilek','banquette':'bleut'},sauf=('armoire médicale',))
    r=R(k,25.72,0,-7.6,-np.pi/2);armoiremed(r,4.0,.80,2.15,rg);k.boite('endc',26.48,1.10,-7.6,.70,2.2,4.02,.01)
    # coin d'attente et accueil : bureau d'écriture mural, planche anatomique, fauteuil, plantes
    cadre(k,'affrefuge',(12.9,1.85,z1-.004),(0,0,-1),.70,1.0,'noir',.0,False);cadre(k,'photo2',(14.8,1.75,z1-.004),(0,0,-1),1.1,.8,'noyerf',.05);k.boite('liege',22.6,1.75,z1-.012,2.4,1.2,.014,.004);[k.boite(('papier','bleuc','papier')[i%3],21.7+i*.30,1.75+.17*((i*7)%3-1),z1-.021,.21,.29,.002,0,rz=.05*((i*5)%3-1)) for i in range(7)]
    k.boite('noyer',X0+.02,1.80,-6.6,.03,1.6,2.8,.006,seg=2);image(k,'ecranmed',(X0+.040,2.0,-6.6),(1,0,0),1.5,.95,d=.002)
    for x_,z_ in((11.6,-10.9),(11.6,-2.95)): cachepot(k,x_,0,z_,.20,rg,.42,'terrec');buisson(k,x_,.66,z_,.34,1.1,rg,24)
    for x in(14.2,18.5,22.8): reglette(k,x,-5.2,2.4,H,'x','tubec')
    interrupteur(k,(20.3,1.2,z1),(0,0,-1));k.extincteur('rouge','noir',16.4,.85,z1,(0,0,-1));k.gaine('galva',(X0+.1,H-.32,-3.4),(X1-.1,H-.32,-3.4),.15,1.8,'acier')
    k.boite('blancm',18.5,2.86,z1-.03,.9,.30,.04,.008,seg=2);k.boite('ledv',18.5-.28,2.86,z1-.053,.16,.05,.006,0);k.boite('ledv',18.5-.28,2.86,z1-.053,.05,.16,.006,0);image(k,'aegis',(18.62,2.86,z1-.052),(0,0,-1),.24,.24,alpha=True,d=.002)
    return F
def laboratoire(k,rg):
    z0,z1=2.37,11.40;coque(k,z0,z1,'endg','resineg',1.36);mur(k,'endg',(X0,2.25),(X1,2.25),0,H,.24,[(5.95,8.95,0,2.65)]);porte(k,2.25,17.,20.);mur(k,'endg',(X0,11.55),(X1,11.55),0,H,.30,[(5.85,9.05,0,2.65)]);porte(k,11.55,16.9,20.1,ep=.36)
    soubassement(k,X0,X1,z0,z1,trous=[('n',16.94,20.06),('s',16.84,20.16)])
    F=pose(k,rg,X0,X1,z0,z1,faces={'établi':'n','cellule technique':'o','pompe':'n','reserve':'n','fauteuil':'s','transit':'n'},themes={'établi0':0,'établi1':1,'établi2':2,'cellule technique0':'lbleu','cellule technique1':'lrose','fauteuil0':'bleut','fauteuil1':'lainef','transit':'bleul'})
    # établis : rampe suspendue, écrans, outils ; mur ouest : panneau perforé et armoire à pièces
    for x in(14.5,18.5,22.5): k.boite('acierb',x,2.42,8.6,2.7,.05,.30,.008,seg=2);k.boite('tube',x,2.390,8.6,2.5,.010,.10,.002);[k.cyl('acierb',(x+e*1.2,2.44,8.6),(x+e*1.2,H,8.6),.006,n=6,bouts=False) for e in(-1,1)];k.tuyau('caoutn',[(x+.9,H,8.7),(x+.9,2.7,8.7),(x+.9,2.45,8.68)],.010,8)
    k.boite('charp',X0+.02,1.70,8.4,.02,1.5,4.2,.004);[k.cyl('noir',(X0+.031,1.05+j*.12,6.4+i*.12),(X0+.0325,1.05+j*.12,6.4+i*.12),.007,n=6) for i in range(34) for j in range(12)]
    for i in range(12): z=6.55+i*.17;l=.16+.05*(i%4);k.cyl('acierc',(X0+.05,2.20-l,z),(X0+.05,2.12,z),.007,n=8);k.cyl(('bordl','bleul','ocrel')[i%3],(X0+.05,2.10,z),(X0+.05,2.24,z),.016,n=12,ch=.004)
    for i in range(6): z=8.8+i*.30;r=.05+.018*(i%4);k.tuyau('acierc',[(X0+.045,1.95+r*np.sin(a),z+r*np.cos(a)) for a in np.arange(11)*np.pi/5],.008,6,.02,2)
    for i in range(10): k.boite(('ocrel','grisl','bordl','bleul')[i%4],X0+.09,1.20,6.5+i*.40,.12,.12,.17,.008,seg=2)
    k.boite('acierc',X0+.09,1.125,8.3,.15,.018,4.1,.003)
    # plans affichés, écrans d'essai entre les cellules, marquage au sol
    k.boite('noir',X1-.03,1.85,6.55,.05,1.0,1.36,.010,seg=2);image(k,'ecranonde',(X1-.056,1.85,6.55),(-1,0,0),1.28,.92,eclat=1.15,d=.002)
    for z in(4.10,8.98): k.boite('jauneu',25.1,.001,z,2.9,.003,.05,0)
    for i,n in enumerate(('affaegis','affrefuge')): cadre(k,n,(13.2+i*1.2,1.85,z0+.004),(0,0,1),.70,1.0,'noir',.0,False)
    k.boite('liege',22.6,1.75,z0+.012,2.6,1.3,.014,.004);[k.boite(('papier','bleuc','papier','kraft')[i%4],21.6+i*.31,1.75+.19*((i*7)%3-1),z0+.021,.24,.32,.002,0,rz=.05*((i*5)%3-1)) for i in range(7)];image(k,'gab1',(12.2,1.7,z1-.004),(0,0,-1),.7,.7,d=.004) if 0 else None
    k.gaine('galva',(X0+.1,H-.34,4.4),(X1-.1,H-.34,4.4),.18,1.8,'acier');k.chemin('galva',(X0+.1,H-.30,5.0),(X1-.1,H-.30,5.0),.30,.05,[('cable',.014),('noir',.018),('cable',.012)],H,1.8)
    for x in(14.0,23.0): reglette(k,x,5.8,2.4,H,'x','tube')
    k.extincteur('rouge','noir',16.4,.85,z0,(0,0,1));interrupteur(k,(20.4,1.2,z0),(0,0,1))
    return F
def passage(k,rg):
    z0,z1=-2.13,2.13;dalles_sol(k,'betcirc',X0,X1,z0,z1,1.36);k.boite('coffs',(X0+X1)/2,H+.05,0,X1-X0,.10,z1-z0,0);k.boite('ends',X0-.05,H/2,0,.10,H,z1-z0,0);k.boite('ends',X1+.05,H/2,0,.10,H,z1-z0,0);soubassement(k,X0,X1,z0,z1,trous=[('n',16.94,20.06),('s',16.94,20.06)])
    for x in(13.,18.5,24.): reglette(k,x,0,2.6,H,'x','tubec')
    for i,n in enumerate(('photo4','photo2','photo0')): cadre(k,n,(21.9+i*1.6,1.75,z0+.004),(0,0,1),1.2,.85,'noyerf',.05)
    r=R(k,14.3,0,1.78,np.pi);banquette_(r,2.0,.46,.50,rg);r=R(k,23.4,0,1.78,np.pi);banquette_(r,2.0,.46,.50,rg);cachepot(k,11.6,0,1.6,.22,rg,.44,'terren');buisson(k,11.6,.70,1.6,.36,1.1,rg,22);cadre(k,'affaegis',(14.3,1.85,z1-.004),(0,0,-1),.70,1.0,'noir',.0,False)
    k.chemin('galva',(X0+.1,H-.30,-1.6),(X1-.1,H-.30,-1.6),.30,.05,[('cable',.014),('noir',.018),('cable',.012)],H,1.8)
def geometrie():
    k=Kit();palette(k);abri(k,endc='betons',pvc='solu',laqueb='galva',bordl='kaki');rg=np.random.default_rng(127);F=infirmerie(k,rg)+laboratoire(k,rg);passage(k,rg)
    # surcroît de blessés : lits de camp le long du mur sud, eau, cantines de matériel
    [lit_camp(k,x,0,-3.05,np.pi/2,rg,o) for x,o in((13.6,True),(23.4,False))];citerne(k,25.9,0,-3.75)
    garnir(k,rg,X0,X1,-11.40,-2.37,0,4,types=(0,2,0,1));garnir(k,rg,X0,X1,2.37,11.40,0,4,marge=2.0,eviter=((11.5,4.2,1.2),(11.5,5.6,1.2),(11.5,7.0,1.2),(11.5,8.4,1.2),(11.5,9.8,1.2),(12.6,10.9,1.2)));garnir(k,rg,X0,X1,-2.13,2.13,0,4,types=(3,1,2,0),marge=1.1)
    [print('non modélisé',f) for f in F if not f[2]];return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betcirc',18.5,-.05,14.5,16,.1,5.4,0);k.boite('coffs',18.5,3.4,17.4,16,7,.1,0);k.boite('led',18.5,3.2,12.6,8,.05,.05,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(12.4,15.4,16.9,19.8,21.2,24.2) for y in(.55,1.7,2.7) for z in(-9.1,-6.2,-4.0,0.,3.6,6.4,9.9,10.9)]+[(18.5,1.7,13.6)]
def lumieres(g):
    g['nuit'](.05,(.55,.55,.58))
    g['surface']((18.5,2.14,-11.35),(18.5,3.6,-10.6),70,(1,.78,.54),14.2,.03)
    for x in(14.2,18.5,22.8): g['surface']((x,3.33,-5.2),(x,0,-5.2),58,(1,.93,.84),2.3,.12);g['surface']((x-.10,2.34,-9.08),(x-.10,0,-9.0),24,(1,.95,.88),.36,.36);lampe(g,(x,1.80,-11.22),6,(1,.76,.5),.05)
    g['surface']((25.4,2.06,-7.6),(25.9,0,-7.6),16,(1,.95,.86),.03,3.8)
    for x in(13.,18.5,24.): g['surface']((x,3.33,0),(x,0,0),40,(1,.88,.72),2.5,.12)
    for x in(14.5,18.5,22.5): g['surface']((x,2.38,8.6),(x,0,8.6),40,(.90,.95,1),2.4,.10)
    for x in(14.0,23.0): g['surface']((x,3.33,5.8),(x,0,5.8),40,(.90,.95,1),2.3,.12)
    for z,c in((5.1,(.36,.76,1)),(8.0,(1,.36,.60))): lampe(g,(24.98,1.3,z-.5),9,c,.05);lampe(g,(25.6,2.1,z),10,(1,.92,.84),.12)
    g['surface']((18.5,3.1,12.7),(18.5,1.2,10.6),30,(1,.80,.60),3.,.5)
