# salle du noyau : cinq étages de voix retenues, passerelle haute, rampe de service, colimaçon mural
from zones.zero import *
CENTRE=(4.6,5.2,40.2);DMAX=40;SALE=.5;MOUILLE=.10;EXPO=3.0;COUPE=1.0;POSE=0;KVU=2;PLAN=(.10,1.0)
H=19.1;CZ=46.02;ZA,ZB=41.,51.15;DY=2.05;L4=4.25
def enveloppe(k,rg):
    S=Face(k,'x',32,1);N=Face(k,'x',61,-1);W=Face(k,'z',-14,1);E=Face(k,'z',14,-1)
    mursz(k,S,-14,14,H,[(0,4.72,4.25)]);mursz(k,W,32,61,H,[(43,3.72,3.32)]);mursz(k,E,32,61,H,[(49,3.72,3.32)])
    # mur nord : porte des archives en bas, sortie haute à 14,60 m
    for u0,u1,h0,h1 in((-14,-2.02,0,H),(2.02,14,0,H),(-2.02,2.02,3.5,14.6),(-2.02,-1.6,14.6,H),(1.6,2.02,14.6,H),(-1.6,1.6,17.39,H)): pan(N,u0,u1,h0,h1,4.1,'betz',3.65,'acierz3' if h0==0 else None)
    for u in(-13.88,-9.9,-5.95,5.95,9.9,13.88): N.e('acierz',u-.11,u+.11,0,H,.06,.24,.012);N.e('acierz3',u-.05,u+.05,.05,H-.05,.235,.262,.004)
    cadrez(S,0,4.72,4.25);cadrez(W,43,3.72,3.32,titre='z-energie');cadrez(E,49,3.72,3.32,titre='z-radio');cadrez(N,0,4.04,3.5,titre='z-archives');cadrez(N,0,3.2,2.79,14.6,titre='z-sortie')
    for y in(3.3,7.0,10.6,14.25):
        for F,a,b,T in((S,-14,14,()),(W,32,61,((43,2.4),)),(E,32,61,((49,2.4),)),(N,-14,14,((0,2.6),))):
            for u0,u1 in bouts(a,b,[(c,w*2,9) for c,w in T] if y<4.4 else ([(0,4.3,9)] if F is N and y>14 else [])): F.e('acierz3',u0,u1,y,y+.16,.05,.20,.006)
    dallage(k,('betz','betz'),decoupe([(-14,14,32,61)],[(-3.05,3.05,CZ-3.05,CZ+3.05)]),4.6,.014,.004)
    for x in(-7.75,7.75): k.entre('acierz3',(x-.16,-.01,33.),(x+.16,.004,60.),.001);k.boite('ledv21',x,.0055,46.5,.03,.003,26.4,0);
    for z in(36.4,55.8): lum((-7.75,.25,z),9,FZ,vif=True,r=.3);lum((7.75,.25,z),9,FZ,vif=True,r=.3)
    # casiers muraux : la rétention a débordé du noyau
    for F,L in((W,((36.2,4.6,6.9),(52.5,7.3,10.5),(40.3,7.3,10.5),(56.6,10.9,14.1),(44.4,11.6,14.1))),(E,((36.2,3.6,6.4),(56.5,3.6,6.4),(44.4,7.3,8.2),(40.3,10.9,14.1),(52.5,10.9,14.1))),(S,((-7.9,5.3,8.8),(7.9,5.3,8.4),(-3.9,11.2,14.1),(3.9,11.2,14.1)))):
        for u,a,b in L: tiroirs(k,F,u-1.68,u+1.68,a,b,.14,rg,.16,.10,.07)
    # plafond : grille profonde de poutres noires, puits de câbles
    k.boite('betz',0,H+.12,46.5,28.2,.24,29.2,0)
    for x in np.arange(-11.6,11.7,3.86): k.boite('acierz',float(x),H-.55,46.5,.24,1.10,28.9,.01)
    for z in np.arange(34.6,59,3.98): k.boite('acierz',0,H-.42,float(z),27.9,.80,.20,.01)
def ligne(u):
    """point du colimaçon à l'abscisse s"""
    s=np.array([w['u'] for w in W_]);return [np.interp(u,s,[w[c] for w in W_]) for c in 'xyz']
def colimacon(k,rg):
    n=len(DECK)
    for i,(A,B,C,D) in enumerate(DECK):
        t=np.array([0,-.035,0]);g=np.array([0,-.20,0]);k.tri('larms',[[A,B,C],[A,C,D]] if np.cross(B-A,C-A)[1]>0 else [[A,C,B],[A,D,C]])
        k.tri('acierz3',[[A+g,C+g,B+g],[A+g,D+g,C+g]] if np.cross(B-A,C-A)[1]>0 else [[A+g,B+g,C+g],[A+g,C+g,D+g]])
        for P,Q in((A,D),(B,C)):
            m=(P+Q)/2;k.quad('acierz2',P+g,Q+g,Q,P);k.quad('acierz2',Q+g,P+g,P,Q)
    # garde-corps côté vide, montants, filet lumineux ; consoles vers les murs
    P=[(B+0,C+0) for A,B,C,D in DECK];s=0;reste=0.;L=[]
    for a,b in P:
        l=np.linalg.norm(b-a);e=s+l
        if s>=2.50: L.append((a,b))
        s=e
    ch=[L[0][0]]+[b for a,b in L]
    for h,r in((1.04,.026),(.70,.012),(.38,.012)): k.tuyau('acierz2' if h>1 else 'acierz',[tuple(map(float,p+[0,h,0])) for p in ch],r,8 if h>1 else 5,.05,1)
    s=0;prochain=0.
    for a,b in L:
        l=np.linalg.norm(b-a)
        while prochain<=s+l:
            p=a+(b-a)*(prochain-s)/max(l,1e-6);k.boite('acierz',p[0],p[1]+.43,p[2],.045,1.24,.045,.004);prochain+=1.55
        s+=l
    for i,(A,B,C,D) in enumerate(DECK):
        m=(A+D)/2;q=(B+C)/2
        if i%3==1:
            cand=[(-13.92,None,abs(m[0]+14)),(13.92,None,abs(m[0]-14)),(None,32.08,abs(m[2]-32)),(None,60.92,abs(m[2]-61))];x,z,d=min(cand,key=lambda c:c[2]);w=np.array([m[0] if x is None else x,m[1],m[2] if z is None else z]);v=q-w;v[1]=0;v*=min(1,2.45/np.linalg.norm(v))
            k.ipe('acierz',tuple(w+[0,-.32,0]),tuple(w+v+[0,-.32,0]),.22,.12,.012);k.cyl('acierz',tuple(w+[0,-1.35,0]),tuple(w+v*.72+[0,-.42,0]),.045,n=8);k.boite('acierz3',w[0],w[1]-.75,w[2],.30 if x is None else .05,1.4,.30 if z is None else .05,.006)
        if i%4==2: e=np.linalg.norm(D-A);a=float(np.arctan2(*(D-A)[[0,2]]));c=(A*.12+B*.88+D*.12+C*.88)/2;pente=float(np.arctan2((D-A)[1],np.linalg.norm((D-A)[[0,2]])));k.boite('ledv21',c[0],c[1]-.212,c[2],.05,.012,min(e,1.2),0,ry=a,rx=-pente);lum((c[0],c[1]-.34,c[2]),20,FZ,150,vif=True,r=.2)
    # palier d'arrivée et seuil haut
    for x0,x1,z0,z1,y in((-13.49,-10.16,51.90,54.70,3.65),(-1.55,1.55,58.68,61.2,14.6)): k.boite('larms',(x0+x1)/2,y-.012,(z0+z1)/2,x1-x0,.03,z1-z0,.002);k.boite('acierz3',(x0+x1)/2,y-.13,(z0+z1)/2,x1-x0-.04,.20,z1-z0-.04,.004)
def anneaubas(k,rg):
    """passerelle d'inspection autour du noyau, quatre rampes"""
    R=[(-6.55,-3.35,ZA,ZB),(3.35,6.55,ZA,ZB),(-3.35,3.35,ZA,42.85),(-3.35,3.35,49.30,ZB)]
    for x0,x1,z0,z1 in R:
        nx,nz=max(1,round((x1-x0)/1.6)),max(1,round((z1-z0)/1.7))
        for i in range(nx):
            for j in range(nz): a,b=x0+(x1-x0)*i/nx,x0+(x1-x0)*(i+1)/nx;c,d=z0+(z1-z0)*j/nz,z0+(z1-z0)*(j+1)/nz;dalle1(k,'caill',a+.008,b-.008,c+.008,d-.008,DY,.003)
        k.quad('acierz3',(x0,DY-.04,z0),(x1,DY-.04,z0),(x1,DY-.04,z1),(x0,DY-.04,z1))
        for z in(z0+.06,z1-.06): k.ipe('acierz',(x0,DY-.17,z),(x1,DY-.17,z),.26,.12,.012)
        for x in(x0+.06,x1-.06): k.ipe('acierz',(x,DY-.17,z0),(x,DY-.17,z1),.26,.12,.012)
        for z in np.arange(z0+1.2,z1-.5,1.2): k.ipe('acierz3',(x0,DY-.14,float(z)),(x1,DY-.14,float(z)),.16,.08,.008)
    for x in(-5.94,5.94):
        for z in(43.25,48.88): colonne(k,x,z,0,DY-.28)
    GC=lambda L,y=DY:gardecorps(k,L,y,1.05,'acierz2',1.45,True,.022)
    for s in(-1,1):
        GC([(s*6.5,ZA+.05),(s*6.5,ZB-.05)]);GC([(s*3.4,42.8),(s*3.4,49.35)])
        for z in(ZA+.05,ZB-.05): GC([(s*3.72,z),(0,z)]);GC([(s*6.18,z),(s*6.5,z)])
        for z0,z1 in((ZA-L4,ZA),(ZB+L4,ZB)):
            x0,x1=s*4.95-1.22,s*4.95+1.22;d=1 if z1>z0 else -1;n=5
            for i in range(n):
                a,b=i/n,(i+1)/n;P=lambda x,t,dy=0:(x,DY*t+dy,z0+(z1-z0)*t);q=[P(x0,a+.004),P(x1,a+.004),P(x1,b-.004),P(x0,b-.004)];q=q if d<0 else q[::-1];k.quad('caill',*q);u=[(p[0],p[1]-.04,p[2]) for p in q];k.quad('acierz3',*u);k.quad('acierz3',*[(p[0],p[1]-.10,p[2]) for p in q[::-1]])
                for w in np.arange(a+.06,b,.075): k.boite('acierz2',s*4.95,DY*w+.012,z0+(z1-z0)*w,2.36,.018,.03,.002)
            for x in(x0+.05,x1-.05): k.ipe('acierz',(x,-.06,z0+.1*d),(x,DY-.12,z1),.24,.10,.010);GC([(x,.02,z0+.15*d),(x,DY,z1)])
    for z in(42.9,49.25): GC([(-3.4,z),(3.4,z)])
def service(k,rg):
    """galerie de service : rampe entre lames d'acier, belvédère"""
    x0,x1,z0,z1,Y=-12.25,-9.75,35.3,51.1,3.65;f=lambda z:Y*(z-z0)/(z1-z0);n=11
    for i in range(n):
        a,b=z0+(z1-z0)*i/n,z0+(z1-z0)*(i+1)/n;k.quad('larms',(x0,f(b),b),(x1,f(b),b),(x1,f(a),a),(x0,f(a),a));k.quad('acierz3',(x0,f(a)-.18,a),(x1,f(a)-.18,a),(x1,f(b)-.18,b),(x0,f(b)-.18,b))
    for z in np.arange(z0+.25,z1,.30): k.boite('acierz2',(x0+x1)/2,f(z)+.010,float(z),x1-x0-.16,.016,.03,.002)
    for z in np.arange(z0+.28,z1+.05,.235):
        h0=0. if z<43.40 else f(z)-.30;k.boite('acierz',x1+.02,(f(z)+2.45+h0)/2,float(z),.10,f(z)+2.45-h0,.050,.004)     # au-delà de 43,4 m on passe sous la rampe : c'est l'accès de la salle Énergie
    for x in(x0,x1+.02): k.boite('acierz2',x,Y/2+2.47,(z0+z1)/2,.14,.12,math.hypot(z1-z0,Y),.008,rx=-math.atan2(Y,z1-z0));k.boite('acierz3',x,Y/2-.10,(z0+z1)/2,.14,.26,math.hypot(z1-z0,Y),.008,rx=-math.atan2(Y,z1-z0))
    k.boite('acierz3',(x0+x1)/2,(f(43.40)-.18)/2,43.40,x1-x0,f(43.40)-.18,.08,.004);[k.boite('ledv21',-11.,f(zz)-.196,zz,1.1,.02,.05,.002) for zz in(45.6,48.2,50.4)];lum((-11.,1.9,47.4),16,FD,vif=True)
    for z in(z0+.3,38.5,41.6,46.6,z1): colonne(k,x0,z,0,f(z)+2.4,.07)
    # portique bas de la galerie, avec ses poches de vantaux
    F=Face(k,'x',35.42,-1);c=-11.;cadrez(F,c,2.16,2.31,titre='z-galerie');[F.e('acierz3',c+s*1.10,c+s*2.25,0,2.55,-.24,-.02,.01) for s in(-1,1)]
    for z in np.arange(37.2,51,3.4): k.boite('ledv21',x1-.05,f(z)+.32,float(z),.014,.03,1.3,.001,rx=-math.atan2(Y,z1-z0));lum((x1-.35,f(z)+.45,float(z)),8,FZ,vif=True)
    # belvédère
    for a,b,c_,d in((x0,-6.95,z1,55.8),):
        for i in range(3):
            for j in range(3): u,v=a+(b-a)*i/3,a+(b-a)*(i+1)/3;w,t=c_+(d-c_)*j/3,c_+(d-c_)*(j+1)/3;dalle1(k,'caill',u+.008,v-.008,w+.008,t-.008,Y,.003)
        k.quad('acierz3',(a,Y-.04,c_),(b,Y-.04,c_),(b,Y-.04,d),(a,Y-.04,d));[k.ipe('acierz',(a,Y-.17,z),(b,Y-.17,z),.26,.12,.012) for z in(c_+.06,(c_+d)/2,d-.06)];[k.ipe('acierz',(x,Y-.17,c_),(x,Y-.17,d),.26,.12,.012) for x in(a+.06,(a+b)/2,b-.06)];[colonne(k,x,z,0,Y-.28) for x in(a+.3,b-.3) for z in(c_+.4,d-.4)]
    gardecorps(k,[(x1+.1,z1+.05),(-7.0,z1+.05),(-7.0,55.75),(-10.8,55.75)],Y,1.05,'acierz2',1.45,True,.022)
def noyau(k,rg):
    """la rétention : seize pans de tiroirs sur cinq étages, une colonne de lumière derrière les lames"""
    n=16;an=lambda i:i*2*math.pi/n;R=2.02
    for r,y0,h in((2.92,0,.34),(2.70,.34,.22),(2.46,.56,.34)): anneau(k,'acierz3' if h>.3 else 'acierz2',0,y0,CZ,.6,r-.6,h,32)
    k.quad('acierz3',(-3.05,-.05,CZ+3.05),(3.05,-.05,CZ+3.05),(3.05,-.05,CZ-3.05),(-3.05,-.05,CZ-3.05));cadre_sol(k,'acierz2',-3.1,3.1,CZ-3.1,CZ+3.1,.14,.004)
    k.cyl('coeurz',(0,.9,CZ),(0,H-1.2,CZ),1.42,n=24,bouts=False)
    et=[(.92,3.35),(3.95,7.0),(7.6,10.65),(11.25,14.3),(14.9,17.7)]
    for i in range(n):
        a=an(i);u=np.array([math.sin(a),0,math.cos(a)]);t=np.array([math.cos(a),0,-math.sin(a)]);w=2*R*math.tan(math.pi/n)-.13
        class P_:          # pan tangent au cylindre
            def __init__(s): s.k=k
            def e(s,m,u0,u1,h0,h1,d0,d1,ch=.008):
                c=np.array([0,0,CZ])+u*(R+(d0+d1)/2)+t*(u0+u1)/2;k.boite(m,float(c[0]),(h0+h1)/2,float(c[2]),abs(u1-u0),abs(h1-h0),abs(d1-d0),ch,ry=a)
        F=P_()
        for j,(y0,y1) in enumerate(et):
            if (i+j)%4==1: 
                for v in np.arange(-w/2+.05,w/2,.10): F.e('acierz',v-.012,v+.012,y0,y1,-.16,.02,.003)          # lames : on voit la lumière derrière
            else: tiroirs(k,F,-w/2,w/2,y0,y1,0.,rg,taux=.17)
        b=a+math.pi/n;c=np.array([math.sin(b),0,math.cos(b)])*(R/math.cos(math.pi/n)+.02);k.boite('acierz',float(c[0]),(H-.4)/2+.45,CZ+float(c[2]),.13,H-1.3,.34,.012,ry=b)
    for j,y in enumerate((3.36,7.01,10.66,14.31,17.71)):
        anneau(k,'acierz2',0,y,CZ,1.5,1.06,.16,32);anneau(k,'acierz3',0,y+.16,CZ,1.5,.86,.26,32);anneau(k,'ledv21',0,y+.24,CZ,2.36,.012,.05,32);anneau(k,'acierz2',0,y+.42,CZ,1.5,1.06,.14,32)
        for i in range(0,n,4): a=an(i)+math.pi/4;lum((math.sin(a)*2.9,y+.27,CZ+math.cos(a)*2.9),30,FZ,vif=True,r=.25)
    # faisceaux : tout ce que le désert a dit descend ici
    for q in range(28):
        a=q*2*math.pi/28+rg.uniform(-.06,.06);c,s=math.cos(a),math.sin(a);u=min(13.4/max(abs(c),1e-3),14.0/max(abs(s),1e-3));x,z=c*u,46.5+s*u;r=float(rg.uniform(.035,.085));fl=rg.uniform(.9,1.9)
        k.tuyau('cable2' if q%3 else 'acierz2',[(x,H-1.0,z),(x*.86,H-1.35-fl*.5,CZ+(z-CZ)*.86),(x*.52,H-1.9-fl,CZ+(z-CZ)*.52),(c*2.7,H-1.7-fl*.6,CZ+s*2.7),(c*2.15,H-1.0,CZ+s*2.15)],r,7,1.6,5)
    anneau(k,'acierz',0,H-1.35,CZ,1.6,1.0,.5,32)
def lumieres_(k):
    for x,z in((0,36.6),(-8.6,38.2),(8.6,38.2),(-8.6,55.4),(8.6,55.4),(0,56.4)): rampelum(k,x,H-1.35,z,3.2,'x' if abs(x)<1 else 'z',560,susp=H-.9)
    for x,z in((-13.2,34.),(13.2,34.),(13.2,59.6),(-13.2,59.6)): k.boite('urg',x,2.55,z,.10,.10,.10,.01);lum((x*.97,2.45,z),7,RO,r=.12)
    for F,u in((Face(k,'x',61,-1),-4.6),(Face(k,'x',61,-1),4.6)): F.e('acierz3',u-.10,u+.10,1.5,3.0,.24,.30,.01);F.e('ledv21',u-.012,u+.012,1.55,2.95,.30,.306,.001);lum(F.P(u,2.2,.6),22,FZ,vif=True)
    for i in range(5):
        N=Face(k,'x',61,-1);y=i*3.65+1.93;N.e('acierz3',-10.7,-9.0,y-.26,y+.26,.24,.30,.01);N.img(f'z-n{i+1}',-9.85,y,1.58,.45,.304,1.6)
    lum((0,4.0,33.4),30,FZ,120)
def geometrie():
    k=debutz();rg=np.random.default_rng(214);enveloppe(k,rg);colimacon(k,rg);anneaubas(k,rg);service(k,rg);noyau(k,rg);lumieres_(k)
    S=Face(k,'x',32,1);reseau(S,-13.4,-3.,17.2,rg,('acierz2','acierz','acierz2','acierz'),3,.8,rmax=.12);reseau(S,3.,13.4,17.2,rg,('acierz2','acierz','acierz2'),3,.8,rmax=.12)
    geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(float(x),1.7,float(z)) for x in(-12.6,-8,-3.8,3.8,8,12.6) for z in(33.5,38,46,54,59.4)]+[(float(x),y,float(z)) for x,y,z in[ligne(u) for u in np.linspace(0,3,26)] for y in(y+1.0,y+1.75)]+[(x,3.75,z) for x in(-5,0,5) for z in(41.8,50.4)]+[(s*4.95,3.75,46) for s in(-1,1)]+[(-11,1.7+f,35.5+z) for f,z in((.2,1),(1.2,5.4),(2.6,11.))]+[(-9,5.3,53.5),(0,16.3,60.4),(-16,1.7,43),(16,1.7,49),(0,1.7,63.5),(0,1.7,30.5)]
def lumieres(g): g['nuit'](.006,(.42,.52,.75));lampes8(g,geometrie.lum)
