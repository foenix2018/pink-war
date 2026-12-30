# salle de sécurité et drones : murs d'images, consoles, pupitre de surveillance, hangar à drones
from zones.n8 import *
CENTRE=(-72.,2.4,-15.);DMAX=26;SALE=.8;MOUILLE=0;EXPO=3.0;COUPE=1.2;POSE=0;KVU=2
HS=8.
def console(k,x0,x1,z0,z1,s,rg,feuilles):
    """rangée de pupitres tournés vers z : caissons, plan, écrans doubles, claviers, sièges"""
    n=round((x1-x0)/2.4);w=(x1-x0)/n;zc=(z0+z1)/2
    for i in range(n):
        x=x0+(i+.5)*w;k.boite('laqg',x,.38,zc-s*.30,w-.04,.74,.9,.03);k.boite('laqg',x,.80,zc+s*.05,w-.01,.06,1.5,.012);k.boite('graph',x,.4,zc-s*.77,w-.1,.7,.05,.01);k.boite('ledm',x,.70,zc-s*.80,w-.3,.02,.012,.002);[k.boite('graph',x+q*(w/2-.08),.39,zc+s*.45,.06,.78,.5,.01) for q in(-1,1)]
        for q in(-.52,.52):
            pose(k,'desktop-monitor@2',x+q,.83,zc-s*.32,ry=0 if s>0 else math.pi,cible=260);f=feuilles[int(rg.integers(len(feuilles)))];image(k,f,(x+q,1.13,zc-s*.32),(0,0,s),.52,.29,1.5,.045)
        k.boite('graph',x,1.62,zc-s*.52,.9,.05,.10,.01);k.boite('tubf',x,1.59,zc-s*.52,.8,.015,.05,.003);[k.cyl('acier',(x+q*.40,.83,zc-s*.52),(x+q*.40,1.62,zc-s*.52),.014,n=6) for q in(-1,1)];lum((x,1.50,zc-s*.40),7,FR,r=.12)
        k.boite('noir',x,.842,zc+s*.30,.46,.02,.15,.005)
        if i and rg.random()<.75: pose(k,'office-chair@2',x+rg.uniform(-.3,.3),0,zc+s*(1.25+rg.random()*.4),ry=(math.pi if s>0 else 0)+rg.uniform(-.7,.7),cible=900)
def geometrie():
    k=debut();rg=np.random.default_rng(87);x0,x1,z0,z1=-97.85,-45.,-39.85,9.85;C=[(x0,x1,-10.2,-9.84)];sv=[(-95.9,-88.5,-28.2,-21.6)];dallage(k,('dal','dalc','dal'),decoupe([(x0,x1,z0,z1)],C+sv),3.);[caniveau(k,*c) for c in C]
    W=Face(k,'z',x0,1);N=Face(k,'x',z0,1);S=Face(k,'x',z1,-1);E=Face(k,'z',-45.15,-1);labo(W,z0,z1,HS,(),1.6,'laqg','laqb','ledc',2.6);labo(N,x0,-45.1,HS,[(-70,6,5)],1.6,'laqg','laqb','ledc',2.6);labo(S,x0,-45.1,HS,(),1.6,'laqg','laqb','ledc',2.6)
    for a,b in((z0,-20),(0,z1)): labo(E,a,b,HS,(),1.6,'laqg','laqb','ledc',2.6)
    E.e('graph',-20.3,.3,5.0,HS,-.24,.3,.03);cadre(N,-70,6,5,.40,'graph',lum_='ledm');N.img('j-arch',-70,6.4,6.,1.2,.14,1.5);charpente(k,x0,-45.,z0,z1,HS,'z',6.6,.8,3.,'bacs')
    for z in(-33,-3): gaine8(k,(x0+.6,6.2,z),(-46,6.2,z),1.1,.6,'galva',HS-.9)
    cables(W,z0+.4,z1-.4,5.2,rg,d=.6);cables(S,x0+.4,-46,5.2,rg,d=.6);reseau(N,x0+.4,-74,5.6,rg,n=3,d=.6);reseau(N,-66,-46,5.6,rg,n=3,d=.6)
    # mur d'images, au-dessus des consoles
    def mur(F,u,n,m,w,h,y,I):
        F.e('graph',u-n*w/2-.12,u+n*w/2+.12,y-.10,y+m*h+.10,.08,.30,.03)
        for i in range(n):
            for j in range(m): F.e('noir',u-n*w/2+i*w+.02,u-n*w/2+(i+1)*w-.02,y+j*h+.02,y+(j+1)*h-.02,.3,.33,.01);F.img(I[(i*3+j*5)%len(I)],u-n*w/2+(i+.5)*w,y+(j+.5)*h,w-.09,h-.09,.335,1.6)
        [lum(F.P(u+q*n*w/3,y+m*h*.45,1.0),26,CY) for q in(-1,0,1)]
    cam=[f'e8-cam{i}' for i in range(8)];mur(N,-84,6,3,1.75,1.05,1.5,cam);mur(N,-55,5,3,1.75,1.05,1.5,cam[::-1]);mur(S,-70,5,2,2.2,1.3,1.7,['e8-drones','e8-surv','e8-reseau']+cam);W.img('e8-drones',-12,2.7,3.4,2.0,.14,1.6);W.e('graph',-13.8,-10.2,1.6,3.8,.08,.13,.02)
    console(k,-84,-60,-28.8,-27.2,1,rg,cam+['e8-surv']);console(k,-84,-60,-14.8,-13.2,1,rg,cam+['e8-surv','e8-drones'])
    # pupitre du chef de salle
    k.entre('laqg',(-85,0,-31.2),(-79,.86,-30.1),.04);k.boite('laqn',-82,.90,-30.2,6.1,.07,2.0,.015);[k.boite('graph',x,.43,-29.4,.10,.86,.9,.01) for x in(-84.8,-79.2)];[pose(k,'desktop-monitor@1',x,.935,-30.6,ry=0) for x in(-84,-83,-81,-80)];[image(k,f,(x,1.235,-30.6),(0,0,1),.52,.29,1.6,.045) for x,f in((-84,'e8-surv'),(-83,'e8-cam2'),(-81,'e8-cam6'),(-80,'e8-index'))];pose(k,'office-chair@1',-82.3,0,-32.2,ry=.4);k.boite('noir',-82.8,.98,-29.55,.5,.10,.4,.02)
    # hangar à drones
    k.entre('graph',(-93.2,0,-2),(-90.8,.14,6),.02)
    for z in(-1.9,.7,3.3,5.9): [k.boite('graph',x,1.5,z,.12,3.,.12,.01) for x in(-93.1,-90.9)]
    for y in(.95,2.0,2.94): k.boite('larm',-92,y,2,2.3,.05,8.,.008);[k.boite('jaunep',-90.86,y,2,.03,.09,8.,.004)]
    for y,j in((.14,0),(.98,1),(2.03,2)):
        for i,z in enumerate((-.6,2.,4.6)): pose(k,'quad-rotor-recon-drone@2' if (i+j)%2 else 'spherical-hover-sentry-drone@2',-92,y,z,ry=math.pi/2,dims=(1.9,.5,1.9) if (i+j)%2 else (.75,.75,.75),teinte=assombrit(.8));k.boite('ledc' if (i+j)%3 else 'ledr',-90.84,y+.86,z,.02,.03,1.7,.003)
    lum((-89.8,2.4,2.),40,CY);cadre_sol(k,'jaunep',-90.4,-86.2,-2.2,6.2);plan(k,'s8-robot',-88.3,.004,2,2.4,2.4,math.pi/2);W.img('j-instr',-3.6,1.9,1.4,1.1,.14,1.2)
    R=local8(k,-95.9,-88.5,-28.25,-21.65,'e',-24.936,'s8-securite-0-door','j-video');[baie(k,-94.8,.006,z,math.pi/2,rg,.98,1.2,2.0) for z in(-24.9,)];[baie(k,-94.9,.006,z,math.pi/2,rg,.75,1.0,2.1) for z in(-27.4,-22.6,-23.4)];pose(k,'data-terminal@2',-90.4,.006,-27.3,ry=0.)
    for z in(-34.5,-21,-3.,5.):
        for x in(-91 if z in(-34.5,) else -80,-67,-54): reglette8(k,x,5.4,z,2.6,'x','tubf',HS-1.,290 if (x+z)%2 else 215,FR)
    [lum((x,3.2,z),44,CY) for x,z in((-72,-25.4),(-72,-11.6),(-82,-29.4))];pose(k,'waste-bin@2',-58.6,0,-29.6);charge(k,-47.2,5.4,0);charge(k,-47.2,6.8,.04);charge(k,-48.6,6.9,0);pose(k,'tool_cart',-86.2,0,-6.4,ry=.3,cible=1500);pose(k,'tool-chest-bench@2',-85,0,9.2,ry=math.pi);pose(k,'old_military_crate',-49.4,0,-36.8,ry=.2,cible=900);bidons(k,-47,-37.6,rg,2)
    [camera8(F,u,4.9) for F,u in((N,-62),(S,-52))];zebra(k,-73,-67,-39.6,-39.);plan(k,'s8-fleche',-70,.004,-35.2,2.6,1.2,math.pi/2);bande(k,'jaunep',-86,-46,-7.1,-7.);bande(k,'jaunep',-86,-46,-12.4,-12.3);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,1.7,z) for x in(-94.,-86.8,-75.,-64.5,-55.,-47.5) for z in(-37.,-24.,-18.,-9.,-1.,7.5)]+[(-82,1.7,-34),(-91,1.7,-24),(-70,1.7,-43),(-36,1.7,-10),(-72,1.7,-31)]
def lumieres(g): nuit8(g,.008);lampes8(g,geometrie.lum)
