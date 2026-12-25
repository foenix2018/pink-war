# 08 · La Cathédrale numérique : nef de béton à arcs brisés, quatorze baies d'archives, cœur de données suspendu.
from zones.citadelle import *
Y=46.89;ZC=-344.7;X0,X1=75.4,135.05;W=19.12;CX=107.7;CENTRE=(94.,Y+2.4,ZC);DMAX=26;SALE=.9;EXPO=5.2;MOUILLE=.55;POSE=0;KVU=2;COUPE=1.1;PLAN=(.08,.9)
TR=[X0+.3+8.44*i for i in range(8)];HB=15.2;HF=24.6
RACKS=[(83.7+i*6.9,ZC+s*15.9,8.7+(i%3)*1.48,s) for s in(-1,1) for i in range(7)]
def arc(t,s=1):
    """arc brisé : t de 0 (naissance, au mur) à 1 (clé)"""
    a=t*math.radians(62);r=W/(1-math.cos(math.radians(62)))*1.0;u=W-(r-r*math.cos(a));h=HB+(HF-HB)*math.sin(a)/math.sin(math.radians(62));return s*u,h
def baie_(k,x,z,h,s,rg,i):
    """armoire d'archives : montants, tiroirs de serveurs, voyants, ventilateurs, nappes vers le plafond"""
    f=-s;zf=z+f*1.5;w=3.85;b=lambda m,u,y,v,a,c,d,e=.006:k.boite(m,x+u,Y+y,zf+f*v,a,c,d,e)
    k.boite('fer',x,Y+.2,z,w+.2,.4,3.15,.03);k.boite('noir',x,Y+.4+(h-.4)/2,z-f*.06,w-.12,h-.4,2.8,.02);[b('ferc',t*(w/2-.08),h/2+.2,-.02,.18,h-.4,.16,.01) for t in(-1,1)];b('gris',0,h-.22,-.02,w,.46,.20,.02);b('ordre',0,h-.22,.09,w*.4,.16,.02,.003)
    n=int((h-2.2)/.40)
    for j in range(n):
        y=.70+j*.40
        for q in range(2):
            u=(-1,1)[q]*.87;t=rg.random();b('ferc' if t<.55 else 'gris',u,y+.17,-.03,1.66,.36,.10,.006)
            if t<.30: [b('fer',u-.55+g*.16,y+.17,.022,.10,.24,.012,0) for g in range(6)]
            elif t<.75: [b('acier',u-.62+g*.42,y+.17,.025,.30,.25,.014,.004) for g in range(3)]
            else: b('fer',u-.2,y+.17,.022,.95,.22,.012,.004)
            c=('verts','ambre','bleut','roses','bleut')[int(rg.integers(5))];[b(c,u+.62+g*.06,y+.24,.026,.03,.03,.012,0) for g in range(int(rg.integers(1,4)))]
            if rg.random()<.3: b(c,u+.66,y+.10,.026,.16,.018,.012,0)
    for t in(-1,1): k.tuyau(('cable','noir')[t>0],[(x+t*1.2,Y+h,z),(x+t*1.2,Y+h+1.4,z),(x+t*1.2,Y+12.6,z+s*1.2),(x+t*1.2,Y+12.6,z+s*2.8)],.14,8,.5,3)
    k.boite('ferc',x,Y+h+.12,z,w+.1,.24,3.05,.02);[k.cyl('fer',(x+t*.9,Y+h+.24,z),(x+t*.9,Y+h+.55,z),.62,n=24) for t in(-1,1)]
def geometrie():
    k=K();rg=np.random.default_rng(1908);k.mob=[]
    # ------- sol poli à joints, allée centrale, galeries techniques sous caillebotis
    k.boite('solc',(X0+X1)/2+.05,Y-.1,ZC,X1-X0+.7,.2,2*W+.5,0)
    for x in np.arange(X0+3,X1,3.55): k.boite('joint',x,Y+.0015,ZC,.03,.003,2*W,0)
    for z in np.arange(-15.5,16,4.43): k.boite('joint',(X0+X1)/2,Y+.0015,ZC+z,X1-X0,.003,.03,0)
    for s in(-1,1):
        grillage(k,X0+.6,X1-.6,ZC+s*4.85-.40,ZC+s*4.85+.40,Y+.012,'caillebotisf');[k.boite('acier',(X0+X1)/2,Y+.008,ZC+s*4.85+t*.42,X1-X0-1,.014,.05,.002) for t in(-1,1)];[k.boite('bleut' if x<104 else 'roses',x,Y+.014,ZC+s*4.30,1.1,.008,.045,0) for x in np.arange(X0+2,X1-1,3.5)]
    # ------- murs, soubassement, fenêtres hautes lumineuses
    for s in(-1,1):
        z=ZC+s*W;k.boite('beton',(X0+X1)/2,Y+HB/2,z+s*.25,X1-X0+1,HB,.5,0);k.boite('betonc',(X0+X1)/2,Y+.7,z-s*.10,X1-X0,1.4,.2,.03)
        for i,(a,b) in enumerate(zip(TR,TR[1:])):
            c=(a+b)/2;n=5
            for j in range(n):
                u=c-2.6+j*1.3;h=10.6;k.boite('vitrailr' if (i+j)%3==0 else 'vitrailb',u,Y+1.9+h/2+1.5,z-s*.02,.34,h-.5*abs(j-2),.05,.004);[k.boite('betonc',u+t*.30,Y+8.7,z-s*.10,.22,11.2,.24,.02) for t in(-1,1)]
                [k.boite('ferc',u,Y+4+q*2.1,z-s*.07,.40,.07,.06,.004) for q in range(5)]
    def pignon(x,ep,half,haut,f):
        """pignon en arc brisé percé d'un portail"""
        n=26;P=[(ZC+arc(t,-1)[0],arc(t)[1]) for t in np.linspace(0,1,n)]+[(ZC+arc(t)[0],arc(t)[1]) for t in np.linspace(1,0,n)[1:]];T=[]
        for (za,ha),(zb,hb) in zip(P,P[1:]): T+=[[(x,Y+HB,za),(x,Y+HB,zb),(x,Y+hb,zb)],[(x,Y+HB,za),(x,Y+hb,zb),(x,Y+ha,za)]]
        T=[t if f>0 else t[::-1] for t in T];g=np.cross(np.subtract(T[5][1],T[5][0]),np.subtract(T[5][2],T[5][0]))[0];T=T if g*f>0 else [t[::-1] for t in T];k.tri('beton',T)
        mur(k,'beton','x',x if f<0 else x-ep,ep,ZC-W-.4,ZC+W+.4,Y-.2,Y+HB,[(ZC-half,ZC+half,Y-.2,Y+haut)],col=False)
        for s in(-1,1): k.boite('ferc',x+f*.12-f*ep/2,Y+haut/2,ZC+s*(half+.12),ep+.5,haut,.34,.03);k.boite('jauneu',x+f*.40,Y+1.2,ZC+s*(half+.12),.012,2.4,.20,.002)
        k.boite('ferc',x+f*.12-f*ep/2,Y+haut+.28,ZC,ep+.6,.56,2*half+.6,.04);k.boite('ordre',x+f*.43,Y+haut+.30,ZC,.02,.34,half*1.5,.004);k.boite('roses',x+f*.43,Y+haut+.66,ZC,.05,.05,half*1.8,.006)
    pignon(X0,.9,3.05,5.3,1);pignon(X1,.9,2.78,5.3,-1)
    # ------- arcs, voûte en éventail, clef lumineuse
    for i,x in enumerate(TR):
        for s in(-1,1):
            k.boite('betonc',x,Y+HB/2,ZC+s*(W-.55),1.25,HB,1.1,.10,2);k.boite('ferc',x,Y+.45,ZC+s*(W-.62),1.45,.9,1.36,.03);k.boite('betonc',x,Y+HB-.3,ZC+s*(W-.75),1.5,.8,1.7,.12,2);k.boite('froid' if i%2 else 'rosec',x,Y+13.2,ZC+s*(W-1.13),.10,3.2,.05,.004)
            P=[arc(t,s) for t in np.linspace(0,1,15)]
            for (u,h),(v,g) in zip(P,P[1:]): k.profil('betonc',[(-.42,-.55),(.42,-.55),(.42,.55),(-.42,.55)],(x,Y+h,ZC+u),(x,Y+g,ZC+v),haut=(0,-u*.05-.0+.6*-s,0) if 0 else (1,0,0))
    for s in(-1,1):
        P=[arc(t,s) for t in np.linspace(0,1,19)];T=[]
        for (u,h),(v,g) in zip(P,P[1:]):
            for a,b in zip([X0]+TR[1:-1]+[X1],TR[1:-1]+[X1]):
                q=[(a,Y+h+.35,ZC+u),(b,Y+h+.35,ZC+u),(b,Y+g+.35,ZC+v),(a,Y+g+.35,ZC+v)];t=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]];T+=t if s>0 else [y[::-1] for y in t]
        n=np.cross(np.subtract(T[0][1],T[0][0]),np.subtract(T[0][2],T[0][0]));T=T if n[1]<0 or n[2]*s<0 else [t[::-1] for t in T];k.tri('betonf',T)
        for q in(.30,.55,.78): u,h=arc(q,s);k.boite('betonc',(X0+X1)/2,Y+h+.15,ZC+u,X1-X0,.30,.30,.03)
    k.boite('ferc',(X0+X1)/2,Y+HF-.15,ZC,X1-X0,.5,1.2,.04)
    # ------- coursives hautes
    for s in(-1,1):
        z0,z1=sorted((ZC+s*(W-.05),ZC+s*(W-3.0)));grillage(k,X0+.2,X1-.2,z0,z1,Y+12.72);[k.ipe('ferc',(X0+.1,Y+12.55,ZC+s*q),(X1-.1,Y+12.55,ZC+s*q),.30,.14,.014) for q in(W-2.9,W-1.5)];garde_corps(k,[(X0+.3,Y+12.74,ZC+s*(W-2.95)),(X1-.3,Y+12.74,ZC+s*(W-2.95))],mat='acier',pas=2.1,col=False)
        for x in TR[1:-1]: k.profil('ferc',[(-.08,-.10),(.08,-.10),(.08,.10),(-.08,.10)],(x,Y+10.2,ZC+s*(W-1.1)),(x,Y+12.45,ZC+s*(W-2.9)))
        k.chemin('galva',(X0+.2,Y+12.2,ZC+s*(W-2.2)),(X1-.2,Y+12.2,ZC+s*(W-2.2)),.7,.1,[('cable',.05),('noir',.04),('bleu',.035),('cable',.05)])
    for i,(x,z,h,s) in enumerate(RACKS): baie_(k,x,z,h,s,rg,i)
    # ------- buffet d'orgue : conduits de données du pignon est
    for s in(-1,1):
        for j in range(9):
            z=ZC+s*(4.1+j*1.28);h=17.5-abs(j-3)*1.5;r=.40 if j%2 else .30;k.cyl('gris' if j%2 else 'ferc',(X1-.75,Y+.5,z),(X1-.75,Y+h,z),r,n=20);k.cyl('acier',(X1-.75,Y+h,z),(X1-.75,Y+h+.5,z),r*1.15,r*.5,n=20);k.cyl('rosec' if j%3==0 else 'bleut',(X1-.75,Y+3.,z),(X1-.75,Y+3.08,z),r+.02,n=20);[k.cyl('ferc',(X1-.75,Y+q,z),(X1-.75,Y+q+.16,z),r+.06,n=20) for q in np.arange(1.6,h-1,3.2)]
        k.boite('betonc',X1-.7,Y+.25,ZC+s*9.2,1.4,.5,11.6,.05);[k.boite('ferc',X1-.55,Y+q,ZC+s*9.2,.5,.20,11.8,.02) for q in(5.2,10.4)]
    # ------- cœur : socle, contreforts, anneaux suspendus, faisceau, cristaux
    cy=lambda m,h0,h1,r0,r1=None,n=56:k.cyl(m,(CX,Y+h0,ZC),(CX,Y+h1,ZC),r0,r1 or r0,n=n)
    cy('betonc',0,.80,5.20);cy('ferc',.80,.90,5.22,5.1);cy('fonte',.90,1.35,4.46);cy('gris',1.35,2.9,4.30,4.05);cy('ferc',2.9,3.1,4.45);cy('fonte',3.1,3.95,4.35,3.5);cy('rosec',3.95,3.98,3.2);cy('noir',3.98,4.3,2.1,1.5)
    k.tuyau('roses',[(CX+5.21*math.cos(a),Y+.62,ZC+5.21*math.sin(a)) for a in np.linspace(0,2*math.pi,61)],.03,6,.02,1)
    for i in range(12):
        a=i*math.pi/6+.13;c,s=math.cos(a),math.sin(a);p=lambda r,h:(CX+r*c,Y+h,ZC+r*s)
        k.boite('ferc',*p(4.28,2.1),.50,1.5,.95,.05,ry=-a);k.boite('noir',*p(4.55,2.1),.04,1.1,.62,.01,ry=-a);[k.boite('ferc',*p(4.58,1.75+j*.18),.03,.05,.56,.003,ry=-a) for j in range(5)];k.boite(('bleut','roses')[i%2],*p(4.56,2.78),.03,.06,.5,.004,ry=-a);k.tuyau('noir',[p(5.0,.9),p(4.9,1.6),p(4.5,1.9)],.07,8,.2,4);k.tuyau('cable',[p(5.05,.9),p(5.0,1.2),p(4.5,1.45)],.05,8,.2,4)
        if i%2==0: k.profil('ferc',[(-.16,-.24),(.16,-.24),(.16,.24),(-.16,.24)],p(3.95,3.3),p(3.3,8.9),haut=(c,0,s));k.boite('jauneu',*p(3.99,4.2),.5,.14,.36,.01,ry=-a)
    def anneau(h,r,e,m='gris',lum='roses'):
        A=np.linspace(0,2*math.pi,49)
        for a,b in zip(A,A[1:]): k.profil(m,[(-e,-e*.7),(e,-e*.7),(e,e*.7),(-e,e*.7)],(CX+r*math.cos(a),Y+h,ZC+r*math.sin(a)),(CX+r*math.cos(b),Y+h,ZC+r*math.sin(b)))
        k.tuyau(lum,[(CX+(r-e-.02)*math.cos(a),Y+h,ZC+(r-e-.02)*math.sin(a)) for a in A],.045,6,.02,1);[k.boite('ferc',CX+r*math.cos(a),Y+h,ZC+r*math.sin(a),e*2.6,e*2.2,.55,.03,ry=-a) for a in np.arange(12)*math.pi/6]
    anneau(9.1,3.5,.24);anneau(18.3,6.9,.32,'ferc','rosec');anneau(14.2,4.9,.16,'acier','bleut')
    for i in range(8):
        a=i*math.pi/4+.2;p=lambda r,h:(CX+r*math.cos(a),Y+h,ZC+r*math.sin(a));k.cyl('acier',p(6.9,18.6),p(7.4,23.4 if i%4 else 23.4),.06,n=8,bouts=False);k.cyl('acier',p(4.9,14.3),p(6.8,18.2),.045,n=8,bouts=False);k.cyl('acier',p(3.5,9.3),p(4.85,14.1),.05,n=8,bouts=False);k.tuyau('cable',[p(6.6,18.3),p(4.0,20.5),p(1.4,23.9)],.11,8,.8,5)
    cy('rosec',4.3,10.0,.16,.12,14);cy('rosec',17.2,HF-.4,.12,.16,14);cy('ferc',17.0,17.4,1.6,1.3);cy('ferc',9.8,10.1,1.3,1.6)
    def cristal(nom,x,h,z,w,H_,v,c1,c2):
        """bloc de mémoire : verre à facettes, lames internes gravées, arêtes lumineuses"""
        piece(k,('verrec','rosec','roses','bleut','plasmarose','plasmav','ferc','acier'),nom);q=lambda m:m+'@'+nom;n=8;t=np.arange(n)*2*math.pi/n+math.pi/8;e=lambda r,y:[(x+r*w/2*math.cos(a),y,z+r*w/2*math.sin(a)) for a in t];L=[e(.35,Y+h-H_/2),e(1.,Y+h-H_*.30),e(1.,Y+h+H_*.30),e(.35,Y+h+H_/2)];T=[]
        for A,B_ in zip(L,L[1:]):
            for i in range(n): j=(i+1)%n;T+=[[A[i],B_[i],B_[j]],[A[i],B_[j],A[j]]]
        k.tri(q('verrec'),T)
        for A,B_ in zip(L,L[1:]): [k.cyl(q(c2),A[i],B_[i],.022 if w<2 else .035,n=5,bouts=False) for i in range(0,n,1)]
        for A in L: [k.cyl(q(c2),A[i],A[(i+1)%n],.018 if w<2 else .03,n=5,bouts=False) for i in range(n)]
        m=int(H_/.42)
        for i in range(m):
            y=Y+h-H_*.38+H_*.76*(i+.5)/m;g=w*(.30+.10*math.sin(i*1.7));a=i*.35;k.boite(q(c1),x,y,z,g*1.35,.05,g*1.35,.004,ry=a);k.boite(q('ferc'),x,y+.09,z,g*.9,.07,g*.9,.01,ry=a)
        k.cyl(q('acier'),(x,Y+h-H_/2-.2,z),(x,Y+h-H_/2,z),.10*w,.17*w,n=16);k.cyl(q('acier'),(x,Y+h+H_/2,z),(x,Y+h+H_/2+.2,z),.17*w,.10*w,n=16);k.mob.append(dict(n=nom,pivot=[x,Y+h,z]))
    cristal('cristal0',CX,13.55,ZC,4.6,6.4,4.2,'plasmarose','roses')
    for i,(x,h,z,H_) in enumerate(((CX-4.9,13.2,ZC-5.8,4.),(CX+4.6,12.1,ZC+5.9,4.5),(CX+4.3,13.6,ZC-5.8,4.3),(CX-4.7,11.6,ZC+6.3,4.6))): cristal('cristal%d'%(i+1),x,h,z,1.25,H_,1.1,'plasmav' if i%2 else 'plasmarose','bleut' if i%2 else 'roses');[k.cyl('acier',(x,Y+h+H_/2+.6,z),(x,Y+22.,z),.018,n=6,bouts=False)]
    # ------- sas d'entrée depuis le puits
    a,b=69.6,X0-.85;tablier(k,65.75,X0-.4,ZC-2.72,ZC+2.72,Y,rg,axe='x',pas=1.8)
    for s in(-1,1): k.boite('beton',(a+b)/2,Y+2.6,ZC+s*3.35,b-a,5.6,.5,0);k.boite('vert',(a+b)/2,Y+.8,ZC+s*3.08,b-a,1.3,.05,.01);garde_corps(k,[(65.75,Y,ZC+s*2.67),(74.9,Y,ZC+s*2.67)],1.18,mat='acier',col=False);conduite(k,[(a,Y+4.2,ZC+s*2.86),(b,Y+4.2,ZC+s*2.86)],.13,'gris',2.,n=14)
    k.boite('beton',(a+b)/2,Y+5.6,ZC,b-a,.5,7.2,0);k.boite('betonf',(a+b)/2,Y-.7,ZC,b-a,.2,7.2,0)
    for x in(71.2,73.6): reglette(k,x,Y+5.1,ZC,2.6,'z','froid',Y+5.35);k.lum.append(('spot',(x,Y+5.,ZC),(x,Y,ZC),150,(.84,.93,1.),130,False))
    # ------- pupitres, matériel
    pupitre(k,dict(x=92.05,z=ZC+1.66,yaw=-math.pi/2),'gris','ordre',Y);pupitre(k,dict(x=131.45,z=ZC+1.54,yaw=-math.pi/2),'gris','ordre',Y)
    for x,s in((79.0,-1),(79.0,1),(131.6,-1)): armoire(k,x,ZC+s*(W-1.7) if 0 else ZC+s*17.9,math.pi if s>0 else 0,2.4,2.2,.6,'gris',Y)
    # ------- lampes
    for i in range(7):
        x=(TR[i]+TR[i+1])/2
        for s in(-1,1): projo(k,(x,Y+13.4,ZC+s*(W-3.3)),(x+.5,Y+1,ZC+s*7.),520,(.78,.88,1.),'froid',74);k.lum.append(('spot',(x,Y+12.2,ZC+s*(W-2.4)),(x,Y,ZC+s*(W-6)),110,(.70,.84,1.),120,False))
    for a in np.arange(6)*math.pi/3: k.lum.append(('spot',(CX+3.6*math.cos(a),Y+9.,ZC+3.6*math.sin(a)),(CX+11*math.cos(a),Y,ZC+11*math.sin(a)),420,(1.,.34,.60),120,False))
    projo(k,(93.4,Y+7.,ZC+5.5),(91.9,Y+.6,ZC+1.),60,(1.,.86,.68),'chaud',44)
    return fin(k,'cathedrale')
def observateurs(): return [(x,y,ZC+z) for x in(78,86,94,102,113,121,129) for z in(-11,-6.5,0,6.5,11) for y in(Y+1.7,Y+.5) if abs(x-CX)>5.5 or abs(z)>6]+[(x,Y+1.7,ZC+z) for x in(60,64.,67,70.5,73.5) for z in(-1.5,1.5)]+[(x,Y+6,ZC+z) for x in(82,98,120) for z in(-7,7)]
def lumieres(g): g['nuit'](.02,(.5,.55,.8));allume(g,'cathedrale')
