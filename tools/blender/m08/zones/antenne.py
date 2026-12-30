# puits d'émission : gaine à ciel ouvert, plateforme de l'antenne, groupes froids, pluie
from zones.n8 import *
CENTRE=(87.,3.4,-70.);DMAX=28;SALE=1.2;MOUILLE=.85;EXPO=4.0;COUPE=1.2;POSE=0;KVU=2
HM=30.
def geometrie():
    k=debut();rg=np.random.default_rng(91);x0,x1,z0,z1=75.15,98.6,-98.,-39.;C=[(x0,x1,-53.4,-53.04)];dallage(k,('hangs','hang'),decoupe([(x0,x1,z0,z1)],C),4.6);[caniveau(k,*c) for c in C]
    W=Face(k,'z',75.15,1);E=Face(k,'z',98.7,-1);N=Face(k,'x',-98.1,1);voile(W,z0,z1,HM,[(-70,6,5)],4.8,'voils',3.8,pil=None);voile(E,z0,z1,HM,(),4.8,'voils',3.8,pil=None);voile(N,x0,x1,HM,(),4.8,'voils',3.8,pil=None);cadre(W,-70,6,5,.42,'graph',lum_='ledm');W.img('j-superv',-70,6.5,6.,1.18,.16,1.5)
    # au sud, la dalle se referme : passage bas vers l'ascenseur
    S=Face(k,'x',-39.,-1);pan(S,x0,x1,12.,HM,4.8,'voils',3.8,None);k.boite('coule',(x0+x1)/2,12.,-39.,x1-x0,1.6,.9,.05);S.img('j-asc',88,8.6 if 0 else 14.2,7.4,1.45,.14,1.6);[S.e('ledm',84,92,h,h+.05,.11,.15,.004) for h in(13.3,15.05)]
    for z in(-60.,-82.): k.cyl('graph',(75.3,22.,z),(98.5,22.,z),.38,n=18);[k.boite('graph',x,22.,z,.4,1.3,1.3,.04) for x in(75.4,98.4)]
    for F,a,b in((W,-97.5,-40),(E,-97.5,-40)): reseau(F,a,b,8.8,rg,n=4,d=.7,rmax=.15);cables(F,a,b,7.4,rg,d=.6);[F.e('graph',u-.05,u+.05,14.,30,.1,.18,0) for u in np.arange(a+4,b,8.)];[(F.e('noir',u-.7,u+.7,15.9,16.2,.1,.36,.02),F.e('tubf',u-.62,u+.62,15.88,15.905,.14,.32,.003),lum(F.P(u,15.6,.8),130,FR)) for u in np.arange(a+4,b,13.)]
    for u in(-94,-80,-62,-46): projo(W,u,5.4,560,SO,'sod');projo(E,u,5.4,560,FR if u!=-62 else SO,'blch' if u!=-62 else 'sod')
    # plateforme
    y=6.;passerelle(k,80,97,-97,-85.5,y);passerelle(k,80,97,-85.5,-74,y);gardecorps(k,[(80.06,-74.06),(80.06,-96.94),(96.94,-96.94),(96.94,-74.06)],y);gardecorps(k,[(80.06,-74.1),(83.95,-74.1)],y);gardecorps(k,[(90.05,-74.1),(96.94,-74.1)],y)
    for x,z in((81,-96),(96,-96),(81,-75),(96,-75),(88,-86)): k.boite('graph',x,2.85,z,.5,5.7,.5,.03);k.boite('coules',x,.2,z,.9,.4,.9,.05);[k.boite('jaunep' if j%2 else 'noir',x,.55+j*.24,z,.506,.24,.506,.029) for j in range(5)]
    for a,b in(((81,-96),(96,-96)),((81,-75),(96,-75)) if 0 else ((81,-96),(81,-75)),((96,-96),(96,-75))): k.cyl('galva',(a[0],.8,a[1]),(b[0],5.4,b[1]),.05,n=8);k.cyl('galva',(a[0],5.4,a[1]),(b[0],.8,b[1]),.05,n=8)
    h=lambda z:6*(-54-z)/20;n=20
    for i in range(n):
        a,b=-54-i,-55-i;k.quad('larm',(84.1,h(a),a),(89.9,h(a),a),(89.9,h(b),b),(84.1,h(b),b));k.quad('larms',(84.1,max(0,h(a)-.16),a),(84.1,h(b)-.16,b),(89.9,h(b)-.16,b),(89.9,max(0,h(a)-.16),a))
        if i%2==0: k.boite('jaunep',87,h(a)+.006,a-.06,5.7,.012,.05,0)
    for x in(84.06,89.94):
        k.quad('graph',(x,0,-54),(x,.12,-54),(x,6.12,-74),(x,5.7,-74));k.quad('graph',(x,5.7,-74),(x,6.12,-74),(x,.12,-54),(x,0,-54));gardecorps(k,[(x,.02,-54.),(x,6.,-74.)],0)
        for z in(-59,-64,-69): k.boite('graph',x,h(z)/2,z,.18,h(z)-.1,.18,.01);k.boite('coules',x,.08,z,.4,.16,.4,.02)
    zebra(k,84.1,89.9,-53.9,-53.45)
    # antenne, armoires relais, mâts
    parabole(k,90,y+.1,-88,ry=2.4,site=.75);k.boite('graph',90,y+.05,-88,4.6,.10,4.6,.02);cadre_sol(k,'jaunep',87.4,92.6,-90.6,-85.4,.1,y+.105) ;baie(k,95.24,y,-86.25,-math.pi/2,rg,.88,.9,1.6,('ledc','ledg'));baie(k,95.24,y,-87.15,-math.pi/2,rg,.88,.9,1.6,('ledc','ledg'));baie(k,95.24,y,-82.1,-math.pi/2,rg,1.35,.9,1.4,('ledc','leda'));image(k,'e8-emis',(94.7,y+1.0,-84.6),(-1,0,0),1.5,.9,1.5,.0) if 0 else None
    for x,z,H in((81.,-96.2,13.),(96.2,-95.8,16.)): k.cyl('galva',(x,y,z),(x,y+H,z),.09,.05,n=10);[k.boite('graph',x,y+H*q,z,.9,.05,.05,.005) for q in(.6,.75,.9)];k.cyl('ledr',(x,y+H,z),(x,y+H+.16,z),.07,n=10);lum((x,y+H+.3,z),20,RO)
    k.boite('laqg',88,y+.5,-83.1,1.7,1.,.6,.04);k.boite('laqn',88,y+1.05,-83.,1.8,.06,.8,.012,rx=.2);image(k,'e8-emis',(88,y+1.5,-83.2),(0,0,1),1.5,.86,1.5,.045);k.boite('graph',88,y+1.5,-83.2,1.62,.98,.07,.015);lum((88,y+1.6,-82.3),16,CY);k.boite('laqg',84,y+.45,-91,.9,.9,.6,.04);k.boite('leda',84,y+.93,-90.8,.3,.02,.2,.003)
    N.img('j-antenne',88,11.,10.,1.96,.14,1.7);[N.e('ledm',83,93,g,g+.06,.12,.17,.004) for g in(9.75,12.2)];[lum((x,y+4.2,-93.5),80,WA,120) for x in(83,93)];[k.boite('graph',x,y+4.4,-95.,.12,.12,4.,.01) for x in(83,93)];[k.boite('tubw',x,y+4.32,-93.6,.2,.04,.9,.004) for x in(83,93)]
    # groupes froids
    for x in(82,94):
        k.boite('coules',x,.12,-48,6.2,.24,6.2,.04);k.boite('laqg',x,1.6,-48,5.8,2.5,5.8,.06);k.boite('graph',x,2.9,-48,6.,.14,6.,.03)
        for s in(-1,1): k.grille('graph','noir',x,1.55,-48+s*2.92,5.2,1.9,(0,0,s),14);k.grille('graph','noir',x+s*2.92,1.55,-48,5.2,1.9,(s,0,0),14)
        for a in(-1.45,1.45):
            for b in(-1.45,1.45): anneau(k,'galva',x+a,2.97,-48+b,1.08,.08,.24,24);k.cyl('noir',(x+a,2.98,-48+b),(x+a,3.0,-48+b),1.08,n=24);[k.boite('galva',x+a+.5*math.cos(t),3.06,-48+b+.5*math.sin(t),.95,.02,.24,.004,ry=-t,rx=.3) for t in(0,2.09,4.19)];k.cyl('graph',(x+a,3.,-48+b),(x+a,3.14,-48+b),.16,n=12);[k.cyl('galva',(x+a-1.1*math.cos(t),3.2,-48+b-1.1*math.sin(t)),(x+a+1.1*math.cos(t),3.2,-48+b+1.1*math.sin(t)),.012,n=5) for t in(0,.79,1.57,2.36)]
        k.tuyau('vert',[(x+(2 if x<88 else -2),1.2,-51),(x+(2 if x<88 else -2),1.2,-52.6),(x+(2 if x<88 else -2),7.9,-52.6),(75.7 if x<88 else 98.1,7.9,-52.6)],.14,12,.4)
    pose(k,'cable-riser@1',76.,0,-86,ry=math.pi/2);bidons(k,77.6,-56.6,rg,3);[charge(k,x,z,r) for x,z,r in((96.6,-60.4,0),(96.7,-61.8,.05),(77.4,-79.5,0))];pose(k,'waste-bin@2',76.4,0,-63.6,ry=1.57);pose(k,'old_military_crate',78.8,0,-94.6,ry=.3,cible=900);W.pose('junction-cabinet@1',-60.6,.4,.24)
    for u in(-96.6,-76,-56,-42): E.cyl('zinc',(u,0,.2),(u,HM,.2),.09,12)
    for x,z in((84.,-91.),(92.,-91.),(84.,-80.),(92.5,-80.)): k.boite('graph',x,y-.40,z,1.3,.07,.16,.01);k.boite('ledc',x,y-.445,z,1.2,.02,.08,0);lum((x,y-.75,z),34,FR)
    plan(k,'s8-fleche',87,.004,-46.8,2.6,1.2,-math.pi/2);plan(k,'s8-fleche',79,.004,-67.5,2.4,1.1,0);zebra(k,75.7,76.3,-73,-67);pluie_flaques(k,[(79.6,-60,2.4,3.),(93.6,-66,2.6,3.6),(87.6,-45.2,2.2,2.6),(78.6,-84,2.,3.2),(92,-93,3.,2.)],rg);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,1.7,z) for x in(78.,82.,87.,92.,96.) for z in(-95.,-79.,-66.,-57.5,-52.6,-43.5)]+[(x,7.7,z) for x in(82.,86.,93.) for z in(-94,-85,-77)]+[(87,3.2,-62),(87,5.,-69),(71,1.7,-70),(88,1.7,-34),(80,1.7,-32)]
def lumieres(g): nuit8(g,.05);g['surface']((87,HM+2,-69),(87,0,-69),3600,(.55,.68,1.),20,46);lampes8(g,geometrie.lum)
