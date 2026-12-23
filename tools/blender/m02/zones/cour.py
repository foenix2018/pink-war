from zones.facades import *
# Sas du Transit, avant-cour et façade de la tour du Directoire
CENTRE=(0,3.2,-74);DMAX=46;SALE=.95;MOUILLE=.88;EXPO=1.9;COUPE=1.
def embleme(k,m,p,n,r):
    """hexagone et bouclier du Directoire, en relief"""
    n=np.array(n,float);u=np.cross([0,1,0],n);v=np.array([0,1.,0]);p=np.array(p,float)+n*.05
    H=[p+u*r*np.cos(t)+v*r*np.sin(t) for t in np.arange(6)*np.pi/3+np.pi/6]
    for a,b in zip(H,H[1:]+H[:1]): k.cyl(m,tuple(a),tuple(b),r*.055,n=10)
    B=[p+v*r*.62,p+u*r*.36-v*r*.10,p-v*r*.62,p-u*r*.36-v*r*.10];k.tri(m,[[B[0],B[1],B[2]],[B[0],B[2],B[3]],[B[0],B[2],B[1]],[B[0],B[3],B[2]]])
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(74);LUM.clear()
    # ---- sas : couloir de béton, nervures métalliques, rails de porte, portique de contrôle
    k.boite('solp',-5,-.06,-65.3,4.6,.12,9.1,0)
    for x in(-7.28,-2.72): k.boite('betonm',x,2.05,-65.3,.32,4.1,8.6,0);k.boite('grisc',x+(.17 if x<-5 else -.17),.55,-65.3,.03,1.1,8.5,.004);k.boite('laquer',x+(.18 if x<-5 else -.18),1.16,-65.3,.02,.10,8.5,.004)
    k.boite('betonf',-5,4.16,-65.3,4.9,.28,8.6,0)
    for z in(-62.4,-64.3,-66.2,-68.1):
        for x in(-7.05,-2.95): k.boite('gris',x,2.0,z,.14,4.0,.24,.012)
        k.boite('gris',-5,3.96,z,4.2,.14,.24,.012);k.boite('tube',-5,3.88,z,2.4,.02,.08,.004);LUM.append(((-5,3.7,z),30,(.82,.92,1)))
    for i in range(3): k.chemin('galva',(-6.7+.0,3.7-.16*i,-61.3),(-6.7,3.7-.16*i,-69.4),.2,.05);[k.boite('gris',-6.80,3.684-.16*i,z,.44,.022,.05,.003) for z in(-62.4,-64.3,-66.2,-68.1)]
    image(k,'consigne2',(-7.09,2.0,-65.3),(1,0,0),1.0,1.4,d=.02);image(k,'recensl',(-2.91,2.0,-65.2),(-1,0,0),1.9,.9,d=.02)
    k.boite('jauneu',-5,.004,-61.75,4.1,.004,.22,0);k.boite('jauneu',-5,.004,-69.0,4.1,.004,.22,0)
    # ---- avant-cour : dallage de granit, caniveaux, murs à contreforts et lisse lumineuse
    k.boite('granit',-.45,-.06,-75.8,24.2,.12,12.8,0)
    for x in np.arange(-11.4,11.2,1.9): k.boite('noir',float(x),.0012,-75.8,.014,.002,12.6,0)
    for z in np.arange(-81.2,-69.8,1.9): k.boite('noir',-.45,.0012,float(z),23.2,.002,.014,0)
    for x in(-11.55,10.65): k.boite('fonte',x,.006,-75.8,.28,.012,12.3,0);[k.boite('noir',x,.013,float(z),.22,.002,.05,0) for z in np.arange(-81.7,-69.9,.14)]
    mur(k,'betonm',(-12.5,-69.66),(11.6,-69.66),0,7.9,.34,[(5.34,9.66,0,4.02)]);k.boite('betonf',-.45,8.0,-69.6,24.4,.2,.6,.02)
    for x in(-12.2,11.3):
        s=1 if x<0 else -1;k.boite('betonm',x,2.52,-75.8,.58,5.04,12.4,.01);k.boite('betonf',x,5.10,-75.8,.78,.16,12.5,.02)
        for z in np.arange(-80.8,-70.2,2.1): k.boite('betonf',x+s*.32,2.4,float(z),.14,4.8,.34,.02)
        k.boite('grisc',x+s*.31,3.36,-75.8,.06,.14,12.2,.01);k.boite('tube',x+s*.345,3.34,-75.8,.02,.05,12.0,.004)
        for z in np.arange(-80.4,-70.6,2.4): LUM.append(((x+s*.6,3.3,float(z)),22,(.80,.90,1)))
        for z in np.arange(-81.4,-69.8,.5): k.cyl('gris',(x,5.16,float(z)),(x-s*.16,5.62,float(z)),.012,n=5)
        for q in(5.3,5.45,5.6): k.cyl('gris',(x-s*(q-5.16)*.35,q,-82),(x-s*(q-5.16)*.35,q,-69.6),.006,n=4)
        image(k,'transitz',(x+s*.31,2.0,-73.45),(s,0,0),1.7,.76,alpha=True,d=.01)
    # façade du sas côté parvis : soubassement, pilastres, lisse lumineuse, portique à marquise, grilles, descentes, jardinières
    zf=-69.83;V=((-12.0,-7.62),(-2.38,11.05))
    for x0,x1 in V:
        k.boite('betonf',(x0+x1)/2,.24,zf-.05,x1-x0,.48,.12,.02);k.boite('betonf',(x0+x1)/2,4.86,zf-.05,x1-x0,.26,.14,.02);k.boite('grisc',(x0+x1)/2,3.36,zf-.06,x1-x0,.14,.06,.01);k.boite('tube',(x0+x1)/2,3.34,zf-.095,x1-x0-.2,.05,.02,.004)
        for x in np.arange(x0+1.2,x1-.5,2.4): LUM.append(((float(x),3.3,zf-.35),16,(.80,.90,1)))
    for x in(-11.7,-9.75,-1.9,.75,3.4,6.05,8.7,10.75): k.boite('betonf',x,3.9,zf-.09,.36,7.7,.20,.025);k.boite('gris',x,7.35,zf-.21,.24,.34,.05,.008)
    for x,w in((-10.7,1.45),(2.07,2.1),(4.72,2.1),(7.37,2.1)):
        k.boite('noir',x,6.05,zf-.012,w,1.5,.024,0);[k.boite('gris',x,5.38+i*.135,zf-.05,w,.09,.05,.006,rx=.5) for i in range(11)];[k.boite('grisc',x+e*(w/2+.03),6.05,zf-.05,.07,1.62,.10,.008) for e in(-1,1)];[k.boite('grisc',x,6.05+e*.78,zf-.05,w+.13,.07,.10,.008) for e in(-1,1)]
    k.boite('laque',-7.40,2.12,zf-.08,.44,4.24,.34,.03);k.boite('laque',-2.60,2.12,zf-.08,.44,4.24,.34,.03);k.boite('laque',-5,4.42,zf-.10,5.24,.72,.40,.03);[k.boite('neonx',x,2.1,zf-.262,.04,3.7,.02,.004) for x in(-7.30,-2.70)];LUM.append(((-7.2,2.1,zf-.7),20,COUL['neonx']));LUM.append(((-2.8,2.1,zf-.7),20,COUL['neonx']))
    neon(k,'neonb','TRANSIT',(-5,4.44,zf-.31),(0,0,-1),.38,.012,pose=.04);k.boite('fonte',-5,4.90,zf-.72,5.7,.12,1.5,.02);k.boite('tube',-5,4.83,zf-.95,4.2,.02,.12,.004);LUM.append(((-5,4.6,zf-1.0),90,(.90,.95,1)));[k.cyl('fonte',(x,6.7,zf-.02),(x,4.95,zf-1.3),.026,n=8) for x in(-7.4,-2.6)]
    embleme(k,'grisc',(-5,6.45,zf),(0,0,-1),.82);image(k,'transitz',(9.72,2.0,zf-.008),(0,0,-1),1.55,.70,alpha=True,d=.01);image(k,'transitz',(-10.72,2.0,zf-.008),(0,0,-1),1.55,.70,alpha=True,d=.01)
    for x in(-9.42,8.37): descente(k,x,zf,.12,7.7,(0,0,-1))
    k.coffret('gris','noir',.15,1.55,zf-.10,.62,.95,.22,(0,0,-1),['vVert','vRouge']);k.tuyau('galva',[(.02,2.02,zf-.10),(.02,4.6,zf-.10)],.022,8);k.tuyau('galva',[(.24,2.02,zf-.10),(.24,3.0,zf-.10),(1.9,3.0,zf-.10),(1.9,5.2,zf-.10)],.018,8,.06,3)
    for x in(2.07,4.72,7.37):
        k.boite('betonf',x,.30,zf-.42,2.06,.60,.62,.03,seg=2);k.boite('terre',x,.598,zf-.42,1.86,.02,.44,0);k.boite('laquer',x,.44,zf-.738,1.9,.05,.012,.002);[buisson(k,x+u,.80,zf-.42,.30,.62,rg,20) for u in(-.62,0,.62)]
    # socle de la tour : assises de granit, plinthe, tableaux d'affichage du Directoire
    zs=-81.74
    for x0,x1 in((-12.0,-3.9),(3.9,11.05)):
        k.boite('betonf',(x0+x1)/2,.26,zs+.05,x1-x0,.52,.12,.02);[k.boite('noir',(x0+x1)/2,y,zs+.0012,x1-x0,.016,.0024,0) for y in(1.55,2.6,3.65,4.7)];[k.boite('noir',float(x),2.85,zs+.0013,.016,4.7,.0026,0) for x in np.arange(x0+.9,x1,1.6)]
    for x,n in((-6.7,'recensl'),(6.7,'recensl')):
        k.boite('laque',x,2.05,zs+.06,2.3,1.35,.12,.02,seg=2);image(k,n,(x,2.05,zs+.122),(0,0,1),2.08,1.0,d=.004);k.boite('acier',x,2.80,zs+.20,1.9,.05,.18,.008);k.boite('tube',x,2.772,zs+.22,1.7,.01,.06,.002);LUM.append(((x,2.70,zs+.30),14,(.95,.95,1)))
    # projecteurs sur mât, drapeaux, marquage de contrôle
    for x in(-11.4,10.5):
        k.cyl('gris',(x,4.9,-70.2),(x,7.4,-70.2),.06,n=10);[k.boite('gris',x,y,-70.0,.08,.08,.42,.008) for y in(5.25,6.7)];k.boite('gris',x,7.3,-70.3,.9,.3,.34,.03);k.boite('froid',x,7.26,-70.49,.78,.2,.02,.004);LUM.append(((x,7.2,-70.7),420,(.84,.92,1),'d',(x*.35,0,-77.5)))
    for x in(-3.6,3.6): k.boite('ivoireu',x,.003,-76.5,.12,.004,9.4,0)
    for i in range(5): k.boite('ivoireu',0,.003,-73.4-i*1.5,2.0,.004,.10,0)
    for x,z,a,b in((-7.2,-73.6,2.0,1.0),(5.6,-75.2,2.4,1.1),(-1.0,-79.0,1.8,.8),(8.6,-79.6,1.4,.8),(-9.6,-79.2,1.3,.8)): flaque(k,x,z,a,b,rg,.004,float(rg.uniform(-.4,.4)))
    # ---- façade de la tour : socle de granit, ailettes, travées vitrées, bandeau rouge, retraits en gradins
    mur(k,'granit',(-14.2,-82.1),(14.2,-82.1),0,5.2,.72,[(11.2,17.2,0,4.13)]);k.boite('betonf',0,5.30,-82.0,28.6,.24,1.1,.02)
    for x in(-3.32,3.32): k.boite('laque',x,2.3,-81.62,.62,4.6,.34,.03);k.boite('neonx',x-np.sign(x)*.20,2.1,-81.44,.04,3.9,.02,.004);LUM.append(((x*.8,2.2,-81.0),34,COUL['neonx']))
    k.boite('laque',0,4.62,-81.60,7.3,.62,.40,.03);k.boite('fonte',0,5.05,-80.7,7.6,.14,2.2,.02);k.boite('tube',0,4.96,-80.4,6.0,.02,.14,.004);LUM.append(((0,4.7,-80.2),150,(.90,.95,1)));[k.cyl('fonte',(x,7.6,-81.7),(x,5.1,-79.8),.03,n=8) for x in(-3.5,3.5)]
    neon(k,'neonb','DIRECTOIRE',(0,4.63,-81.38),(0,0,1),.36,.012,pose=.04)
    for i,(w,h0,h1,d) in enumerate(((28.4,5.4,13.2,.0),(22.4,13.2,20.4,1.6),(16.6,20.4,30.0,3.2))):
        z=-82.3-d;b=max(h0,7.7);k.boite('betonm',0,(b+h1)/2,z-1.2,w,h1-b,2.4,0);b>h0 and k.boite('betonm',0,(h0+b)/2,z-.24,w,b-h0,.48,0);k.boite('betonf',0,h1+.12,z-1.1,w+.5,.32,3.0,.03);n=int(w/1.42)
        for j in range(n+1):
            x=-w/2+.35+(w-.7)*j/n;k.boite('betonf',x,(h0+h1)/2,z+.26,.30,h1-h0-.1,.56,.02)
            if j<n:
                xm=x+(w-.7)/n/2
                for y in np.arange(h0+1.1,h1-.8,1.9):
                    r=rg.random();k.boite('fenb' if r<.20 else 'fena' if r<.26 else 'vitre',xm,float(y),z+.03,(w-.7)/n-.34,1.35,.03,0);k.boite('gris',xm,float(y),z+.06,.04,1.35,.03,0);k.boite('gris',xm,float(y)-.7,z+.07,(w-.7)/n-.30,.05,.06,0)
        k.boite('laquer',0,h1-.32,z+.494,w,.18,.04,.004);k.boite('neonx',0,h1-.32,z+.522,w-.4,.04,.02,.004)
    LUM.append(((0,13.0,-80.6),120,COUL['neonx']));LUM.append(((-9,13.0,-80.8),70,COUL['neonx']));LUM.append(((9,13.0,-80.8),70,COUL['neonx']))
    k.cyl('laque',(0,9.6,-81.62),(0,9.6,-81.50),2.05,n=64);k.cyl('gris',(0,9.6,-81.63),(0,9.6,-81.485),2.055,n=64,bouts=False);[k.cyl('gris',(1.3*np.cos(a),9.6+1.3*np.sin(a),-82.17),(1.3*np.cos(a),9.6+1.3*np.sin(a),-81.60),.045,n=10) for a in np.arange(.785,6.3,1.571)]
    embleme(k,'neonx',(0,9.6,-81.46),(0,0,1),1.75);LUM.append(((0,9.6,-80.2),150,COUL['neonx']))
    for x in(-8.6,8.6): banderole(k,0,0,0,.01,.01,'dirban',1) if 0 else None;k.boite('bord',x,8.6,-81.36,1.9,6.0,.03,.004);k.cyl('gris',(x-1.05,11.64,-81.32),(x+1.05,11.64,-81.32),.035,n=8);k.cyl('gris',(x-1.05,5.62,-81.32),(x+1.05,5.62,-81.32),.03,n=8);[k.cyl('gris',(x+u,y,-81.84),(x+u,y,-81.30),.028,n=8) for u in(-.98,.98) for y in(5.62,11.64)];image(k,'dirban',(x,8.7,-81.33),(0,0,1),1.75,4.9,alpha=True,d=.01)
    for x in(-5.4,5.4): k.boite('gris',x,5.62,-81.2,.6,.3,.4,.03);k.boite('gris',x,5.50,-81.55,.09,.07,.62,.01);k.boite('froid',x,5.80,-81.2,.5,.02,.3,.004);LUM.append(((x,6.0,-81.0),160,(1,.95,.90),'d',(x*1.5,11,-81.8)))
    for e,n_ in((-1,'porteG'),(1,'porteD')): vantail(k,n_,(e*1.505,0,-82.1),3.0,4.12,'x',.20,'laque',cotes=(-1,1))
    geometrie.lum=list(LUM);return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.06,-52,28,.12,18,0);k.boite('granit',0,-.06,-88,28,.12,11,0);k.boite('betonm',0,6,-95,28,12,.4,0);return fin(k)
def observateurs(): return [(x,y,z) for x in(-10.5,-6,-2,2,6,10) for y in(.5,1.7,3.0) for z in(-71,-74,-77,-80.4)]+[(-5,y,z) for y in(.6,1.7) for z in(-61.8,-63.5,-65.5,-67.5,-69.3)]+[(-6,1.7,-55),(0,1.7,-55),(-7.4,8,-33),(0,1.7,-86),(-3,13.7,-20)]
def lumieres(g):
    g['nuit'](.14,(.36,.33,.62));lampes(g,1.4)
    for q in geometrie.lum:
        p,w,c=q[:3]
        if len(q)>3 and q[3]=='d': g['projecteur'](p,q[4],w*7,c,70,.15,.6)
        elif len(q)>3: g['projecteur'](p,(p[0],0,p[2]),w*9,c,128,.12,.75)
        else: lampe(g,p,w,c,.2)
