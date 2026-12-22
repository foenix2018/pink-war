from zones.commun import *
CENTRE=(1,2.6,-26.);DMAX=60;CIBLE=.15;SALE=1.1
VERR=((-16.6,-18.4),(-22.6,-24.4),(-28.6,-30.4),(-33.9,-35.2))   # verrières de toiture
def dedans(c,q): return (c[:,2]>-37.21)&(c[:,2]<=-13.02)&(np.abs(c[:,0])<13.25)&(c[:,1]<7.8)&~((c[:,2]<-37.1)&(c[:,1]<5.6)&(c[:,0]>-.8)&(c[:,0]<5.1)&(q['i']<4))&~((np.abs(c[:,0]+9.42)<.37)&(np.abs(c[:,1]-1.255)<.16)&(c[:,2]>-22.47)&(c[:,2]<-18.9))   # l'ancien tuyau de gazole barrait l'allée à hauteur de taille
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(12)
    Reprise(k)(dedans,force={34:None,23:None,50:'briqp',26:'briqp',28:'beton',24:None,5:None,6:None,7:None,8:None,9:None})
    bandeau(k,'briqp','briqpr',1.45)
    # couverture : bac acier, pannes, verrières armées sur costières
    z=[-13.0]+[v for a in VERR for v in a]+[-37.2]
    for a,b in zip(z[::2],z[1::2]):
        k.quad('tole',(-13,7.38,b),(13,7.38,b),(13,7.38,a),(-13,7.38,a))
    for a,b in VERR:
        for q in(a,b): k.boite('blancm',0,7.55,q,26,.36,.05,0)
        k.quad('verres',(-13,7.74,b),(13,7.74,b),(13,7.74,a),(-13,7.74,a))
        for x in np.arange(-13,13.1,1.3): k.boite('gris',x,7.72,(a+b)/2,.045,.07,abs(a-b),0)
        k.boite('gris',0,7.71,(a+b)/2,26,.05,.05,0)
    for x in(-11,-6.6,-2.2,2.2,6.6,11): k.ipe('gris',(x,7.27,-13.1),(x,7.27,-37.1),.16,.08,.006)
    # projecteurs industriels : la moitié fonctionne
    for x,zz,on in((-6.5,-20.4,1),(6.5,-20.4,1),(-6.5,-26.5,0),(6.5,-26.5,1),(-6.5,-32.2,1),(6.5,-32.2,0)):
        k.cyl('noir',(x,6.0,zz),(x,7.2,zz),.008,n=6,bouts=False);k.cyl('gris',(x,5.86,zz),(x,6.1,zz),.09,n=16);k.cyl('gris',(x,5.62,zz),(x,5.88,zz),.30,.10,n=28,bouts=False);k.cyl('neutre' if on else 'opale',(x,5.66,zz),(x,5.70,zz),.24,n=28)
    # chemins de câbles et réseau d'air
    k.chemin('galva',(-12.3,5.6,-13.4),(-12.3,5.6,-37.0),.4,.07,[('cable',.02),('noir',.016),('rouges',.012),('cable',.02),('noir',.014)])
    k.tuyau('bleu',[(12.55,4.9,-13.4),(12.55,4.9,-36.9)],.03,12)
    for zz in(-17,-22.5,-33.5): k.tuyau('bleu',[(12.55,4.9,zz),(12.55,1.25,zz)],.018,10);k.boite('laiton',12.52,1.2,zz,.05,.1,.05,.008)
    # enrouleurs de tuyau d'incendie, échelles suspendues, extincteurs
    for zz in(-15.2,-35.6):
        k.cyl('rouge',(12.86,1.35,zz),(12.60,1.35,zz),.33,n=36);k.cyl('sombre',(12.88,1.35,zz),(12.58,1.35,zz),.08,n=18)
        for r in(.17,.21,.25,.29): k.cyl('noir',(12.60,1.35,zz),(12.575,1.35,zz),r,n=36,bouts=False)
    for y in(2.55,2.95):
        for e in(-.2,.2): k.boite('alu',-12.82,y+e,-22.4,.05,.07,5.2,.008)
        for zz in np.arange(-24.8,-19.9,.31): k.cyl('alu',(-12.82,y-.18,zz),(-12.82,y+.18,zz),.014,n=8)
    k.extincteur('rouge','noir',12.86,.95,-24.0,(-1,0,0));k.extincteur('rouge','noir',-12.86,.95,-33.2,(1,0,0))
    # approvisionnement : fûts, palettes, caisses le long du mur est, hors du passage
    for x,zz,m in((12.35,-31.6,'bleu'),(12.35,-32.3,'bleu'),(11.75,-31.95,'rouges'),(12.4,-33.0,'jaune')): bidon(k,x,0,zz,m)
    for i in range(5): palette_bois(k,-11.9,i*.146,-35.8,1.57+.03*i)
    # arrivée de gazole : vanne quart de tour contre la cuve, descente, puis tuyau posé au sol jusqu'au groupe
    k.cyl('gris',(-9.80,1.02,-19.09),(-9.72,1.02,-19.09),.085,n=20);k.cyl('sombre',(-9.73,1.02,-19.09),(-9.60,1.02,-19.09),.038,n=16);k.cyl('laiton',(-9.625,1.02,-19.09),(-9.495,1.02,-19.09),.052,n=16);k.boite('jauneu',-9.56,1.105,-19.20,.034,.018,.27,.005);k.cyl('laiton',(-9.56,1.06,-19.09),(-9.56,1.11,-19.09),.018,n=10)
    k.tuyau('gris',[(-9.56,1.0,-19.09),(-9.56,.055,-19.09),(-9.56,.055,-21.60),(-9.56,.44,-21.60),(-9.56,.44,-22.44),(-9.56,1.19,-22.44),(-9.06,1.19,-22.44)],.028,14)
    for zz in(-19.6,-20.4,-21.2): k.boite('galva',-9.56,.062,zz,.11,.014,.05,.004)
    # traces au sol : marquage de travée, siphon, flaque sous la verrière qui fuit
    for x in(-3.4,3.4+3.2): 
        for a in np.arange(-15,-36,-3.0): k.boite('jauneu',x,.0035,a-1.05,.1,.003,2.1,0)
    flaque(k,2.6,-23.6,1.3,.55,rg,.004,.3);flaque(k,-1.4,-29.8,.8,.4,rg,.004,1.)
    for i in range(3): k.quad('huile',*[(x,.0032+i*.0002,zz) for x,zz in((-5.2+i*3.1,-26.6-i*1.7),(-4.2+i*3.1,-26.4-i*1.7),(-4.0+i*3.1,-27.2-i*1.7),(-5.0+i*3.1,-27.4-i*1.7))]) if 0 else None
    eclats(k,'verreb',2.9,-23.4,.8,.5,26,rg,0,(.008,.03))
    return fin(k)
def contexte():
    k=Kit();palette(k);Reprise(k)(boite(-13.2,13.2,-45.7,-37.21,-1,9));Reprise(k)(boite(-14.6,14.6,-13.02,-10,-1,5))
    k.quad('gris',(-.75,0,-37.15),(5.05,0,-37.15),(5.05,5.45,-37.15),(-.75,5.45,-37.15));k.quad('asph',(-13,-.01,-37.3),(13,-.01,-37.3),(13,-.01,-45.3),(-13,-.01,-45.3));return fin(k)
def observateurs(): return [(x,y,z) for x in(-11,-6,-1,4,9,11.5) for y in(.5,1.7,3.6) for z in(-14.2,-17.5,-21,-25,-29,-33,-36)]+[(0,1.7,-10),(0,1.7,-4),(2,1.7,-41),(-3,1.7,-41),(6,1.7,-41)]
def lumieres(g): jour(g);lampes(g,5)
