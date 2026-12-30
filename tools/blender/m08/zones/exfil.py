# galerie de l'ascenseur de service : tunnel bas, abri éclairé, cabine
from zones.n8 import *
CENTRE=(87.5,2.6,-16.);DMAX=26;SALE=1.1;MOUILLE=.45;EXPO=4.0;COUPE=1.1;POSE=0;KVU=2
HX=12.
def geometrie():
    k=debut();rg=np.random.default_rng(92);x0,x1,z0,z1=76.15,98.6,-39.,19.8;cab=(82.5,93.5,-1.25,9.);C=[(x0,x1,-37.,-36.64),(78.4,78.76,-36.64,z1)];dallage(k,('hangs','hang'),decoupe([(x0,x1,z0,z1)],C+[cab]),4.4);[caniveau(k,*c) for c in C]
    W=Face(k,'z',76.15,1);E=Face(k,'z',98.7,-1);S=Face(k,'x',19.75,-1);voile(W,z0,z1,HX,(),4.4,'voils',3.,8.8);voile(E,z0,z1,HX,(),4.4,'voils',3.,8.8);voile(S,x0,x1,HX,(),4.4,'voils',3.,None)
    k.boite('voils',75.62,HX/2,-38.86,1.24,HX,.28,0);k.boite('coules',75.62,.45,-39.02,1.2,.9,.05,.01);k.boite('graph',76.27,HX/2,-38.88,.12,HX,.34,.01)
    for a,b in((x0,(x0+x1)/2),((x0+x1)/2,x1)): [k.quad('coffs',(a,HX,c),(b,HX,c),(b,HX,d),(a,HX,d)) for c,d in zip(np.linspace(z0,z1,11)[:-1],np.linspace(z0,z1,11)[1:])]
    for z in np.arange(-34,19,7.): k.boite('coules',(x0+x1)/2,HX-.5,float(z),x1-x0,1.,.7,.05)
    k.boite('coule',(x0+x1)/2,HX+.1,z0,x1-x0,1.,.6,.04);reseau(W,z0+.3,z1-.3,7.6,rg,n=4,d=.7,rmax=.14);reseau(E,z0+.3,z1-.3,7.6,rg,n=4,d=.7,rmax=.14);cables(W,z0+.3,z1-.3,5.9,rg,d=.6);gaine8(k,(95.6,9.6,z0+.6),(95.6,9.6,z1-.6),1.2,.7,'galva',HX-1.)
    for u in(-33,-17,3,15): projo(W,u,4.9,470,SO,'sod')
    for u in(-27,-11,8): projo(E,u,4.9,470,SO,'sod')
    # abri : portiques, couverture, sous-face éclairée
    a,b=84.42,91.58;k.entre('graph',(a,3.97,-38),(b,4.09,-5.5),.02);k.entre('tole',(a+.1,4.09,-37.9),(b-.1,4.16,-5.6),.01)
    for z in(-37.2,-30,-22.25,-18.35,-12.25,-6.25):
        for x in(84.75,91.25): k.boite('graph',x,1.98,z,.24,3.96,.24,.015);k.boite('coules',x,.10,z,.5,.2,.5,.03);[k.boite('jaunep' if j%2 else 'noir',x,.3+j*.18,z,.244,.18,.244,.014) for j in range(5)]
        k.ipe('graph',(84.7,3.86,z),(91.3,3.86,z),.2,.12,.01)
    for z in np.arange(-35,-6,4.6): k.boite('noir',88,3.84,float(z),.5,.07,2.4,.012);k.boite('tubw',88,3.795,float(z),.34,.03,2.2,.004);lum((88,3.6,float(z)),72,WA,125)
    for x in(84.75,91.25): k.boite('ledm',x,3.72,-21.7,.03,.03,31.,.002)
    [k.boite('caout',88+s*2.,.006,-21.7,.10,.012,30.,.002) for s in(-1,1)];k.entre('larm',(86.,.0,-5.5),(90.,.02,-1.4),.004)
    # façade et cabine d'ascenseur
    F=Face(k,'x',-1.5,-1)
    for u0,u1 in((82.,86.),(90.,94.)): F.e('noir',u0,u1,0,HX,-.5,-.03,0);n=3;w=(u1-u0)/n;[F.e('riv' if j==0 else 'laqg',u0+i*w+.01,u0+(i+1)*w-.01,h0+.01,h1-.01,-.03,.02,.012) for i in range(n) for j,(h0,h1) in enumerate(((0,1.2),(1.2,4.2),(4.2,8),(8,HX-.1)))]
    F.e('noir',86,90,4.,HX,-.5,-.03,0);[F.e('laqg',86+i*2+.01,88+i*2-.01,h0,h1-.01,-.03,.02,.012) for i in range(2) for h0,h1 in((5.3,8),(8,HX-.1))];cadre(F,88,4,4,.30,'graph',lum_='ledm');F.img('j-asc',88,4.78,3.6,.70,.05,1.6);[F.e('ledc',u-.02,u+.02,.3,HX-.6,.02,.05,.003) for u in(82.3,93.7)];F.e('graph',84.35,84.85,1.05,1.7,.0,.16,.02)
    for x,s in((82.,-1),(94.,1)): G=Face(k,'z',x,s);G.e('noir',-1.5,10,0,HX,-.4,-.04,0);[G.e('laqg',-1.5+i*2.3+.01,-1.5+(i+1)*2.3-.01,h0+.01,h1-.01,-.04,.02,.012) for i in range(5) for h0,h1 in((0,2.6),(2.6,5.4),(5.4,8.6),(8.6,HX-.1))]
    G=Face(k,'x',10.,1);G.e('noir',82,94,0,HX,-.4,-.04,0);[G.e('laqg',82+i*2+.01,84+i*2-.01,h0+.01,h1-.01,-.04,.02,.012) for i in range(6) for h0,h1 in((0,2.6),(2.6,5.4),(5.4,8.6),(8.6,HX-.1))]
    x0c,x1c,z0c,z1c=82.55,93.45,-.95,8.95;dallage(k,'larm',[(x0c,x1c,z0c,z1c)],2.2,y=.012);k.entre('jaunep',(86,.0,-1.6),(90,.016,-.95),.002);[k.boite('noir',86.3+i*.36,.017,-1.27,.18,.004,.62,0) for i in range(11)]
    for ax,f,s,u,v,T in(('z',x0c,1,z0c,z1c,()),('z',x1c,-1,z0c,z1c,()),('x',z1c,-1,x0c,x1c,()),('x',z0c,1,x0c,x1c,[(88,4,4)])): A=Face(k,ax,f,s);labo(A,u,v,4.6,T,1.6,'laqg','laqb','ledm',2.5);[A.cyl('inox',(p,1.02,.22),(q,1.02,.22),.03,10) for p,q in bouts(u+.3,v-.3,T)]
    k.boite('laqn',88,4.62,4,10.9,.08,9.9,.01);[(k.boite('noir',x,4.55,z,1.5,.08,1.5,.02),k.boite('tubf',x,4.505,z,1.3,.03,1.3,.006),lum((x,4.3,z),62,FR,125)) for x in(85.4,90.6) for z in(1.8,6.4)];A=Face(k,'x',z1c,-1);A.img('j-asc',88,3.2,4.4,.86,.10,1.5);k.boite('graph',92.9,1.3,.4,.3,1.0,.5,.03);[k.boite(('ledm','ledc','leda')[i],92.73,1.15+i*.18,.4,.02,.07,.07,.004) for i in range(3)]
    # abords : armoires, caisses, matériel
    k.entre('laqg',(82.85,.06,-7.08),(83.87,1.22,-6.12),.03);k.boite('ledg',83.88,.95,-6.4,.012,.05,.10,.002);baie(k,93.6,0,-5.8,-math.pi/2,rg,1.1,1.2,2.05,('ledc','leda'));[charge(k,x,z,r) for x,z,r in((79.4,-6.6,0),(80.6,-6.5,.06),(79.5,-5.3,.02),(96.8,-30.4,0),(96.9,-29.,.04))]
    pose(k,'old_military_crate',96.6,0,-14.6,ry=1.5,cible=900);pose(k,'old_military_crate',96.7,0,-13.2,ry=1.6,cible=900);pose(k,'tool_cart',81.,0,-20.6,ry=.4,cible=1500);bidons(k,96.8,-21.4,rg,3);pose(k,'waste-bin@2',92.6,0,-16.2,ry=-1.57);pose(k,'cable-riser@1',77.2,0,-27,ry=math.pi/2);coffretmural(E,-35.2,.6,rg,'junction-cabinet@1');W.pose('korean_fire_extinguisher_01',-12.6,0,.36,cible=900);pose(k,'forklift@2',79.4,0,12.6,ry=.3);[camera8(A_,u,4.4) for A_,u in((W,-24),(E,-3.4))]
    plan(k,'s8-fleche',88,.014,-31,2.6,1.2,-math.pi/2);plan(k,'s8-fleche',88,.014,-15,2.6,1.2,-math.pi/2);zebra(k,86,90,-3.,-2.3,y=.022);pluie_flaques(k,[(81.4,-31,1.8,2.2),(94.6,-24.6,1.6,2.6),(80.6,-14.6,1.4,1.8)],rg);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,1.7,z) for x in(80.5,86.2,90.,94.8) for z in(-36.,-28.,-21.,-14.,-8.5,-3.6)]+[(85,1.7,1.5),(91,1.7,6),(88,1.7,4),(88,1.7,-44),(80,1.7,4),(96,1.7,4),(88,1.7,14)]
def lumieres(g): nuit8(g,.02);lampes8(g,geometrie.lum)
