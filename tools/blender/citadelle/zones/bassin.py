# 05 · Bassin de refroidissement : citerne sous dalle, quatre déversoirs, deux turbines, passerelles au ras de l'eau.
from zones.citadelle import *
CENTRE=(13,-.8,-268);DMAX=52;SALE=1.25;EXPO=4.6;MOUILLE=.8;POSE=0;KVU=2;COUPE=1.2;PLAN=(.06,.9)
Y=-3.07;W=-7.65;F=-14.6;X0,X1,Z0,Z1=-19.4,39.4,-306.5,-247.45;TO=13.4
RAILS=[((8.65,-245.6),(8.65,-251.9)),((8.65,-256.45),(8.65,-268.72)),((16.34,-245.6),(16.34,-261.95)),((8.65,-268.94),(23.70,-268.94)),((16.34,-262.0),(31.48,-262.0)),((-1.18,-251.79),(8.64,-251.79)),((-1.18,-256.50),(8.64,-256.50)),((-1.18,-251.79),(-1.18,-256.50)),((31.45,-262.0),(31.45,-304.4)),((23.72,-268.65),(23.72,-304.4))]
SP=((-13.5,-259.6,5.2,2.70),(-15.25,-274.3,6.25,3.20),(-14.75,-288.9,6.75,4.28),(-3.9,-303.6,8.55,6.22))
TU=((35.8,-6.45,-279.5,4.7),(8.25,-6.93,-294.1,3.2))
RIBS=(-249.6,-258.6,-271.9,-282.2,-292.5,-302.8)
def colonne(k,x,z,y1,l=1.5):
    k.boite('beton',x,(F+y1)/2,z,l,y1-F,l,.12,2);k.boite('ferc',x,W+1.1,z,l+.10,1.5,l+.10,.03);[k.boite('rouillef',x,W+h,z,l+.16,.12,l+.16,.02) for h in(.42,1.78)];k.boite('betonc',x,y1-.5,z,l+.8,1.0,l+.8,.25,2)
    for h in np.arange(-3.,y1-2,2.6): k.boite('betonf',x,h,z,l+.012,.05,l+.012,0)
def geometrie():
    k=K();rg=np.random.default_rng(1905);k.mob=[]
    # ------- cuve : murs, banquette nord, dalle à lumières
    k.boite('betonf',(X0+X1)/2,F-.1,(Z0+Z1)/2,X1-X0,.2,Z1-Z0,0);k.boite('betonf',(X0+X1)/2,(F-6.85)/2,-249.1,X1-X0,-6.85-F,3.5,.05);k.boite('dalle',(X0+X1)/2,-6.83,-249.1,X1-X0,.05,3.56,.01)
    mur(k,'beton','x',X0-.8,.8,Z0,Z1,F,TO,col=False);mur(k,'beton','x',X1,.8,Z0,Z1,F,TO,col=False)
    PX0,PX1,PH=21.7,33.6,Y+6.2
    mur(k,'beton','z',Z0-.8,.8,X0-.8,X1+.8,F,TO,[(PX0,PX1,Y-.4,PH)],col=False)
    mur(k,'beton','z',Z1,.2,X0-.8,X1+.8,F,TO,[(7.0,18.,Y-.35,Y+6.2)],col=False)
    for s,x in((-1,X0),(1,X1)):
        for z in np.arange(Z0+2.5,Z1,5.14):
            k.boite('betonc',x-s*.35,(F+TO)/2,z,.9,TO-F,1.0,.06);k.cyl('rouillef' if rg.random()<.4 else 'gris',(x-s*.95,-11,z+1.1),(x-s*.95,8.6,z+1.1),.17,n=14);[k.boite('ferc',x-s*.75,h,z+1.1,.6,.10,.46,.01) for h in(-5,-1,3,7)]
        k.boite('betonc',x-s*.5,-4.6,(Z0+Z1)/2,1.3,.45,Z1-Z0,.06);garde_corps(k,[(x-s*1.05,-4.38,Z0+.4),(x-s*1.05,-4.38,Z1-3.8)],pas=2.6,col=False,mat='galva')
        k.boite('jauneu',x-s*.02,W+.9,(Z0+Z1)/2,.04,.16,Z1-Z0,0)
        k.boite('verts',x-s*.03,W+1.7,(Z0+Z1)/2,.03,.05,Z1-Z0-2,0) if s<0 else None
    for x in np.arange(X0+3,X1,5.4):
        if not PX0-1<x<PX1+1 and not -9<x<1.2: k.boite('betonc',x,(F+TO)/2,Z0+.35,1.0,TO-F,.9,.06)
    # dalle : caissons, trois fentes de lumière
    SL=[(-13.,-8.),(6.,11.),(26.5,31.5)]
    for a,b in((X0,-13.),(-8.,6.),(11.,26.5),(31.5,X1)): k.boite('beton',(a+b)/2,TO+.4,(Z0+Z1)/2,b-a,.8,Z1-Z0,0)
    for a,b in SL:
        for z in np.arange(Z0+.6,Z1,1.7): k.boite('ferc',(a+b)/2,TO+.35,z,b-a,.34,.08,.004)
        [k.boite('betonc',x,TO+.2,(Z0+Z1)/2,.4,1.3,Z1-Z0,.04) for x in(a,b)];k.boite('tole',(a+b)/2,TO+4.4,(Z0+Z1)/2,b-a+1.6,.12,Z1-Z0,0)
    for z in RIBS:
        k.boite('betonc',(X0+X1)/2,TO-.95,z,X1-X0,1.9,1.1,.08)
        for x in(-4.6,20.1):
            colonne(k,x,z,TO-1.9)
            for s in(-1,1): k.profil('betonc',[(-.5,-.45),(.5,-.45),(.5,.45),(-.5,.45)],(x+s*.6,TO-4.4,z),(x+s*3.8,TO-1.6,z))
    # ------- portail des galeries et façade de la forge
    for x in(PX0,PX1): k.boite('ferc',x,Y+3.,Z0-.35,.6,6.6,1.5,.04);k.boite('jauneu',x+(.31 if x<27 else -.31),Y+1.2,Z0-.35,.02,2.4,1.3,.004)
    k.boite('ferc',27.6,PH+.35,Z0-.35,13.,.8,1.5,.05);k.boite('ordre',27.6,PH+.4,Z0+.42,6.4,.42,.02,.004);k.boite('roses',27.6,PH+.84,Z0+.42,11.,.05,.05,.006)
    k.boite('dalle',27.6,Y-.23,-306.8,12.7,.38,4.6,.01);[k.boite('beton',x,(F+PH)/2,-305.3,.7,PH-F,2.4,.05) for x in(21.35,33.95)];k.boite('beton',27.6,(F+Y-.4)/2,-305.6,12.,Y-.4-F,1.9,.05)
    k.boite('ferc',12.5,Y+6.6,Z1+.1-.35,12.0,.7,.6,.04);[k.boite('ferc',x,Y+3.,Z1-.2,.6,6.8,.6,.04) for x in(7.,18.)];k.boite('roses',12.5,Y+7.05,Z1-.52,10.,.05,.05,.006);k.boite('ordre',12.5,Y+6.6,Z1-.57,6.4,.4,.02,.004)
    # ------- passerelles
    tablier(k,8.6,16.4,-269.0,-245.8,Y,rg);tablier(k,16.4,31.52,-268.25,-261.95,Y,rg);tablier(k,23.68,31.52,-304.5,-268.25,Y,rg);tablier(k,-1.25,8.6,-256.53,-251.77,Y,rg)
    for z in(-253.,-260.5,-267.6): pilecroix(k,9.4,15.6,z,F,Y-.45)
    for z in(-264.,-272.,-280.,-287.,-295.,-302.): pilecroix(k,24.5,30.7,z,F,Y-.45)
    pilecroix(k,-.4,3.4,-254.1,F,Y-.45)
    for a,b in RAILS: garde_corps(k,[(a[0],Y,a[1]),(b[0],Y,b[1])],1.12,mat='galva',pas=1.9)
    for x0,z0,x1,z1 in((9.0,-246.4,9.0,-251.),(16.0,-246.4,16.0,-261.),(24.1,-269.6,24.1,-303.8),(31.1,-262.8,31.1,-303.8)): k.boite('jauneu',(x0+x1)/2,Y+.004,(z0+z1)/2,.12,.007,abs(z1-z0),0)
    bandes(k,24.,31.2,-291.6,-291.1,Y+.006);bandes(k,24.,31.2,-287.4,-286.9,Y+.006);bandes(k,8.9,16.1,-246.5,-246.05,Y+.006)
    # ------- déversoirs : goulottes de béton et d'acier, vannes murales
    for i,(x,z,w,t) in enumerate(SP):
        if i<3:
            a=X0;L=x-a;k.boite('betonc',a+L/2-.2,t-1.1,z,L+.4,.7,w+1.5,.10);[k.boite('betonc',a+L/2-.2,t-.05,z+s*(w/2+.45),L+.4,1.8,.6,.08) for s in(-1,1)];k.boite('ferc',x-.05,t-.72,z,.5,.10,w+.3,.02);k.boite('rouillef',x+.12,t-1.05,z,.14,.8,w+.9,.03)
            k.boite('ferc',a+.5,t+1.7,z,.6,3.2,w+1.9,.06);k.boite('ombre',a+.82,t+.55,z,.03,1.5,w-.2,0);k.boite('toler',a+.95,t+2.1,z,.16,1.9,w-.1,.03);[k.boite('ferc',a+1.05,t+2.1,z+u,.12,1.8,.16,.01) for u in np.linspace(-w*.42,w*.42,5)];[k.cyl('acier',(a+1.0,t+3.,z+u),(a+1.0,t+5.2,z+u),.07,n=10) for u in(-w*.3,w*.3)];k.boite('jaune',a+.95,t+5.3,z,.7,.6,w*.75,.05)
            for u in(-w*.32,w*.32): k.profil('betonc',[(-.3,-.35),(.3,-.35),(.3,.35),(-.3,.35)],(a+.2,t-4.4,z+u),(x-1.0,t-1.4,z+u))
        else:
            a=Z0;k.boite('betonc',x,t-1.1,(a+z)/2,w+1.5,.7,z-a+.2,.10);[k.boite('betonc',x+s*(w/2+.45),t-.05,(a+z)/2,.6,1.8,z-a+.2,.08) for s in(-1,1)];k.boite('rouillef',x,t-1.05,z+.12,w+.9,.8,.14,.03);k.boite('ferc',x,t+1.7,a+.4,w+1.9,3.2,.6,.06);k.boite('ombre',x,t+.55,a+.72,w-.2,1.5,.03,0);k.boite('toler',x,t+2.1,a+.85,w-.1,1.9,.16,.03);[k.boite('ferc',x+u,t+2.1,a+.95,.16,1.8,.12,.01) for u in np.linspace(-w*.42,w*.42,6)];k.boite('jaune',x,t+4.6,a+.85,w*.75,.6,.7,.05)
            for u in(-w*.32,0,w*.32): k.profil('betonc',[(-.3,-.35),(.3,-.35),(.3,.35),(-.3,.35)],(x+u,t-5.,a+.2),(x+u,t-1.4,z-.7))
    # ------- turbines : volutes boulonnées, conduites forcées
    for j,(x,y,z,r) in enumerate(TU):
        k.cyl('ferc',(x,y,z-2.6),(x,y,z-2.4),r*1.02,n=56);n=56;T=[]
        for (za,ra),(zb,rb),m,inv in(((z-2.5,r*1.10),(z+.30,r*1.04),'vert',0),((z-2.4,r*.90),(z+.62,r*.93),'fonte',1)):
            if inv:
                for i in range(n):
                    a,b=i*2*math.pi/n,(i+1)*2*math.pi/n;p=[(x+ra*math.cos(a),y+ra*math.sin(a),za),(x+ra*math.cos(b),y+ra*math.sin(b),za),(x+rb*math.cos(b),y+rb*math.sin(b),zb),(x+rb*math.cos(a),y+rb*math.sin(a),zb)];T+=[[p[0],p[2],p[1]],[p[0],p[3],p[2]]]
                k.tri(m,T,lisse_n(np.array(T,'f4'),40))
            else: k.cyl(m,(x,y,za),(x,y,zb),ra,rb,n=n,bouts=False)
        T=[]
        for i in range(n):
            a,b=i*2*math.pi/n,(i+1)*2*math.pi/n;p=[(x+q*math.cos(w),y+q*math.sin(w),z+.62) for q,w in((r*.93,a),(r*1.16,a),(r*1.16,b),(r*.93,b))];T+=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]]
        k.tri('grisc',T);k.cyl('grisc',(x,y,z+.28),(x,y,z+.62),r*1.16,n=n,bouts=False)
        for a in np.arange(28)*2*math.pi/28: k.cyl('acier',(x+r*1.08*math.cos(a),y+r*1.08*math.sin(a),z+.60),(x+r*1.08*math.cos(a),y+r*1.08*math.sin(a),z+.72),.075,n=6)
        for a in np.arange(12)*math.pi/6+.13: k.profil('vertc',[(-.06,-.22),(.06,-.22),(.06,.22),(-.06,.22)],(x+r*1.12*math.cos(a),y+r*1.12*math.sin(a),z-2.4),(x+r*1.10*math.cos(a),y+r*1.10*math.sin(a),z+.28),haut=(math.cos(a),math.sin(a),0))
        k.cyl('ombre',(x,y,z-2.2),(x,y,z-2.15),r*.92,n=n)
        for s in(-1,1): k.boite('betonc',x+s*r*.86,(F+y-r*.45)/2,z-1.1,r*.42,y-r*.45-F,2.6,.10)
        k.boite('betonc',x,(F+y-r*1.02)/2,z-1.1,r*2.1,y-r*1.02-F,3.,.10)
        P=[(x,y+r*.9,z-1.4),(x,y+r*1.9,z-1.4),(x,9.2,z-1.4),(X1-.2 if j==0 else x,9.2,z-1.4 if j==0 else Z0+.2)] if j==0 else [(x,y+r*.9,z-1.4),(x,8.4,z-1.4),(x,8.4,Z0+.1)]
        conduite(k,P,r*.27,'vert',3.2,n=26,acc='grisc')
        k.boite('jaune',x-r*.55,y+r*1.18,z-.9,1.3,.9,1.5,.06);echelle(k,x-r*.55,z+.05,y+r*1.05,y+r*1.05+2.2,cage=False)
    # grande conduite d'alimentation, en travers de la citerne
    conduite(k,[(X0+.3,7.2,-252.2),(4.2,7.2,-252.2),(4.2,7.2,-259.8),(X0+.3,7.2,-265.4)],.74,'toler',3.2,n=26,acc='rouillef');[k.cyl('fer',(x,8.0,-252.2),(x,TO,-252.2),.04,n=8,bouts=False) for x in(-15,-9,-3,2.6)]
    for x,r,m in((33.4,.34,'gris'),(34.3,.22,'rouille'),(34.9,.16,'galva')): conduite(k,[(x,6.4,Z0+.2),(x,6.4,Z1-.2)],r,m,4.,n=16)
    k.chemin('galva',(22.6,Y-.75,-270),(22.6,Y-.75,Z0+.4),.5,.08,[('cable',.03),('noir',.024),('cable',.02)])
    # ------- herse : cadre fixe, treuils ; le panneau est une pièce mobile
    gx,gz=27.6,-289.25;top=Y+8.36
    for s in(-1,1):
        x=gx+s*3.865;k.boite('ferc',x,(Y+top)/2,gz,.54,top-Y,.74,.03);k.boite('betonc',x,Y+.2,gz,.72,.44,.94,.04);[k.boite('acier',x-s*.20,(Y+top)/2,gz+t*.30,.10,top-Y-.2,.05,.006) for t in(-1,1)];[k.boite('jauneu' if i%2 else 'noir',x,Y+.55+i*.3,gz+t*.376,.50,.29,.01,0) for i in range(6) for t in(-1,1)]
        for h in(3.1,5.2,7.4): k.boite('fer',x,Y+h,gz,.64,.16,.86,.02);rivets(k,'acier',[(x+u,Y+h,gz+.44) for u in(-.22,0,.22)],(0,0,1),.03)
        k.boite('ambre',x,Y+2.6,gz+.42,.18,.26,.10,.03);k.boite('ambre',x,Y+2.6,gz-.42,.18,.26,.10,.03)
    k.boite('ferc',gx,top,gz,8.5,.62,1.2,.05);k.boite('fer',gx,top+.5,gz,8.1,.4,.8,.03)
    for u in(-2.086,2.086): k.boite('jaune',gx+u,top+.75,gz,1.5,.8,1.,.06);k.cyl('acier',(gx+u-.5,top-.02,gz+.12),(gx+u+.5,top-.02,gz+.12),.30,n=24)
    piece(k,('toler','ferc','fer','acier','jauneu','noir','ordre','ambre'),'herse');q=lambda m:m+'@herse'
    k.boite(q('toler'),gx,Y+1.8,gz,7.36,3.56,.34,.02);[k.boite(q('ferc'),gx,Y+h,gz+t*.22,7.3,.22,.14,.02) for h in(.16,1.22,2.36,3.44) for t in(-1,1)];[k.boite(q('ferc'),gx+u,Y+1.8,gz+t*.21,.20,3.5,.12,.02) for u in(-3.5,-1.75,0,1.75,3.5) for t in(-1,1)]
    for t in(-1,1): k.boite(q('ordre'),gx,Y+1.8,gz+t*.285,1.9,.7,.02,.004);[k.boite(q('jauneu' if i%2 else 'noir'),gx-3.4+i*.34,Y+.16,gz+t*.295,.33,.18,.008,0) for i in range(21)];rivets(k,q('acier'),[(gx+u,Y+h,gz+t*.29) for u in np.arange(-3.3,3.4,.55) for h in(1.22,2.36)],(0,0,t),.028)
    for u in(-2.086,2.086): k.boite(q('fer'),gx+u,Y+3.62,gz+.12,.34,.24,.4,.03)
    # ------- vanne P-05 : volant et écran animés par le jeu
    x,z=15.8,-258.8;k.boite('fer',x+.02,Y+.05,z,.82,.10,.84,.02);k.boite('gris',x+.05,Y+.42,z,.62,.66,.66,.04,2);conduite(k,[(x-.10,Y+.79,z),(x+1.33,Y+.79,z),(x+1.33,W-1,z)],.24,'vert',.8,n=26,acc='grisc');k.cyl('vertc',(x-.14,Y+.79,z),(x+.34,Y+.79,z),.33,n=28);[k.cyl('acier',(x-.17,Y+.79+.28*math.cos(a),z+.28*math.sin(a)),(x-.12,Y+.79+.28*math.cos(a),z+.28*math.sin(a)),.026,n=6) for a in np.arange(8)*.785]
    k.cyl('acier',(x-.55,Y+.79,z),(x-.14,Y+.79,z),.035,n=12);k.boite('fer',x+.07,Y+1.2,z+.10,.10,.5,.12,.01);k.boite('gris',x+.02,Y+1.47,z+.10,.28,.56,.80,.03,2);k.boite('noir',x-.125,Y+1.47,z+.10,.02,.48,.72,.006);k.boite('gris',x-.12,Y+1.78,z+.10,.40,.035,.86,.01)
    pupitre(k,dict(x=29.75,z=-301.2,yaw=-math.pi/2),'gris','ordre',Y)
    # ------- débris, matériel
    for i in range(26):
        x,z=rg.uniform(X0+2,X1-2),rg.uniform(Z0+2,Z1-5)
        if 7.5<x<17.5 and z>-270 or 22.5<x<32.6 or -2.4<x<9 and z>-257.6 or min(abs(x-t[0])+abs(z-t[2])-t[3]*1.6 for t in TU)<0: continue
        s=rg.uniform(.5,1.5);k.boite(('betonf','rouillef','fonte')[i%3],x,W-.12*s,z,s*1.8,s*.5,s*1.2,.10,2,ry=rg.uniform(0,3),rx=rg.uniform(-.3,.3),rz=rg.uniform(-.3,.3))
    caissep(k,-.2,-252.7,1.1,.8,.8,.1,'vert',y=Y,col=False);[fut(k,a,Y,b,m,col=False) for a,b,m in((.7,-252.4,'bleu'),(-.6,-255.9,'rouille'))]
    armoire(k,30.95,-265.,-math.pi/2,1.6,1.9,.5,'gris',Y);armoire(k,30.95,-297.5,-math.pi/2,1.6,1.9,.5,'vert',Y)
    # ------- lampes : appliques au ras des passerelles, projecteurs froids sur les chutes
    for x,z,n in((16.0,-250.,(-1,0,0)),(9.,-262.,(1,0,0)),(31.1,-273.,(-1,0,0)),(24.1,-282.,(1,0,0)),(31.1,-295.,(-1,0,0))): k.lum.append(('spot',(x,Y+3.4,z),(x+n[0]*3,Y,z),150,(.80,.90,1.),120,False));k.cyl('ferc',(x,Y,z),(x,Y+3.4,z),.05,n=10);k.boite('ferc',x+n[0]*.25,Y+3.45,z,.7,.08,.16,.02);k.boite('froid',x+n[0]*.3,Y+3.40,z,.5,.02,.10,.004)
    for (x,z,w,t) in SP[:3]: projo(k,(X0+1.4,t+6.2,z),(x+1,W,z),700,(.72,.88,1.),'froid',70)
    projo(k,(-3.9,12.,-298.),(-3.9,0,-303.5),700,(.72,.88,1.),'froid',70)
    for x,z in((27.6,-292.),(27.6,-286.5)): k.lum.append(('spot',(x,Y+6.6,z),(x,Y,z),140,(1.,.72,.42),110,False))
    for x in(PX0+.4,PX1-.4): applique(k,x,Y+4.6,Z0+.42,(0,0,1),'rouges',.12);k.lum.append(('spot',(x,Y+4.6,Z0+.9),(x,Y,Z0+4),60,(1,.30,.24),120,False))
    projo(k,(17.4,2.6,-257.2),(15.2,Y+.8,-258.8),70,(1,.86,.68),'chaud',44)
    for s,x in((-1,X0+.6),(1,X1-.6)):
        for z in(-256,-268,-280,-292): applique(k,x,-2.6,z,(-s,0,0),'roses' if s<0 else 'froid',.14);k.lum.append(('spot',(x-s*.5,-2.6,z),(x-s*6,W,z),120,(1,.36,.62) if s<0 else (.7,.85,1.),130,False))
    return fin(k,'bassin')
def contexte():
    k=K();k.quad('ombre',(X0,W,Z1),(X1,W,Z1),(X1,W,Z0),(X0,W,Z0));return k.fin()
def observateurs(): return [(x,y,z) for x,z in((12.5,-243),(12.5,-248),(10,-254),(15,-255),(2,-254),(12.5,-262),(10,-267),(20,-265),(29.5,-264),(25.5,-272),(29.5,-279),(27.6,-285),(25,-293),(30,-298),(27.6,-303)) for y in(Y+1.7,Y+.5,Y+3.)]
def lumieres(g):
    g['nuit'](.10,(.45,.55,.80));allume(g,'bassin')
    for x,c in((-10.5,(.66,.74,1.)),(8.5,(.62,.72,1.)),(29.,(.95,.55,.85))):
        for z in(-256,-277,-297): g['surface']((x,TO+3.9,z),(x,0,z),2600,c,4.6,17)
