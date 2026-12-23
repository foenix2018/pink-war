from zones.facades import *
from zones.cour import embleme
# Hall de la tour : poste de contrôle du Directoire
CENTRE=(0,2.4,-88);DMAX=32;SALE=.55;MOUILLE=.0;EXPO=1.75;COUPE=.75
AJOUT=[('acier',(-3.1,-.03,-82.39,3.1,.007,-82.17))]   # sol manquant entre deux secteurs, posé à l'emballage
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(88);LUM.clear();Y=7.45
    k.boite('granit',0,-.06,-88.2,27.9,.12,11.7,0)
    for x in np.arange(-13.2,13.6,2.2): k.boite('laiton',float(x),.001,-88.2,.012,.002,11.4,0)
    for z in np.arange(-93.4,-82.8,2.2): k.boite('laiton',0,.001,float(z),27.6,.002,.012,0)
    k.boite('laquer',0,.002,-86.6,2.6,.004,7.6,0);[k.boite('laiton',x,.003,-86.6,.05,.004,7.6,0) for x in(-1.36,1.36)]
    # murs : soubassement de granit noir, panneaux de béton clair, lisses de laiton
    k.mat('pann','7d7a75','platre',.7)
    def panneaux(a,b,n,trous=()):
        mur(k,'pann',a,b,0,Y,.30,trous,bas='granit',hb=1.25)
    panneaux((-13.98,-94.05),(13.98,-94.05),0);panneaux((-14.05,-94.0),(-14.05,-82.5),0,[(4.0,8.0,0,3.24)]);panneaux((14.05,-94.0),(14.05,-82.5),0,[(4.0,8.0,0,3.24)]);panneaux((-13.98,-82.66),(13.98,-82.66),0,[(10.98,16.98,0,4.13)])
    for y in(1.27,): 
        k.boite('laiton',0,y,-93.89,27.7,.04,.03,.004)
        for x in(-13.89,13.89): k.boite('laiton',x,y,-92.0,.03,.04,3.9,.004);k.boite('laiton',x,y,-84.3,.03,.04,3.3,.004)
        for x in(-8.5,8.5): k.boite('laiton',x,y,-82.50,10.8,.04,.03,.004)
    for x in np.arange(-12.3,12.4,2.05): k.boite('gris',float(x),4.35,-93.895,.014,6.1,.012,0);k.boite('gris',float(x),5.9,-82.505,.014,3.0,.012,0)
    # portes blindées : encadrements (les vantaux restent au jeu)
    for s in(-1,1):
        x=s*13.86;[k.boite('laque',x,1.75,-88+q*2.24,.34,3.5,.46,.03) for q in(-1,1)];k.boite('laque',x,3.62,-88,.34,.76,4.94,.03);k.boite('neonx' if s<0 else 'ambre',x-s*.18,3.32,-88,.02,.05,3.6,.004);LUM.append(((x-s*.6,3.2,-88),36,COUL['neonx'] if s<0 else (1,.66,.30)))
        image(k,'coffre2' if s<0 else 'quai2',(x-s*.175,3.68,-88),(-s,0,0),2.5,.42,alpha=True,d=.004);[k.boite('jauneu',x-s*.175,.3+i*.5,-88+q*2.24,.006,.24,.4,0) for i in range(6) for q in(-1,1)]
    # colonnes
    for x in(-11.6,11.6):
        for z in(-83.9,-87.45,-91.03):
            k.boite('granit',x,.55,z,.76,1.1,.65,.02);k.boite('blancm',x,4.2,z,.62,6.5,.52,.03);k.boite('laiton',x,1.13,z,.78,.05,.67,.01);k.boite('laiton',x,7.2,z,.74,.05,.64,.01)
            for q in(-1,1): k.boite('laque',x,4.4,z+q*.29,.18,.9,.08,.02);k.boite('chaud',x,4.4,z+q*.335,.10,.74,.012,.004);LUM.append(((x,4.4,z+q*.55),42,(1,.72,.44)))
    # plafond à caissons, lanterneau central
    k.boite('betonf',0,Y+.10,-88.2,27.9,.20,11.7,0)
    for x in np.arange(-12.3,12.4,2.05): k.boite('blancm',float(x),Y-.16,-88.2,.22,.32,11.3,.01)
    for z in(-93.0,-90.6,-88.2,-85.8,-83.4): k.boite('blancm',0,Y-.16,z,27.6,.32,.22,.01)
    for x in np.arange(-11.27,11.4,2.05):
        for z in(-91.8,-89.4,-87.0,-84.6):
            if (round((x+11.27)/2.05)+round((z+91.8)/2.4))%2==0: k.boite('blanc',float(x),Y-.05,z,1.2,.08,.26,.01);k.boite('tubec' if abs(x)>8 else 'tube',float(x),Y-.095,z,1.1,.012,.16,.004);LUM.append(((float(x),Y-.35,z),24,(1,.86,.68) if abs(x)>8 else (.88,.94,1)))
    # comptoir du poste (0, −90,96)
    k.boite('granit',0,.50,-90.36,5.92,1.0,.12,.01);k.boite('laque',0,.50,-90.96,5.6,.92,1.1,.02);k.boite('laqueb',0,1.05,-90.96,5.92,.08,1.44,.02);k.boite('neonx',0,.94,-90.285,5.6,.03,.02,.004);LUM.append(((0,.9,-89.8),30,COUL['neonx']));embleme(k,'laiton',(0,.52,-90.31),(0,0,1),.30)
    for x in(-2.1,-.85,.85,2.1):
        k.boite('noir',x,1.10,-91.0,.26,.02,.2,.01);k.cyl('gris',(x,1.10,-91.02),(x,1.30,-91.05),.022,n=8);k.boite('noir',x,1.44,-91.04,.62,.38,.04,.012,rx=.12);k.boite('ecranb',x,1.44,-91.066,.57,.33,.006,0,rx=.12);k.boite('noir',x,1.098,-91.34,.44,.018,.15,.004);LUM.append(((x,1.45,-91.4),9,(.5,.85,1)))
    k.boite('papier',-1.5,1.093,-90.55,.21,.004,.297,0,ry=.2);k.boite('papier',1.45,1.093,-90.6,.21,.004,.297,0,ry=-.3);k.cyl('ivoire',(1.5,1.09,-91.2),(1.5,1.18,-91.2),.04,n=16)
    for x in(-1.5,1.5): k.cyl('gris',(x,.05,-92.15),(x,.45,-92.15),.03,n=8);k.boite('noir',x,.50,-92.15,.48,.09,.48,.03,seg=2);k.boite('noir',x,.86,-92.40,.46,.56,.07,.03,seg=2);[k.cyl('gris',(x,.06,-92.15),(x+.27*np.cos(t),.05,-92.15+.27*np.sin(t)),.018,n=6) for t in np.arange(5)*1.256]
    # armoires du fond, grand mur d'écrans et emblème
    for x in(-6,-4.7,4.7,6): k.boite('grisc',x,1.0,-93.66,1.18,2.0,.48,.015);[k.boite('noir',x,.4+i*.05,-93.415,.8,.016,.006,0) for i in range(5)];k.boite('gris',x+.42,1.1,-93.405,.03,.2,.03,.006);k.boite('laquer',x,1.86,-93.414,1.1,.10,.006,0)
    k.boite('laque',0,4.15,-93.82,7.4,2.7,.10,.03);image(k,'carteville',(0,4.15,-93.765),(0,0,1),7.1,2.45,eclat=1.6,d=.004);LUM.append(((-2,4.1,-93.0),60,(.45,.80,1)));LUM.append(((2,4.1,-93.0),60,(.45,.80,1)))
    embleme(k,'laiton',(-9.6,4.3,-93.86),(0,0,1),1.1);embleme(k,'laiton',(9.6,4.3,-93.86),(0,0,1),1.1)
    # portiques de fouille (±8) et tables de scanner (±4,8)
    for x in(-8,8):
        for q in(-1.40,1.40): k.boite('laqueb',x,1.2,-86+q,.68,2.4,.34,.03);k.boite('ledb',x+np.sign(-x)*.345,1.2,-86+q,.01,1.9,.05,0)
        k.boite('laqueb',x,2.27,-86,.68,.26,3.1,.03);k.boite('verres',x,1.1,-86,.02,1.9,2.44,0);k.boite('ledr',x+np.sign(-x)*.345,2.28,-86,.01,.06,1.2,0);LUM.append(((x*.9,1.6,-86),10,(.5,.85,1)))
    for x in(-4.8,4.8):
        k.boite('gris',x,.45,-86.9,1.5,.86,.86,.02);k.boite('caout',x,.90,-86.9,1.54,.05,.6,.006);k.boite('laqueb',x,.93,-86.9,.72,.17,.92,.03) if 0 else None
        [k.cyl('acier',(x-.7+i*.1,.93,-87.17),(x-.7+i*.1,.93,-86.63),.032,n=10) for i in range(15)];k.boite('jauneu',x,.06,-86.9,1.56,.10,.94,.01);k.boite('grisc',x+.4,.99,-87.24,.3,.05,.12,.01)
    for x in(-11,11): # banquettes de détention
        k.boite('laque',x,.22,-84.4,1.7,.44,1.7,.04);k.boite('rouges',x,.50,-84.4,1.66,.14,1.66,.05,seg=2);k.boite('laque',x,.73,-84.4,.30,.34,1.5,.05)
    # caméras fixes de plafond (décor), haut-parleurs, extincteurs, corbeilles
    k.extincteur('rouge','noir',-13.88,1.0,-84.0,(1,0,0));k.extincteur('rouge','noir',13.88,1.0,-92.4,(-1,0,0))
    for x in(-12.8,12.8): k.boite('noir',x,5.6,-93.7,.4,.6,.3,.03);k.boite('caill',x,5.6,-93.545,.34,.52,.01,0)
    image(k,'consigne2',(-3.35,2.1,-93.885),(0,0,1),.62,.86,d=.012);image(k,'epcouvre',(3.4,2.1,-93.885),(0,0,1),.62,.88,d=.012)
    k.boite('gris',-13.78,1.42,-86.6+.62-.62,.10,.44,.30,.015);k.tuyau('gris',[(-13.82,1.62,-86.6),(-13.82,4.4,-86.6)],.02,8) # platine du lecteur
    for x,n_ in((-14.05,'coffre'),(14.05,'quai')): vantail(k,n_,(x,0,-88),3.98,3.22,'z',.14,'laque')
    # badge du Directoire oublié sur le comptoir : carte, bande rouge, pince, cordon
    piece(k,('ivoire','laquer','laiton','noir'),'badge');k.boite('ivoire@badge',.02,1.0945,-90.50,.062,.004,.098,.002,ry=.35);k.boite('laquer@badge',.012,1.0972,-90.526,.056,.0014,.026,0,ry=.35);k.boite('noir@badge',.026,1.0972,-90.482,.030,.0012,.030,0,ry=.35);k.boite('laiton@badge',.040,1.0975,-90.445,.014,.006,.022,.002,ry=.35)
    k.tuyau('laquer@badge',[(.042,1.0955,-90.432),(.10,1.0955,-90.40),(.20,1.0955,-90.46),(.17,1.0955,-90.60),(.06,1.0955,-90.66),(-.05,1.0955,-90.60),(-.02,1.0955,-90.42),(.036,1.0955,-90.428)],.0035,6,.03)
    geometrie.lum=list(LUM);return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('granit',0,-.06,-76,24,.12,12,0);k.boite('solh',-27,-.06,-89,26,.12,14,0);k.boite('solh',30,-.06,-89,32,.12,14,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(-12.6,-9.8,-6.4,-2.6,0,2.6,6.4,9.8,12.6) for y in(.5,1.7,3.4) for z in(-83.4,-85.2,-88.4,-89.6,-92.6)]+[(0,1.7,-79),(-20,1.7,-88),(20,1.7,-88)]
def lumieres(g):
    g['nuit'](.02,(.5,.55,.8));lampes(g,.9)
    for q in geometrie.lum: lampe(g,*q[:3],.18)
