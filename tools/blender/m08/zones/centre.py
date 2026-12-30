# centre d'interconnexion : le cœur magenta de JANUS, huit baies, passages vers le quai, le couloir et la galerie
from zones.n8 import *
from zones.atele import sas8
CENTRE=(6.,3.2,-12.);DMAX=28;SALE=.9;MOUILLE=.10;EXPO=3.3;VIF=10.;COUPE=1.2;POSE=0;KVU=2
HC=16.
def coeur(k,rg):
    """réacteur logique : socle octogonal, bobines, colonne de verre, nervures, câbles"""
    x,z=20.,0.
    for r,y0,y1,m in((4.0,0,.35,'coules'),(3.75,.35,.62,'graph'),(3.35,.62,1.5,'laqg')): k.cyl(m,(x,y0,z),(x,y1,z),r,n=8,ch=.04)
    anneau(k,'jaunep',x,.352,z,3.78,.12,.006,32);anneau(k,'ledm',x,1.02,z,3.12,.16,.05,48)
    for i in range(8):
        a=(i+.5)*math.pi/4;c,s=math.cos(a),math.sin(a);p=lambda r,y,t=0:(x+r*c-t*s,y,z+r*s+t*c)
        for y0,y1,r0,r1 in((1.5,5.2,3.0,2.55),(5.2,11.4,2.55,2.55),(11.4,15.8,2.55,3.3)): k.poutre('graph',p(r0,y0),p(r1,y1),.34,.46,.03) if hasattr(k,'poutre') else k.cyl('graph',p(r0,y0),p(r1,y1),.20,n=8)
        for y in np.arange(2.,15.4,1.1): k.boite('galva',*p(2.62,float(y)),.30,.07,.30,.006,ry=-a)
        k.cyl('ledm',p(2.86,2.2),p(2.70,5.0),.028,n=6);k.boite('laqn',*p(3.18,1.08),.62,.50,.12,.02,ry=math.pi/2-a);[k.boite(('ledc','ledm','leda')[j],*p(3.25,1.18,-.16+j*.16),.07,.04,.02,.003,ry=math.pi/2-a) for j in range(3)]
        k.tuyau('caout',[p(3.1,.9,.5),p(3.7,.72,.6),p(4.15,.12,.7),p(5.6,.07,.8)],.075,8,.2);k.tuyau('rouges',[p(3.1,.7,.8),p(3.8,.55,.8),p(4.2,.09,.9),p(5.6,.05,1.0)],.05,8,.2)
    for y in(1.5,4.6,7.7,10.8,13.9): anneau(k,'graph',x,y,z,1.75,.95,.42,32);anneau(k,'cuivre',x,y+.42,z,1.85,.42,.36,32);anneau(k,'ledm',x,y+.80,z,1.86,.05,.06,32);anneau(k,'graph',x,y+.78,z,1.95,.55,.16,32)
    k.cyl('coeur',(x,1.5,z),(x,15.6,z),1.02,n=28,bouts=False);k.cyl('coeurb',(x,1.5,z),(x,15.6,z),.0 if 0 else .42,n=16,bouts=False);k.cyl('verres',(x,1.5,z),(x,15.6,z),1.62,n=32,bouts=False)
    # modules serveurs en cage entre les nervures : la colonne ne se voit plus qu'entre eux
    for j,y in enumerate((3.55,6.65,9.75,12.85)):
        for i in range(8):
            a=i*math.pi/4;c,s=math.cos(a),math.sin(a);ry=math.pi/2-a;p=lambda r,dy,t=0:(x+r*c-t*s,y+dy,z+r*s+t*c)
            if (i+j)%4==3: k.boite('galva',*p(2.12,-.62),1.1,.05,.42,.008,ry=ry);k.boite('galva',*p(2.12,.62),1.1,.05,.42,.008,ry=ry);[k.tuyau('caout' if t<.1 else 'magp',[p(2.12,-.6,t),p(2.3,-.1,t+.12),p(2.12,.6,t-.08)],.035,6,.2) for t in(-.3,-.1,.12,.32)];continue
            k.boite('laqg',*p(2.10,0),1.06,1.34,.46,.03,ry=ry);k.boite('graph',*p(2.35,0),.86,1.12,.05,.012,ry=ry)
            for h in range(6): k.boite('galva',*p(2.40,-.43+h*.15),.72,.045,.07,.006,ry=ry)
            [k.boite('graph',*p(2.38,0,t*.50),.05,1.4,.10,.01,ry=ry) for t in(-1,1)]
            k.boite(('ledc','ledm','ledf')[(i*3+j)%3] if 'ledf' in k.T else ('ledc','ledm')[(i+j)%2],*p(2.405,.505,-.18),.26,.03,.02,.003,ry=ry);k.boite('leda',*p(2.405,.505,.24),.05,.03,.02,.003,ry=ry)
            [k.boite('acier',*p(2.42,-.55,t*.34),.12,.03,.05,.006,ry=ry) for t in(-1,1)]
    # faisceaux qui montent du dernier étage au plafond et passerelle annulaire de maintenance
    for i in range(8):
        a=i*math.pi/4+.2;c,s=math.cos(a),math.sin(a);p=lambda r,y,t=0:(x+r*c-t*s,y,z+r*s+t*c)
        for t,m,q in((-.14,'caout',.07),(.02,'rouges',.05),(.15,'caout',.06)): k.tuyau(m,[p(2.3,13.4,t),p(3.3,13.9,t),p(3.9,14.7,t),p(3.95,15.7,t)],q,8,.3)
    for y in np.arange(2.6,15.4,3.1): lum((x,float(y),z+2.75),44,MA,vif=True,r=.5);lum((x,float(y),z-2.75),44,MA,vif=True,r=.5);lum((x-2.75,float(y),z),36,MA,vif=True,r=.5);lum((x+2.75,float(y),z),36,MA,vif=True,r=.5)
    k.cyl('graph',(x,15.5,z),(x,16.,z),3.6,n=8,ch=.05)
def geometrie():
    k=debut();rg=np.random.default_rng(85);
    for n,e in(('coeur',.55),('coeurb',1.6),('ledm',2.2),('ledr',2.2)): k.mt[k.T[n]]['em']=e   # la colonne est vaste : à pleine puissance elle noierait la salle
    x0,x1,z0,z1=-4.85,44.85,-29.85,29.85;C=[(x0,x1,-20.4,-20.04),(x0,x1,16.0,16.36)];dallage(k,('dalc','dal','dalc'),decoupe([(x0,x1,z0,z1)],C+[(15.6,24.4,-4.4,4.4)]),3.);[caniveau(k,*c) for c in C];dallage(k,'hangs',decoupe([(15.6,24.4,-4.4,4.4)],[]),4.4)
    N=Face(k,'x',z0,1);S=Face(k,'x',z1,-1);W=Face(k,'z',x0,1);E=Face(k,'z',x1,-1)
    for F,a,b,T in((N,x0,x1,()),(S,x0,x1,()),(W,z0,z1,[(-10,6,5),(20,6,5)]),(E,z0,z1,())): labo(F,a,b,HC,T,1.65,'laqg','laqb','ledm',2.7)
    cadre(W,-10,6,5,.36,'graph',lum_='ledr');cadre(W,20,6,5,.36,'graph',lum_='ledm');W.img('j-secu',-10,6.2,5.6,1.1,.14,1.5);N.img('e8-reseau',20,3.6,7.0,3.9,.15,1.7);N.e('graph',16.2,23.8,1.5,5.7,.08,.14,.02);[N.e('ledm',16.2,23.8,h,h+.05,.14,.16,.004) for h in(1.42,5.74)];lum((20,3.6,-28.4),40,CY);S.img('j-centre',20,8.6,11.,2.2,.14,1.7);sas8(k,rg,1)
    for F,U in((N,(-1.5,8,32,41)),(S,(2,11,29,38)),(W,(-24,-1,8.5,27)),(E,(-24,-12,0,12,24))):
        for u in U:
            F.e('graph',u-.45,u+.45,.16,HC-.2,.08,.42,.03);F.e('laqn',u-.30,u+.30,.4,HC-.4,.42,.46,.01);[F.e('ledm',u+s*.38-.012,u+s*.38+.012,.6,HC-.8,.42,.432,.002) for s in(-1,1)]
    for F,a,b in((N,x0,x1),(S,x0,x1)): cables(F,a+.4,b-.4,9.4,rg,d=.7);reseau(F,a+.4,b-.4,11.6,rg,n=3,d=.75)
    cables(E,z0+.4,z1-.4,9.4,rg,d=.7);cables(W,z0+.4,z1-.4,9.4,rg,d=.7);charpente(k,x0,x1,z0,z1,HC,'x',7.5,1.1,3.,'bacs',[(16.2,23.8,-3.8,3.8)]);coeur(k,rg)
    # baies autour du cœur, chemins de câbles rayonnants
    for i in range(8):
        a=math.atan2(((2.4,0),(10.,0),(11.8,0),(6.6,0),(-2.4,0),(-10.,0),(-11.8,0),(-6.6,0))[i][0],((31.8,0),(26.6,0),(17.6,0),(10.,0),(8.2,0),(13.4,0),(22.4,0),(30.,0))[i][0]-20)
        c,s=math.cos(a),math.sin(a);x,z=20+12*c,12*s;ry=math.atan2(-c,-s)
        for t in(-.34,.34): baie(k,x-t*s,0,z+t*c,ry,rg,.64,1.2,2.3,('ledm','ledm','ledc','leda'),simple=True)
        k.boite('graph',x,2.36,z,1.4,.08,1.4,.01,ry=ry);k.boite('coules',x,.02,z,1.9,.04,1.9,.01,ry=ry)
        k.chemin('galva',(20+3.0*c,5.9,3.0*s),(20+12*c,5.9,12*s),.42,.08,[('cable',.02),('magp',.018),('noir',.022),('caout',.016),('bleu',.016)]);[k.cyl('acier',(20+r*c,5.9,r*s),(20+r*c,HC-1.4,r*s),.007,n=5,bouts=False) for r in(5.5,8.5,11.6)]
        for t in(-.12,0,.12): k.tuyau('caout' if t else 'magp',[(20+11.7*c-t*s,5.85,11.7*s+t*c),(20+11.9*c-t*s,4.6,11.9*s+t*c),(20+12.*c-t*s,2.4,12.*s+t*c)],.028,6,.15)
        lum((20+9.6*c,5.3,9.6*s),120,FR,100);k.boite('noir',20+9.6*c,5.55,9.6*s,.5,.10,.24,.02,ry=ry);k.boite('tubf',20+9.6*c,5.49,9.6*s,.4,.03,.16,.004,ry=ry)
    anneau(k,'jaunep',20,.003,0,6.0,.14,.002,64);anneau(k,'magp',20,.003,0,14.0,.10,.002,64)
    # poste de connexion au nœud et consoles latérales
    pose(k,'data-terminal@1',14,0,-7.3,ry=0.);k.boite('laqg',44.,.55,9.2,1.2,1.1,2.4,.03);k.boite('laqn',43.9,1.13,9.2,1.3,.06,2.5,.01);E.img('e8-reseau',9.2,2.5,3.2,1.9,.14,1.6);E.img('e8-coeur',-6,2.7,3.6,2.1,.14,1.6);E.e('graph',-7.9,-4.1,1.55,3.85,.08,.13,.02);E.e('graph',7.5,10.9,1.45,3.55,.08,.13,.02);S.img('e8-continu',38 if 0 else 6.5,2.6,3.0,1.8,.14,1.5);[lum(p,16,CY) for p in((43.4,2.6,9.2),(43.4,2.7,-6),(6.5,2.6,28.6))]
    pose(k,'control-room@2',40.6,0,24.4,ry=math.pi/2+math.pi) if 0 else None;[baie(k,x,0,-28.9,0,rg,.8,1.2,2.3) for x in np.arange(33.6,40,.82)];[baie(k,float(x),0,28.9,math.pi,rg,.8,1.2,2.3) for x in np.arange(12.6,16.6,.82)];pose(k,'tool_cart',30.4,0,25.6,ry=.6,cible=1500);pose(k,'old_military_crate',1.2,0,26.8,cible=900);pose(k,'old_military_crate',2.6,0,27.3,ry=.4,cible=900);charge(k,41.8,-22.6,.1);charge(k,43.1,-22.4,0)
    [camera8(F,u,5.6) for F,u in((W,-15.4),(E,18.))];zebra(k,-4.6,-4.0,-13,-7);plan(k,'s8-janus',20,.004,22.5,7.,1.9,0)
    for x,z in((2,8),(2,-20),(38,-14),(38,20),(20,25),(20,-25)): gamelle(k,x,8.6,z,HC-1.4,'blch',620,FR,.44)
    geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,1.7,z) for x in(-2.5,5.,13.,27.,35.,42.5) for z in(-26.,-16.,-8.,1.,8.,15.,24.)]+[(20,1.7,-8),(20,1.7,9),(20,1.7,-28),(-9,1.7,-10),(-9,1.7,20),(20,6,20)]
def lumieres(g): nuit8(g,.01);lampes8(g,geometrie.lum)
