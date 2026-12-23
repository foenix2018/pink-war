from zones.commun import *
# Dispensaire des Épars : ancienne salle de soins municipale, carrelée, tenue par les habitants
CENTRE=(20,1.7,85);DMAX=26;SALE=.95;MOUILLE=.12;EXPO=3.0;COUPE=.6
COQUE={1,21,27,28,29,9,73,74,75,76,77,78}
RESTE={1,73,74,75,76,77,78}   # ensembles fusionnés : on n'en garde que les meubles et leurs supports
def meuble(c,q):
    if q['i']==31 and q['top']=='S42': P=q['P'];P[...,1]-=np.where(P[...,1]>.64,.024,0.)   # le matelas d'origine perçait la couverture
    if q['i'] in RESTE: return objets_de(q,12.3 if q['i']>1 else 12.1,27.7 if q['i']>1 else 27.9,80.3 if q['i']>1 else 80.0,89.88,2.75)
    if q['top']=='S42': c=np.where(((c[:,2]>89.7)&(c[:,1]>1.05)&(c[:,1]<1.18))[:,None],0.,c)   # ancienne lisse : elle barrait la porte
    return False if q['i'] in COQUE or q['top']!='S42' else (c[:,0]>12.16)&(c[:,0]<27.84)&(c[:,2]>80.16)&(c[:,2]<89.84)&(c[:,1]<2.62)
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(31)
    Reprise(k)(meuble,force={30:'vertc',47:'grisc',45:'gris',49:'noir'})
    # sol en résine usée, joints, chemin tracé jusqu'aux lits
    k.boite('solp',20,-.06,85,16,.12,10,0)
    for a,b,c,d in((12.2,27.8,86.02,86.10),): k.boite('jauneu',(a+b)/2,.003,(c+d)/2,b-a,.003,d-c,0)
    k.boite('jauneu',20,.003,88.0,.08,.003,3.7,0)
    # murs : carrelage jusqu'à 1,5 m, enduit au-dessus, frise
    Z=[((12.15,80.15),(27.85,80.15),(0,0,1)),((12.15,80.15),(12.15,89.85),(1,0,0)),((27.85,80.15),(27.85,89.85),(-1,0,0))]
    mur(k,'platrev',(12,80.0),(28,80.0),0,3.5,.3,(),bas='carreaub',hb=1.52);mur(k,'platrev',(12.0,80),(12.0,88.9),0,3.5,.3,(),bas='carreaub',hb=1.52);mur(k,'platrev',(28.0,80),(28.0,90),0,3.5,.3,(),bas='carreaub',hb=1.52)
    mur(k,'platrev',(12.01,88.88),(12.01,90.0),0,3.5,.35,(),bas='carreaub',hb=1.52)   # retour d'angle : recouvre la tête du mur du couloir, plus basse que ce plafond
    mur(k,'platrev',(12.15,89.99),(27.85,89.99),0,3.5,.28,[(18.45-12.15,21.55-12.15,0,2.5)],bas='carreaub',hb=1.52)
    for y,h,m in((1.53,.035,'vert'),(1.40,.05,'vertc'),(.05,.10,'grisc')):
        k.boite(m,20,y,80.158,15.7,h,.02,.004);[k.boite(m,x,y,85,.02,h,9.7,.004) for x in(12.158,27.842)]
        for a,b in((12.2,18.42),(21.58,27.8)): k.boite(m,(a+b)/2,y,89.842,b-a,h,.02,.004)
    # carreaux manquants : mortier apparent
    for x,y,w,h in((14.1,.45,.45,.3),(19.4,1.05,.3,.3),(24.6,.3,.6,.45)): k.boite('beton',x,y,80.153,w,h,.008,0);eclats(k,'carreaub',x,80.32,w*.5,.08,7,rg,0,(.012,.03))
    # plafond : dalles sur ossature, quelques-unes tombées, réseaux visibles dessous
    k.boite('betonm',20,3.62,85,16,.16,10,0);dalles(k,12.2,27.8,80.2,89.8,3.18,1.2,.10,rg,'dalleplafond','blanc')
    for z in(82.4,86.6): k.tuyau('rouille',[(12.2,3.42,z),(27.8,3.42,z)],.045,12);k.tuyau('bleu',[(12.2,3.44,z+.16),(27.8,3.44,z+.16)],.028,10)
    k.gaine('galva',(12.2,3.40,84.4),(27.8,3.40,84.4),.13,1.4,'acier')
    # pavés lumineux : l'enclave en garde trois allumés
    for x,z,l in((15.2,81.8,'tube'),(20.0,83.6,'tube'),(25.4,81.8,'opale'),(15.2,87.2,'opale'),(20.0,87.6,'tubec'),(25.4,87.4,'tube')):
        k.boite('blanc',x,3.165,z,1.22,.05,.32,.012);k.boite(l,x,3.138,z,1.14,.012,.25,.004);[k.boite('blanc',x+e,3.132,z,.012,.02,.25,0) for e in np.linspace(-.5,.5,9)]
    # fenêtres murées sur rue : cadres, planches, lueur rose de la rue entre deux lames
    for x in(14.6,20.0,25.4):
        k.boite('fenr',x,2.42,80.157,1.62,.62,.006,0)
        for y in(2.17,2.32,2.47,2.62,2.70): k.boite('planches',x+rg.uniform(-.03,.03),y,80.19,1.78,.115,.03,.005,rz=float(rg.uniform(-.018,.018)))
        for y in(2.08,2.77): k.boite('blancm',x,y,80.19,1.86,.06,.08,.01)
        for e in(-.9,.9): k.boite('blancm',x+e,2.42,80.19,.06,.74,.08,.01)
    # rails des rideaux pendus aux dalles
    for x in(15.59,17.79,24.76):
        for z in(80.46,81.75,83.08): k.cyl('blanc',(x,2.385,z),(x,3.175,z),.006,n=6,bouts=False);k.cyl('blanc',(x,3.155,z),(x,3.178,z),.028,n=14)
    # main courante, prises, téléphone mural, horloge, affiches, dessins
    for a,b in((12.25,18.3),(21.7,27.7)): k.boite('boisf',(a+b)/2,.92,89.80,b-a,.12,.035,.012);[k.boite('acier',x,.92,89.835,.05,.05,.05,.004) for x in np.arange(a+.3,b,1.3)]
    k.cyl('blanc',(17.3,2.35,89.84),(17.3,2.35,89.79),.19,n=36);k.cyl('ivoire',(17.3,2.35,89.788),(17.3,2.35,89.786),.17,n=36);k.boite('noir',17.3,2.41,89.783,.012,.12,.004,0);k.boite('noir',17.26,2.35,89.783,.09,.012,.004,0,rz=.25)
    image(k,'hygiene',(22.6,1.98,89.85),(0,0,-1),.5,.7,d=.006);image(k,'croixp',(18.0,1.95,89.85),(0,0,-1),.42,.42,d=.006);image(k,'planning',(26.0,1.98,89.85),(0,0,-1),.98,.66,d=.006)
    for i,(z,y) in enumerate(((86.3,1.98),(86.72,2.10),(87.15,1.93),(87.55,2.08))): image(k,f'dessin{i}',(12.15,y,z),(1,0,0),.30,.22,d=.006)
    neon(k,'neonj','SOINS',(12.15,2.62,83.2),(1,0,0),.26,.009,fond='laque')
    k.extincteur('rouge','noir',21.95,.85,89.85,(0,0,-1));prises(k,12.15,.45,82.2,(1,0,0));prises(k,12.15,.45,88.0,(1,0,0))
    # vie : couvertures pliées, jerricans d'eau, cartons de médicaments, seau sous la fuite, plante
    for i,m in enumerate(('drapb','drapr','toile','drapv')): k.boite(m,27.5,2.18+i*.075,82.2+.02*i,.42,.07,.52,.03,seg=2)
    for i,(x,z,w,h) in enumerate(((13.0,80.5,.5,.42),(13.55,80.48,.44,.36),(13.2,80.5,.42,.34))): caisse(k,x,0 if i<2 else .42,z,w,h,.38,.06-.05*i,'carton','papier')
    for z in(88.95,89.35): k.boite('bleu',12.42,.19,z,.24,.36,.3,.04,seg=2);k.cyl('noir',(12.42,.37,z),(12.42,.42,z),.03,n=12)
    k.cyl('galva',(17.6,0,83.0),(17.6,.30,83.0),.12,.16,n=24);k.cyl('eau',(17.6,.25,83.0),(17.6,.255,83.0),.15,n=24);flaque(k,17.5,83.2,.55,.32,rg,.004,.4)
    k.cyl('briquea',(27.45,0,86.0),(27.45,.30,86.0),.13,.17,n=22);buisson(k,27.45,.30,86.0,.36,.62,rg,16)
    for x0,x1,h in((18.45,21.55,2.5),):
        for x in(x0,x1): k.boite('gris',x,h/2,89.93,.09,h,.26,.012)
        k.boite('gris',(x0+x1)/2,h+.03,89.93,x1-x0+.18,.09,.26,.012)
    return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('solh',20,-.05,92,16,.1,4,0);k.boite('platre',20,1.5,94,16,3,.2,0);k.boite('betonm',20,3.05,92,16,.1,4,0);k.boite('tube',20,2.86,91.75,1.3,.03,.1,0);k.boite('tubec',14.9,2.86,91.75,1.3,.03,.1,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(12.7,15.6,17.7,20,22.5,24.6,27) for y in(.5,1.7,2.4) for z in(80.8,83,85,86.6,89.2)]+[(20,1.7,91),(17,1.7,92.5),(23,1.7,92.5)]
def lumieres(g):
    g['nuit'](.02,(.4,.45,.6));lampes(g,3.0);lampe(g,(12.65,2.6,83.2),6,(.25,1,.55),.2);lampe(g,(22.3,1.25,83.55),7,(1,.72,.42),.05)
