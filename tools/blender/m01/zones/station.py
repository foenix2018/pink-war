from zones.commun import *
CENTRE=(0,1.9,-5.);DMAX=80;CIBLE=.15;SALE=.8
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(11)
    Reprise(k)(boite(-14.75,14.75,-13.1,2.72,-1,4.3),force={50:'briqp',51:'mur',57:'dalleplafond'})
    bandeau(k,'mur','murb',1.18);bandeau(k,'briqp','briqpv',1.18)
    for z,x0,x1 in((-12.92,-14.4,-2),(-12.92,2,14.4)): k.boite('sombre',(x0+x1)/2,1.18,z,x1-x0,.05,.03,.004)
    for x,s in((-14.42,1),(14.42,-1)): k.boite('sombre',x+s*.02,1.18,-5.2,.03,.05,15.4,.004);k.boite('noir',x+s*.02,.07,-5.2,.03,.14,15.4,.004)
    for x,s in((-1.97,-1),(1.97,1)):
        for a,b in((-12.24,-3.62),(-.19,2.4)): k.boite('sombre',x+s*.155,1.18,(a+b)/2,.03,.05,b-a,.004);k.boite('noir',x+s*.155,.07,(a+b)/2,.03,.14,b-a,.004)
    # plafonds : ossature et dalles, quelques-unes manquent ; gaines apparentes au-dessus
    dalles(k,-14.3,-2.2,-12.9,-4.1,3.34,1.2,.05,rg);dalles(k,2.2,14.3,-12.9,2.4,3.34,1.2,.05,rg);dalles(k,-8.3,-2.2,-4.1,2.4,3.34,1.2,.03,rg)
    # éclairage : plafonniers encastrés, une partie seulement en veille
    for x,z,on in((-11.3,-7.1,0),(-11.3,-10.4,1),(-6.5,-7.1,1),(-6.5,-10.4,1),(-5.2,-1.2,1),(5.2,-10.6,1),(9.9,-10.6,1),(5.2,-6.4,1),(9.9,-6.4,0),(5.2,-1.6,0),(9.9,-1.6,1),(12.6,-8.6,1)):
        k.boite('blanc',x,3.315,z,1.2,.05,.32,.01);k.boite('neutre' if on else 'opale',x,3.30,z,1.1,.04,.24,.008)
        for i in range(9): k.boite('alu',x-.5+i*.125,3.285,z,.006,.04,.24,0)
    # couloir : chemin de câbles, tube d'incendie, signalétique
    k.chemin('galva',(-1.45,2.95,2.2),(-1.45,2.95,-12.6),.28,.06,[('cable',.014),('rouges',.01),('noir',.016),('cable',.012)],3.35,2.2)
    k.tuyau('rouge',[(1.5,3.05,2.2),(1.5,3.05,-12.6)],.036,12)
    for z in(-1,-4.6,-8.2,-11.6): k.cyl('rouge',(1.5,3.05,z),(1.5,2.9,z),.014,n=10);k.cyl('acier',(1.5,2.9,z),(1.5,2.86,z),.028,n=12)
    # salle de veille : horloge, porte-manteau, corbeilles, classeurs, plante, tableau de liège
    k.cyl('noir',(-4.2,2.55,-12.94),(-4.2,2.55,-12.88),.19,n=36);k.cyl('ivoire',(-4.2,2.55,-12.88),(-4.2,2.55,-12.872),.17,n=36);k.boite('noir',-4.2,2.60,-12.868,.012,.1,.004,0);k.boite('noir',-4.165,2.545,-12.866,.08,.01,.004,0)
    k.boite('boisf',-13.0,1.75,-12.90,1.5,1.0,.04,.008);k.boite('liege',-13.0,1.75,-12.875,1.42,.92,.012,0)
    for i in range(16): k.boite(str(rg.choice(['papier','ivoire','papier','jaune','rose'])),-13.62+rg.uniform(0,1.24),1.36+rg.uniform(0,.78),-12.866+i*.0004,rg.uniform(.09,.22),rg.uniform(.1,.29),.002,0,rz=rg.uniform(-.09,.09))
    for x in(-2.75,-2.72): k.cyl('soub',(x,0,-12.35),(x,.32,-12.35),.15,.17,n=20)
    for z in(-8.4,-9.0,-9.6):
        k.boite('grisc',-2.5,.66,z,.5,1.32,.56,.012)
        for q in range(4): k.boite('grisc',-2.762,.18+q*.32,z,.02,.29,.52,.006);k.boite('acier',-2.785,.26+q*.32,z,.02,.02,.14,.004);k.boite('papier',-2.774,.2+q*.32,z,.004,.035,.08,0)
    livres(k,-2.28,1.33,-9.85,-8.15,.28,-1,rg,.32)
    # vestiaire : rangée de tenues et de casques, bottes dessous, miroir
    k.boite('boisf',14.3,2.06,-8.7,.05,.14,3.3,.008);k.boite('boisf',14.18,2.36,-8.7,.36,.03,3.3,.006)
    for i in range(5): veste(k,14.27,2.03,-10.05+i*.68,(-1,0,0),'toilef' if i%2 else 'marine','jaune',['rouge','blanc','rouge','jaune','rouge'][i]);bottes(k,13.95,-10.05+i*.68,-1.571)
    k.boite('sombre',14.33,1.55,.0-.9,.03,1.25,.9,.006);k.boite('miroir',14.31,1.55,-.9,.006,1.17,.82,0)
    # sécurité et prises
    k.extincteur('rouge','noir',-2.14,.9,-10.6,(-1,0,0));k.extincteur('rouge','noir',2.14,.9,-10.9,(1,0,0));k.coffret('blanc','noir',2.13,1.55,-9.6,.42,.56,.12,(1,0,0),['vVert','ambre'])
    for x,z,n in((-14.36,-9.2,(1,0,0)),(-14.36,-5.2,(1,0,0)),(-2.14,-6.4,(-1,0,0)),(2.14,-6.6,(1,0,0)),(14.36,-4.4,(-1,0,0))): prises(k,x,.42,z,n)
    return fin(k)
def contexte():
    k=Kit();palette(k);Reprise(k)(boite(-19.4,19.4,2.72,4.6,-1,14));Reprise(k)(boite(-14,14,-16,-13.1,-1,14));k.quad('beton',(-15,4.4,3),(15,4.4,3),(15,4.4,-13.2),(-15,4.4,-13.2));k.quad('asph',(-18,0,26),(18,0,26),(18,0,3),(-18,0,3));return fin(k)
def observateurs(): return [(x,y,z) for x in(-13,-10,-6.5,-3,0,3,6.5,10,12.8) for y in(.5,1.7,2.7) for z in(-12,-9.4,-6.5,-2.6,.8)]+[(0,1.7,6),(-3,1.7,12),(3,1.7,12),(0,1.7,-16)]
def lumieres(g): jour(g);lampes(g,7)
