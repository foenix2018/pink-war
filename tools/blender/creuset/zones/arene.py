# L'arène de CERBÈRE : disque de quatre-vingt-deux mètres, douve de lave, coupole de roche cerclée d'acier, réacteur suspendu
from zones.commun import *
CENTRE=(0,6,306);DMAX=30;SALE=1.05;EXPO=7.;VIF=1.;MOUILLE=.15;COUPE=1.5
CX,CZ,R0,RM,HD=ARN['x'],ARN['z'],ARN['r'],ARN['mur'],ARN['haut'];TAU=2*math.pi
pol=lambda r,a,y=0.:(CX+r*math.sin(a),y,CZ+r*math.cos(a))
def anneau(k,mat,r0,r1,y,n=96,y1=None,a0=0.,a1=TAU,sens=1):
    y1=y if y1 is None else y1;T=[]
    for i in range(n):
        a,b=a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n;p=[pol(r0,a,y),pol(r1,a,y1),pol(r1,b,y1),pol(r0,b,y)];t=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]];T+=t if sens>0 else [x[::-1] for x in t]
    k.tri(mat,T)
def secteur(k,mat,r0,r1,a0,a1,y0,y1,ch=.02,n=4):
    """bloc courbe entre deux rayons et deux angles"""
    g=bmesh.new();A=[a0+(a1-a0)*i/n for i in range(n+1)];V=[[g.verts.new(pol(r,a,y)) for a in A] for r,y in((r0,y0),(r1,y0),(r1,y1),(r0,y1))]
    for i in range(n): [g.faces.new((V[j][i],V[(j+1)%4][i],V[(j+1)%4][i+1],V[j][i+1])) for j in range(4)]
    g.faces.new([V[j][0] for j in range(4)][::-1]);g.faces.new([V[j][n] for j in range(4)]);bmesh.ops.recalc_face_normals(g,faces=g.faces)
    if ch: bmesh.ops.bevel(g,geom=[e for e in g.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.5],offset=ch,segments=1,profile=.5,affect='EDGES')
    k.bm(mat,g,None,30)
def geometrie():
    k=K();rg=np.random.default_rng(65);k.mob=[];ponts=lambda a:min(abs((a+math.pi)%TAU-math.pi),abs((a)%TAU-math.pi))   # écart angulaire aux deux passages (z− et z+)
    # disque : dalles rayonnantes, deux rainures circulaires sous caillebotis au-dessus du métal
    bandesr=[(0,6.2,12,'solf'),(6.2,13.4,24,'sol'),(14.6,21.8,36,'sol'),(21.8,29.4,48,'solf'),(30.6,36,60,'sol'),(36,41.05,60,'solf')]
    for r0,r1,n,m in bandesr:
        for i in range(n):
            a,b=TAU*i/n,TAU*(i+1)/n;j=.012;e0=j/max(r0,.5);e1=j/r1;c=3;P=[pol(max(r0+j,.0),a+e0+(b-a-2*e0)*q/c) for q in range(c+1)]+[pol(r1-j,b-e1-(b-a-2*e1)*q/c) for q in range(c+1)];M_=m if (i*7+int(r0))%9 else 'betonf'
            for q in range(c): k.tri(M_,[[P[q],P[2*c+1-q],P[2*c-q]],[P[q],P[2*c-q],P[q+1]]])
        anneau(k,'noir',max(.01,r0),r1,-.012,48)
    for r in(13.4,29.4):
        T=[];U=[];n=int(r*5)
        for i in range(n):
            a,b=TAU*i/n,TAU*(i+1)/n;p=[pol(r,a,-.012),pol(r+1.2,a,-.012),pol(r+1.2,b,-.012),pol(r,b,-.012)];L=(b-a)*r;u=[(0+i*L/.264,0),(i*L/.264,1.2/.264),((i+1)*L/.264,1.2/.264),((i+1)*L/.264,0)];T+=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]];U+=[[u[0],u[1],u[2]],[u[0],u[2],u[3]]]
        k.tri('caillebotis',T,None,U);anneau(k,'refractf',r,r,-1.3,72,0,sens=1);anneau(k,'refractf',r+1.2,r+1.2,0,72,-1.3,sens=1);T=[];U=[]
        for i in range(72):
            a,b=TAU*i/72,TAU*(i+1)/72;p=[pol(r,a,-1.15),pol(r+1.2,a,-1.15),pol(r+1.2,b,-1.15),pol(r,b,-1.15)];s=r*.22;u=[(a*s,0),(a*s,.3),(b*s,.3),(b*s,0)];T+=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]];U+=[[u[0],u[1],u[2]],[u[0],u[2],u[3]]]
        k.tri('lavem',T,None,U)
        for q in(r-.09,r+1.29): anneau(k,'ferc',q-.09,q+.09,.004,96)
        for i in range(int(r*1.6)): a=TAU*i/int(r*1.6);k.boite('ferc',*pol(r+.6,a,-.08),1.24,.10,.07,.004,ry=a+math.pi/2)
    # emblème et rails radiaux
    for i in range(12): a=TAU*i/12+TAU/24;[k.quad('acier',*[pol(r,a+s/r,.0035) for r,s in((15.2,-.07),(28.8,-.07),(28.8,.07),(15.2,.07))])]
    anneau(k,'jauneu',5.95,6.1,.004,72);anneau(k,'ordref',2.4,2.9,.004,60)
    for i in range(3): a=TAU*i/3;k.tri('ordref',[[pol(2.3,a-.5,.004),pol(2.3,a+.5,.004),pol(.4,a,.004)]])
    # parapet, douve, mur
    n=60
    for i in range(n):
        a,b=TAU*i/n,TAU*(i+1)/n;m=(a+b)/2
        if ponts(m)<.085: continue
        secteur(k,'betonc' if i%5 else 'beton',41.15,41.75,a+.0012,b-.0012,-.4,1.12,.03,2);secteur(k,'ferc',41.10,41.80,a+.004,b-.004,1.10,1.16,.008,2);c=pol(41.45,m);k.solide(c[0],c[2],4.4,.66,1.16,0,'concrete',m)
        if i%5==0: secteur(k,'jauneu',41.12,41.16,a+.01,b-.01,.82,1.0,0,2)
    anneau(k,'refractf',41.75,41.75,.2,96,-3.,sens=1);T=[];U=[]
    for i in range(120):
        a,b=TAU*i/120,TAU*(i+1)/120;p=[pol(41.7,a,-1.3),pol(46.6,a,-1.3),pol(46.6,b,-1.3),pol(41.7,b,-1.3)];u=[(a*9,0),(a*9,.95),(b*9,.95),(b*9,0)];T+=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]];U+=[[u[0],u[1],u[2]],[u[0],u[2],u[3]]]
    k.tri('lavem',T,None,U)
    # paroi basse : panneaux de béton entre vingt-quatre contreforts d'acier
    for i in range(24):
        a=TAU*i/24;p=ponts(a+TAU/48)
        for j in range(3):
            u0,u1=a+TAU/24*j/3,a+TAU/24*(j+1)/3
            if ponts((u0+u1)/2)<.10: secteur(k,'beton',46.,47.,u0,u1,6.6,13.,.03,2);continue
            secteur(k,'beton' if (i+j)%4 else 'betonf',46.,47.,u0+.0006,u1-.0006,-3.,4.4,.03,2);secteur(k,'betonf',46.1,47.,u0+.0006,u1-.0006,4.45,8.8,.03,2);secteur(k,'beton' if (i*j)%3 else 'betonf',46.,47.,u0+.0006,u1-.0006,8.85,13.,.03,2)
        if ponts(a)>.09:
            q=pol(45.5,a);k.boite('ferc',q[0],5.,q[2],.9,16,1.0,.03,ry=a);k.boite('fer',*pol(44.96,a,5.),.5,15.6,.12,.02,ry=a)
            for y in(1.6,4.6,7.6,10.6): k.boite('acier',*pol(44.9,a,y),.7,.18,.10,.01,ry=a)
    secteur_=[secteur(k,'ferc',45.2,47.,TAU*i/24,TAU*(i+1)/24,13.,13.7,.03,4) for i in range(24)]
    # coupole : roche, douze arcs à treillis, anneaux de liernes
    na,nh=108,37;G=np.array([[(CX+46.6*math.cos(t)**.82*math.sin(a),13.4+(HD-13.4)*math.sin(t),CZ+46.6*math.cos(t)**.82*math.cos(a)) for t in np.linspace(0,1.53,nh)] for a in np.linspace(0,TAU,na+1)])
    A=rocher(k,'roche',G[::-1],2.6,lambda p:np.array([(p[0]-CX)/47,max(.0,(p[1]-13)/33),(p[2]-CZ)/47]),.5,1.6,0.)
    for i in range(12):
        a=TAU*i/12+TAU/24;P=[(44.9*math.cos(t)**.86,13.6+27.6*math.sin(t)) for t in np.linspace(0,1.33,12)]
        for (r0,y0),(r1,y1) in zip(P,P[1:]): treillis(k,pol(r0,a,y0),pol(r1,a,y1),1.5,.7,'fer',.15,1.9,haut=(-math.sin(a)*.6,.8,-math.cos(a)*.6))
        k.boite('ferc',*pol(44.7,a,13.4),1.8,1.4,1.6,.05,ry=a)
    for t in(.38,.76,1.10):
        r,y=43.8*math.cos(t)**.86,13.2+27.2*math.sin(t);[k.cyl('fer',pol(r,TAU*i/48,y),pol(r,TAU*(i+1)/48,y),.13,n=8,bouts=False) for i in range(48)]
    # réacteur : carter suspendu, anneaux, cœur de plasma, douze conduites
    y0=26.5
    for (r0,a0),(r1,a1),m in(((5.4,46.),(5.4,40.6),'ferc'),((5.4,40.6),(3.6,39.2),'gris'),((3.6,39.2),(3.6,37.8),'fer'),((3.5,29.4),(3.5,28.2),'fer'),((3.5,28.2),(2.3,27.0),'gris'),((2.3,27.0),(1.0,26.4),'ferc')): k.cyl(m,(CX,a0,CZ),(CX,a1,CZ),r0,r1,n=40)
    k.cyl('plasma',(CX,29.4,CZ),(CX,37.8,CZ),1.7,n=32,bouts=False);None
    for i in range(8):
        a=TAU*i/8;k.boite('ferc',CX+3.1*math.sin(a),33.6,CZ+3.1*math.cos(a),.42,8.6,.7,.04,ry=a);[k.boite('acier',CX+2.72*math.sin(a),30.4+j*1.05,CZ+2.72*math.cos(a),.62,.16,.24,.02,ry=a) for j in range(7)]
    for y in(30.6,32.6,34.6,36.6): k.tuyau('cuivre',[(CX+3.55*math.cos(t),y,CZ+3.55*math.sin(t)) for t in np.linspace(0,TAU,41)],.17,10,.05,1)
    for i in range(12):
        a=TAU*i/12;k.tuyau('rouille' if i%3 else 'cuivre',[pol(4.6,a,40.9),pol(7.5,a,42.),pol(16,a,40.2),pol(28,a,34.6),pol(37.6,a,24.8),pol(43.6,a,14.2),pol(45.0,a,8.)],.26,10,2.5,4)
    k.boite('ordre',CX,41.9,CZ-5.45,3.2,1.4,.08,.02);[k.cyl('fer',(CX+2.0*math.cos(t),26.9,CZ+2.0*math.sin(t)),(CX+1.1*math.cos(t),24.9,CZ+1.1*math.sin(t)),.13,.05,n=10) for t in np.arange(6)*TAU/6]
    # passages au-dessus de la douve
    for z0,z1,w,i,c in((258.2,265.4,2.8,5,1),(346.6,352.2,2.6,6,-1)):
        k.entre('betonc',(-w-.35,-1.0,z0),(w+.35,-.012,z1),.03);k.quad('larmee',(-w,.0,z1),(w,.0,z1),(w,.0,z0),(-w,.0,z0));[garde_corps(k,[(s*(w+.08),0,z0+.7 if c>0 else z0),(s*(w+.08),0,z1 if c>0 else z1-.7)]) for s in(-1,1)];[k.boite('jauneu',s*(w-.12),.005,(z0+z1)/2,.12,.006,z1-z0,0) for s in(-1,1)]
        zz=z0 if c>0 else z1;l=PORTES[i]['l'];hh=PORTES[i]['h']
        for s in(-1,1): k.entre('betonc',(s*(l/2+.40),-1.,zz),(s*(l/2+2.6),hh+1.6,zz+c*2.0),.05);k.solide(s*(l/2+1.5),zz+c*1.0,2.2,2.,hh+1.6,0,'concrete')
        k.entre('betonc',(-l/2-2.6,hh+.62,zz),(l/2+2.6,hh+2.4,zz+c*2.0),.05);k.boite('ordre',0,hh+1.5,zz+c*2.03,4.4,1.0,.05,.012);porte(k,i,c);bandes(k,-w,w,z1-.9 if c>0 else z0+.2,z1-.2 if c>0 else z0+.9,.0055)
    k.image('cerbere',(-2.1,PORTES[5]['h']+1.06,260.27),(4.2,0,0),(0,.9,0),.3)
    # couverts : écrans blindés, socles d'ancrage, gravats ; jamais plus de 2,3 m
    def ecran(x,z,ry,l=3.4,h=2.2):
        M=pose(ry,x,0,z);k.boite('betonc',*M(0,.20,0),l+.3,.40,1.1,.05,ry=ry);k.boite('ferc',*M(0,.38+h/2-.2,0),l,h-.36,.34,.03,ry=ry);[k.boite('gris',*M(0,.42+h/2-.2,s*.20),l-.24,h-.62,.07,.02,ry=ry) for s in(-1,1)]
        for u in np.linspace(-l/2+.12,l/2-.12,4): [k.boite('fer',*M(u,h*.52,s*.24),.14,h-.5,.08,.015,ry=ry) for s in(-1,1)]
        k.boite('jauneu',*M(0,h-.05,0),l,.10,.38,.012,ry=ry);[k.profil('fer',[(-.06,-.06),(.06,-.06),(.06,.06),(-.06,.06)],M(s*l*.36,1.5,-.22),M(s*l*.36,.38,-.60)) for s in(-1,1)];k.solide(x,z,l,.42,h,0,'metal',ry);k.solide(x,z,l+.3,1.1,.40,0,'concrete',ry)
    # en couronne près du bord : le gardien garde tout le centre pour se déplacer et pivoter
    rd=lambda r,d:(CX+r*math.cos(math.radians(d)),CZ+r*math.sin(math.radians(d)))
    for r0,d in((36.2,22),(36.2,158),(36.2,-22),(36.2,-158),(36.2,68),(36.2,112),(36.2,-66),(36.2,-114),(32.,-90),(33.6,90)): ecran(*rd(r0,d),-math.radians(d+90))
    for i,(x,z) in enumerate(rd(37.6,d) for d in(0,180,-42,-138,45,135)): # socles d'ancrage des câbles du réacteur
        k.cyl('betonc',(x,0,z),(x,1.5,z),1.75,1.45,n=8);k.cyl('ferc',(x,1.5,z),(x,1.72,z),1.25,n=24);k.cyl('acier',(x,1.72,z),(x,2.2,z),.34,n=18);k.solide(x,z,3.3,3.3,1.72,0,'concrete',disque=True);d=np.array([x-CX,z-CZ]);d/=np.linalg.norm(d);[k.cyl('fer',(x+.95*math.cos(t),1.72,z+.95*math.sin(t)),(x+.95*math.cos(t),1.9,z+.95*math.sin(t)),.08,n=6) for t in np.arange(8)*TAU/8]
    for x,z,n in((-7.5,293.6,9),(9.2,317.8,9),(-18.2,309.6,7),(19.4,303.4,7)): eclats(k,'betonc',x,z,1.5,1.2,n*4,rg,0,(.05,.34))
    for d,ry in((-149,.5),(31,.5),(149,-.5),(-31,-.5)): caissep(k,*rd(38,d),2.0,1.4,1.4,ry)
    reserve(k,RES[6][0],RES[6][1],(0,0,-1));pupitre(k,PUP[13])
    [flaque(k,x,z,rx,rz,rg,.005,.4) for x,z,rx,rz in((-9.,280.,1.8,.8),(17.4,311.,2.,.9),(-4.6,321.,1.5,.8))]
    # projecteurs de service sur les contreforts : la dalle reste lisible, la coupole reste dans l'ombre
    for i,on in((2,1),(4,1),(8,1),(10,1),(14,1),(16,1),(20,1),(22,1)):
        a=TAU*i/24;p=pol(44.6,a,9.4);v=pol(26,a,0);projo(k,p,v,11500 if on else 0,(1,.84,.68),'sodiumb' if on else 'papier',52,'fer',t=.7)
    for z,c,h in((260.4,1,7.0),(350.0,-1,6.0)): k.lum.append(('spot',(0,h+.1,z),(0,0,z+c*4),110,(1,.72,.42),130,False));applique(k,0,h-.4,z-c*.05,(0,-.2,c),'sodiumb',.16)
    return fin(k,'arene')
def observateurs(): return [pol(r,TAU*i/n+.1,1.75) for r,n in((3,3),(12,8),(22,12),(31,16),(39,24)) for i in range(n)]+[(x,1.7,z) for x in(-1.6,1.6) for z in(259.8,263,349,351)]+[pol(20,TAU*i/6,8.) for i in range(6)]
def lumieres(g): g['nuit'](.0);allume(g,'arene')
