from zones.commun import *
# Local radio de l'enclave : feutre, bois, câbles, cadrans ambrés
CENTRE=(34,1.7,85);DMAX=22;SALE=1.0;MOUILLE=.1;EXPO=6.2;COUPE=.6
COQUE={83,94,95,96,97,98,110,111,112,113,114,115}
MOB={109:'fiche'}
RESTE={83,96,97,110,111,112,113,114,115}   # ensembles fusionnés : on n'en garde que les meubles et leurs supports
def meuble(c,q):
    if q['i'] in RESTE: return objets_de(q,28.0,40.0,80.0,89.88,2.75)
    # isolateurs dont la barre n'existait plus : retirés
    if q['top']=='S44' and np.any(iso:=(c[:,0]>39.0)&(c[:,0]<39.3)&(c[:,1]>2.5)&(c[:,2]<88.2)): c=np.where(iso[:,None],0.,c)
    # l'ancienne fiche du banc de batteries (poignée fixe, câble seul mobile) est remodelée d'un seul tenant plus bas
    if 'fiche' in q['chemin'].lower() and 'solidaire' in q['chemin']: return False
    fiche=(c[:,0]>31.145)&(c[:,0]<31.56)&(c[:,1]>.89)&(c[:,1]<1.09)&(c[:,2]>87.36)&(c[:,2]<87.53)
    return False if q['i'] in COQUE or q['top']!='S44' else (c[:,0]>28.16)&(c[:,0]<39.84)&(c[:,2]>80.16)&(c[:,2]<89.84)&(c[:,1]<2.75)&~fiche
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(41)
    Reprise(k)(meuble,force={100:'vertc',103:'vert'},part=lambda q:{104:'charge',105:'ecrans',106:'ecrans',107:'signal',108:'travail'}.get(q['i']) or 'fiche' if q['i'] in(104,105,106,107,108) or 'fiche' in q['chemin'].lower() and 'solidaire' in q['chemin'] else None)
    k.boite('parquet',34,-.06,85,12,.12,10,0)
    # tapis usé sous l'établi, chemins de câbles au sol
    k.boite('drapr',32,.006,82.6,3.6,.012,1.9,.004);k.boite('rouges',32,.0125,82.6,3.3,.002,1.6,0);k.boite('drapr',32,.014,82.6,3.0,.002,1.3,0)
    mur(k,'enduitb',(28,80.0),(40,80.0),0,3.4,.3,(),bas='planches',hb=1.05);mur(k,'enduitb',(28.0,80),(28.0,90),0,3.4,.3,(),bas='planches',hb=1.05);mur(k,'enduitb',(40.0,80),(40.0,90),0,3.4,.3,(),bas='planches',hb=1.05)
    mur(k,'enduitb',(28.15,89.99),(39.85,89.99),0,3.4,.28,[(32.45-28.15,35.55-28.15,0,2.62)],bas='planches',hb=1.05)
    for y,h in((1.07,.05),(.05,.10)):
        k.boite('boisf',34,y,80.165,11.7,h,.035,.006);[k.boite('boisf',x,y,85,.035,h,9.7,.006) for x in(28.165,39.835)]
        for a,b in((28.2,32.42),(35.58,39.8)): k.boite('boisf',(a+b)/2,y,89.835,b-a,h,.035,.006)
    # panneaux de feutre capitonnés et boîtes à œufs collées aux murs
    def feutre(x,y,z,w,h,ax,m):
        n=max(2,round(w/.42));p=max(2,round(h/.42))
        for i in range(n):
            for j in range(p):
                u=-w/2+w*(i+.5)/n;v=-h/2+h*(j+.5)/p;c=(w/n-.018,h/p-.018)
                if ax=='x': k.boite(m,x+u,y+v,z,c[0],c[1],.05,.02,seg=2)
                else: k.boite(m,x,y+v,z+u,.05,c[1],c[0],.02,seg=2)
    feutre(29.6,1.95,80.18,2.1,1.26,'x','toilef');feutre(36.4,1.95,80.18,2.1,.84,'x','couv');feutre(28.18,1.95,86.8,2.94,1.26,'z','toilef');feutre(39.82,1.95,87.6,2.1,1.26,'z','couv')
    # plafond : solives, plaques, chemins de câbles, antenne qui traverse
    k.boite('betonm',34,3.42,85,12,.16,10,0)
    for x in np.arange(28.8,40,1.35): k.boite('boisf',x,3.24,85,.12,.2,9.7,.012)
    k.boite('toilef',34,3.335,85,11.7,.01,9.7,0)
    for z in(81.2,88.6): k.chemin('galva',(28.3,2.98,z),(39.7,2.98,z),.3,.05,[('cable',.014),('noir',.010),('rouges',.008),('bleu',.010),('cable',.014),('jaune',.007)],3.3,1.8)
    k.cyl('acier',(33.2,1.7,80.3),(33.2,3.35,80.3),.022,n=12);k.tuyau('noir',[(33.2,2.98,81.05),(33.2,2.4,80.45),(33.1,1.75,80.42),(32.6,1.45,80.9)],.013,8,.2)
    for a,b in(((38.7,2.975,81.25),(38.75,2.03,82.0)),((30.2,2.975,88.55),(30.3,1.18,87.8)),((30.5,2.975,88.55),(30.45,1.18,87.6))): m=((a[0]+b[0])/2+.12,(a[1]+b[1])/2-.25,(a[2]+b[2])/2);k.tuyau('noir',[a,m,b],.014,8,.3)
    # lumière : suspension au-dessus de l'établi, réglette au banc de batteries, lampe de chevet
    k.cyl('noir',(32,2.42,82.0),(32,3.34,82.0),.007,n=6,bouts=False);k.cyl('laiton',(32,2.30,82.0),(32,2.435,82.0),.022,n=12);k.cyl('laiton',(32,2.41,82.0),(32,2.43,82.0),.072,n=20);k.cyl('vert',(32,2.24,82.0),(32,2.42,82.0),.26,.07,n=28,bouts=False);k.cyl('chaud',(32,2.26,82.0),(32,2.31,82.0),.06,.045,n=14)
    plafonnier(k,30.4,3.08,87.2,1.3,'x','tubec',3.2);plafonnier(k,36.6,3.08,86.6,1.3,'x','opale',3.2)
    # carte de Vesper punaisée, fils de couleur, fréquences à la craie, photos
    image(k,'carte',(35.6,1.62,89.85),(0,0,-1),.01,.01,d=.006) if 0 else None
    image(k,'carte',(37.6,1.85,89.85),(0,0,-1),2.0,1.25,d=.012);k.boite('boisf',37.6,1.85,89.846,2.1,1.35,.012,.004)
    P=[(37.05,2.12),(37.9,1.72),(38.3,2.2),(37.35,1.55)]
    for x,y in P: k.cyl('rouge',(x,y,89.835),(x,y,89.812),.012,n=10)
    for (a,b),(c,d) in zip(P,P[1:]): k.cyl('rouge',(a,b,89.815),(c,d,89.815),.0025,n=4,bouts=False)
    image(k,'frequences',(30.4,1.95,89.85),(0,0,-1),1.5,1.0,d=.012);k.boite('boisf',30.4,1.95,89.846,1.6,1.1,.012,.004)
    neon(k,'neona','147.3',(39.68,2.40,83.45),(-1,0,0),.30,.010,fond='laque')
    # coin de repos de l'opérateur : lit de camp contre le mur nord-est, couverture, livres, thermos
    k.boite('toile',38.9,.36,89.35,1.7,.05,.78,.02);[k.boite('boisf',38.9+a,.18,89.35+b,.05,.36,.05,.008) for a in(-.8,.8) for b in(-.34,.34)];k.boite('drapb',38.7,.41,89.35,1.25,.06,.76,.03,seg=2);k.boite('drap',39.5,.44,89.35,.36,.11,.56,.05,seg=2)
    for i,m in enumerate(('rouges','bleu','carton')): k.boite(m,28.45,1.13+.035*i,83.1,.2,.032,.28,.004,ry=.1*i)
    for a in(82.8,83.4): k.boite('boisf',28.36,1.07,a,.40,.03,.02,.003);k.boite('boisf',28.17,.99,a,.03,.19,.02,.003)
    k.boite('planches',28.36,1.10,83.1,.42,.03,.9,.006);k.cyl('vert',(28.42,1.115,83.42),(28.42,1.36,83.42),.045,n=18);k.cyl('acier',(28.42,1.36,83.42),(28.42,1.42,83.42),.04,n=18)
    caisse(k,39.35,0,80.55,.6,.5,.45,.04,'carton','papier');caisse(k,39.38,.5,80.52,.46,.36,.38,-.09,'cartonf','papier');k.extincteur('rouge','noir',35.95,.85,89.85,(0,0,-1))
    # table des cartes : plan de la ville annoté, pions, tasses, dossiers ; deux chaises dépareillées, tapis élimé
    k.boite('couv',36.0,.006,83.9,3.3,.012,2.3,.004);k.boite('ivoireu',36.0,.0125,83.9,3.0,.002,2.0,0);k.boite('couv',36.0,.014,83.9,2.86,.002,1.86,0)
    k.boite('bois',36.0,.755,83.9,1.95,.04,1.06,.01,seg=2);k.boite('boisf',36.0,.70,83.44,1.75,.09,.03,.004);k.boite('boisf',36.0,.70,84.36,1.75,.09,.03,.004)
    for x in(35.14,36.86):
        k.boite('boisf',x,.70,83.9,.03,.09,.90,.004)
        for z in(83.45,84.35): k.cyl('boisf',(x,.015,z),(x,.74,z),.024,.036,n=14)
    plan(k,'carteville',35.92,.7775,83.88,1.36,.86,.06);plan(k,'frequences',36.70,.7772,84.10,.30,.21,-.35);k.boite('kraft',36.72,.781,83.62,.24,.012,.32,.003,ry=.28);k.boite('papier',36.71,.789,83.62,.21,.004,.30,.001,ry=.2)
    for x,z,m in((35.55,83.70,'rouge'),(35.95,84.02,'rouge'),(36.22,83.66,'jaune'),(35.72,84.12,'bleu'),(36.10,83.86,'rouge')): k.cyl(m,(x,.777,z),(x,.80,z),.011,.005,n=12);k.cyl(m,(x,.80,z),(x,.815,z),.008,n=12)
    for x,z,m in((35.20,84.22,'faience'),(36.78,83.56,'vertc')): k.cyl(m,(x,.775,z),(x,.862,z),.036,.042,n=20);k.cyl('sombre',(x,.850,z),(x,.852,z),.037,n=20);k.tuyau(m,[(x+.038,.80,z),(x+.068,.805,z),(x+.068,.845,z),(x+.038,.85,z)],.005,6,.02)
    k.cyl('sombre',(35.26,.775,83.50),(35.26,.79,83.50),.075,n=24);k.tuyau('sombre',[(35.26,.79,83.50),(35.30,1.12,83.42),(35.62,1.27,83.62)],.008,8,.02);k.cyl('vert',(35.62,1.29,83.62),(35.70,1.17,83.68),.03,.095,n=24,bouts=False);k.cyl('chaud',(35.66,1.23,83.65),(35.685,1.19,83.67),.026,n=14)
    chaise(k,35.45,84.95,.25,'bois','drapv');chaise(k,36.55,82.80,3.3,'boisf','drapr');chaise(k,34.05,81.35,1.9,'boisf','toile')
    # mur nord : classeurs du réseau, cafetière, archives, radio de secours
    for i,x in enumerate((34.75,35.24,35.73)): classeur(k,x,80.50,0,('vertc','grisc','vertc')[i])
    k.cyl('acier',(34.72,1.32,80.50),(34.72,1.50,80.50),.075,.062,n=24);k.cyl('noir',(34.72,1.50,80.50),(34.72,1.545,80.50),.045,.02,n=18);k.tuyau('noir',[(34.795,1.35,80.52),(34.86,1.37,80.55),(34.86,1.47,80.55),(34.785,1.485,80.52)],.009,8,.03);k.cyl('faience',(34.92,1.32,80.62),(34.92,1.405,80.62),.034,.04,n=18)
    caisse(k,35.26,1.32,80.48,.36,.27,.32,.08,'cartonf','papier');livres(k,80.52,1.32,35.52,35.95,.22,1,rg,.27,'x')
    # coin du veilleur : fauteuil, caisse retournée, lampe de chevet, patère
    fauteuil(k,38.75,87.35,-1.9);palette_bois(k,38.95,.0,88.35,.05,'planches') if 0 else k.boite('planches',39.25,.22,88.25,.46,.44,.40,.008,ry=.06);k.boite('rouges',39.22,.455,88.30,.15,.022,.21,.003,ry=.4);k.cyl('faience',(39.36,.44,88.14),(39.36,.525,88.14),.034,.04,n=18)
    k.cyl('laiton',(39.32,.44,88.34),(39.32,.455,88.34),.05,n=20);k.cyl('laiton',(39.32,.455,88.34),(39.32,.66,88.34),.008,n=10);k.cyl('drapr',(39.32,.63,88.34),(39.32,.77,88.34),.10,.065,n=24,bouts=False);k.cyl('chaud',(39.32,.66,88.34),(39.32,.72,88.34),.022,n=12);k.cyl('laiton',(39.32,.72,88.34),(39.32,.764,88.34),.007,n=8);k.boite('laiton',39.32,.762,88.34,.135,.005,.006,0);k.boite('laiton',39.32,.762,88.34,.006,.005,.135,0)
    veste(k,31.75,1.72,89.85,(0,0,-1),'toilef','jaune','rouge');veste(k,32.12,1.72,89.85,(0,0,-1),'couv','ivoireu');bottes(k,31.9,89.55,3.0)
    # fiche du banc de batteries : sortie de 5 cm de sa prise, elle s'y enfonce avec sa poignée et son câble quand on la raccorde
    piece(k,('noir','caout','laiton','rouge'),'fiche')
    for a in(-.022,.022): k.cyl('laiton@fiche',(31.165,.945,87.44+a),(31.268,.945,87.44+a),.009,n=14)
    k.boite('noir@fiche',31.331,.945,87.44,.138,.066,.086,.012,seg=3);k.boite('caout@fiche',31.349,.945,87.44,.016,.10,.118,.008,seg=2);[k.boite('caout@fiche',31.371+.011*i,.945,87.44,.005,.072,.092,.002) for i in range(3)]
    k.boite('rouge@fiche',31.378,.985,87.44,.040,.012,.026,.004);k.cyl('caout@fiche',(31.396,.945,87.44),(31.450,.938,87.44),.021,.0145,n=16)
    k.tuyau('noir@fiche',[(31.44,.939,87.44),(31.487,.915,87.45),(31.47,.80,87.50),(31.30,.70,87.55),(31.0,.655,87.55),(30.72,.66,87.55)],.0135,12,.09)
    # câble de secours du groupe à l'établi, bobines, sacs
    k.tuyau('noir',[(30.55,.10,86.75),(30.62,.014,86.55),(31.05,.014,85.2),(31.42,.014,84.05),(31.50,.014,82.75),(31.50,.55,82.05)],.012,7,.35);k.tuyau('rouges',[(30.70,.10,86.75),(30.74,.013,86.5),(31.22,.013,85.1),(31.62,.013,83.9),(31.66,.013,82.75),(31.66,.55,82.05)],.010,7,.35)
    for x,z,m in((29.0,89.35,'cable'),(29.55,89.42,'rouges')):
        k.cyl('planches',(x,0,z),(x,.03,z),.24,n=26);k.cyl(m,(x,.03,z),(x,.25,z),.17,n=26);k.cyl('planches',(x,.25,z),(x,.28,z),.24,n=26);k.cyl('acier',(x,.28,z),(x,.30,z),.03,n=12)
    # vantail du local (se lève)
    for q in('gris','rouille','acier','jauneu'): k.mt.append(dict(k.mt[k.T[q]],n=q+'@radio',part='radio'));k.T[q+'@radio']=len(k.mt)-1
    k.boite('gris@radio',34,1.32,90.0,3.02,2.6,.06,.006)
    for y in(.1,.95,1.75,2.52): [k.boite('gris@radio',34,y,90.0+s*.04,2.96,.09,.03,.006) for s in(-1,1)]
    for s in(-1,1): k.boite('jauneu@radio',34,.24,90.0+s*.034,2.9,.10,.006,0);k.boite('acier@radio',34,1.1,90.0+s*.075,.6,.03,.03,.008)
    for x in(32.45,35.55): k.boite('gris',x,1.31,89.93,.09,2.62,.26,.012)
    k.boite('gris',34,2.65,89.93,3.28,.09,.26,.012)
    return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('solh',34,-.05,92,12,.1,4,0);k.boite('platre',34,1.5,94,12,3,.2,0);k.boite('betonm',34,3.05,92,12,.1,4,0);k.boite('tube',34,2.86,91.75,1.3,.03,.1,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(28.7,31,33.5,36,38) for y in(.5,1.7,2.4) for z in(80.9,83.6,85.6,87.4,89.2)]+[(34,1.7,91),(32,1.7,92.5),(36,1.7,92.5)]
def lumieres(g):
    g['nuit'](.02,(.4,.45,.6));lampes(g,3.0);lampe(g,(32,2.2,82.0),62,(1,.74,.44),.06);lampe(g,(39.4,2.45,83.4),7,(1,.55,.18),.2);lampe(g,(35.70,1.13,83.70),9,(1,.76,.46),.04);lampe(g,(39.30,.60,88.34),5,(1,.66,.38),.05)
