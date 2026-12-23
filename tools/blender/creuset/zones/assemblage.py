# L'Assemblage : hall creusé dans la roche, deux chaînes interrompues, bras robotisés, pont roulant, rigole de métal en fusion
from zones.commun import *
CENTRE=(0,3.4,115);DMAX=42;SALE=1.05;MOUILLE=.2;EXPO=7.;VIF=1.
def coque(k,mat,f,nu,nv,e,angle=34):
    """tôle galbée d'épaisseur e : f(u,v) donne la peau extérieure, u et v de 0 à 1"""
    g=bmesh.new();h=1e-3;X=[[np.array(f(i/nu,j/nv)) for i in range(nu+1)] for j in range(nv+1)]
    def nor(i,j):
        u,v=i/nu,j/nv;a=np.array(f(min(1,u+h),v))-np.array(f(max(0,u-h),v));b=np.array(f(u,min(1,v+h)))-np.array(f(u,max(0,v-h)));c=np.cross(a,b);return c/max(np.linalg.norm(c),1e-9)
    A=[[g.verts.new(X[j][i]) for i in range(nu+1)] for j in range(nv+1)];B=[[g.verts.new(X[j][i]-nor(i,j)*e) for i in range(nu+1)] for j in range(nv+1)]
    for j in range(nv):
        for i in range(nu): g.faces.new((A[j][i],A[j][i+1],A[j+1][i+1],A[j+1][i]));g.faces.new((B[j][i],B[j+1][i],B[j+1][i+1],B[j][i+1]))
    for i in range(nu): g.faces.new((A[0][i+1],A[0][i],B[0][i],B[0][i+1]));g.faces.new((A[nv][i],A[nv][i+1],B[nv][i+1],B[nv][i]))
    for j in range(nv): g.faces.new((A[j][0],A[j+1][0],B[j+1][0],B[j][0]));g.faces.new((A[j+1][nu],A[j][nu],B[j][nu],B[j+1][nu]))
    bmesh.ops.recalc_face_normals(g,faces=g.faces);k.bm(mat,g,None,angle)
def plaque(k,mats,x,y,z,t,m='grisc'):
    """blindages de machine ORDRE sur la chaîne : épaulière (0), jambière (1) ou plastron à lames (2)"""
    cre=lambda u,c,l,e: e*max(0,1-abs(u-c)/l)
    if t%3==0:
        def f(u,v):
            a=(u*2-1)*1.28;r=.30+.36*math.sin(math.pi*(.13+.62*v));q=1+cre(u,.5,.07,.10)-cre(u,.27,.05,.07)-cre(u,.73,.05,.07)+cre(v,1.,.12,.10)
            return x+r*1.12*math.sin(a)*q,y+.62-1.02*v-.10*abs(u*2-1)**2,z-.24+r*.98*math.cos(a)*q
        coque(k,mats(m),f,22,9,.035);[k.cyl(mats('fer'),(x+s*.34,y+.30,z+.10),(x+s*.40,y+.32,z+.16),.045,n=12) for s in(-1,1)];b=(y+.60,y+.86)
        k.boite(mats('fer'),x,y-.02,z-.17,.62,.09,.07,.01);k.boite(mats('fer'),x,y+.26,z-.17,.07,.62,.06,.01)
    elif t%3==1:
        def f(u,v):
            a=(u*2-1)*1.32;w=v*1.72;r=.20+.105*math.exp(-((w-.62)/.42)**2)+.045*max(0,1-w/.16)+.03*max(0,(w-1.55)/.17);q=1+cre(u,.5,.09,.20)-cre(abs(u-.5),.27,.05,.10)
            return x+r*math.sin(a)*q,y+.72-w,z-.16+r*1.12*math.cos(a)*q
        coque(k,mats(m),f,20,14,.03);k.cyl(mats('acier'),(x-.27,y+.62,z-.05),(x+.27,y+.62,z-.05),.055,n=14);k.boite(mats('fer'),x,y-.86,z-.03,.30,.10,.34,.02);b=(y+.66,y+.86)
        [k.boite(mats('gris'),x,y+.02-i*.13,z+.205-i*.012,.10,.05,.03,.006) for i in range(4)]
    else:
        for i in range(4):
            l=.62-.075*i
            def f(u,v,i=i,l=l):
                a=(u*2-1);return x+l*math.sin(a*1.15)/math.sin(1.15),y+.46-.30*i-.36*v+.06*a*a,z-.20+.36*math.cos(a*1.15)-.03*i+.045*v-cre(u,.5,.06,.02)
            coque(k,mats(m),f,16,3,.03)
        k.boite(mats('fer'),x,y-.02,z-.02,.12,1.22,.10,.015);[k.cyl(mats('acier'),(x+s*.5,y+.30,z-.02),(x+s*.5,y+.30,z+.05),.05,n=12) for s in(-1,1)];b=(y+.44,y+.86)
    k.boite(mats('ordre'),x,y+(.02 if t%3!=1 else .36),z+(.40 if t%3==0 else .22 if t%3==1 else .19),.20,.10,.03,.006)
    k.cyl(mats('fer'),(x,b[0]-.1,z-.12),(x,b[1],z),.022,n=8);k.boite(mats('fer'),x,b[1],z,.16,.06,.10,.01)
def geometrie():
    k=K();rg=np.random.default_rng(25);z0,z1=84.2,146.2;k.mob=[]
    # dalle percée d'une rigole centrale
    for a,b in((-22.6,-.62),(.62,22.6)): k.quad('sol',(a,0,z1-.3),(b,0,z1-.3),(b,0,z0+.3),(a,0,z0+.3))
    ra,rb=96.,145.7;k.quad('sol',(-.62,0,ra),(.62,0,ra),(.62,0,z0+.3),(-.62,0,z0+.3))
    for s in(-1,1): k.quad('refractf',*[(s*.62,y,z) for y,z in((-1.5,ra),(-1.5,rb),(0,rb),(0,ra))][::s]);k.boite('ferc',s*.66,.004,(ra+rb)/2,.12,.02,rb-ra,.003)
    k.quad('refractf',(-.62,-1.5,ra),(.62,-1.5,ra),(.62,0,ra),(-.62,0,ra));k.quad('refractf',(.62,-1.5,rb),(-.62,-1.5,rb),(-.62,0,rb),(.62,0,rb));ruban(k,'lave',[(0,ra),(0,rb)],.62,-1.25,.32);grillage(k,-.62,.62,ra,rb,-.012)
    [k.boite('ferc',0,-.08,z,1.24,.10,.06,.004) for z in np.arange(ra+1,rb,1.2)]
    # murs : béton jusqu'à 7 m, roche au-dessus, voûte rocheuse
    mur(k,'beton','z',z0,.5,-23,23,0,17,[(-3.02,3.02,0,4.9)]);mur(k,'beton','z',z1-.5,.5,-23,23,0,17,[(-3.02,3.02,0,5.1)])
    for s in(-1,1):
        mur(k,'beton','x',22.3 if s>0 else -22.9,.6,z0,z1,0,7);k.boite('betonc',s*22.2,7.1,115.2,1.1,.3,62,.04);k.boite('enduitb',s*22.28,.9,115.2,.05,1.8,61,.01);k.boite('jauneu',s*22.25,1.84,115.2,.05,.09,61,.006)
    N=np.linspace(0,1,40);Zr=np.arange(z0-.2,z1+1,1.35);G=np.array([[(22.9*(-math.cos(math.pi*t)) if abs(math.cos(math.pi*t))<.97 else 22.9*(-np.sign(math.cos(math.pi*t))),7.+11.5*math.sin(math.pi*t)**.7,z) for z in Zr] for t in N])
    rocher(k,'roche',G,1.5,lambda p:np.array([p[0]/23,max(.2,(p[1]-7)/11),0]),.75,1.2,21.)
    # ossature : poteaux rivetés, chemin de roulement, fermes
    ZP=[89.4,99.6,109.8,120.,130.2,140.4]
    for z in ZP:
        for s in(-1,1): poteau(k,s*20.9,z,0,11.2,.5,'ferc');k.boite('ferc',s*20.4,11.1,z,1.5,.16,.5,.02);k.profil('ferc',[(-.05,-.05),(.05,-.05),(.05,.05),(-.05,.05)],(s*20.7,9.6,z),(s*19.8,11.0,z))
        treillis(k,(-20.9,12.6,z),(20.9,12.6,z),1.5,.55,'fer',.10,1.9)
    for s in(-1,1): k.ipe('ferc',(s*19.75,11.5,z0+.6),(s*19.75,11.5,z1-.6),.62,.30,.022);k.boite('acier',s*19.75,11.85,115.2,.09,.09,61,.006)
    # pont roulant (groupe mobile « pont ») et sa charge : une plaque ventrale de CERBÈRE
    piece(k,('jaune','jauneu','fer','ferc','acier','noir','grisc','ordre','ambre'),'pont');q=lambda m:m+'@pont';zp=117.;k.mob.append(dict(n='pont',x=0,z=zp))
    for d in(-.95,.95): k.boite(q('jaune'),0,12.45,zp+d,39.8,.85,.42,.03);[k.boite(q('jaune'),x,12.45,zp+d*1.02,.05,.78,.46,.004) for x in np.arange(-18,18.1,2.0)]
    for s in(-1,1): k.boite(q('jaune'),s*19.75,12.25,zp,.62,.7,3.3,.04);[k.cyl(q('fer'),(s*19.75-.1,12.02,zp+v),(s*19.75+.1,12.02,zp+v),.17,n=20) for v in(-1.2,1.2)]
    k.boite(q('fer'),4.2,13.1,zp,1.9,.5,2.3,.05);k.cyl(q('ferc'),(3.3,13.55,zp),(5.1,13.55,zp),.42,n=26);k.boite(q('noir'),-14,11.6,zp+1.4,1.4,1.2,1.2,.05);k.boite(q('ambre'),4.2,13.42,zp+1.0,.2,.14,.14,.03)
    for d in(-.16,.16): k.cyl(q('acier'),(4.2+d,12.9,zp),(4.2+d,8.7,zp),.018,n=6,bouts=False)
    k.boite(q('jaune'),4.2,8.45,zp,.6,.6,.34,.06);k.tuyau(q('acier'),[(4.2,8.15,zp),(4.2,7.9,zp),(4.42,7.72,zp),(4.2,7.52,zp),(3.98,7.72,zp)],.05,10,.12)
    for s in(-1,1): k.cyl(q('acier'),(4.2,7.6,zp),(4.2+s*1.25,6.55,zp),.02,n=6,bouts=False)
    g=bmesh.new();Q=[(-1.6,.8),(-1.9,-.3),(-1.0,-1.35),(1.0,-1.35),(1.9,-.3),(1.6,.8),(.6,1.05),(-.6,1.05)];a=[g.verts.new((4.2+u,5.6+v,zp-.22)) for u,v in Q];b=[g.verts.new((4.2+u*.84,5.6+v*.84,zp+.34)) for u,v in Q];g.faces.new(a);g.faces.new(b[::-1]);[g.faces.new((a[i],b[i],b[(i+1)%8],a[(i+1)%8])) for i in range(8)];bmesh.ops.recalc_face_normals(g,faces=g.faces);bmesh.ops.bevel(g,geom=g.edges[:],offset=.05,segments=2,profile=.5,affect='EDGES');k.bm(q('grisc'),g,None,30)
    k.boite(q('ordre'),4.2,5.75,zp+.36,1.1,.34,.05,.015);[k.boite(q('fer'),4.2+u*.62,5.3,zp+.36,.10,1.1,.08,.02) for u in(-1,1)]
    # convoyeurs au sol : châssis, rouleaux, tapis, moteurs, éléments en attente
    for s in(-1,1):
        for a,b in((92.,111.6),(117.4,138.)):
            x=s*9.;L=b-a;c=(a+b)/2
            for e in(-1,1): k.profil('jaune',[(-.03,-.16),(.03,-.16),(.03,.16),(-.03,.16)],(x+e*1.02,.80,a),(x+e*1.02,.80,b));k.boite('ferc',x+e*1.07,1.02,c,.03,.12,L,.006)
            for z in np.arange(a+.6,b,2.1): [k.boite('ferc',x+e*.98,.33,z,.10,.66,.10,.006) for e in(-1,1)];k.boite('ferc',x,.30,z,1.9,.08,.07,.004)
            for z in np.arange(a+.16,b,.33): k.cyl('acier',(x-.99,.84,z),(x+.99,.84,z),.075,n=9,bouts=False)
            k.boite('caout',x,.925,c,1.72,.022,L-.1,.004);k.solide(x,c,2.2,L,.96,0,'metal',nom='convoyeur')
            for z in(a+.02,b-.02): k.cyl('ferc',(x-1.0,.80,z),(x+1.0,.80,z),.17,n=20)
            k.boite('bleu',x+s*1.4,.55,b-1.2,.5,.5,.9,.05);k.cyl('ferc',(x+s*1.1,.75,b-1.2),(x+s*1.35,.75,b-1.2),.12,n=16);k.solide(x+s*1.4,b-1.2,.55,.95,.85,0,'metal')
            for i,z in enumerate(np.arange(a+2.6,b-1,4.4)):
                if (i+int(a))%4==3: continue
                w,h,d=((1.3,.7,1.9),(1.1,1.05,1.5),(1.45,.55,2.2))[(i+(s>0))%3];k.boite('fer',x,.99,z,w+.1,.10,d+.1,.01)
                if (i+(s>0))%3==1: k.cyl('grisc',(x,1.04+.36,z-d/2),(x,1.04+.36,z+d/2),.36,n=26,ch=.03);k.cyl('fer',(x,1.4,z-d/2-.09),(x,1.4,z+d/2+.09),.22,n=20);[k.cyl('ordre',(x,1.4,z+v),(x,1.4,z+v+.05),.37,n=26) for v in(-.4,.35)];[k.boite('ferc',x+u*.3,1.12,z,.1,.2,d*.8,.01) for u in(-1,1)];h=.76
                else: k.boite('grisc',x,1.04+h/2,z,w,h,d,.14,2);k.boite('fer',x,1.04+h*.55,z,w+.03,h*.26,d*.7,.03);k.boite('ordre',x,1.045+h,z,w*.34,.02,d*.5,.004);[k.cyl('ferc',(x+u*w*.42,1.2,z+v*d*.36),(x+u*(w*.5+.07),1.2,z+v*d*.36),.10,n=14) for u in(-1,1) for v in(-1,1)]
                k.solide(x,z,w,d,h,1.04,'metal')
    # rupture des chaînes : portique de contrôle couché, plaques tombées
    for s,z in((-1,114.4),(1,114.6)): caissep(k,s*12.6,z,1.6,1.1,1.2,.2*s,'gris')
    k.boite('toler',-8.7,.42,114.6,2.4,.10,1.6,.03,ry=.3,rz=.22);k.solide(-8.7,114.6,2.4,1.6,.7,0,'metal',.3)
    # bras robotisés le long des chaînes
    for i,(x,z,ry,a1,a2,a3) in enumerate(((-12.1,97.6,math.pi/2,.55,-1.3,-.8),(-12.1,106.4,math.pi/2+.3,.2,-1.6,-.5),(12.1,101.4,-math.pi/2,.5,-1.25,-.7),(12.1,123.4,-math.pi/2-.2,.35,-1.5,-.9),(-12.1,124.6,math.pi/2,.6,-1.2,-.6),(-12.1,133.2,math.pi/2-.25,.25,-1.55,-.7))): k.mob.append(bras(k,x,z,ry,f'bras{i}','jaune' if i%2==0 else 'jaune',a1,a2,a3))
    # convoyeur aérien : rail et plaques suspendues (groupes mobiles « chaineG » et « chaineD »)
    for s,n in((-1,'chaineG'),(1,'chaineD')):
        x=s*5.2;k.ipe('ferc',(x,6.95,z0+.4),(x,6.95,z1-.4),.22,.12,.012);[k.boite('ferc',x,9.4,z,.08,4.7,.08,.004) for z in ZP];piece(k,('grisc','gris','fer','acier','ordre'),n);q=lambda m,n=n:m+'@'+n;k.mob.append(dict(n=n,pas=4.12))
        for i in range(15):
            z=z0+2.16+i*4.12;k.boite(q('fer'),x,6.78,z,.20,.14,.34,.02);[k.cyl(q('acier'),(x-.09,6.86,z+v),(x+.09,6.86,z+v),.05,n=10) for v in(-.12,.12)];k.cyl(q('acier'),(x,6.7,z),(x,5.95,z),.014,n=6,bouts=False);plaque(k,q,x,5.1,z,(0 if s<0 else 1),'grisc')
        for z,v in((z0+.52,1),(z1-.52,-1)): k.boite('noir',x,5.35,z,1.9,3.5,.05,.01);k.boite('ferc',x,7.2,z,2.3,.25,.16,.02);[k.boite('ferc',x+u*1.05,5.4,z,.2,3.7,.16,.02) for u in(-1,1)];[k.boite('caout',x+u*.24,5.35,z+v*.05,.22,3.4,.02,.003) for u in(-3,-2,-1,0,1,2,3)]
    # passerelles hautes de surveillance contre les murs
    for s in(-1,1):
        x=s*21.;grillage(k,min(s*19.9,s*22.1),max(s*19.9,s*22.1),z0+1,z1-1,5.2,'caillebotisf');k.ipe('fer',(s*19.95,5.06,z0+.8),(s*19.95,5.06,z1-.8),.2,.1,.01);garde_corps(k,[(s*19.95,5.2,z0+1),(s*19.95,5.2,z1-1)],pas=2.4,col=False)
        for z in ZP: k.boite('fer',s*21.2,4.98,z+1.2,2.1,.14,.1,.01)
    # couverts : blocs moteurs sur berceau, palettes de tôle, tourets, caisses
    for x,z,ry in((-3.4,104.2,.1),(3.6,129.0,-.08)):
        M=pose(ry,x,0,z);k.boite('bois',*M(0,.09,0),2.3,.18,1.3,.01,ry=ry);k.boite('fonte',*M(0,.62,0),1.7,.86,.86,.06,2,ry=ry);k.boite('fer',*M(0,1.12,0),1.4,.22,.6,.04,ry=ry);[k.cyl('acier',M(-.6+i*.4,1.2,0),M(-.6+i*.4,1.38,0),.11,n=16) for i in range(4)];k.cyl('ferc',M(.85,.62,0),M(1.08,.62,0),.34,n=28);k.solide(x,z,2.2,1.05,1.35,0,'metal',ry)
    for x,z,ry in((3.4,107.2,.05),(-3.6,124.4,-.06),(16.6,95.2,.0),(-16.4,117.2,.05)):
        M=pose(ry,x,0,z);[k.boite('bois',*M(u,.06,0),.14,.12,1.5,.008,ry=ry) for u in(-.9,0,.9)]
        for i in range(9): k.boite('acier' if i%3 else 'tole',*M(rg.uniform(-.04,.04),.15+i*.075,rg.uniform(-.04,.04)),2.3,.06,1.4,.006,ry=ry+rg.uniform(-.02,.02))
        k.solide(x,z,2.35,1.45,.80,0,'metal',ry)
    caissep(k,16.4,109.6,1.8,1.2,1.2,.1);caissep(k,16.6,111.2,1.4,1.,1.,-.15,'vert');caissep(k,16.45,109.7,1.3,.8,.9,.25,'gris',y=1.2);caissep(k,-16.8,107.6,1.8,1.2,1.2,-.1);caissep(k,16.9,140.6,1.8,1.3,1.2,.0);caissep(k,-16.6,140.2,1.7,1.2,1.2,.08,'vert')
    bobine(k,-16.6,96.4,.85,.9,ry=.2);bobine(k,16.2,127.0,.95,1.0,ry=1.3,cab='cable');bobine(k,-17.0,130.6,.7,.8,ry=-.4)
    muret(k,-3.6,136.6,2.4);muret(k,4.0,138.2,2.4,ry=-.08);muret(k,3.6,97.6,2.4,ry=.06)
    [fut(k,x,0,z,m) for x,z,m in((-20.4,93.0,'bleu'),(-19.7,93.4,'rouille'),(-20.3,93.8,'bleu'),(20.2,134.6,'rouille'),(19.6,135.2,'jaune'))]
    # établis et armoires
    for s,z in((1,116.),(-1,102.8)):
        x=s*21.4;k.boite('bois',x,.93,z,.95,.07,4.2,.012);[k.boite('ferc',x+u*.38,.45,z+v*1.9,.07,.9,.07,.005) for u in(-1,1) for v in(-1,0,1)];k.boite('fer',x,.3,z,.85,.03,4.,.004);k.solide(x,z,.95,4.2,.97,0,'wood');k.boite('gris',s*22.2,1.9,z,.05,1.1,3.8,.01)
        for i in range(13): k.boite(('acier','rouge','fer')[i%3],s*22.14,1.5+.5*rg.random(),z-1.7+i*.28,.03,.24+.12*rg.random(),.035,.005)
        k.boite('fer',x,1.06,z+1.2,.34,.2,.5,.03);k.cyl('acier',(x-.1,1.2,z+1.2),(x-.42*1,1.2,z+1.2),.02,n=8);k.boite('rouge',x,1.08,z-1.1,.42,.24,.7,.02)
    armoire(k,-21.9,113.4,math.pi/2,2.4,2.1,.6);armoire(k,21.9,104.2,-math.pi/2,2.4,2.1,.6,'vert');reserve(k,RES[2][0]-.9,RES[2][1],(1,0,0))
    porte(k,1,1);porte(k,2,-1)
    for i in(4,5,6): pupitre(k,PUP[i])
    # réseaux
    gaine(k,(-17.4,9.2,z0+.6),(-17.4,9.2,z1-.6),.55,haut=12.0,pas=2.4);conduite(k,[(17.6,8.6,z0+.6),(17.6,8.6,z1-.6)],.17,'vert',5.1,n=14);conduite(k,[(18.2,8.6,z0+.6),(18.2,8.6,139),(22.1,8.6,139),(22.1,.05,139)],.11,'rouge',5.1,n=12);k.chemin('galva',(21.9,6.3,z0+.6),(21.9,6.3,z1-.6),.4,.08,[('cable',.024),('noir',.02),('cable',.02)]);k.chemin('galva',(-21.9,6.3,z0+.6),(-21.9,6.3,z1-.6),.4,.08,[('cable',.024),('noir',.02)])
    # marquage, enseignes
    for s in(-1,1): k.boite('jauneu',s*1.5,.004,115.2,.10,.006,60,0);[k.boite('jauneu',s*7.2,.004,z,.10,.006,2.4,0) for z in np.arange(92,139,4)]
    bandes(k,-2.6,2.6,143.6,144.4,.0055);[k.image('chaine'+('1' if s<0 else '2'),(s*22.26,3.2,115.2-s*3.),(0,0,s*6.),(0,2.0,0),.24) for s in(-1,1)]
    k.boite('ordre',11.5,8.6,z1-.56,7,2.4,.06,.02);k.image('produire',(14.7,7.6,z1-.60),(-6.4,0,0),(0,2.0,0),.24);k.image('fonderie',(-4.6,2.4,z1-.52),(-0.01-1.9,0,0),(0,.48,0),.3)
    # lampes suspendues : quelques-unes seulement
    for x,z,on in((0,90.8,1),(-9,95.4,1),(9,95.4,0),(9,105.4,1),(-9,109.,0),(0,112.2,0),(-9.4,121.6,1),(9.4,119.4,0),(0,126.4,1),(9.4,133.8,1),(-9.4,137.2,0),(0,141.4,1),(-17.5,103,0),(17.4,114,1),(-17.4,131.2,1)):
        y=6.1 if abs(x)>1 else 7.4;suspension(k,x,y,z,12.1,'blancb' if on else 'papier',.42)
        if on: k.lum.append(('spot',(x,y-.12,z),(x,0,z),240 if abs(x)>1 else 290,(1,.86,.66),104,False))
    for s,z in((1,116.),(-1,102.8)): reglette(k,s*22.0,2.65,z,2.0,'z','sodiumb');k.lum.append(('spot',(s*21.8,2.6,z),(s*21.2,.9,z),20,(1,.76,.46),140,False))
    eclats(k,'betonc',-6.4,114.2,1.8,1.6,40,rg,0,(.03,.16));flaque(k,15.4,121.6,1.9,.9,rg,.005,.4);flaque(k,-15.6,111.8,1.5,.7,rg,.005,1.);[flaque(k,x,z,.6,.35,rg,.0045,.3,'huile') for x,z in((-11.0,101.),(10.9,126.4),(4.6,104.))]
    return fin(k,'assemblage')
def observateurs(): return grilleobs(-19,19,86,145,9,13,(.9,1.75))+grilleobs(-14,14,88,142,4,6,(4.5,))
def lumieres(g): g['nuit'](.0);allume(g,'assemblage')
