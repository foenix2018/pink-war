from zones.n3 import *
# Échangeur effondré : route haute sur piles, bretelle étayée au-dessus de la voie, remorque-citerne en travers, treuil de dépannage.
CENTRE=(-3.,3.6,-139.);DMAX=64;SALE=1.15;MOUILLE=.9;EXPO=4.6;COUPE=1.2;POSE=0
X0,X1,Z0,Z1=-29.4,22.4,-164.,-121.8
RETIRE_MATIERE=[((-23.1, 1.14, -158.3, -17.7, 2.3, -152.9),('terre','tige','petale','petaleb','jaune','fruitr','feuille'))] # verdure de l'épilogue sur le blindé brûlé
def geometrie():
    k=debut();rg=np.random.default_rng(390)
    k.boite('dalle',(X0+X1)/2,-.06,(Z0+Z1)/2,X1-X0+.6,.12,Z1-Z0,0);[k.boite('joint',float(x),.0012,(Z0+Z1)/2,.014,.002,Z1-Z0,0) for x in np.arange(-26,22,4.4)];[k.boite('joint',(X0+X1)/2,.0012,float(z),X1-X0,.002,.014,0) for z in np.arange(-160,-122,4.8)]
    k.boite('asph',0,-.050,-143.,14.6,.104,42.,0)                                       # voie de service, à fleur
    for z in np.arange(-160.,-124.,4.6): k.boite('peinture' if 'peinture' in k.T else 'blanc',0,.0045,float(z),.13,.003,2.3,0)
    for s in(-1,1): k.boite('jauneu',s*7.0,.0045,-143.,.12,.003,42.,0)
    crateres(k,((4.6,-131.,1.1),(-5.4,-145.6,.9),(10.4,-150.,1.4)),rg)
    haute(k,rg);bretelle(k,rg);remorque(k,rg);treuil(k,rg);bords(k,rg);chantier(k,rg)
    geometrie.lum=list(LUM);return fin(k)
def pile(k,x,z,h,w=1.9,d=2.3):
    k.boite('betonf',x,h/2,z,w,h,d,.10,3);k.boite('betons',x,.35,z,w+.5,.70,d+.5,.05);k.profil('betonf',[(-d*1.05,0),(d*1.05,0),(d*1.05,-.5),(d*.5,-1.3),(-d*.5,-1.3),(-d*1.05,-.5)],(x-w/2,h+.0,z),(x+w/2,h+.0,z));[k.boite('noir',x,h+.05,z+e*d*.62,w*.6,.10,.5,.01) for e in(-1,1)]
def tablier(k,x0,x1,z0,z1,y,ep,rg,mat='',bouts=(0,0)):
    """dalle, poutres, corniche, glissières ; bouts : armatures arrachées à gauche / droite"""
    q=(lambda m:m+'@'+mat) if mat else (lambda m:m);xm,zm,L,W=(x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0
    k.boite(q('betons'),xm,y-.16,zm,L,.32,W,.01);[k.boite(q('betonm'),xm,y-.32-ep/2,zm+e*W*.5,L-.1,ep,.50,.02) for e in(-.36,0,.36)];k.boite(q('asph'),xm,y+.03,zm,L-.05,.06,W-.7,0)
    for e in(-1,1): k.boite(q('betonm'),xm,y+.05,zm+e*(W/2-.10),L,.42,.24,.02)
    n=max(1,round(L/2.4))
    for e in(-1,1):
        for i in range(n+1): u=x0+.12+(L-.24)*i/n;k.boite(q('gris'),u,y+.62,zm+e*(W/2-.16),.08,.80,.08,.006)
        k.boite(q('gris'),xm,y+.84,zm+e*(W/2-.22),L-.1,.26,.05,.012);k.boite(q('gris'),xm,y+.52,zm+e*(W/2-.22),L-.1,.16,.04,.010)
    for s,b in((-1,bouts[0]),(1,bouts[1])):
        if not b: continue
        X=x0 if s<0 else x1
        for i in range(26):
            z=float(rg.uniform(z0+.2,z1-.2));yy=y-float(rg.choice([.06,.24,.42,.8]));l=float(rg.uniform(.25,1.1));k.tuyau(q('rouillev'),[(X-s*.1,yy,z),(X+s*l*.6,yy+float(rg.normal(0,.05)),z),(X+s*l,yy-float(rg.uniform(.05,.5)),z+float(rg.normal(0,.12)))],.014,5,.06,2)
        for i in range(18): z=float(rg.uniform(z0+.1,z1-.1));r=float(rg.uniform(.10,.30));k.boite(q('betons'),X+s*r*.25,y-float(rg.uniform(.0,.5)),z,r*1.2,r,r*1.4,r*.2,ry=float(rg.uniform(-.5,.5)),rx=float(rg.uniform(-.5,.5)))
def haute(k,rg):
    """anneau logistique : tablier principal à 13 m, piles jumelles, panneau de direction, éclairage de rive"""
    y=13.3;tablier(k,-34.,34.,-153.,-147.,y,1.15,rg)
    for x in(-24.6,-11.6,11.6,24.6): pile(k,x,-150.,y-1.55,2.1,2.5)
    k.boite('noir',0,y+.2,-146.8,11.4,1.9,.14,.02);image(k,'p-anneau',(0,y+.42,-146.72),(0,0,1),10.4,1.42,d=.006,alpha=True);[k.boite('gris',x,y+1.4,-146.6,.7,.10,.16,.02) for x in(-3.6,0,3.6)];[LUM.append(((x,y+1.6,-145.7),34,(.90,.95,1))) for x in(-3.6,3.6)]
    for x in(-18.,4.5,19.): k.cyl('gris',(x,y+.3,-147.3),(x,y+5.6,-147.3),.08,.05,n=12);k.tuyau('gris',[(x,y+5.5,-147.3),(x,y+5.9,-147.0),(x,y+5.9,-145.9)],.04,8,.2);k.boite('noir',x,y+5.88,-145.6,.28,.10,.66,.03);k.boite('tubec',x,y+5.82,-145.6,.22,.014,.54,0);LUM.append(((x,y+5.5,-145.5),420,(1,.62,.28)))
    for x in(-18.4,0.,18.4): k.boite('gris',x,y-.36,-150.,1.7,.10,.24,.01);k.boite('tubec',x,y-.43,-150.,1.5,.02,.14,0);LUM.append(((x,y-1.9,-150.),260,(1,.80,.56)))
    # camion du Directoire resté au bord, à moitié engagé dans le parapet
    k.boite('laque',7.4,y+1.7,-150.2,6.2,2.5,2.4,.06);k.boite('laquer',7.4,y+1.4,-148.98,6.1,.24,.02,0);k.boite('laque',11.7,y+1.4,-150.2,1.9,2.2,2.3,.14,3);[k.cyl('caout',(x,y+.5,-151.3),(x,y+.5,-149.1),.46,n=22,ch=.03) for x in(5.4,6.6,11.6)]
def bretelle(k,rg):
    """bretelle à 11,4 m : deux culées sur piles, travée étayée mobile (pièce « bretelle », charnière en x −7,1)"""
    y=11.4;z0,z1=-140.55,-135.1;zc=(z0+z1)/2
    tablier(k,-34.,-7.25,z0,z1,y,.85,rg,bouts=(0,1));tablier(k,4.3,34.,z0,z1,y,.85,rg,bouts=(1,0))
    for x in(-25.,-9.6,8.4,25.): pile(k,x,zc,y-1.25,1.8,2.1)
    N='bretelle';piece(k,['betons','betonm','asph','gris','rouillev','jauneu'],N);tablier(k,-7.06,3.88,z0,z1,y,.85,rg,N,(1,1))
    # tour d'étaiement au pied de la pile est : tubes, croisillons, vérins ; plie avec la travée
    for x in(4.7,6.3):
        for z in(-139.8,-138.4,-137.2,-135.8): k.cyl('orange',(x,.1,z),(x,9.4,z),.045,n=10);k.boite('acier',x,.05,z,.30,.10,.30,.01)
    for h in np.arange(1.2,9.4,1.6):
        for x in(4.7,6.3): k.cyl('orange',(x,float(h),-139.8),(x,float(h),-135.8),.028,n=7)
        for z in(-139.8,-135.8): k.cyl('orange',(4.7,float(h),z),(6.3,float(h)+.0,z),.028,n=7);k.cyl('orange',(4.7,float(h),z),(6.3,min(9.4,float(h)+1.5),z),.022,n=6)
    k.boite('planche',5.5,9.5,zc,2.2,.12,4.6,.01);[k.boite('charp',5.5,9.72,z,2.4,.28,.22,.01) for z in(-139.4,-137.8,-136.2)]
    # après la chute : gravats au pied (pièce « gravats », montrée par le jeu)
    N='gravats';piece(k,['betons','betonm','rouillev'],N)
    for i in range(90): r=float(rg.uniform(.10,.46))*(1 if i%3 else 1.5);x=-5.7+float(rg.normal(0,.85));z=zc+float(rg.normal(0,1.7));k.boite(('betons' if i%2 else 'betonm')+'@'+N,np.clip(x,-8.4,-3.3),r*.32,z,r*1.3,r*.8,r*1.1,r*.16,ry=float(rg.uniform(0,3)),rx=float(rg.normal(0,.3)),rz=float(rg.normal(0,.3)))
    for i in range(14): x=-5.8+float(rg.normal(0,.7));z=zc+float(rg.normal(0,1.5));k.tuyau('rouillev@'+N,[(x,.2,z),(x+float(rg.normal(0,.4)),.8,z+float(rg.normal(0,.3))),(x+float(rg.normal(0,.7)),1.1,z+float(rg.normal(0,.5)))],.014,5,.1,2)
def remorque(k,rg):
    """remorque-citerne du barrage (pièce mobile « remorque », tirée de 9,72 m vers l'ouest)"""
    N='remorque';piece(k,['ivoireu','rouille','charp','caout','acier','rouge','noir','jauneu','laquer','gris'],N);q=lambda m:m+'@'+N;z=-126.65;Y=2.02
    G=[]
    for u,r in((-5.15,.30),(-5.05,.62),(-4.80,.84),(-4.4,.92),(3.5,.92),(3.85,.84),(4.05,.62),(4.14,.30)): G.append([(u,Y+r*np.sin(a),z+r*np.cos(a)*1.03) for a in np.linspace(0,2*np.pi,30,endpoint=False)])
    coque(k,q('ivoireu'),G,60)
    for u in(-3.6,-2.2,-.8,.6,2.0,3.2): k.cyl(q('gris'),(u-.03,Y,z),(u+.03,Y,z),.945,n=36,bouts=True)
    k.cyl(q('laquer'),(-1.8,Y,z),(-1.5,Y,z),.932,n=36);k.cyl(q('laquer'),(1.0,Y,z),(1.3,Y,z),.932,n=36)
    k.boite(q('larm') if 0 else q('gris'),-.4,Y+.99,z,6.4,.04,.42,.006);[k.cyl(q('gris'),(u,Y+.95,z+.0),(u,Y+1.12,z),.24,n=20) for u in(-2.4,.4,2.4)];[k.cyl(q('gris'),(-3.5,Y+1.02+h,z+.30),(2.7,Y+1.02+h,z+.30),.016,n=6) for h in(.0,.42)];[k.cyl(q('gris'),(u,Y+.95,z+.30),(u,Y+1.44,z+.30),.016,n=6) for u in(-3.5,-1.4,.6,2.7)]
    [k.ipe(q('charp'),(-5.2,.92,z+e*.42),(4.1,.92,z+e*.42),.22,.12,.012) for e in(-1,1)];[k.boite(q('charp'),u,.98,z,.16,.24,1.5,.02) for u in(-3.8,-.4,2.4,3.6)]
    for u in(2.2,3.4):
        k.cyl(q('charp'),(u,.52,z-.9),(u,.52,z+.9),.06,n=12)
        for e in(-1,1): k.cyl(q('caout'),(u,.52,z+e*.56),(u,.52,z+e*1.02),.52,n=32,ch=.03);k.cyl(q('rouille'),(u,.52,z+e*1.02),(u,.52,z+e*1.03),.28,n=24);k.boite(q('noir'),u,1.10,z+e*.80,1.12,.03,.50,.01)
    [k.boite(q('charp'),-3.4,.52,z+e*.55,.13,.82,.13,.01) for e in(-1,1)];[k.boite(q('charp'),-3.4,.06,z+e*.55,.34,.08,.30,.01) for e in(-1,1)]
    k.boite(q('acier'),-5.35,.72,z,.34,.10,.16,.02);k.cyl(q('acier'),(-5.45,.62,z),(-5.45,.80,z),.06,n=14)                       # anneau de traction
    k.tuyau(q('gris'),[(3.95,1.2,z-.5),(4.2,1.0,z-.5),(4.2,.72,z-.4)],.045,10,.1);k.boite(q('rouge'),4.12,1.02,z+.72,.05,.14,.22,.01);k.boite(q('rouge'),4.12,1.02,z-.72,.05,.14,.22,.01);k.boite(q('jauneu'),4.14,1.45,z,.01,.36,.36,0)
    image(k,'danger',(-.35,Y+.08,z+.965),(0,0,1),.62,.62,d=.006,alpha=True) if 0 else k.boite(q('jauneu'),-.35,Y,z+.952,.62,.46,.012,.004)
def treuil(k,rg):
    """treuil de dépannage sur massif (−15,47 ; −125,49), coffret, projecteur"""
    k.boite('betons',-16.12,.20,-126.65,1.72,.40,1.82,.03);k.boite('jauneu',-16.55,.62,-126.65,.72,.46,1.50,.03);k.boite('charp',-15.92,.44,-126.65,.9,.10,1.5,.01)
    [k.boite('jauneu',-15.80,.76,-126.65+e*.52,.62,.66,.07,.02) for e in(-1,1)];k.cyl('acier',(-15.80,.80,-127.14),(-15.80,.80,-126.16),.13,n=26);[k.cyl('noir',(-15.80,.80,-126.95+i*.06),(-15.80,.80,-126.905+i*.06),.165,n=24) for i in range(10)];[k.cyl('jauneu',(-15.80,.80,-126.65+e*.40),(-15.80,.80,-126.65+e*.43),.29,n=30) for e in(-1,1)]
    k.boite('gris',-16.6,1.00,-126.4,.46,.30,.5,.03);k.cyl('noir',(-16.6,1.15,-126.4),(-16.6,1.42,-126.4),.05,n=12);k.cyl('charp',(-15.52,.40,-126.02),(-15.52,1.12,-126.02),.03,n=10);k.boite('gris',-15.52,1.22,-125.98,.36,.30,.14,.02);k.boite('jauneu',-15.52,1.22,-125.90,.30,.22,.02,.004);[k.cyl(m,(-15.60+i*.08,1.24,-125.89),(-15.60+i*.08,1.24,-125.86),.024,n=12) for i,m in enumerate(('vVert','noir','rouge'))]
    k.cyl('gris',(-17.6,0,-125.3),(-17.6,2.7,-125.3),.035,n=10);[k.cyl('gris',(-17.6,1.0,-125.3),(-17.6+.6*np.cos(a),0,-125.3+.6*np.sin(a)),.02,n=6) for a in(.5,2.6,4.7)];k.boite('noir',-17.5,2.75,-125.4,.36,.28,.18,.03,ry=.6);k.boite('tubec',-17.42,2.75,-125.50,.28,.20,.03,0,ry=.6);LUM.append(((-17.0,2.75,-125.95),170,(1,.80,.54)))
    # civière renversée et fiche de transfert (−12,91 ; −125,2)
    k.boite('couv',-12.9,.18,-124.7,1.8,.05,.5,.02,rx=.5);[k.cyl('acier',(-13.8,.10+e*.13,-124.7-e*.24),(-12.0,.10+e*.13,-124.7-e*.24),.016,n=8) for e in(-1,1)];k.boite('papier',-12.75,.006,-125.35,.21,.004,.297,0,ry=.4)
def bords(k,rg):
    """limites : murs de soutènement à cannelures à l'ouest et à l'est, talus, glissières, façades mortes au-delà"""
    for s,x in((-1,X0),(1,X1)):
        for z in np.arange(Z0,Z1,3.0): k.boite('betonf',x+s*.22,2.3,float(z)+1.5,.42,4.6,2.98,.015);k.boite('betonm',x-s*.02,2.3,float(z),.16,4.6,.30,.02)
        k.boite('betons',x+s*.2,4.68,(Z0+Z1)/2,.62,.18,Z1-Z0,.02);barbele(k,(x+s*.2,4.75,Z0),(x+s*.2,4.75,Z1),.24)
        for z in(-131.,-144.,-157.): k.cyl('ivoireu',(x-s*.05,.5,z),(x-s*.12,.5,z),.09,n=12);k.boite('noir',x-s*.10,.25,z,.004,.5,.16,0)
    image(k,'g-41',(X0+.02,1.9,-134.),(1,0,0),4.6,1.5,d=.03,alpha=True);image(k,'g-nuit',(X1-.02,1.9,-146.),(-1,0,0),4.2,1.36,d=.03,alpha=True)
    # raccord avec les immeubles de l'avenue : pignons fermés
    for s,x0,x1 in((-1,X0-.4,-10.99),(1,10.99,X1+.4)): k.boite('briquea',(x0+x1)/2,3.0,Z1+.16,x1-x0,6.0,.30,0);k.boite('betons',(x0+x1)/2,6.06,Z1+.16,x1-x0,.14,.44,.02);[k.boite('planche',float(x),2.0,Z1-.01,1.6,2.0,.04,.006) for x in np.arange(x0+2.,x1-1.2,4.2)]
    for s in(-1,1): k.boite('dallet',s*9.5,.07,Z1-1.2,3.0,.13,2.6,.02)
    # façade de la gare, de part et d'autre de la halle, au fond
    for x0,x1 in((X0,-17.0),(11.6,X1)): k.boite('briquea',(x0+x1)/2,3.4,Z0-.1,x1-x0,6.8,.4,0);[k.boite('noir',float(x),3.0,Z0+.12,1.5,2.6,.05,.01) for x in np.arange(x0+1.4,x1-.8,2.7)];k.boite('betons',(x0+x1)/2,6.86,Z0-.05,x1-x0,.18,.56,.02)
def chantier(k,rg):
    """couverts et vie du site : blocs, glissières, voitures, groupe électrogène, grue de dépannage couchée"""
    for x,z,a in((5.4,-129.6,.2),(-5.2,-133.4,-.15),(6.6,-144.6,.1),(-8.8,-152.6,.0),(4.4,-157.0,-.1)): barrageordre(k,x,z,a,rg,2.0)
    voiture(k,12.8,-131.4,.7,rg,'bord','brulee');voiture(k,-21.,-146.4,2.2,rg,'bleu','epave');voiture(k,15.6,-157.4,-.4,rg,'ivoireu','toit');blinde(k,-20.4,-155.6,.35,rg,True)
    for x,z,a in((9.4,-125.0 if 0 else -137.0,.4),(-14.6,-141.0,1.2)): herisson(k,x,z,a,rg)
    gravats(k,11.6,-144.4,2.2,1.9,.95,rg,60,10);gravats(k,-13.4,-133.2,1.5,1.3,.6,rg,34,8);eclats(k,'betons',-1,-142,11.,17,170,rg,0.,(.03,.18))
    # conteneur de matériel et groupe
    k.boite('vertc',-26.6,1.3,-141.6,2.44,2.6,6.06,.03);[k.boite('vertc',-25.35,1.3,-144.4+i*.42,.05,2.3,.20,.012) for i in range(14)];[k.boite('charp',-25.4,1.3,z,.10,2.6,.12,.01) for z in(-144.6,-138.6)]
    k.boite('jauneu',-24.4,.72,-135.6,1.9,1.0,.9,.05,3);k.boite('noir',-24.4,.16,-135.6,2.0,.16,1.0,.02);[k.boite('noir',-24.9+i*.09,.80,-135.14,.05,.5,.012,0) for i in range(9)];k.cyl('rouille',(-25.1,1.2,-135.8),(-25.1,1.62,-135.8),.05,n=12);k.tuyau('noir',[(-23.5,.4,-135.5),(-21.,.03,-133.),(-18.2,.03,-127.6),(-17.,.3,-126.9)],.025,7,.5)
    for x,z,m in((-27.6,-131.,'rouille'),(-27.,-130.4,'bleu'),(19.8,-135.8,'vertc')): bidon(k,x,0,z,m)
    sacs(k,-9.8,-129.2,.2,4,3,rg);sacs(k,9.6,-140.8 if 0 else -153.4,-.1,4,3,rg);totem(k,-9.4,-156.2,.4,'convoi3',1.30,.66)
    k.boite('noir',12.6,3.6,-160.6,3.2,.8,.08,.01);image(k,'p-quai' if 1 else '',(12.6,3.6,-160.55),(0,0,1),2.9,.62,d=.006,alpha=True);[k.cyl('gris',(x,0,-160.7),(x,3.9,-160.7),.05,n=10) for x in(11.3,13.9)]
    # projecteurs mobiles d'ORDRE
    for x,z,a in((17.4,-140.4,-2.2),(-19.4,-160.4,.6)):
        k.boite('laque',x,.45,z,1.3,.6,.9,.04);k.cyl('gris',(x,.7,z),(x,6.4,z),.06,.045,n=12)
        for u in(-.4,.4): k.boite('noir',x+u,6.5,z,.50,.40,.20,.03,ry=a);k.boite('tubec',x+u+.11*np.sin(a),6.48,z+.11*np.cos(a),.42,.32,.012,0,ry=a)
        LUM.append(((x+.7*np.sin(a),6.35,z+.7*np.cos(a)),900,(.86,.93,1)))
    for i in range(26): k.boite('papier',float(rg.uniform(-14,12)),.007,float(rg.uniform(-160,-124)),float(rg.uniform(.1,.3)),.003,float(rg.uniform(.14,.36)),0,ry=float(rg.uniform(0,3)))
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.06,-108,16,.12,27,0);[k.boite('briquea',s*14,8,-108,6,16,27,0) for s in(-1,1)];k.boite('dalle',-3,-.06,-192,30,.12,56,0);k.boite('charp',-3,9.6,-194,29,.2,50,0);return fin(k)
def observateurs(): return [(x,1.7,z) for x in(-26,-19,-12,-4,0,4,11,18) for z in(-125,-131,-143,-149,-155,-161)]+[(-3,1.7,-168),(0,1.7,-112),(0,1.7,-118),(0,15.,-150.)]
def lumieres(g): pose_lumieres(g,.12);lampes_zone(g,geometrie.lum)
