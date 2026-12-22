from zones.commun import *
CENTRE=(10.5,1.9,-88.0);CIBLE=0.2;ZA,ZB=-78.12,-102.72
def geometrie():
    k=Kit();palette(k);M=k.mat;M('mur','7d7a73','coffrage',.8);M('sol','4c4a46','sol',.3);M('tole','55625f','metal',.45,.25)
    reprise(k,{184:None,185:'sol',188:'img',189:'img',190:'img',191:'img',192:'img',193:'img',194:'img',195:'sol',196:'mur',197:'joint',198:'charp',199:'galva',200:'tole',201:'neutre',202:'gris',203:'sombre',204:'ecran',205:'vVert',206:'ambre',207:'peinture',208:'acier',209:'joint',210:'bois',211:'sombre',212:'acier',213:'jaune',214:'chaud'},{},lambda c,q:(c[:,2]<ZA)&(c[:,2]>ZB)&(c[:,0]>3.9)&(c[:,0]<17))
    # faisceau de conduites sur le mur droit : brides, vannes, colliers
    X=16.55
    for y,r,c in((3.55,.11,'rouge'),(3.22,.085,'vert'),(2.93,.06,'galva'),(2.72,.045,'galva')):
        k.cyl(c,(X,y,-78.5),(X,y,-102.4),r,n=22)
        for z in np.arange(-80.6,-102,-4.2):
            k.cyl('acier',(X,y,z-.018),(X,y,z+.018),r*1.55,n=22)
            for w in np.arange(6)*math_tau/6: k.cyl('acier',(X+np.cos(w)*r*1.28,y+np.sin(w)*r*1.28,z-.035),(X+np.cos(w)*r*1.28,y+np.sin(w)*r*1.28,z+.035),.009,n=6)
    for z in np.arange(-79.4,-102,-2.8):
        k.boite('charp',X+.06,3.13,z,.05,1.15,.07,.006)
        for y,r in((3.55,.11),(3.22,.085),(2.93,.06),(2.72,.045)): k.boite('sombre',X,y,z,r*2.5,.012,.05,.002);k.tuyau('acier',[(X+.05,y+r+.006,z),(X-r*.6,y+r+.006,z),(X-r-.006,y,z),(X-r*.6,y-r-.006,z),(X+.05,y-r-.006,z)],.007,6,.04)
    for z,y,r,c in((-83.9,3.22,.085,'vert'),(-91.6,3.55,.11,'rouge'),(-97.7,2.93,.06,'galva')):
        k.cyl('soub',(X,y,z-.16),(X,y,z+.16),r*1.35,n=22,ch=.02);k.cyl('acier',(X,y,z),(X-.26,y,z),.024,n=12);A=np.arange(24)*math_tau/24;k.tuyau('rouge',[(X-.27,y+.12*np.sin(a),z+.12*np.cos(a)) for a in [*A,A[0]]],.012,8,.004,1)
        for a in(0,2.094,4.188): k.cyl('rouge',(X-.27,y,z),(X-.27,y+.12*np.sin(a),z+.12*np.cos(a)),.008,n=6)
    # manomètres
    for z in(-85.2,-93.1): k.cyl('acier',(X,2.93,z),(X-.16,2.93,z),.012,n=8);k.cyl('laiton',(X-.16,2.93,z),(X-.2,2.93,z),.055,n=24);k.cyl('papier',(X-.2,2.93,z),(X-.203,2.93,z),.046,n=24);k.boite('rouge',X-.205,2.945,z+.01,.003,.04,.005,0,rx=.5)
    # chemin de câbles garni, hublots grillagés, bandes de sécurité, armoires murales
    k.chemin('galva',(15.2,4.2,-78.6),(15.2,4.2,-102.4),.42,.08,[('cable',.02),('noir',.015),('cable',.024),('bleu',.01),('cable',.016),('noir',.02)],4.6,2.2)
    for z in(-81.4,-88.2,-95.0,-101.4):
        k.cyl('soub',(16.72,2.2,z),(16.66,2.2,z),.13,n=24,ch=.01);k.cyl('ambre',(16.66,2.2,z),(16.61,2.2,z),.085,.06,n=20)
        for a in(0,.785,1.571,2.356): k.tuyau('sombre',[(16.66,2.2+.11*np.sin(a),z+.11*np.cos(a)),(16.575,2.2+.07*np.sin(a),z+.07*np.cos(a)),(16.575,2.2-.07*np.sin(a),z-.07*np.cos(a)),(16.66,2.2-.11*np.sin(a),z-.11*np.cos(a))],.006,6,.03)
    for z,v in((-79.7,['vVert','vVert','vRouge']),(-86.3,['vVert','ambre']),(-98.9,['vVert','vVert','vVert'])): k.coffret('tole','noir',16.74,1.25,z,.7,1.0,.24,(-1,0,0),v);k.tuyau('galva',[(16.6,1.76,z),(16.6,2.6,z)],.022,10)
    k.extincteur('rouge','noir',16.72,.7,-90.2,(-1,0,0))
    for x in(8.1,12.35): k.boite('peinture',x,.013,-90.4,.09,.004,23.6,0)
    # raidisseurs de plafond en béton
    for z in np.arange(-80.1,-102,-3.05): k.boite('mur',10.45,4.55,z,12.5,.2,.42,.02)
    # grille d'aération décalée : elle couvrait « BUNKER TECHNIQUE »
    n=0
    for Q in k.P:
        q=(Q[:,:,0]>4.2).all(1)&(Q[:,:,0]<4.6).all(1)&(Q[:,:,1]>2.7).all(1)&(Q[:,:,1]<3.8).all(1)&(Q[:,:,2]>-84.3).all(1)&(Q[:,:,2]<-82.85).all(1);Q[q]+=np.array([0,0,3.05],Q.dtype);n+=q.sum()
    print('grille',n)
    return fin(k)
math_tau=6.283185307
def observateurs(): return [(x,y,z) for x in(5.9,8,10.5,14.3) for y in(.5,1.7,3.2) for z in(-78.8,-83,-87.5,-92,-97,-102)]+[(10.4,1.7,-74),(10.4,1.7,-106)]
def lumieres(g): g['monde'](HDR,.6,ROT)
