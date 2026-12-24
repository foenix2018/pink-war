# Traces de la guerre : Vesper sort de dix ans d'ORDRE. Impacts, suie, fenêtres condamnées, immeubles éventrés, étais, gravats triés, viaduc coupé et réparé.
from zones.facades import *
from zones.ville import Mur
def matieres(k):
    for n,c,ro,r,m in(('platre','b4ab9b','peint',.92,0),('brule','4b392c','metal',.80,.30),('rouillev','6e4028','metal',.80,.30),('calcine','1b1816','peint',.95,0),('papa','8f9a7a','peint',.85,0),('papb','a8806a','peint',.85,0),('papc','6f8797','peint',.85,0),('papd','b39b62','peint',.85,0),('plancherc','6a4c33','peint',.7,0),('orange','c8551c','peint',.6,0),('goudron','2b2c30','asphalte',.85,0)):
        if n not in k.T: k.mat(n,c,ro,r,m)
def eclat(f,m,u,h,r,rg,p,n=9,ey=1.,al=.38):
    """polygone irrégulier posé sur la façade f"""
    a=np.linspace(0,2*np.pi,n,endpoint=False)+rg.uniform(-.18,.18,n);R=r*rg.uniform(1-al,1+al,n);C=f.P(u,h,p);Q=[f.P(u+float(q*np.cos(t)),h+float(q*np.sin(t))*ey,p) for q,t in zip(R,a)]
    f.k.tri(m,[[C,Q[i],Q[(i+1)%n]] if f.s<0 else [C,Q[(i+1)%n],Q[i]] for i in range(n)])
def rafales(f,u0,u1,h0,h1,n,rg):
    """rafales : chapelets d'impacts, enduit sauté autour du trou"""
    for _ in range(n):
        u,h=float(rg.uniform(u0,u1)),float(rg.uniform(h0,h1));du,dh=float(rg.choice([-1,1])*rg.uniform(.16,.34)),float(rg.normal(.02,.05))
        for i in range(int(rg.integers(4,10))):
            a,b=u+i*du+float(rg.normal(0,.05)),h+i*dh+float(rg.normal(0,.06))
            if u0<a<u1 and h0<b<h1: r=float(rg.uniform(.035,.085));eclat(f,'platre',a,b,r,rg,.0045,7);eclat(f,'noir',a,b,r*.30,rg,.0075,5)
def obus(f,u,h,r,rg,fumee=True):
    """coup d'obus : enduit arraché, briques à nu, trou, briques descellées"""
    eclat(f,'platre',u,h,r*1.30,rg,.006,13);eclat(f,'briques',u,h,r*1.02,rg,.011,13);eclat(f,'calcine',u,h,r*.55,rg,.016,10)
    for i in range(int(16*r+6)): a=float(rg.uniform(0,6.28));q=r*float(rg.uniform(.50,.80));f.b('brique',u+q*np.cos(a),h+q*np.sin(a),.02,.21,.065,float(rg.uniform(.05,.16)),.004,rx=float(rg.normal(0,.25)))
    for i in range(5): a=float(rg.uniform(0,6.28));k=f.k;k.cyl('rouillev',f.P(u+r*.4*np.cos(a),h+r*.4*np.sin(a),.0),f.P(u+r*.6*np.cos(a)+.05,h+r*.6*np.sin(a)-.08,float(rg.uniform(.2,.42))),.008,n=5)
    if fumee: suie(f,u,h+r*1.5,r*2.6,r*3.4)
def suie(f,u,h,w,H): image(f.k,'suie',f.P(u,h,.012),f.n,w,H,d=.0,alpha=True)
def condamnee(f,u,h,w,H,rg):
    """fenêtre condamnée : planches clouées en travers"""
    n=max(4,int(H/.27))
    for i in range(n): f.b(str(rg.choice(['planche','planches','contre' if 'contre' in f.k.T else 'planche'])),u+float(rg.normal(0,.04)),h-H/2+(i+.5)*H/n,.030+.012*(i%2),w+float(rg.uniform(.12,.34)),.19,.026,.004,rx=float(rg.normal(0,.045)))
    for e in(-.34,.34): f.b('planche',u+e*w,h,.066,.10,H+.10,.028,.004,rx=float(rg.normal(0,.03)))
def etais(f,U,rg,H=3.7,recul=2.3):
    """contrefiches : lisse contre le mur, deux poussards, sabot et coins"""
    k=f.k
    for u in U:
        f.b('planche',u,H/2+.35,.05,.22,H+.7,.08,.006);f.b('planche',u,.05,recul*.62,.30,.10,recul*1.05,.008)
        for h,p in((H,recul),(H*.56,recul*.72)): k.cyl('orange',f.P(u,.14,p),f.P(u,h,.11),.044,n=10);k.cyl('galva',f.P(u,.14+(h-.14)*.48,p-(p-.11)*.48),f.P(u,.14+(h-.14)*.56,p-(p-.11)*.56),.062,n=10)
        k.cyl('galva',f.P(u,.62,recul*.86),f.P(u,H*.52,.11),.022,n=6)
def echafaud(f,u0,u1,H,rg,p0=.45,p1=1.55,travee=2.4,bache=()):
    """échafaudage de tubes : montants, lisses, garde-corps, planchers d'alu, diagonales, échelles"""
    k=f.k;n=max(1,int(round((u1-u0)/travee)));U=np.linspace(u0,u1,n+1);ne=int(H/2.0)
    for u in U:
        for p in(p0,p1): k.cyl('galva',f.P(u,.02,p),f.P(u,ne*2.0+1.05,p),.024,n=8);f.b('acier',u,.012,p,.16,.02,.16,.003)
    for e in range(1,ne+1):
        y=e*2.0
        for p in(p0,p1): k.cyl('galva',f.P(u0,y,p),f.P(u1,y,p),.022,n=6)
        for h in(.5,1.0): k.cyl('galva',f.P(u0,y+h,p1),f.P(u1,y+h,p1),.020,n=6)
        for u in U: k.cyl('galva',f.P(u,y,p0),f.P(u,y,p1),.022,n=6)
        for i in range(n):
            a,b=U[i],U[i+1]
            if rg.random()<.88: [f.b('larm',(a+b)/2,y+.045,p0+(j+.5)*(p1-p0)/3,b-a-.05,.05,(p1-p0)/3-.02,.004) for j in range(3)]
            f.b('planche',(a+b)/2,y+.13,p1-.03,b-a,.14,.025,.003)
            if (i+e)%2: k.cyl('galva',f.P(a,y-2.0,p1+.03),f.P(b,y,p1+.03),.020,n=6)
        i=(e%2)*(n-1);u=(U[i]+U[i+1])/2;echelle_(k,f.P(u-.5,y-2.0+.07,(p0+p1)/2),f.P(u+.5,y+.5,(p0+p1)/2))
    for a,b,y0,y1,m in bache: f.b(m,(a+b)/2,(y0+y1)/2,p1+.06,b-a,y1-y0,.012,0)
    for _ in range(2): u=float(rg.uniform(u0+.5,u1-.5));e=int(rg.integers(1,ne+1));X,Y,Z=f.P(u,e*2.0+.07,(p0+p1)/2);k.cyl('noir',(X,Y,Z),(X,Y+.30,Z),.13,.16,n=14)
def echelle_(k,a,b,w=.38):
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;u=np.cross(d,[0,1,0]);u/=np.linalg.norm(u)
    for e in(-1,1): k.cyl('alu',tuple(a+u*e*w/2),tuple(b+u*e*w/2),.022,n=6)
    for t in np.arange(.25,L,.28): k.cyl('alu',tuple(a+d*t-u*w/2),tuple(a+d*t+u*w/2),.014,n=5)
def gravats(k,x,z,rx,rz,h,rg,dens=46,ferraille=8,mats=('betons','betonm','brique','briques','platre')):
    """tas de gravats : butte de menus débris, blocs, fers tordus"""
    nr,na=5,18;A=np.linspace(0,2*np.pi,na,endpoint=False);G=[[None]*na for _ in range(nr+1)]
    for i in range(nr+1):
        t=i/nr
        for j,a in enumerate(A): q=t*(1+float(rg.normal(0,.06))*(i>0));G[i][j]=(x+rx*q*np.cos(a),max(.0,h*(1-t)**.8*(1+float(rg.normal(0,.12))*(0<i<nr)))+(.0 if i==nr else .01),z+rz*q*np.sin(a))
    T=[]
    for i in range(nr):
        for j in range(na): a,b,c,d=G[i][j],G[i][(j+1)%na],G[i+1][(j+1)%na],G[i+1][j];T+=[[a,b,c],[a,c,d]]
    k.tri('gravier' if 'gravier' in k.T else 'betons',T)
    for _ in range(dens):
        q=float(rg.uniform(.05,1.08));a=float(rg.uniform(0,6.28));y=h*max(0,1-q)**.8;m=str(rg.choice(mats));s=float(rg.uniform(.08,.34))*(1.25 if m[0]!='b' or m[:3]=='bet' else .8)
        w,H,d=(.22,.065,.105) if m[:3]=='bri' and rg.random()<.7 else (s,s*float(rg.uniform(.3,.8)),s*float(rg.uniform(.5,1.)))
        k.boite(m,x+rx*q*np.cos(a),y+H*.3,z+rz*q*np.sin(a),w,H,d,.012 if s>.16 else 0,rx=float(rg.normal(0,.35)),ry=float(rg.uniform(0,3)),rz=float(rg.normal(0,.35)))
    for _ in range(ferraille): a=float(rg.uniform(0,6.28));q=float(rg.uniform(0,.7));p=np.array([x+rx*q*np.cos(a),h*(1-q)**.8,z+rz*q*np.sin(a)]);e=p+np.array([rg.normal(0,.35),rg.uniform(.2,.65),rg.normal(0,.35)]);g=e+np.array([rg.normal(0,.25),rg.uniform(-.05,.2),rg.normal(0,.25)]);k.tuyau('rouillev',[tuple(p),tuple(e),tuple(g)],.008,5,.10,3)
def briquestriees(k,x,z,ry,rg,n=(5,5,4)):
    """briques récupérées, empilées et prêtes à resservir sur une palette"""
    def f(q):
        palette_bois(q,0,0,0)
        for i in range(n[0]):
            for j in range(n[1]):
                for l in range(n[2] if (i+j)%3 else n[2]-int(rg.integers(0,2))): q.boite('brique' if rg.random()<.7 else 'briques',(i-(n[0]-1)/2)*.225+float(rg.normal(0,.004)),.15+.034+l*.068,(j-(n[1]-1)/2)*.150+float(rg.normal(0,.004)),.21,.062,.10+.02*(l%2),0)
    from zones.rue_base import tourne
    tourne(k,f,x,z,ry)
def herisson(k,x,z,ry,rg,m='rouillev',L=1.35):
    """hérisson tchèque : trois profilés en I croisés"""
    c=np.array([x,.62,z])
    for i in range(3): a=ry+i*2.094;d=np.array([np.cos(a)*.76,.62,np.sin(a)*.76]);d/=np.linalg.norm(d);k.ipe(m,tuple(c-d*L/2),tuple(c+d*L/2),.14,.075,.010,haut=(float(-np.sin(a)),0,float(np.cos(a))))
    k.boite(m,x,.62,z,.20,.20,.20,.01,ry=ry)
def barbele(k,a,b,r=.30,m='rouillev',pas=.26):
    """rouleau de fil barbelé"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;v=np.cross(d,[0,1,0]);n=int(L/pas*11);P=[a+d*(L*i/n)+v*r*np.cos(i*2*np.pi/11)+np.array([0,r+r*np.sin(i*2*np.pi/11),0]) for i in range(n+1)]
    for p,q in zip(P,P[1:]): k.cyl(m,tuple(p),tuple(q),.0045,n=3,bouts=False)
    for p in P[::3]: k.cyl(m,tuple(p-np.array([.028,.012,0])),tuple(p+np.array([.028,.012,0])),.003,n=3,bouts=False)
def blinde(k,x,z,ry,rg,fleuri):
    """voiture blindée d'ORDRE calcinée : caisse à facettes, baies vides, roues à la jante ; la rue y a planté des fleurs"""
    def f(q):
        # profil (u long, y) des arêtes ; bas et haut de caisse, inclinés vers l'intérieur
        S=[(-2.35,.62,1.00,.92),(-2.20,.50,1.42,.98),(-.95,.44,1.98,1.02),(.35,.44,2.02,1.02),(1.05,.46,1.30,1.00),(2.05,.56,1.16,.94),(2.38,.70,.98,.84)];V=[]
        for u,y0,y1,w in S: ym=y0+(min(y1,1.30)-y0)*.52;V.append([(u,y0,w*.82),(u,ym,w),(u,y1,w*(.70 if y1>1.5 else .86)),(u,y1,-w*(.70 if y1>1.5 else .86)),(u,ym,-w),(u,y0,-w*.82)])
        T=[]
        for A,B in zip(V,V[1:]):
            for i in range(6): j=(i+1)%6;T+=[[A[i],B[i],B[j]],[A[i],B[j],A[j]]]
        for A,s in((V[0],1),(V[-1],-1)): T+=[[A[0],A[i],A[i+1]] if s>0 else [A[0],A[i+1],A[i]] for i in range(1,5)]
        q.tri('brule',T);q.tri('brule',[t[::-1] for t in T])
        for e in(-1,1): # baies béantes, porte arrachée, coulures de rouille
            q.quad('noir',(-.80,1.42,e*.955),(-.05,1.42,e*.955),(-.10,1.86,e*.80),(-.74,1.86,e*.80)) if e<0 else q.quad('noir',(-.05,1.42,.955),(-.80,1.42,.955),(-.74,1.86,.80),(-.10,1.86,.80))
            q.boite('rouillev',-.44,1.04,e*1.035,.96,.80,.03,.01);q.boite('brule',-1.62,1.02,e*1.02,.90,.62,.03,.01)
            for u in(-1.50,1.48): # roues à la jante, sur parpaings
                q.cyl('brule',(u,.40,e*.74),(u,.40,e*1.03),.34,n=22);q.cyl('rouillev',(u,.40,e*1.03),(u,.40,e*1.05),.24,n=18);q.cyl('noir',(u,.40,e*1.05),(u,.40,e*1.056),.10,n=12);[q.cyl('acier',(u+.16*np.cos(a),.40+.16*np.sin(a),e*1.05),(u+.16*np.cos(a),.40+.16*np.sin(a),e*1.066),.018,n=6) for a in np.arange(0,6.28,1.257)]
                q.boite('parp',u,.10,e*.62,.40,.20,.20,.01);q.boite('brule',u,.86,e*.99,.92,.06,.16,.01)
        q.quad('noir',(1.00,1.34,-.80),(1.00,1.34,.80),(.42,1.92,.62),(.42,1.92,-.62));q.boite('brule',.70,1.63,0,.04,.86,.05,.01,rz=.78)
        q.boite('brule',-.55,2.10,0,.90,.16,.90,.04);q.cyl('brule',(-.55,2.16,0),(-.55,2.40,0),.30,.26,n=16);q.cyl('rouillev',(-.35,2.32,0),(.62,2.12,.10),.035,n=10)
        q.boite('rouillev',2.44,.72,0,.12,.22,1.5,.02);[q.cyl('noir',(2.40,.94,e*.62),(2.46,.94,e*.62),.085,n=14) for e in(-1,1)]
        for i in range(6): t=float(rg.uniform(-1.9,1.9));q.cyl('noir',(t,float(rg.uniform(.7,1.2)),1.045),(t,float(rg.uniform(.7,1.2)),1.05),.02,n=6) if 0 else None
        q.boite('terre',1.52,1.24,0,.92,.10,1.42,.03)                       # capot arraché, moteur vidé : bac de terre
        for i in range(26 if fleuri else 9):
            u,w=float(rg.uniform(1.12,1.92)),float(rg.uniform(-.62,.62));H=float(rg.uniform(.18,.46));q.cyl('tige',(u,1.27,w),(u,1.27+H,w),.006,n=4,bouts=False)
            if fleuri: q.cyl(str(rg.choice(['petale','petaleb','jaune','fruitr'])),(u,1.26+H,w),(u,1.30+H,w),.018,.052,n=8)
        for i in range(5): buisson(q,1.2+i*.16,1.26,float(rg.uniform(-.5,.5)),.24,.34 if fleuri else .20,rg,8)
    from zones.rue_base import tourne
    tourne(k,f,x,z,ry)
def rustine(k,x,z,r,rg,y=.0035):
    """trou d'obus rebouché : enrobé plus noir au contour irrégulier"""
    n=24;a=np.linspace(0,2*np.pi,n,endpoint=False);R=rg.uniform(.86,1.14,n);R=r*(R+np.roll(R,1)+np.roll(R,-1))/3;P=[(x+float(q*np.cos(t)),y,z+float(q*np.sin(t))) for q,t in zip(R,a)];k.tri('goudron',[[(x,y,z),P[(i+1)%n],P[i]] for i in range(n)])
    for i in range(n): p,q=np.array(P[i]),np.array(P[(i+1)%n]);k.cyl('noir',tuple(p+[0,-.004,0]),tuple(q+[0,-.004,0]),.012,n=4,bouts=False)
def immeuble_ruine(k,s,z0,z1,style,etages,rdc,trou,rg,x=14.0,he=3.15,prof=5.4):
    """immeuble éventré : rez-de-chaussée rouvert, étages à nu ; trou = [(ua,ub) ou None] par étage"""
    f=Face(k,s,x);st=STYLES[style];n=len(rdc);w=(z1-z0)/n;H0=4.0;PAP=['papa','papb','papc','papd']
    for i,(g,nom,neo) in enumerate(rdc): commerce(f,z0+i*w,z0+(i+1)*w,g,np.random.default_rng(int(abs(z0)*10)+i*7+(3 if s>0 else 0)),st,nom,neo)
    f.b(st['pierre'],(z0+z1)/2,H0+.06,.06,z1-z0,.26,.28,.015);fw=min(1.5,w*.46);fh=1.75
    f.b('betonm',(z0+z1)/2,H0+.05,-prof/2,z1-z0,.22,prof,0)
    for e in range(etages):
        y0=H0+.18+e*he;yc=y0+.62+fh/2;t=trou[e];m=st['mur'];dessus=trou[e+1] if e+1<etages else (z0,z1)
        seg=[(z0,z1)] if t is None else [(a,b) for a,b in((z0,t[0]),(t[1],z1)) if b-a>.15]
        def pan(a,b,h0,h1):
            for p,q in seg:
                c,d=max(a,p),min(b,q)
                if d-c>.03: f.b(m,(c+d)/2,(h0+h1)/2,-.175,d-c,h1-h0,.35)
        pan(z0,z1,y0,y0+.62);pan(z0,z1,y0+.62+fh,y0+he)
        for i in range(n+1): pan(z0 if i==0 else z0+i*w-(w-fw)/2,z1 if i==n else z0+i*w+(w-fw)/2,y0+.62,y0+.62+fh)
        for i in range(n):
            u=z0+(i+.5)*w
            if any(p<u-fw/2-.1 and u+fw/2+.1<q for p,q in seg):
                if rg.random()<.55: f.b('vitre',u,yc,-.24,fw,fh,.02);condamnee(f,u,yc,fw,fh,rg)
                else: fenetre(f,u,yc,fw,fh,st,rg,e)
                if rg.random()<.6: suie(f,u,yc+fh/2+.75,fw*1.5,1.7)
        if t is None: continue
        ua,ub=t
        for u,q in((ua,1),(ub,-1)): # arrachement en escalier, briques qui dépassent
            if z0+.2<u<z1-.2:
                for j in range(int(he/.205)): L=float(rg.uniform(.04,.46));f.b('briques' if rg.random()<.8 else 'platre',u+q*L/2,y0+.10+j*.205,-.18,L,.195,.30,.004)
        # plancher de l'étage : bord déchiqueté, fers à béton
        N=18;U=np.linspace(max(z0,ua-.3),min(z1,ub+.3),N+1);B=[-.30-float(abs(rg.normal(0,.45)))-(.9 if .3<i/N<.7 else 0) for i in range(N+1)];T=[];A=lambda u,h,p:f.P(float(u),h,p)
        for i in range(N):
            a,b=U[i],U[i+1];p,q=B[i],B[i+1];h1,h0_=y0+.03,y0-.17
            for tri in([A(a,h1,-prof),A(a,h1,p),A(b,h1,q)],[A(a,h1,-prof),A(b,h1,q),A(b,h1,-prof)],[A(a,h0_,-prof),A(b,h0_,q),A(a,h0_,p)],[A(a,h0_,-prof),A(b,h0_,-prof),A(b,h0_,q)],[A(a,h0_,p),A(b,h0_,q),A(b,h1,q)],[A(a,h0_,p),A(b,h1,q),A(a,h1,p)]): T.append(tri if s<0 else tri[::-1])
        k.tri('betonm',T);[k.tuyau('rouillev',[A(U[i],y0-.07,B[i]-.1),A(U[i],y0-.10,B[i]+.22),A(U[i]+float(rg.normal(0,.12)),y0-.10-float(rg.uniform(.05,.45)),B[i]+float(rg.uniform(.28,.55)))],.008,4,.08,2) for i in range(1,N,2)]
        # fond, refends et papiers peints des pièces mises à nu
        W=[max(z0,ua-.3)]+[z0+i*w for i in range(n+1) if ua+.4<z0+i*w<ub-.4]+[min(z1,ub+.3)]
        for j,(a,b) in enumerate(zip(W,W[1:])):
            pap=PAP[(e*2+j)%4];f.b(pap,(a+b)/2,y0+he/2,-prof,b-a,he-.2,.10,0);f.b('plancherc',(a+b)/2,y0+.045,-prof/2-1.1,b-a-.1,.03,prof-2.4,0);f.b('platre',(a+b)/2,y0+.12,-prof+.06,b-a,.14,.03,0)
            c=(a+b)/2;v=(e*3+j)%5
            if b-a>1.6: f.b('noir',c+.35*(b-a)-.45,y0+1.05,-prof+.055,.84,2.06,.02,0);f.b('boisf',c+.35*(b-a)-.45,y0+2.12,-prof+.07,1.0,.09,.05,.004);[f.b('boisf',c+.35*(b-a)-.45+q*.46,y0+1.05,-prof+.07,.09,2.1,.05,.004) for q in(-1,1)]
            if v==0: f.b('fonte',c-.4,y0+.38,-prof+.62,1.05,.10,1.9,.01);f.b('drap',c-.4,y0+.52,-prof+.62,.98,.20,1.84,.05);f.b('drapb',c-.4,y0+.60,-prof+1.0,1.04,.09,1.1,.03);f.b('fonte',c-.4,y0+.62,-prof+.10,1.05,.75,.05,.02)
            elif v==1: f.b('noyer' if 'noyer' in k.T else 'boisf',c-.5,y0+1.0,-prof+.36,1.2,1.95,.56,.02,rx=.05);f.b('noir',c-.22,y0+1.0,-prof+.66,.5,1.7,.02,0)
            elif v==2: f.b('blanc',c-.5,y0+.86,-prof+.34,.62,.18,.46,.05);k.cyl('acier',f.P(c-.5,y0+.95,-prof+.14),f.P(c-.5,y0+1.15,-prof+.2),.014,n=8);f.b('ivoire',c-.5,y0+1.25,-prof+.07,1.3,.75,.02,0)
            elif v==3: f.b('boisf',c-.3,y0+.72,-prof+1.0,1.1,.05,.7,.01);[f.b('boisf',c-.3+q*.48,y0+.36,-prof+1.0+r*.28,.05,.70,.05,.004) for q in(-1,1) for r in(-1,1)];f.b('boisf',c+.5,y0+.42,-prof+1.5,.42,.05,.42,.01,rz=.5)
            else: f.b('fonte',c-.4,y0+.42,-prof+.14,.9,.62,.14,.03);f.b('laiton',c-.3,y0+1.65,-prof+.07,.62,.46,.03,.006);f.b('ivoire',c-.3,y0+1.65,-prof+.09,.52,.36,.02,0)
            k.cyl('cable',f.P(c,y0+he-.18,-prof/2),f.P(c+.12,y0+he-.95,-prof/2+.06),.006,n=4);k.cyl('ivoire',f.P(c+.12,y0+he-1.08,-prof/2+.06),f.P(c+.12,y0+he-.95,-prof/2+.06),.13,.04,n=14)
        for u in W[1:-1]: d=float(rg.uniform(2.6,4.2));f.b(PAP[(e+1)%4],u,y0+he/2,-prof+d/2,.10,he-.2,d,0);[f.b('briques',u,y0+.2+j*.24,-prof+d+float(rg.uniform(0,.16)),.10,.22,.34,0) for j in range(int((he-.4)/.24))]
    Y=H0+.18+etages*he;t=trou[-1] or (z0,z0)
    for a,b in((z0,t[0]),(t[1],z1)):
        if b-a>.4: f.b(st['corniche'],(a+b)/2,Y+.10,.12,b-a,.30,.60,.03);f.b(st['corniche'],(a+b)/2,Y+.32,.20,b-a,.16,.76,.02);f.b(st['mur'],(a+b)/2,Y+.70,-.20,b-a,.65,.3);f.b('sombre',(a+b)/2,Y+.1,-3.2,b-a,.12,6.2)
    for z,q in((z0,-1),(z1,1)): f.b(st['mur'],z-q*.10,(Y+.2)/2,-3.0,.2,Y+.2,6.0)
    for i,u in enumerate(np.arange(t[0]+.5,t[1]-.3,.62)): L=float(rg.uniform(1.4,5.0));k.boite('planche',*f.P(u,Y+.05-.10*(L<3),-prof+L/2),L,.18,.07,.004,rz=float(rg.normal(0,.03))-(.10*s if L<3 else 0))   # solives du toit
    return Y
def squelette(k,x0,x1,z0,z1,y0,y1,rg,he=3.5,mat='betonm',pas=5.):
    """étages soufflés d'une tour : planchers et poteaux, dalles pendantes"""
    n=max(1,int((y1-y0)/he));nx=max(1,int((x1-x0)/pas));nz=max(1,int((z1-z0)/pas));cx,cz=float(rg.uniform(-.5,.5)),float(rg.uniform(-.5,.5));tient=np.ones((nx,nz),bool)
    for e in range(n):
        t=(e+1)/n;y=y0+e*he
        for i in range(nx):
            for j in range(nz):
                a,b=(i+.5)/nx-.5,(j+.5)/nz-.5
                if e and (not tient[i,j] or rg.random()<t*(.30+.8*np.hypot(a-cx,b-cz))): tient[i,j]=False;continue
                X,Z=x0+(i+.5)*(x1-x0)/nx,z0+(j+.5)*(z1-z0)/nz;pend=e and rg.random()<.10*t;k.boite(mat,X,y+(.0 if not pend else -1.1),Z,(x1-x0)/nx+.1,.34,(z1-z0)/nz+.1,0,rx=float(rg.uniform(.35,.8)*rg.choice([-1,1])) if pend else 0.,rz=0.)
                for u,v in((x0+i*(x1-x0)/nx,z0+j*(z1-z0)/nz),(x0+(i+1)*(x1-x0)/nx,z0+(j+1)*(z1-z0)/nz)):
                    if rg.random()<1-.45*t: k.boite(mat,u,y+he/2,v,.55,he if rg.random()<.8 else he*.5,.55,0)
    for i in range(nx):                                                        # fers à béton des poteaux encore debout
        for j in range(nz):
            if tient[i,j]: u,v=x0+i*(x1-x0)/nx,z0+j*(z1-z0)/nz;[k.cyl('rouillev',(u+a*.2,y0+n*he-.3,v+b*.2),(u+a*.2+float(rg.normal(0,.35)),y0+n*he+float(rg.uniform(.5,1.6)),v+b*.2+float(rg.normal(0,.35))),.05,n=4,bouts=False) for a in(-1,1) for b in(-1,1)]
def brulures(k,x0,x1,z0,z1,y0,y1,cotes,rg,n=6,he=3.5,tr=3.0):
    """baies soufflées et langues de suie sur un immeuble lointain"""
    F=dict(s=((x0,y0,z1),(1,0,0),(0,0,1),x1-x0),n=((x1,y0,z0),(-1,0,0),(0,0,-1),x1-x0),e=((x1,y0,z1),(0,0,-1),(1,0,0),z1-z0),w=((x0,y0,z0),(0,0,1),(-1,0,0),z1-z0));H=y1-y0
    for c in cotes:
        o,u,nn,L=F[c];f=Mur(k,o,u,nn)
        for _ in range(n):
            a=float(rg.uniform(.5,max(.6,L-tr)));y=float(rg.uniform(.45,.95))*H;w=float(rg.uniform(.8,1.5))*tr;b=min(L-.3,a+w);h=float(rg.uniform(1.,2.1))*he
            m=6;xs=np.linspace(a,b,m+1);lo=y-h*.5+rg.uniform(-.5,.5,m+1);hi=y+h*.5+rg.uniform(-.7,.9,m+1);P=lambda q,r,e:np.array(o,float)+np.array(u,float)*q+np.array([0,r,0])+np.array(nn,float)*e
            f.k.tri('calcine',[t for i in range(m) for t in([P(xs[i],lo[i],.60),P(xs[i+1],lo[i+1],.60),P(xs[i+1],min(H,hi[i+1]),.60)],[P(xs[i],lo[i],.60),P(xs[i+1],min(H,hi[i+1]),.60),P(xs[i],min(H,hi[i]),.60)])])
            C=np.array(u,float)*((a+b)/2)+np.array(o,float)+np.array(nn,float)*.62;image(k,'suie',tuple(C+np.array([0,min(H+2,y+h*1.35),0])),nn,w*1.35,h*1.8,d=.0,alpha=True)
        f.fin()
def bailey(k,x0,x1,y,z,w=3.5,h=2.1,m='galva',pas=2.0):
    """travée provisoire : poutres en treillis de part et d'autre de la voie, palées de tubes"""
    n=max(2,int(round((x1-x0)/pas)));X=np.linspace(x0-1.2,x1+1.2,n+1)
    for e in(-1,1):
        for t in(0,h): k.boite(m,(x0+x1)/2,y+t,z+e*w,x1-x0+2.4,.22,.24,0)
        for i in range(n): a,b=float(X[i]),float(X[i+1]);k.cyl(m,(a,y,z+e*w),(b,y+h,z+e*w),.07,n=5,bouts=False);k.cyl(m,(b,y,z+e*w),(a,y+h,z+e*w),.07,n=5,bouts=False);k.boite(m,a,y+h/2,z+e*w,.16,h,.18,0)
    for x in X[::1]: k.boite(m,float(x),y-.10,z,.20,.30,2*w+.6,0)
def palee(k,x,y0,y1,z,w=3.0,m='galva'):
    P=[(x+a*1.1,z+b*w) for a in(-1,1) for b in(-1,0,1)]
    for a,b in P: k.cyl(m,(a,y0,b),(a,y1,b),.16,n=8,bouts=False)
    for i in range(max(1,int((y1-y0)/3.))):
        q=y0+i*3.;r=min(y1,q+3.)
        for b in(-1,1): k.cyl(m,(x-1.1,q,z+b*w),(x+1.1,r,z+b*w),.06,n=5,bouts=False);k.cyl(m,(x-1.1,r,z+b*w),(x+1.1,r,z+b*w),.06,n=5,bouts=False)
        for a in(-1.1,1.1): k.cyl(m,(x+a,q,z-w),(x+a,r,z+w),.06,n=5,bouts=False)
def grue(k,x,z,y0,H,ry,L=38.,m='jauneu'):
    """grue à tour : mât et flèche en treillis, contrepoids, crochet"""
    c,s=np.cos(ry),np.sin(ry);Q=lambda u,h,v:(x+u*c+v*s,y0+h,z-u*s+v*c);r=.8
    for a in(-r,r): [k.cyl(m,(x+a,y0,z+b),(x+a,y0+H,z+b),.10,n=4,bouts=False) for b in(-r,r)]
    for i in range(int(H/2.4)):
        y=y0+i*2.4;e=1 if i%2 else -1
        for b in(-r,r): k.cyl(m,(x-e*r,y,z+b),(x+e*r,y+2.4,z+b),.05,n=3,bouts=False);k.cyl(m,(x+b,y,z-e*r),(x+b,y+2.4,z+e*r),.05,n=3,bouts=False)
    k.boite('ivoire',*Q(1.4,H+.9,0),1.6,1.9,1.5,.05,ry=ry)
    for v in(-.6,.6): k.cyl(m,Q(-11,H+2.2,v),Q(L,H+2.2,v),.09,n=4,bouts=False)
    k.cyl(m,Q(-1,H+3.6,0),Q(L,H+3.4,0),.08,n=4,bouts=False)
    for i in range(int(L/2.2)): u=i*2.2;[k.cyl(m,Q(u,H+2.2,v),Q(u+1.1,H+3.5,0),.045,n=3,bouts=False) or k.cyl(m,Q(u+2.2,H+2.2,v),Q(u+1.1,H+3.5,0),.045,n=3,bouts=False) for v in(-.6,.6)]
    k.cyl(m,Q(0,H+2,0),Q(0,H+8.2,0),.16,n=6);[k.cyl('noir',Q(0,H+8.1,0),Q(u,H+3.4,0),.035,n=3,bouts=False) for u in(-10,L*.42,L*.82)];k.boite('betonm',*Q(-9.6,H+1.2,0),2.2,2.6,1.5,0,ry=ry);k.cyl('noir',Q(L*.62,H+2.1,0),Q(L*.62,H-9,0),.03,n=3,bouts=False);k.boite('rouge',*Q(L*.62,H-9.4,0),.5,.8,.4,.02,ry=ry)
def casquepot(k,x,y,z,rg):
    """casque de la résistance retourné : pot de fleurs"""
    k.cyl('vertc',(x,y,z),(x,y+.06,z),.07,.12,n=18);k.cyl('vertc',(x,y+.06,z),(x,y+.17,z),.12,.15,n=18,bouts=False);k.cyl('terre',(x,y+.13,z),(x,y+.145,z),.142,n=18);buisson(k,x,y+.14,z,.12,.22,rg,6)
    for i in range(5): a=float(rg.uniform(0,6.28));q=.09;k.cyl('tige',(x+q*np.cos(a)*.4,y+.14,z+q*np.sin(a)*.4),(x+q*np.cos(a),y+.34,z+q*np.sin(a)),.004,n=4,bouts=False);k.cyl(str(rg.choice(['petale','jaune','petaleb'])),(x+q*np.cos(a),y+.335,z+q*np.sin(a)),(x+q*np.cos(a),y+.36,z+q*np.sin(a)),.014,.036,n=8)
