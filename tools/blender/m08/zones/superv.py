# chambre de supervision : antichambre, couloir annulaire, chambre ronde aux murs d'images
from zones.n8 import *
CENTRE=(55.,2.6,-68.);DMAX=28;SALE=.6;MOUILLE=0;EXPO=2.6;COUPE=1.1;POSE=0;KVU=2
CX,CZ,R=55.,-74.,15.
A0,A1=math.radians(90-28.5),math.radians(90+28.5)
def disque(k,m,x,y,z,r0,r1,n=48,haut=True,k2=1):
    q=np.linspace(0,2*np.pi,n+1);T=[]
    for j in range(k2):
        a_,b_=r0+(r1-r0)*j/k2,r0+(r1-r0)*(j+1)/k2
        for a,b in zip(q[:-1],q[1:]):
            P=lambda t,r:(x+r*math.cos(t),y,z+r*math.sin(t));v=[P(a,a_),P(b,a_),P(b,b_),P(a,b_)];v=v if haut else v[::-1]
            T+=[[v[0],v[1],v[2]],[v[0],v[2],v[3]]]
    k.tri(m,T)
def geometrie():
    k=debut();rg=np.random.default_rng(90);x0,x1,z0,z1=35.2,74.85,-97.85,-40.15;hs=6.42
    dallage(k,('dalc','dal'),decoupe([(x0,x1,z0,z1)],[]),4.)
    N=Face(k,'x',z0,1);S=Face(k,'x',z1,-1);W=Face(k,'z',35.15,1);E=Face(k,'z',x1,-1);Hc=7.6
    labo(N,x0,x1,Hc,(),1.6,'laqg','laqn','ledm',2.7);labo(S,x0,x1,Hc,(),1.6,'laqg','laqb','ledm',2.7);labo(W,z0,-55.,Hc,(),1.6,'laqg','laqn','ledm',2.7);labo(E,z0,z1,Hc,[(-70,6,5)],1.6,'laqg','laqn','ledm',2.7);cadre(E,-70,6,5,.4,'graph',lum_='ledr');E.img('j-antenne',-70,6.2,5.,.98,.14,1.5)
    # plafonds : couloir annulaire, antichambre à caissons
    k.quad('laqn',(x0,Hc,z0),(x1,Hc,z0),(x1,Hc,-59.74),(x0,Hc,-59.74));k.entre('graph',(x0,hs,-60.0),(x1,Hc+.1,-59.7),.02)
    for i in range(10):
        for j in range(5): a=x0+(x1-x0)*i/10;c=-59.74+19.6*j/5;k.boite('laqg' if (i+j)%2 else 'laqn',a+1.98,hs+.05,c+1.96,3.86,.1,3.82,.02)
    for z in(-55.8,-51.9,-48,-44.): k.boite('noir',55,hs-.02,z,30.,.06,.22,.01);k.boite('tubf' if z!=-51.9 else 'tubm',55,hs-.055,z,29.6,.03,.12,.004);[lum((x,hs-.15,z),60 if z!=-51.9 else 34,FR if z!=-51.9 else MA,125) for x in(43,51,59,67)]
    # chambre : mur annulaire à l'épaisseur visible, dedans écrans, dehors cassettes
    a0,a1=A1,A0+2*math.pi;n=28;anneau(k,'noir',CX,0,CZ,R-.22,.44,6.,n*2,a0,a1,True);da=(a1-a0)/n
    for i in range(n):
        a=a0+(i+.5)*da;c,s=math.cos(a),math.sin(a);nx,nz=-c,-s;w=2*(R-.3)*math.tan(da/2);W2=2*(R+.3)*math.tan(da/2)
        for h0,h1,m in((.02,.95,'laqg'),(.97,1.22,'laqn'),(4.62,5.98,'laqg')): k.boite(m,CX+(R-.27)*c,(h0+h1)/2,CZ+(R-.27)*s,w-.02,h1-h0,.10,.012,ry=math.atan2(nx,nz))
        k.boite('graph',CX+(R-.27)*c,2.92,CZ+(R-.27)*s,w-.02,3.36,.10,.012,ry=math.atan2(nx,nz));I=('e8-kessler' if i in(13,14) else ('e8-vesper','e8-continu','e8-reseau','e8-surv','e8-temp','e8-coeur','e8-emis','e8-cam3')[i%8]);image(k,I,(CX+(R-.33)*c,2.92,CZ+(R-.33)*s),(nx,0,nz),w-.16,(w-.16)*.58,1.35,.0);image(k,('e8-index','e8-cam1','e8-drones','e8-cam6')[i%4],(CX+(R-.33)*c,4.22 if 0 else 1.62,CZ+(R-.33)*s),(nx,0,nz),w-.16,.46,1.1,.0);image(k,('e8-cam0','e8-cam4','e8-ligne','e8-cam7')[i%4],(CX+(R-.33)*c,4.24,CZ+(R-.33)*s),(nx,0,nz),w-.16,.46,1.1,.0)
        for h0,h1,m in((.02,1.2,'laqn'),(1.22,2.7,'laqg'),(2.74,4.3,'laqg'),(4.32,5.98,'laqn')): k.boite(m,CX+(R+.27)*c,(h0+h1)/2,CZ+(R+.27)*s,W2-.02,h1-h0,.10,.012,ry=math.atan2(c,s))
        k.boite('ledm',CX+(R+.33)*c,2.72,CZ+(R+.33)*s,W2,.03,.012,0,ry=math.atan2(c,s))
        if i%2==0: lum((CX+(R-2.)*c,2.9,CZ+(R-2.)*s),24,CY)
        if i%4==1: lum((CX+(R+2.1)*c,5.6,CZ+(R+2.1)*s),70,FR,125) if abs(R*c)<17 else None;k.boite('tubf',CX+(R+2.1)*c,Hc-.05,CZ+(R+2.1)*s,1.2,.05,.2,.006,ry=math.atan2(c,s))
    for a in(A0,A1): c,s=math.cos(a),math.sin(a);k.boite('graph',CX+R*c,3.,CZ+R*s,.7,6.,.7,.05,ry=math.atan2(c,s));k.boite('ledm',CX+(R)*c+(.36 if c<0 else -.36),3.,CZ+R*s,.02,5.2,.06,.003)
    anneau(k,'graph',CX,6.,CZ,R-.5,1.,Hc-6.,n*2);anneau(k,'ledm',CX,6.05,CZ,R-.56,.05,.10,64)
    # coupole : anneaux concentriques, couronne lumineuse
    disque(k,'laqn',CX,7.5,CZ,0.01,R-.4,56,False,3)
    for r in(4.6,8.,11.4): anneau(k,'graph',CX,7.22,CZ,r,.34,.28,64);anneau(k,'tubf' if r!=8. else 'ledm',CX,7.20,CZ,r+.10,.14,.03,64)
    for i in range(16): a=i*math.pi/8;k.boite('graph',CX+9.4*math.cos(a),7.38,CZ+9.4*math.sin(a),9.6,.20,.16,.02,ry=-a)
    for i in range(10): a=i*math.pi/5;lum((CX+8.2*math.cos(a),7.0,CZ+8.2*math.sin(a)),62,FR,110)
    # sol de la chambre et pupitre annulaire
    for r,m in((5.6,'inox'),(9.6,'magp'),(13.2,'inox')): anneau(k,m,CX,.002,CZ,r,.10,.003,72)
    g0,g1=math.radians(90+24),math.radians(90-24+360);anneau(k,'laqg',CX,0,CZ,3.75,.75,.98,48,g0,g1,True);anneau(k,'laqn',CX,.98,CZ,3.55,1.1,.10,48,g0,g1,True);anneau(k,'ledm',CX,.70,CZ,4.505,.012,.03,48,g0,g1);m=11
    for i in range(m): a=g0+(g1-g0)*(i+.5)/m;c,s=math.cos(a),math.sin(a);pose(k,'desktop-monitor@2',CX+4.18*c,1.08,CZ+4.18*s,ry=math.atan2(-c,-s),cible=500);image(k,('e8-cam2','e8-vesper','e8-emis','e8-reseau')[i%4],(CX+4.18*c,1.38,CZ+4.18*s),(-c,0,-s),.52,.29,1.4,.045);[k.boite(('ledc','ledm','leda')[(i+j)%3],CX+3.72*math.cos(a+(j-2)*.04),1.085,CZ+3.72*math.sin(a+(j-2)*.04),.05,.012,.03,0,ry=-a) for j in range(5)]
    [pose(k,'office-chair@1',CX+2.7*math.cos(a),0,CZ+2.7*math.sin(a),ry=math.atan2(math.cos(a),math.sin(a))+d) for a,d in((3.6,.2),(5.0,-.4),(.2,.5))]
    k.cyl('graph',(CX,0,CZ),(CX,.42,CZ),1.15,.95,n=32,ch=.03);k.cyl('laqn',(CX,.42,CZ),(CX,.47,CZ),.9,n=32);anneau(k,'ledm',CX,.43,CZ,.92,.05,.045,40);lum((CX,1.6,CZ),70,MA,r=.5)
    # antichambre : trois bureaux d'exploitation, cinq armoires, passage depuis la galerie
    for a,b in((41.9,45.2),(47.8,51.6),(54.1,57.7)):
        c=(a+b)/2;k.entre('laqg',(a,0,-42.5),(b,.74,-41.6),.03);k.boite('laqn',c,.78,-41.9,b-a+.06,.06,1.5,.012);k.boite('ledm',c,.68,-42.52,b-a-.3,.02,.012,.002)
        for q in(-.9,0,.9): pose(k,'desktop-monitor@2',c+q,.81,-41.55,ry=math.pi,cible=500);image(k,('e8-surv','e8-index','e8-cam5')[int(rg.integers(3))],(c+q,1.11,-41.55),(0,0,-1),.52,.29,1.5,.045)
        pose(k,'office-chair@1',c+.2,0,-43.5,ry=.3+rg.uniform(-.5,.5));lum((c,1.4,-42.6),7,CY)
    for a,b,h in((60.3,62.4,2.9),(63.3,65.8,3.2),(66.4,68.4,2.7),(69.3,71.6,3.1),(72.1,74.,2.6)): baie(k,(a+b)/2-(b-a)/4,0,-41.08,math.pi,rg,(b-a)/2,1.2,h,('ledc','ledm','leda'),plein=.7);baie(k,(a+b)/2+(b-a)/4,0,-41.08,math.pi,rg,(b-a)/2,1.2,h,('ledc','ledm','leda'),plein=.7)
    k.entre('graph',(32.9,hs,-55.),(35.3,HL:=9.0,-54.8),.0) if 0 else None;W2_=Face(k,'z',35.15,1);labo(W2_,-55.,-51.,Hc,(),1.4,'laqg','laqb','ledm',2.7) if 0 else None;k.entre('graph',(34.8,hs-.02,-55),(35.3,9.,-40),.02);W.img('j-superv',-47.6,0,0,0) if 0 else None
    S.img('j-superv',50,4.6,7.4,1.45,.14,1.5);S.img('e8-emis',66.,4.7,4.,2.,.14,1.4) if 0 else None;[camera8(F,u,5.2) for F,u in((S,37.5),(E,-58.))];plan(k,'s8-janus',55,.004,-55,8.,2.1,0);plan(k,'s8-fleche',70.6,.004,-57,2.6,1.2,math.pi/2);zebra(k,73.6,74.4,-73,-67);pose(k,'waste-bin@2',59.2,0,-41.2,ry=math.pi);E.pose('korean_fire_extinguisher_01',-63.6,0,.36,cible=900);[k.boite('laqg',x,.24,-58.,2.6,.48,.8,.06) for x in(43,46.4)];pose(k,'data-terminal@1',38.,0,-57.6,ry=.8)
    geometrie.lum=list(LUM);return k.fin()
def observateurs():
    L=[(x,1.7,z) for x in(38.5,46.,53.,61.,71.) for z in(-57.5,-51.,-45.)]
    for r,n in((2.,4),(6.8,9),(11.4,12),(17.4,12)):
        for i in range(n):
            a=i*2*math.pi/n+.3;x,z=CX+r*math.cos(a),CZ+r*math.sin(a)
            if 36.5<x<73.5 and z>-96.5: L.append((x,1.7,z))
    return L+[(73.4,1.7,-70),(30,1.7,-48),(24,1.7,-46),(79,1.7,-70),(37.6,1.7,-94),(72.6,1.7,-94)]
def lumieres(g): nuit8(g,.005);lampes8(g,geometrie.lum)
