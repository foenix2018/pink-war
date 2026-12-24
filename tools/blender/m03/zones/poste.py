from zones.n3 import *
# Poste de transformation sous la route haute : deux transformateurs, jeux de barres, coffret de coupure, clôture.
CENTRE=(-20.,2.6,-71.2);DMAX=30;SALE=1.2;MOUILLE=1.;EXPO=4.6;COUPE=1.1;POSE=0
X0,X1,Z0,Z1=-28.9,-11.4,-76.7,-65.7
def geometrie():
    k=debut();rg=np.random.default_rng(360);y=TR
    k.mat('ceram','7a3f2c','laque',.25);k.boite('dalle',(X0+X1)/2,y-.06,(Z0+Z1)/2,X1-X0,.12,Z1-Z0,0);[k.boite('joint',float(x),y+.0012,-71.2,.014,.002,11.,0) for x in np.arange(-26.2,-12,2.9)]
    # bacs à gravier de rétention sous les transformateurs, caniveau à câbles
    for a,b,c,d in((-20.6,-16.3,-68.6,-65.95),(-22.0,-17.1,-75.7,-72.3)):
        k.boite('noir',(a+b)/2,y+.004,(c+d)/2,b-a,.004,d-c,0);[k.boite('betons',(a+b)/2,y+.07,e,b-a+.2,.14,.12,.01) for e in(c,d)];[k.boite('betons',e,y+.07,(c+d)/2,.12,.14,d-c,.01) for e in(a,b)]
        for i in range(230): r=float(rg.uniform(.03,.07));k.boite(str(rg.choice(['gris','betons','betonm'])),float(rg.uniform(a+.1,b-.1)),y+.02,float(rg.uniform(c+.1,d-.1)),r*1.4,r,r*1.2,.01,ry=float(rg.uniform(0,3)),rx=float(rg.uniform(-.4,.4)))
    for i in range(24): k.boite('larm',-23.6+i*.50,y+.006,-71.55,.47,.012,.52,.002)
    transfo(k,-18.44,-66.9,2.0,.95,'p-t01',1,rg);transfo(k,-19.54,-74.0,2.4,1.25,'p-t02',-1,rg)
    portique(k,rg);armoire(k);cloture(k,rg);murs(k,rg)
    for x,z in((-13.1,-72.0),(-24.6,-67.4)):
        k.boite('betons',x,y+.12,z,.4,.24,.4,.02);k.cyl('gris',(x,y+.2,z),(x,4.6,z),.06,.045,n=12);e=.42 if x<-20 else -.42;k.boite('noir',x+e,4.66,z,.90,.12,.26,.03);k.boite('tubec',x+e,4.594,z,.7,.012,.18,0);LUM.append(((x+e,4.42,z),190,(1,.72,.40)))
    for x in(-15.2,-21.6): k.boite('gris',x,8.72,-70.9,.24,.10,1.7,.01);k.boite('tubec',x,8.66,-70.9,.14,.03,1.5,0);LUM.append(((x,8.5,-70.9),260,(.80,.90,1)))
    for i in range(12): k.boite('papier',float(rg.uniform(-27,-12)),y+.004,float(rg.uniform(-72.2,-69)),.2,.003,.28,0,ry=float(rg.uniform(0,3)))
    geometrie.lum=list(LUM);return fin(k)
def transfo(k,x,z,h,p,img,s,rg):
    """cuve ondulée, radiateurs à ailettes, traversées, conservateur, vanne, plaque"""
    y=TR+.10;w=2.5 if h<2.2 else 3.0;d=1.35 if h<2.2 else 1.5
    [k.ipe('charp',(x-w/2-.1,y+.10,z+e*.45),(x+w/2+.1,y+.10,z+e*.45),.18,.14,.012) for e in(-1,1)];b=y+.20;H=h-.45
    k.boite('vertl',x,b+H/2,z,w,H,d,.03,3);k.boite('vertl',x,b+H+.03,z,w+.16,.07,d+.16,.012);[k.cyl('acier',(x-w/2+i*w/7,b+H+.06,z+e*(d/2+.045)),(x-w/2+i*w/7,b+H+.09,z+e*(d/2+.045)),.018,n=6) for i in range(8) for e in(-1,1)]
    for e in(-1,1):
        [k.boite('vertl',x-w/2+.22+i*(w-.44)/13,b+H*.48,z+e*(d/2+.13),.028,H*.78,.26,.004) for i in range(14)];[k.cyl('vertl',(x-w/2+.14,b+H*q,z+e*(d/2+.13)),(x+w/2-.14,b+H*q,z+e*(d/2+.13)),.045,n=12) for q in(.12,.84)]
    t=b+H+.06
    for i,u in enumerate((-.32,0,.32)):
        X=x+u*w;[k.cyl('ceram',(X,t+.06+j*.085,z-s*.18),(X,t+.10+j*.085,z-s*.18),.115-.006*j,.075-.004*j,n=22) for j in range(8)];k.cyl('ceram',(X,t,z-s*.18),(X,t+.76,z-s*.18),.05,n=14);k.cyl('laiton',(X,t+.76,z-s*.18),(X,t+.90,z-s*.18),.022,n=10)
        [k.cyl('ceram',(X*.0+x+u*w*.8,t+.03+j*.06,z+s*.32),(x+u*w*.8,t+.06+j*.06,z+s*.32),.07,.05,n=16) for j in range(4)];k.cyl('laiton',(x+u*w*.8,t+.2,z+s*.32),(x+u*w*.8,t+.32,z+s*.32),.018,n=8)
    k.cyl('vertl',(x-w*.36,t+.62,z+s*.62),(x+w*.30,t+.62,z+s*.62),.21,n=26,ch=.03);[k.boite('charp',x+u*w,t+.24,z+s*.62,.06,.50,.10,.006) for u in(-.28,.22)];k.tuyau('vertl',[(x+.1,t+.42,z+s*.60),(x+.1,t+.25,z+s*.46),(x+.1,t,z+s*.40)],.03,10);k.cyl('verres',(x+w*.30,t+.62,z+s*.62),(x+w*.31,t+.62,z+s*.62),.09,n=18)
    k.boite('gris',x+w/2+.10,b+H*.5,z,.20,.60,.46,.02);k.boite('noir',x+w/2+.205,b+H*.62,z,.008,.20,.30,.002);k.cyl('acier',(x+w/2+.21,b+H*.40,z),(x+w/2+.25,b+H*.40,z),.03,n=10);image(k,img,(x+w/2+.215,b+H*.83,z-.0),(1,0,0),.42,.17,d=.006,alpha=True) if 0 else image(k,img,(x+w/2+.012,b+H*.86,z),(1,0,0),.62,.22,d=.006,alpha=True);image(k,'danger',(x+w/2+.012,b+H*.30,z+.48),(1,0,0),.26,.26,d=.006,alpha=True)
    k.cyl('rouille',(x-w/2-.02,b+.16,z),(x-w/2-.16,b+.16,z),.04,n=10);k.cyl('rouge',(x-w/2-.16,b+.16,z),(x-w/2-.18,b+.16,z),.08,n=16)
    transfo.t=getattr(transfo,'t',[])+[(x,t+.90,z-s*.18,w)]
def portique(k,rg):
    """jeux de barres : portiques treillis, isolateurs suspendus, conducteurs"""
    for x in(-23.9,-15.9):
        for z in(-71.9 if x>-20 else -72.35,-69.4):
            [k.boite('charp',x+a*.16,3.2,z+b*.16,.05,6.2,.05,.003) for a in(-1,1) for b in(-1,1)]
            for i in range(10): h=.4+i*.60;[k.cyl('charp',(x-.16,h,z+b*.16),(x+.16,h+.60,z+b*.16),.012,n=5) for b in(-1,1)];[k.cyl('charp',(x+a*.16,h+.6,z-.16),(x+a*.16,h,z+.16),.012,n=5) for a in(-1,1)]
            k.boite('betons',x,TR+.12,z,.62,.24,.62,.03)
        k.boite('charp',x,6.36,-70.8,.30,.24,3.4,.01)
    for i,z in enumerate((-71.8,-70.8,-69.8)):
        for x in(-23.9,-15.9): [k.cyl('ceram',(x,6.18-j*.10,z),(x,6.13-j*.10,z),.09,.05,n=16) for j in range(5)];k.cyl('laiton',(x,5.68,z),(x,5.60,z),.03,n=8)
        k.cyl('laiton',(-24.6,5.60,z),(-15.2,5.60,z),.030,n=10)
        for (x,h,zz,w) in transfo.t: X=x+(i-1)*.32*w;k.tuyau('noir',[(X,h,zz),(X,h+.5,zz+(z-zz)*.35),(X,5.58,z)],.016,6,.3)
def armoire(k):
    """coffret de coupure (−22,25 ; −71,79), tourné vers +x"""
    y=TR;x,z=-23.42,-71.79
    k.boite('betons',x,y+.10,z,.66,.20,1.7,.02);k.boite('vertl',x,y+1.14,z,.52,1.90,1.60,.02);k.boite('vertl',x,y+2.12,z,.66,.07,1.76,.012);[k.boite('noir',x+.262,y+1.14,z+e,.006,1.74,.012,0) for e in(0,)]
    k.boite('gris',x+.285,y+1.42,z+.24,.05,.62,.34,.01);k.boite('noir',x+.31,y+1.42,z+.24,.012,.50,.24,.002);k.boite('rouge',x+.345,y+1.50,z+.24,.06,.24,.05,.01);k.cyl('ambre',(x+.31,y+1.86,z+.24),(x+.33,y+1.86,z+.24),.024,n=12);k.cyl('ledr',(x+.31,y+1.86,z+.14),(x+.33,y+1.86,z+.14),.016,n=12);k.boite('ecranb',x+.268,y+1.56,z-.38,.006,.20,.34,0);[k.boite('noir',x+.266,y+.42+i*.07,z-.4,.006,.03,.5,0) for i in range(5)];image(k,'danger',(x+.268,y+1.06,z-.38),(1,0,0),.28,.28,d=.004,alpha=True)
    LUM.append(((x+.8,y+1.8,z),9,(1,.62,.28)));[k.tuyau('noir',[(x-.1,y+.2,z+a),(x-.1,y+.02,z+a),(x+1.4,y+.02,z+a*.4)],.03,8,.1) for a in(-.5,0,.5)]
def cloture(k,rg):
    y=TR
    for z0,z1 in((Z0,-73.45),(-71.05,Z1)):
        k.boite('betons',X1+.02,y+.12,(z0+z1)/2,.20,.24,z1-z0,.012);n=max(1,round((z1-z0)/1.35))
        for i in range(n+1): zz=z0+(z1-z0)*i/n;k.boite('charp',X1+.02,y+1.4,zz,.07,2.4,.07,.004);k.cyl('charp',(X1+.02,y+2.6,zz),(X1+.26,y+2.95,zz),.02,n=6)
        k.boite('grillage' if 'grillage' in k.T else 'verres',X1+.02,y+1.40,(z0+z1)/2,.012,2.3,z1-z0,0);[k.cyl('gris',(X1+.02,y+h,z0),(X1+.02,y+h,z1),.022,n=8) for h in(.28,2.58)];[k.cyl('gris',(X1+.02+.08*j,y+2.6+.115*j,z0),(X1+.02+.08*j,y+2.6+.115*j,z1),.006,n=4) for j in(1,2,3)]
    # portillon rabattu à l'intérieur
    for h in(.10,2.10): k.cyl('gris',(X1-.05,y+h,-73.40),(X1-1.35,y+h,-73.40),.024,n=8)
    [k.cyl('gris',(X1-u,y+.10,-73.40),(X1-u,y+2.10,-73.40),.024,n=8) for u in(.05,1.35)];k.boite('grillage' if 'grillage' in k.T else 'verres',X1-.70,y+1.10,-73.40,1.28,1.96,.012,0);image(k,'danger',(X1-.70,y+1.35,-73.385),(0,0,1),.36,.36,d=.008,alpha=True)
def murs(k,rg):
    y=TR
    for x in np.arange(X0,X1-1.,3.): 
        w=min(3.,X1-.1-x)
        k.boite('betonf',float(x)+w/2,1.9,Z0-.10,w-.02,3.6,.22,.012);k.boite('betonm',float(x),1.95,Z0+.03,.22,3.7,.16,.01)
    k.boite('betons',(X0+X1)/2,3.76,Z0-.10,X1-X0,.12,.36,.02);barbele(k,(X0,3.8,Z0-.10),(X1,3.8,Z0-.10),.2)
    corps(k,-37.5,X0-.12,Z0,Z1,0,8.0,'briquea','grille',np.random.default_rng(81),.0,cotes='e') if 0 else (k.boite('briquea',X0-.2,3.9,-71.2,.36,7.8,11.2,0),[k.boite('briquea',X0+.02,3.9,float(z),.14,7.8,.5,.01) for z in np.arange(-76.2,-65.8,2.6)],[k.boite('noir',X0+.0,5.4,float(z),.06,1.5,1.4,.01) for z in(-74.9,-72.3,-69.7,-67.1)])
    for z in(-74.9,-72.3,-69.7,-67.1): [k.boite('gris',X0+.04,5.4,z+u,.03,1.5,.03,0) for u in(-.35,0,.35)];k.boite('gris',X0+.04,5.4,z,.03,.03,1.4,0)
    k.boite('betonf',-24.6,4.3,-70.,1.3,8.3,1.9,.06) if 0 else (k.boite('betonf',-26.8,4.25,-70.,1.56,8.2,2.0,.06),k.boite('betons',-26.8,.6,-70.,1.62,1.2,2.06,.05))
    k.boite('briquea',(X0+X1)/2,4.2,Z1+.12,X1-X0,8.4,.24,0);k.boite('betons',(X0+X1)/2,.6,Z1-.01,X1-X0,1.2,.05,0);k.tuyau('zinc',[(-15.1,8.2,Z1-.08),(-15.1,.2,Z1-.08)],.06,10);image(k,'g-rendez',(-24.2,1.9,Z1-.012),(0,0,-1),3.0,.86,d=.014,alpha=True)
    voiture(k,-26.6,-74.2,1.2,rg,'vertc','brulee');touretcable(k,-13.0,-75.3,rg);bidon(k,-27.9,y,-67.0,'rouille');bidon(k,-27.3,y,-66.6,'bleu')
def touretcable(k,x,z,rg):
    y=TR;[k.cyl('planche',(x+e*.36-.03,y+.62,z),(x+e*.36+.03,y+.62,z),.62,n=32,ch=.01) for e in(-1,1)];[k.cyl('noir',(x-.33+i*.094,y+.62,z),(x-.24+i*.094,y+.62,z),.44,n=26,ch=.03) for i in range(7)]
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.06,-71,16,.12,34,0);k.boite('dallet',-9.5,.06,-71,3,.14,34,0);k.boite('betonm',0,9.5,-70,76,1.4,7.2,0);k.boite('betonf',-10.2,4.2,-70,1.56,8.4,2.,0);k.boite('briquea',14,8,-84,6,16,18,0);k.boite('betonf',-29,4.4,-87,36,8.8,12,0);return fin(k)
def observateurs(): return [(x,1.7,z) for x in(-27.2,-24.4,-21.6,-15.6,-12.8) for z in(-75.9,-71.0,-69.6)]+[(-8,1.7,-72.2),(-4,1.7,-72),(-13.6,1.7,-67.2),(-22.,1.7,-68.6),(-16.,1.7,-74.5)]
def lumieres(g):
    pose_lumieres(g,.10);lampes_zone(g,geometrie.lum);lampe(g,(-7.7,5.2,-64.8),60,(1,.60,.24),.25);[lampe(g,(x,8.5,-70.),50,(1,.80,.56),.3) for x in(-5.2,)]
