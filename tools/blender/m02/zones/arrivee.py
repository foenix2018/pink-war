from zones.commun import *
# Monte-charge des Archives et couloir de service des Bas-Niveaux
CENTRE=(27,1.7,92);DMAX=30;SALE=1.15;MOUILLE=.55;EXPO=7.;COUPE=.7
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(21)
    # ---- cabine du monte-charge : x 40,2 → 46, z 88 → 96
    k.boite('larm',43.05,-.06,92,5.7,.12,7.8,0)
    for z in(88.1,95.9): # tôles nervurées, lisses de bois, cadres
        s=1 if z<92 else -1
        k.boite('tole',43.05,1.5,z-s*.03,5.7,3.0,.06,0)
        for y in(.42,1.02): k.boite('planches',43.05,y,z+s*.045,5.5,.2,.05,.008);[k.cyl('acier',(x,y,z+s*.068),(x,y,z+s*.078),.018,n=10) for x in np.arange(40.6,45.8,.82)]
        for x in(40.36,41.7,43.05,44.4,45.74): k.ipe('gris',(x,0,z+s*.02),(x,3.0,z+s*.02),.09,.09,.007,(0,0,1))
        k.tuyau('jauneu',[(40.5,1.32,z+s*.03),(40.5,1.32,z+s*.11),(45.6,1.32,z+s*.11),(45.6,1.32,z+s*.03)],.019,10,.04)
    k.boite('tole',45.93,1.5,92,.06,3.0,7.8,0)
    for y in(.42,1.02): k.boite('planches',45.86,y,92,.05,.2,7.5,.008)
    for z in(88.3,90.15,92,93.85,95.7): k.ipe('gris',(45.88,0,z),(45.88,3.0,z),.09,.09,.007,(1,0,0))
    image(k,'mc3t',(45.86,1.98,90.95),(-1,0,0),1.45,.72,alpha=True,d=.012);image(k,'mcsec',(45.86,1.95,93.0),(-1,0,0),.62,.82,d=.012)
    k.boite('sombre',45.875,1.95,93.0,.02,.88,.68,.004)
    # plafond : cadre, caillebotis, deux hublots, trappe et treuil devinés
    for z in(88.12,90.6,93.4,95.88): k.boite('gris',43.05,3.02,z,5.7,.12,.12,.01)
    for x in(40.3,43.05,45.8): k.boite('gris',x,3.03,92,.12,.14,7.8,.01)
    k.boite('sombre',43.05,3.75,92,5.7,.05,7.8,0)
    for a,b in((40.36,42.99),(43.11,45.74)):
        for c,d in((88.18,90.54),(90.66,93.34),(93.46,95.82)): k.tri('caill',[[(a,3.0,c),(b,3.0,c),(b,3.0,d)],[(a,3.0,c),(b,3.0,d),(a,3.0,d)]],None,[[(a/.264,c/.264),(b/.264,c/.264),(b/.264,d/.264)],[(a/.264,c/.264),(b/.264,d/.264),(a/.264,d/.264)]])
    k.cyl('fonte',(42.2,3.45,92),(43.9,3.45,92),.21,n=28);k.boite('gris',44.3,3.42,92,.7,.4,.5,.02);[k.cyl('cable',(43.05+e,3.2,92),(43.05+e,3.7,92),.012,n=6) for e in(-.3,-.1,.1,.3)]
    for x,z in((41.7,89.4),(44.4,89.4),(41.7,94.6),(44.4,94.6)):
        on=(x,z)!=(44.4,94.6);k.cyl('gris',(x,2.93,z),(x,3.01,z),.13,n=20);k.cyl('ambre' if on else 'opale',(x,2.86,z),(x,2.93,z),.085,.095,n=20)
        for q in range(4): c,s=np.cos(q*np.pi/2),np.sin(q*np.pi/2);k.tuyau('sombre',[(x+c*.12,2.95,z+s*.12),(x+c*.12,2.84,z+s*.12),(x,2.81,z)],.006,5,.04,3)
    # pupitre de cabine
    k.coffret('jauneu','gris',40.44,1.25,94.35,.34,.62,.14,(1,0,0),['vVert','vRouge']);k.cyl('rouge',(40.60,1.12,94.35),(40.66,1.12,94.35),.045,n=18);k.tuyau('noir',[(40.5,1.56,94.35),(40.5,3.0,94.35)],.014,8)
    k.extincteur('rouge','noir',40.32,.72,89.0,(1,0,0))
    for i,(x,z,w,h,d,r) in enumerate(((44.9,95.15,.9,.62,.7,.08),(45.0,95.2,.6,.42,.5,-.2))): caisse(k,x,0 if i==0 else .62,z,w,h,d,r,'planche' if i==0 else 'carton','gris' if i==0 else 'papier')
    bidon(k,44.95,0,88.85,'bleu');bidon(k,44.28,0,88.62,'rouges')
    # ---- mur entre cabine et couloir (x = 40) : cadre en acier, bandes de danger
    mur(k,'betonm',(40.07,88),(40.07,96),0,3.7,.3,[(2.49,5.51,0,2.72)])
    for z in(90.44,93.56): k.boite('jauneu',40.07,1.36,z,.42,2.72,.12,.012);[k.tri('noir',[[p[0],p[1],p[2]],[p[0],p[2],p[1]]]) for i in range(6) for s in(-1,1) for q in(0,1) for p in [[(40.07+s*.2125,.10+i*.42+a,z+b) for a,b in(((0,-.061),(.12,.061),(.30,.061)) if q else ((0,-.061),(.30,.061),(.18,-.061)))]]]
    k.boite('jauneu',40.07,2.78,92,.42,.14,3.24,.012);k.boite('acier',40.07,.004,92,.5,.012,3.02,.003)
    # vantail (pièce mobile, se lève)
    for q in('gris','jauneu','tole','acier'): k.mt.append(dict(k.mt[k.T[q]],n=q+'@monte',part='monte'));k.T[q+'@monte']=len(k.mt)-1
    k.boite('tole@monte',40.12,1.34,92,.05,2.66,3.0,0)
    for y in(.06,.9,1.78,2.62): k.boite('gris@monte',40.12,y,92,.11,.1,3.0,.01)
    for z in(90.55,92,93.45): k.boite('gris@monte',40.12,1.34,z,.10,2.62,.09,.01)
    for s in(-1,1): k.boite('jauneu@monte',40.12+s*.058,.17,92,.006,.12,2.96,0);k.boite('acier@monte',40.12+s*.075,1.08,92,.03,.035,.5,.01)
    # ---- couloir : x 12,15 → 39,9, z 90,15 → 93,85, plafond à 3 m
    k.boite('solh',26.0,-.06,92,27.9,.12,3.72,0)
    k.boite('sombre',26.0,.002,91.05,27.7,.008,.24,0)   # caniveau
    for x in np.arange(12.4,39.8,.6): k.boite('galva',x+.3,.008,91.05,.575,.012,.22,.003);[k.boite('noir',x+.3+e,.0145,91.05,.026,.001,.17,0) for e in(-.2,-.12,-.04,.04,.12,.2)]
    P=[(18.45-12.15,21.55-12.15,0,2.5),(32.45-12.15,35.55-12.15,0,2.62)]
    mur(k,'platre',(12.15,90.0),(39.92,90.0),0,3.12,.3,P,bas='enduitv',hb=1.28,plinthe='grisc');mur(k,'platre',(12.15,94.0),(39.92,94.0),0,3.12,.3,(),bas='enduitv',hb=1.28,plinthe='grisc')
    for z,s in((90.152,1),(93.848,-1)): # filet peint, plaques d'enduit tombé sur la brique
        k.boite('jauneu',26.03,1.30,z,27.7,.035,.006,0) if s<0 else [k.boite('jauneu',(a+b)/2,1.30,z,b-a,.035,.006,0) for a,b in((12.2,18.4),(21.6,32.4),(35.6,39.8))]
    def trou(x,y,rx,ry,z,s):
        n=22;t=np.arange(n)*2*np.pi/n;r=1+.22*np.sin(3*t+x)+.14*np.sin(7*t+y*5);X=x+r*np.cos(t)*rx;Y=y+r*np.sin(t)*ry;Z=z+s*.004
        T=[[(x,y,Z),(X[i],Y[i],Z),(X[(i+1)%n],Y[(i+1)%n],Z)] for i in range(n)];k.tri('briques',T if s>0 else [[a,c,b] for a,b,c in T])
    for x,y,rx,ry,z,s in((14.6,2.35,.7,.32,90.15,1),(24.6,.62,.55,.42,90.15,1),(29.6,2.3,.9,.35,90.15,1),(19.6,2.25,.8,.36,93.85,-1),(27.4,.7,.7,.4,93.85,-1),(37.6,2.2,.6,.4,93.85,-1)): trou(x,y,rx,ry,z,s)
    k.boite('betonm',26.0,3.09,92,27.9,.18,3.8,0)
    for x in np.arange(13.4,39.9,4.4): k.boite('betonm',x,2.89,92,.28,.24,3.7,.012);[k.boite('betonm',x,1.45,z,.28,2.9,.10,.012) for z in(90.19,93.81) if not(18.2<x<21.8 or 32.2<x<35.8) or z>92]
    # réseaux suspendus : gaine, conduites, chemin de câbles
    k.gaine('galva',(12.3,2.66,93.36),(39.8,2.66,93.36),.17,1.4,'acier',2.98)
    for i,(z,r,m) in enumerate(((90.42,.045,'rouille'),(90.55,.032,'bleu'),(90.66,.026,'rouges'))): k.tuyau(m,[(12.2,2.62,z),(39.8,2.62,z)],r,12);[k.boite('gris',x,2.62,z,.03,2*r+.03,2*r+.03,.004) for x in np.arange(13,39.8,2.2)]
    k.chemin('galva',(12.3,2.72,92.72),(39.8,2.72,92.72),.26,.05,[('cable',.013),('noir',.010),('rouges',.008),('cable',.014),('bleu',.009)],2.98,2.2)
    for x,z in((17.1,90.42),(30.9,90.42)): k.tuyau('rouille',[(x,2.62,z),(x,2.62,90.24),(x,.08,90.24)],.03,10);k.cyl('rouge',(x,1.35,90.27),(x,1.35,90.36),.075,n=20);k.cyl('laiton',(x,1.35,90.22),(x,1.35,90.30),.03,n=12)
    # réglettes : une sur deux seulement
    for i,(x,l) in enumerate(((14.9,'tubec'),(20.0,'tube'),(25.2,None),(29.6,'tubec'),(34.0,'tube'),(38.3,'tubec'))):
        k.boite('blanc',x,2.90,91.75,1.36,.06,.15,.012);k.boite(l or 'opale',x,2.862,91.75,1.26,.022,.09,.008);[k.boite('gris',x+e,2.862,91.75,.03,.05,.13,.004) for e in(-.65,.65)]
    # armoires et postes le long du mur sud (mêmes emprises qu'avant)
    for x,m in((16.4,'rouge'),(23.44,'grisc'),(31.0,'rouge'),(35.88,'grisc')):
        k.boite(m,x,1.02,93.72,.62,.82,.26,.016);k.boite(m,x,1.02,93.585,.55,.74,.02,.008);k.boite('acier',x+.2,1.02,93.565,.03,.14,.022,.006)
        if m=='rouge':
            k.boite('verref',x-.03,1.10,93.572,.36,.42,.004,0);k.cyl('noir',(x-.03,1.08,93.60),(x-.03,1.08,93.578),.16,n=28);image(k,'ria',(x,1.60,93.85),(0,0,-1),.3,.3,d=.006)
        else: [k.cyl(v,(x-.16+.09*i,1.30,93.575),(x-.16+.09*i,1.30,93.562),.014,n=10) for i,v in enumerate(('vVert','ambre','opale'))];image(k,'danger',(x-.05,1.0,93.574),(0,0,-1),.24,.21,d=.003)
        k.tuyau('gris',[(x+.18,1.42,93.76),(x+.18,2.7,93.76)],.018,8);k.boite('gris',x,.30,93.76,.5,.05,.18,.006)
    # signalétique et vie des Épars
    neon(k,'neonr','MARCHÉ',(12.95,2.42,91.70),(1,0,0),.26,.009,fond='laque');[k.cyl('gris',(12.985,2.60,91.70+e),(12.985,3.02,91.70+e),.010,n=8) for e in(-.55,.55)]
    neon(k,'neonc','SOINS',(20.0,2.66,90.74),(0,0,1),.17,.008,fond='laque');[k.cyl('gris',(20.0+e,2.74,90.77),(20.0+e,3.02,90.77),.009,n=8) for e in(-.34,.34)];image(k,'croixp',(22.05,1.95,90.15),(0,0,1),.42,.42,d=.006)
    image(k,'radio',(31.75,1.85,90.15),(0,0,1),.78,.4,alpha=True,d=.006);image(k,'recens',(26.4,1.75,90.15),(0,0,1),.62,.88,d=.006);image(k,'recens',(27.12,1.70,90.15),(0,0,1),.62,.88,d=.007)
    image(k,'epars',(21.4,1.95,93.85),(0,0,-1),2.1,.62,alpha=True,d=.006);image(k,'fleche',(29.0,1.9,93.85),(0,0,-1),1.1,.42,alpha=True,d=.006)
    k.boite('planches',25.5,.44,90.34,1.5,.05,.30,.01);[k.boite('gris',25.5+e,.21,90.34,.05,.42,.26,.006) for e in(-.62,.62)]      # banc
    k.boite('drapb',25.1,.50,90.33,.42,.07,.26,.03,seg=2);k.boite('toile',25.98,.55,90.33,.34,.2,.22,.06,seg=2)
    for i,(x,h,w) in enumerate(((38.75,.5,.5),(38.7,.36,.4))): caisse(k,x,0 if i==0 else .5,90.42,w,h,.42,.05-.12*i,'carton','papier')
    k.cyl('bleu',(39.4,0,90.44),(39.4,.34,90.44),.15,.17,n=22);k.cyl('planche',(39.44,.3,90.40),(39.60,1.45,90.24),.012,n=8)
    k.tuyau('noir',[(28.2,2.72,92.85),(28.35,2.3,92.9),(28.5,2.62,92.8),(28.9,2.15,92.86),(29.1,2.7,92.8)],.010,6,.12)
    # eau : fuite de la conduite, flaques, gravats au pied des murs
    flaque(k,28.6,91.6,1.1,.5,rg,.006,.1);flaque(k,17.6,92.5,.8,.35,rg,.006,.4);flaque(k,36.4,92.3,.9,.4,rg,.006,-.2)
    for x,z in((24.6,90.4),(29.6,90.42),(27.4,93.6),(37.6,93.6)): eclats(k,'platre',x,z,.5,.18,9,rg,0,(.012,.05));eclats(k,'briques',x+.1,z,.4,.15,6,rg,0,(.012,.04))
    # ouvertures : encadrements des portes
    for x0,x1,h in((18.45,21.55,2.5),(32.45,35.55,2.62)):
        for x in(x0,x1): k.boite('gris',x,h/2,90.0,.09,h,.40,.012)
        k.boite('gris',(x0+x1)/2,h+.03,90.0,x1-x0+.18,.09,.40,.012);k.boite('acier',(x0+x1)/2,.004,90.0,x1-x0,.012,.36,.003)
    # mur ouest et passage vers le marché (z 90,3 → 93,7, haut 2,86)
    mur(k,'betonm',(12.0,88.9),(12.0,95.1),0,3.12,.3,[(1.38,4.80,0,2.86)])
    for z in(90.25,93.73): k.boite('gris',12.0,1.43,z,.46,2.86,.1,.012)
    k.boite('gris',12.0,2.9,92,.46,.1,3.58,.012);k.boite('acier',12.0,.004,92,.5,.012,3.4,.003)
    for q in('grisc','rouge','acier','caout','fenc'): k.mt.append(dict(k.mt[k.T[q]],n=q+'@marche',part='marche'));k.T[q+'@marche']=len(k.mt)-1
    k.boite('grisc@marche',12.02,1.42,92,.09,2.80,3.36,.01)
    for y in(.12,1.0,1.9,2.72): [k.boite('grisc@marche',12.02+s*.055,y,92,.03,.09,3.3,.006) for s in(-1,1)]
    for s in(-1,1): k.boite('rouge@marche',12.02+s*.048,1.45,92,.006,.34,3.34,0);k.boite('fenc@marche',12.02+s*.052,2.3,92,.01,.34,1.1,.004);k.boite('acier@marche',12.02+s*.09,1.05,92,.03,.03,.7,.01)
    k.boite('caout@marche',12.02,.02,92,.10,.04,3.34,.006)
    return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('resine',20,-.05,85,16,.1,9.6,0);k.boite('platre',20,1.6,80,16,3.2,.2,0);k.boite('platre',20,3.4,85,16,.1,9.8,0);k.boite('resine',34,-.05,85,12,.1,9.6,0);k.boite('platre',34,1.6,80,12,3.2,.2,0);k.boite('platre',34,3.3,85,12,.1,9.8,0)
    for x in(12,28,40): k.boite('platre',x,1.6,85,.2,3.2,9.6,0)
    k.boite('tube',20,3.2,86,1.4,.05,.3,0);k.boite('tubec',34,3.1,86,1.4,.05,.3,0);k.boite('beton',5,-.05,92,13.6,.1,12,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(12.6,15,18,21,25,29,33,37,39.4) for y in(.5,1.7,2.4) for z in(90.7,92,93.3)]+[(x,y,z) for x in(40.8,42.5,44.5,45.3) for y in(.5,1.7) for z in(88.8,91,93,95)]+[(20,1.7,87.5),(20,1.7,84),(34,1.7,87.5),(34,1.7,84),(9,1.7,92),(5,1.7,91)]
def lumieres(g):
    g['nuit'](.02,(.4,.45,.6));lampes(g,2.6)
    for x in(41.7,44.4): lampe(g,(x,2.72,89.4),26,(1,.62,.30))
    lampe(g,(41.7,2.72,94.6),26,(1,.62,.30));lampe(g,(12.75,2.35,91.4),9,(1,.12,.42),.2);lampe(g,(20,2.55,90.5),5,(.15,.8,1),.2)
