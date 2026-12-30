# galerie nord : belvédère vitré sur le puits de la tour JANUS
from zones.n8 import *
CENTRE=(0.,2.6,-42.);DMAX=30;SALE=.95;MOUILLE=.22;EXPO=2.8;COUPE=1.2;POSE=0;KVU=2
HG=9.;BX=(-12.,28.)
def tour(k,rg):
    """la tour dans son puits : fût nervuré, bagues lumineuses, passerelles, parois du puits"""
    x,z=8.,-80.
    k.cyl('graph',(x,-14,z),(x,30,z),8.2,n=24,bouts=False)
    for i in range(24):
        a=(i+.5)*math.pi/12;c,s=math.cos(a),math.sin(a)
        if s<-.35: continue
        k.boite('laqg',x+8.5*c,8,z+8.5*s,.62,44,.9,.03,ry=-a)
        for y in np.arange(-12.5,29,3.4):
            r=rg.random()
            if r<.62: k.boite('ledm' if r<.18 else ('fenr' if r<.42 else 'fenw' if r<.47 else 'laqn'),x+8.24*math.cos(a+.131),y,z+8.24*math.sin(a+.131),.08,1.2,1.1,0,ry=-(a+.131))
    for y in(-9,-1.5,6.,13.5,21.): anneau(k,'graph',x,y,z,8.4,2.6,.5,36,-.4,math.pi+.4);anneau(k,'ledm',x,y+.16,z,11.0,.05,.16,36,-.4,math.pi+.4);anneau(k,'grisc',x,y+1.5,z,10.9,.05,.05,36,-.4,math.pi+.4)
    for y in(2.,17.): lum((x-9,y,z+15),900,MA,r=1.2);lum((x+11,y,z+15),900,MA,r=1.2)
    lum((x,24,z+14),1500,FR,r=1.2);lum((x,-8,z+14),700,CY,r=1.2)
    for y in(6.2,): k.boite('graph',x,y-.5,-62.4,3.,.4,14.,.03);gardecorps(k,[(x-1.4,-69),(x-1.4,-55.8)],y-.3,m='grisc');gardecorps(k,[(x+1.4,-69),(x+1.4,-55.8)],y-.3,m='grisc')
    for f,s in((-13.,1),(29.,-1)): F=Face(k,'z',f,s);F.e('coules',-97,-55.4,-14,30,-.5,0,.02);[F.e('coule',u-.4,u+.4,-14,30,0,.6,.03) for u in np.arange(-94,-57,6.)];[F.e('tubf',u-.8,u+.8,h,h+.08,.1,.2,.004) for u in(-88,-72,-60) for h in(1,11,20)]
    B=Face(k,'x',-97.,1);B.e('coules',-13,29,-14,30,-.5,0,.02);k.quad('noir',(-13,-14,-55.4),(29,-14,-55.4),(29,-14,-97),(-13,-14,-97))
def geometrie():
    k=debut();rg=np.random.default_rng(89);x0,x1,z0,z1=-34.85,35.2,-54.85,-30.15;C=[(x0,x1,-37.18,-36.82)];dallage(k,('hangs','hang'),decoupe([(x0,x1,z0,z1)],C),4.);[caniveau(k,*c) for c in C]
    N=Face(k,'x',z0,1);S=Face(k,'x',z1,-1);W=Face(k,'z',x0,1);E=Face(k,'z',34.85,-1);voile(S,x0,x1,HG,(),4.2,'voils',3.,8.4);voile(W,z0,z1,HG,[(-48,6,5)],4.2,'voils',3.,None);voile(E,-40,z1,HG,(),4.2,'voils',3.,None);voile(N,x0,BX[0],HG,(),4.2,'voils',3.,8.4);voile(N,BX[1],x1,HG,(),4.2,'voils',3.,None);cadre(W,-48,6,5,.4,'graph',lum_='ledm');W.img('j-arch',-48,6.4,5.6,1.1,.14,1.5)
    # belvédère : allège, vitrage incliné, meneaux, tableau
    a,b=BX;N.e('coules',a,b,0,1.05,-.3,.12,.03);N.e('inox',a,b,1.05,1.12,-.34,.2,.01);N.e('coules',a,b,7.0,HG,-.3,.12,.03);N.e('verres',a,b,1.12,7.0,-.10,-.07,0);n=10
    for i in range(n+1): u=a+(b-a)*i/n;N.e('graph',u-.09,u+.09,1.05,7.,-.32,.16,.02)
    N.e('graph',a,b,4.2,4.34,-.26,.08,.01);N.e('ledm',a,b,.86,.90,.12,.132,.002);N.e('graph',a,b,6.94,7.1,-.3,.2,.01);tour(k,rg);N.img('j-galerie',-24,4.8,8.,1.56,.5,1.6);N.img('j-tour',-24,2.4,2.4,1.5,.42,1.3);N.e('graph',-25.4,-22.6,1.5,3.3,.36,.41,.02)
    charpente(k,x0,34.85,z0,z1,HG,'z',7.,.9,3.,'bacs');gaine8(k,(x0+.4,6.9,-33.2),(34.,6.9,-33.2),1.2,.6,'galva',HG-1.);reseau(S,x0+.4,34.4,5.8,rg,n=4,d=.8,rmax=.13);cables(S,x0+.4,34.4,4.3,rg,d=.7)
    for x in np.arange(-31,33,9.): reglette8(k,float(x),6.2,-43.5,2.6,'x','tubf',HG-1.,120 if int(x)%2 else 60,FR)
    for u in(-28,-15,-2,11,24): projo(S,u,3.9,330,SO,'sod',d=.75)
    # postes d'observation et matériel rangé contre les parois
    for x in(-6,3.4,12.8,22.2): k.boite('laqg',x,.50,-53.9,2.4,1.0,.9,.03);k.boite('laqn',x,1.03,-53.85,2.5,.06,1.1,.012);k.boite('ledm',x,.82,-53.43,2.,.02,.012,.002);image(k,'e8-coeur' if int(x)%2 else 'e8-reseau',(x,1.065,-53.8),(0,1,0),1.5,.8,1.4,.002) if 0 else None;[k.boite(('ledc','leda','ledm')[j%3],x-.9+j*.14,1.07,-53.6,.05,.012,.03,.002) for j in range(8)]
    E.img('j-superv',-35,4.4,6.,1.18,.14,1.5);E.img('s8-fleche',-37.6,2.4,1.8,.9,.12,1.2,True);[baie(k,x,0,-30.95,math.pi,rg,.8,1.2,2.2) for x in(-9.4,-8.6,-7.8,-7.)];pose(k,'data-terminal@2',18.4,0,-31.2,ry=math.pi);[charge(k,x,z,r,rangs=q) for x,z,r,q in((-32.6,-32.,0,2),(-31.2,-31.9,.05,1),(5.4,-31.6,0,1),(32.9,-31.6,.03,2),(-20.6,-31.7,0,1))]
    pose(k,'spherical-hover-sentry-drone@1',28.4,.8,-31.6,dims=(.8,.8,.8));k.cyl('graph',(28.4,0,-31.6),(28.4,.82,-31.6),.34,.24,n=14);pose(k,'old_military_crate',-13.4,0,-31.4,cible=900);pose(k,'waste-bin@2',14.6,0,-31.,ry=math.pi);W.pose('korean_fire_extinguisher_01',-43.8,0,.36,cible=900);[camera8(F,u,4.8) for F,u in((S,-32),(S,31))]
    zebra(k,-34.4,-33.8,-51,-45);plan(k,'s8-fleche',-26,.004,-48,2.8,1.3,0);plan(k,'s8-fleche',16,.004,-48,2.8,1.3,0);plan(k,'s8-janus',4,.004,-44,8.,2.1,0);bande(k,'magp',x0,34.8,-52.6,-52.5);pluie_flaques(k,[(-18,-41,2.6,1.),(12,-39.4,2.2,.9),(26,-46,1.8,1.1)],rg);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(float(x),1.7,z) for x in np.arange(-32,34,6.8) for z in(-51.4,-44.6,-39.,-34.)]+[(38,1.7,-48),(43,1.7,-47),(-38,1.7,-48),(-43,1.7,-46)]
def lumieres(g): nuit8(g,.01);lampes8(g,geometrie.lum)
