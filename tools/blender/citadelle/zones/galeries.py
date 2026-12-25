# 06 · Les Entrailles : galeries techniques sous la citadelle, cellule des pompes, cellule de maintenance, porte blindée.
from zones.citadelle import *
CENTRE=(27.6,-1.2,-318);DMAX=30;SALE=1.3;EXPO=4.4;MOUILLE=.85;POSE=0;KVU=2;COUPE=.9
Y=-3.11;H=5.34;ZE=-307.3
MURS=[(21.35,-312.35,.68,16.55),(21.63,-326.41,.68,1.35),(33.92,-308.58,.61,8.30),(33.92,-323.26,.61,8.65),(22.45,-336.01,.71,19.79),(34.04,-333.76,.67,14.94),(34.04,-347.47,.67,.33),(15.10,-322.83,.64,6.66),(18.36,-319.68,6.75,.67),(18.36,-325.93,6.75,.69),(40.35,-315.23,.68,6.50),(37.20,-312.17,6.56,.69),(37.20,-318.47,6.56,.70),(28.35,-347.58,12.42,.76)]
G=dict(x=27.5,z=-331.75,half=4.55,h=5.25)
CIN=(-308.4,-311.0,-319.6,-326.2,-334.3,-337.4,-340.4)
VENT=((26.8,-314.9,1.9),(29.2,-322.8,1.9),(28.4,-344.2,1.7))
def helice(k,nom,c,r,axe='y',n=7,mat='galva'):
    """hélice : pales vrillées, moyeu ; groupe mobile et son pivot"""
    piece(k,(mat,'fer','acier'),nom);q=lambda m:m+'@'+nom;c=np.array(c,float);a=np.array({'y':(0,1,0),'x':(1,0,0),'z':(0,0,1)}[axe],float);u=np.array({'y':(1,0,0),'x':(0,1,0),'z':(1,0,0)}[axe],float);v=np.cross(a,u)
    k.cyl(q('fer'),c-a*.13,c+a*.13,r*.20,n=24);k.cyl(q('acier'),c-a*.20,c-a*.13,r*.08,r*.16,n=18);T=[]
    for i in range(n):
        t=i*2*math.pi/n;P=[]
        for s in np.linspace(0,1,6):
            rr=r*(.19+.77*s);tw=.95-.55*s;w=r*(.13+.09*math.sin(math.pi*min(1,s*1.1)));e=u*math.cos(t+s*.22)+v*math.sin(t+s*.22);f=np.cross(a,e);d=f*math.cos(tw)+a*math.sin(tw);P.append((c+e*rr-d*w,c+e*rr+d*w))
        for (p0,p1),(q0,q1) in zip(P,P[1:]): T+=[[p0,p1,q1],[p0,q1,q0],[p0,q1,p1],[p0,q0,q1]]
    k.tri(q(mat),T);k.mob.append(dict(n=nom,pivot=[float(x) for x in c],axe=axe))
def puits(k,x,z,r,y,i):
    """puits de ventilation au plafond : virole, grille, hélice"""
    n=40;T=[]
    for j in range(n):
        a,b=j*2*math.pi/n,(j+1)*2*math.pi/n;p=[(x+r*math.cos(w),h,z+r*math.sin(w)) for w,h in((a,y-.1),(b,y-.1),(b,y+2.2),(a,y+2.2))];T+=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]]
    k.tri('toler',T);k.tuyau('ferc',[(x+(r+.08)*math.cos(a),y-.12,z+(r+.08)*math.sin(a)) for a in np.linspace(0,2*math.pi,41)],.11,10,.05,1);k.cyl('froid',(x,y+2.15,z),(x,y+2.2,z),r*.99,n=40)
    for a in range(4): t=a*math.pi/4;k.boite('fer',x,y-.10,z,2*r,.03,.03,0,ry=t)
    for q in(.3,.55,.8): k.tuyau('fer',[(x+r*q*math.cos(a),y-.10,z+r*q*math.sin(a)) for a in np.linspace(0,2*math.pi,33)],.014,6,.02,1)
    helice(k,'helice%d'%i,(x,y+.45,z),r*.94);k.lum.append(('spot',(x,y+1.9,z),(x,Y,z),420,(.78,.90,1.),92,False))
def geometrie():
    k=K();rg=np.random.default_rng(1906);k.mob=[]
    # ------- radier : béton ciré, bande larmée, caniveaux sous caillebotis
    def sol(x0,x1,z0,z1,axe=None):
        if axe is None: k.boite('solf',(x0+x1)/2,Y-.10,(z0+z1)/2,x1-x0,.20,z1-z0,0);return
        k.boite('sol',(x0+x1)/2,Y-.10,(z0+z1)/2,x1-x0-2.0,.20,z1-z0,0)
        for x in(x0+.5,x1-.5): k.boite('betonf',x,Y-.75,(z0+z1)/2,1.0,.1,z1-z0,0);k.boite('eau',x,Y-.62,(z0+z1)/2,.98,.02,z1-z0,0);grillage(k,x-.49,x+.49,z0,z1,Y-.004);[k.boite('acier',x+s*.49,Y-.03,(z0+z1)/2,.03,.07,z1-z0,.003) for s in(-1,1)]
        k.boite('larmee',(x0+x1)/2,Y+.004,(z0+z1)/2,3.0,.012,z1-z0-.1,.003);[k.boite('jauneu',(x0+x1)/2+s*1.6,Y+.003,(z0+z1)/2,.10,.007,z1-z0-.2,0) for s in(-1,1)]
    sol(21.69,33.61,-326.5,ZE,1);sol(22.8,33.7,-347.2,-326.5,1);sol(15.4,21.7,-325.6,-320.0);sol(33.6,40.0,-318.1,-312.5)
    # ------- murs : soubassement de tôle, béton coffré, réservations
    for i,(x,z,w,d) in enumerate(MURS):
        z0,z1=z-d/2,z+d/2
        if i in(0,2): z1=ZE
        k.boite('beton',x,(Y+H)/2,(z0+z1)/2,w,H-Y,z1-z0,.02);L=d>w
        if z1-z0<1 and L: continue
        n=max(1,round(((z1-z0) if L else w)/1.6))
        for j in range(n):
            u=((j+.5)/n-.5)*((z1-z0) if L else w)
            for s in(-1,1):
                px,pz=(x+s*(w/2+.03),(z0+z1)/2+u) if L else (x+u,z+s*(d/2+.03));a=((z1-z0) if L else w)/n-.04
                inn=15.4<px<40 and -347.2<pz
                if inn: k.boite('vert' if i in(0,2,3,1) else 'gris',px,Y+.78,pz,.05 if L else a,1.35,a if L else .05,.012);k.boite('jauneu',px,Y+1.49,pz,.055 if L else a,.05,a if L else .055,.004)
    # ------- voûte : goussets de béton, dalle, cintres d'acier
    def ciel(x0,x1,z0,z1,trous=()):
        X=sorted({x0,x1,*[v for t in trous for v in(t[0]-t[2],t[0]+t[2])]});Z=sorted({z0,z1,*[v for t in trous for v in(t[1]-t[2],t[1]+t[2])]})
        for a,b in zip(X,X[1:]):
            for c,d in zip(Z,Z[1:]):
                m=((a+b)/2,(c+d)/2);t=[t for t in trous if abs(m[0]-t[0])<t[2] and abs(m[1]-t[1])<t[2]]
                if not t: k.quad('beton',(a,H,c),(b,H,c),(b,H,d),(a,H,d));continue
                cx,cz,r=t[0];n=48;T=[]
                for j in range(n):
                    p,q=[2*math.pi*(j+e)/n for e in(0,1)];f=lambda w:r/max(abs(math.cos(w)),abs(math.sin(w)));P=[(cx+g*math.cos(w),H,cz+g*math.sin(w)) for w,g in((p,r-.02),(p,f(p)),(q,f(q)),(q,r-.02))];T+=[[P[0],P[1],P[2]],[P[0],P[2],P[3]]]
                k.tri('beton',T)
    ciel(21.6,33.7,-326.6,ZE,VENT[:2]);ciel(22.7,33.8,-331.4,-326.6);ciel(22.7,33.8,-347.3,-332.1,VENT[2:]);ciel(15.3,21.8,-325.7,-319.9);ciel(33.5,40.1,-318.2,-312.4)
    def gous(x,s,z0,z1): k.quad('betonc',*[(x+s*a,h,z) for a,h,z in((0,3.3,z1),(0,3.3,z0),(2.0,H,z0),(2.0,H,z1))][::1 if s>0 else -1])
    gous(21.69,1,-320.0,ZE);gous(21.97,1,-331.3,-325.7) if 0 else None;gous(33.61,-1,-312.5,ZE);gous(33.61,-1,-326.9,-318.8);gous(22.8,1,-345.9,-332.3);gous(33.7,-1,-341.2,-332.3)
    for z in CIN:
        a,b=(21.75,33.55) if z>-326.5 else (22.85,33.65);P=[(a,Y,z),(a,3.1,z),(a+2.05,H-.12,z),(b-2.05,H-.12,z),(b,3.1,z),(b,Y,z)]
        for p,q in zip(P,P[1:]): k.ipe('ferc',p,q,.34,.24,.022,haut=(0,0,1))
        for x,s in((a,1),(b,-1)): k.boite('betonc',x+s*.06,Y+.18,z,.6,.36,.6,.03);k.boite('acier',x+s*.14,Y+.40,z,.42,.05,.46,.006);k.boite('jauneu',x+s*.19,Y+1.3,z,.012,1.6,.20,.002)
        for q in P[1:5]: k.boite('ferc',q[0],q[1],z,.5,.5,.05,.01);rivets(k,'acier',[(q[0]+u,q[1]+v,z+t*.03) for u in(-.15,.15) for v in(-.15,.15) for t in(1,)],(0,0,1),.028)
    # ------- grandes conduites calorifugées, nappes de câbles
    conduite(k,[(22.65,2.75,ZE+.2),(22.65,2.75,-326.7),(23.75,2.75,-328.4),(23.75,2.75,-347.1)],.62,'galva',2.4,n=30,acc='ferc');conduite(k,[(23.6,4.05,ZE+.2),(23.6,4.05,-327.2),(24.6,4.05,-328.7),(24.6,4.05,-347.1)],.30,'toler',3.0,n=22)
    for j,(r,m) in enumerate(((.20,'vert'),(.13,'rouille'),(.13,'gris'),(.09,'galva'))): conduite(k,[(33.1-.0*j,3.45-j*.42,ZE+.2),(33.1,3.45-j*.42,-346.9)],r,m,3.2,n=16)
    for z in np.arange(-308.5,-346,-3.1): k.boite('ferc',33.2,2.75,z,.10,2.0,.12,.01);[k.boite('ferc',33.05,3.45-j*.42-.24,z,.5,.05,.12,.004) for j in range(4)]
    for x,y in((30.9,4.75),(31.6,4.75)): k.chemin('galva',(x,y,ZE+.1),(x,y,-331.2),.5,.09,[('cable',.034),('noir',.026),('cable',.022),('bleu',.018)],pend=H);k.chemin('galva',(x,y,-332.3),(x,y,-347.1),.5,.09,[('cable',.034),('noir',.026),('cable',.022)],pend=H)
    for z in(-309.6,-323.4,-338.6): vanne(k,(23.3,2.75,z),(1,0,0),.24,'rouge')
    # ------- porte blindée : montants, linteau à poche, vantail mobile
    g=G;zc=g['z']
    for s in(-1,1):
        x=g['x']+s*(g['half']+.28);k.boite('ferc',x,Y+3.1,zc,1.1,6.2,1.24,.05);[k.boite('jauneu' if i%2 else 'noir',x-s*.3,Y+.3+i*.4,zc+t*.63,.34,.39,.012,0,rz=0) for i in range(8) for t in(-1,1)];[rivets(k,'acier',[(x+s*.22,Y+h,zc+t*.62) for h in np.arange(.4,5.9,.55)],(0,0,t),.035) for t in(-1,1)]
        xm=22.4 if s<0 else 33.4;k.boite('beton',(x+s*.5+xm)/2+s*.1,(Y+H)/2,zc,abs(xm-x)+.1,H-Y,.9,.02)
    for t in(-1,1): k.boite('ferc',g['x'],(Y+g['h']+H)/2+.1,zc+t*.52,g['half']*2+1.6,H-Y-g['h']+.2,.24,.03);k.boite('ordre',g['x'],Y+g['h']+1.2,zc+t*.65,4.2,.8,.03,.006);k.boite('fer',g['x'],Y+g['h']+.18,zc+t*.66,g['half']*2+.6,.24,.10,.02);[k.boite('ambre',g['x']+u,Y+g['h']+.2,zc+t*.74,.40,.14,.08,.03) for u in(-3.4,3.4)]
    piece(k,('toler','ferc','fer','acier','jauneu','noir','ordre','gris'),'vantail');q=lambda m:m+'@vantail';w=g['half']*2-.05;hh=g['h'];x=g['x']
    k.boite(q('gris'),x,Y+hh/2,zc,w,hh-.02,.34,.03);k.boite(q('noir'),x,Y+hh/2,zc,.05,hh-.03,.36,0)
    for t in(-1,1):
        for s in(-1,1):
            k.boite(q('ferc'),x+s*w*.25,Y+hh/2,zc+t*.20,w*.44,hh-.5,.08,.03);k.boite(q('gris'),x+s*w*.25,Y+hh*.62,zc+t*.25,w*.34,hh*.42,.06,.03);k.boite(q('ordre'),x+s*w*.25,Y+hh*.62,zc+t*.285,w*.20,.9,.02,.006)
            for h in(.55,1.6): k.boite(q('fer'),x+s*w*.25,Y+h,zc+t*.26,w*.40,.18,.08,.02)
            for h in(1.1,2.6,4.1): k.cyl(q('acier'),(x+s*(w/2-.55),Y+h,zc+t*.26),(x+s*(w/2-.02),Y+h,zc+t*.26),.09,n=16);k.boite(q('fer'),x+s*(w/2-.62),Y+h,zc+t*.26,.26,.34,.14,.02)
        [k.boite(q('jauneu' if i%2 else 'noir'),x-w/2+.2+i*.36,Y+.15,zc+t*.24,.35,.2,.04,0) for i in range(int(w/.36))]
    # ------- ventilation : trois puits au plafond, deux extracteurs muraux
    for i,(x,z,r) in enumerate(VENT): puits(k,x,z,r,H,i)
    for i,(z,s) in enumerate(((-336.0,0),(-339.0,0))):
        x=22.83;n=36;r=1.02;y=.2;k.boite('ferc',x+.10,y,z,.24,2.5,2.5,.04);k.cyl('ombre',(x+.21,y,z),(x+.225,y,z),r,n=n);k.tuyau('acier',[(x+.32,y+(r+.05)*math.cos(a),z+(r+.05)*math.sin(a)) for a in np.linspace(0,2*math.pi,37)],.07,8,.04,1);helice(k,'extracteur%d'%i,(x+.40,y,z),r*.92,'x',6,'gris')
        for h in np.linspace(-.9,.9,9): L=math.sqrt(max(0,r*r-h*h));k.cyl('fer',(x+.62,y+h,z-L),(x+.62,y+h,z+L),.010,n=5,bouts=False)
        k.cyl('fer',(x+.62,y-r,z),(x+.62,y+r,z),.016,n=6)
    # ------- cellule des pompes
    for dz in(-1.05,1.05):
        x,z=16.1,-322.8+dz;k.boite('betonc',x,Y+.12,z,1.15,.24,1.75,.02);k.cyl('vert',(x,Y+.68,z-.75),(x,Y+.68,z+.05),.34,n=30);[k.boite('vert',x+.36*math.cos(a),Y+.68+.36*math.sin(a),z-.35,.05,.05,.68,.004,rz=a) for a in np.arange(12)*.5236];k.cyl('fer',(x,Y+.68,z-.80),(x,Y+.68,z-.74),.30,n=26);k.cyl('acier',(x,Y+.68,z+.05),(x,Y+.68,z+.35),.07,n=14);k.cyl('fonte',(x,Y+.68,z+.30),(x,Y+.68,z+.72),.40,n=30);k.cyl('fonte',(x,Y+.9,z+.5),(x,Y+1.25,z+.5),.18,n=20);k.boite('gris',x+.32,Y+1.02,z-.4,.24,.2,.3,.02)
        conduite(k,[(x,Y+1.2,z+.5),(x,Y+2.5,z+.5),(15.45,Y+2.5,z+.5)],.14,'vertc',1.2,n=18);vanne(k,(x+.14,Y+1.9,z+.5),(1,0,0),.18)
    conduite(k,[(15.75,Y+4.2,-320.1),(15.75,Y+4.2,-325.5)],.26,'vertc',1.8,n=22);armoire(k,18.3,-320.35,math.pi,1.6,2.0,.5,'gris',Y);[fut(k,a,Y,b,m,col=False) for a,b,m in((19.6,-325.1,'bleu'),(18.9,-325.2,'rouille'),(20.3,-325.2,'rouille'))]
    k.boite('jauneu',18.9,Y+.004,-322.8,.10,.006,4.6,0)
    # ------- cellule de maintenance : établi, outils, étagères
    x,z=39.3,-315.3;k.boite('bois',x+.02,Y+.92,z,1.02,.07,3.5,.01);[k.boite('ferc',x+a,Y+.45,z+b,.08,.9,.08,.006) for a in(-.4,.42) for b in(-1.65,0,1.65)];k.boite('ferc',x,Y+.25,z,.95,.03,3.4,.004);[k.boite(('rouge','gris','gris')[i],x-.02,Y+.60,z-1.1+i*1.1,.9,.5,.95,.02) for i in range(3)];[k.boite('acier',x-.49,Y+.50+h*.16,z-1.1+i*1.1,.02,.02,.4,.003) for i in range(3) for h in range(3)]
    k.boite('ferc',39.97,Y+1.9,z,.03,1.2,3.4,.004)
    for i in range(16): o=z-1.55+i*.205;l=float(rg.uniform(.18,.5));k.boite('acier',39.93,Y+2.35-l/2,o,.03,l,.045,.006);k.boite(('rouge','jaune','noir')[i%3],39.93,Y+2.36,o,.045,.14,.06,.012)
    k.cyl('ferc',(39.1,Y+.96,-314.2),(39.1,Y+1.1,-314.2),.12,n=16);k.boite('ferc',39.05,Y+1.17,-314.2,.34,.14,.16,.02);k.cyl('acier',(38.86,Y+1.17,-314.35),(38.86,Y+1.17,-314.02),.014,n=8);k.boite('vertc',39.3,Y+1.08,-315.6,.45,.24,.34,.03);caissep(k,39.2,-317.3,.9,.6,.7,.0,'vert',y=Y,col=False)
    for zz in(-312.75,): armoire(k,36.2,zz,math.pi,1.6,2.0,.4,'vert',Y)
    [k.boite('caout',35.6+i*.02,Y+.12+i*.2,-317.6,.8,.18,.6,.04) for i in range(3)]
    # ------- pupitres, armoires, eau au sol
    pupitre(k,dict(x=32.55,z=-328.3,yaw=-math.pi/2),'gris','ordre',Y);pupitre(k,dict(x=32.75,z=-343.2,yaw=0.),'gris','ordre',Y)
    for x,z,a in((22.15,-310.2,math.pi/2),(33.2,-321.4,-math.pi/2),(33.25,-336.2,-math.pi/2)): armoire(k,x,z,a,1.5,1.9,.45,'gris',Y)
    for x,z,rx,rz in((25.6,-310.2,1.0,.6),(29.8,-317.0,1.4,.7),(26.1,-321.5,.8,1.2),(28.6,-336.4,1.5,.7),(25.7,-341.0,.8,1.3),(30.4,-344.6,.9,.6),(18.4,-323.6,.9,.6)): flaque(k,x,z,rx,rz,rg,Y+.016)
    k.boite('beton',33.95,H-.9 if 0 else (2.3+H)/2,-344.25,.7,H-2.3,6.2,.02);[k.boite('ferc',33.9,(Y+2.3)/2,z,.8,2.3-Y,.4,.03) for z in(-341.3,-347.1)];k.boite('ferc',33.9,2.45,-344.2,.9,.4,6.3,.04);k.boite('roses',33.43,2.72,-344.2,.05,.05,5.2,.006)
    # ------- habillage des murs : descentes, coffrets, plaques, extincteurs
    for x,z,n in((21.72,-312.6,1),(21.72,-316.4,1),(33.58,-321.0,-1),(33.58,-324.6,-1),(33.58,-309.6,-1),(22.86,-333.4,1),(33.68,-335.2,-1),(33.68,-339.0,-1),(22.86,-341.8,1)):
        for j in range(3): k.cyl(('galva','gris','rouille')[j],(x+n*.09,Y+1.6,z+j*.16),(x+n*.09,3.2,z+j*.16),.045,n=12);[k.boite('ferc',x+n*.06,h,z+.16,.10,.05,.50,.004) for h in(-.9,.6,2.1)]
        k.boite('gris',x+n*.10,-.35,z-.55,.20,.62,.46,.02);k.boite('ferc',x+n*.21,-.35,z-.55,.012,.54,.38,.004);k.cyl('ambre',(x+n*.21,-.15,z-.65),(x+n*.225,-.15,z-.65),.014,n=10);k.tuyau('noir',[(x+n*.10,-.66,z-.55),(x+n*.10,-1.0,z-.55),(x+n*.08,-1.25,z-.3)],.022,8,.1)
    for x,z,n in((21.72,-314.6,1),(33.58,-322.8,-1),(22.86,-344.6,1)): k.extincteur('rouge','noir',x,Y+.9,z,(n,0,0))
    k.image('securite',(21.735,.9,-309.6),(0,0,-3.0),(0,.75,0),.5);k.image('obeir',(33.565,.4,-319.6),(0,0,-3.2) if 0 else (0,0,-3.2),(0,1.1,0),.5) if 0 else None;k.image('obeir',(33.57,.3,-326.2),(0,0,3.4),(0,1.17,0),.5);k.image('produire',(29.9,.6,-347.18),(-5.0,0,0) if 0 else (5.0,0,0),(0,1.56,0),.5) if 0 else k.image('produire',(25.6,.6,-347.17),(5.0,0,0),(0,1.56,0),.5)
    # ------- lampes
    for z in(-309.7,-317.9,-325.,-329.4,-335.8,-341.6): reglette(k,28.0,4.85,z,1.8,'x','froid',H);k.lum.append(('spot',(28.,4.75,z),(28.,Y,z),260,(.84,.93,1.),130,False))
    for x,z in((18.4,-322.8),(36.8,-315.3)): reglette(k,x,3.9,z,1.6,'x','neutre',H);k.lum.append(('spot',(x,3.8,z),(x,Y,z),260,(1.,.93,.82),130,False))
    for x,z,n in((21.75,-318.6,(1,0,0)),(33.55,-310.3,(-1,0,0)),(22.85,-343.,(1,0,0)),(33.65,-333.4,(-1,0,0))): applique(k,x,1.2,z,n,'roses',.12);k.lum.append(('spot',(x+n[0]*.4,1.2,z),(x+n[0]*4,Y,z),70,(1.,.34,.60),130,False))
    return fin(k,'galeries')
def observateurs(): return [(x,y,z) for x in(24.5,28,31.5) for z in(-300,-304,-309,-313,-317,-321,-325,-329,-334,-338,-342,-346) for y in(Y+1.7,Y+.5)]+[(x,Y+1.7,z) for x,z in((19.5,-322.8),(17.6,-321.5),(17.6,-324.2),(36,-315),(38,-313.6),(38,-317),(37.,-344.7))]
def lumieres(g): g['nuit'](.02,(.5,.6,.8));allume(g,'galeries')
