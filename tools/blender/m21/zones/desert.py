# les Sables muets, à la surface : dunes sous la lune, ligne électrique morte, chevalement, autocar ensablé, tôles « ON EST 11 », antennes
from zones.m21 import *
from zones.dunes import *
from zones.dunes import lis,hauteur,grille_
from zones.roche import rochers,lisse_n
PLAN=(.02,1.1);CENTRE=(-20.,20.,30.);DMAX=400;SALE=.3;MOUILLE=0;EXPO=2.7;COUPE=3.;COUPELOIN=17;POSE=0;KVU=1;TOUT=1
LUNE=np.array([.62,.27,-.74]);LUNE/=np.linalg.norm(LUNE)
h1=lambda x,z:float(hauteur(np.array(float(x)),np.array(float(z))))
def loin(c): return np.hypot(c[:,0]-PUITS[0],c[:,2]-PUITS[1])>34
def nappe(k):
    """maille d'un mètre et demi près des crêtes, plus large dans les creux ; trou du puits"""
    g=np.linspace(-276,276,277);X,Z=np.meshgrid(g,g,indexing='ij');H=hauteur(X,Z);T,N=grille_(X,Z,H,k,'');c=T.mean(1);r=np.hypot(c[:,0]-PUITS[0],c[:,2]-PUITS[1]);k.tri('sabled',T[r>6.6],N[r>6.6])
    # collerette fine autour du puits, cousue au bord de la nappe
    gr=np.r_[np.linspace(2.62,5,9),np.linspace(5.4,9.4,11)];A=np.linspace(0,2*np.pi,97);R,AA=np.meshgrid(gr,A,indexing='ij');x,z=PUITS[0]+np.sin(AA)*R,PUITS[1]+np.cos(AA)*R;y=hauteur(x,z)-.03*(R>7.4)-.10*lis(8.0,9.4,R);t,n=grille_(x,z,y,k,'');f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);t[f[:,1]<0]=t[f[:,1]<0][:,::-1];n[f[:,1]<0]=n[f[:,1]<0][:,::-1];k.tri('sabled',t,n)
def puits(k,rg):
    """orifice : cuvelage de béton, garde-corps rompu, trappe arrachée, échelle, et le chevalement au-dessus"""
    x,z=PUITS;y=h1(x,z);anneau(k,'betonv',x,y-13.8,z,2.52,.34,13.95,28);anneau(k,'rail',x,y+.10,z,2.50,.40,.07,28);k.quad('noir',(x-2.6,y-13.7,z+2.6),(x+2.6,y-13.7,z+2.6),(x+2.6,y-13.7,z-2.6),(x-2.6,y-13.7,z-2.6))
    for s in(-1,1): k.tuyau('rail',[(x+s*.36,y-13.6,z-2.22),(x+s*.36,y+1.05,z-2.22),(x+s*.36,y+1.12,z-2.75),(x+s*.36,y+.1,z-2.95)],.032,8,.12,3)
    for i in range(42): k.cyl('rail',(x-.36,y+.62-i*.33,z-2.22),(x+.36,y+.62-i*.33,z-2.22),.016,n=6)
    for i in range(18):                                               # garde-corps : une partie manque côté échelle
        a=i*2*math.pi/18+.17
        if math.cos(a)<-.55: continue
        p=(x+math.sin(a)*2.92,z+math.cos(a)*2.92);k.cyl('rail',(p[0],y+.05,p[1]),(p[0],y+1.02,p[1]),.024,n=7)
    arc=[(x+math.sin(a)*2.92,y+1.02,z+math.cos(a)*2.92) for a in np.linspace(-2.0,2.0,26)];k.tuyau('rail',arc,.024,7,.05,1);k.tuyau('rail',[(a,b-.46,c) for a,b,c in arc],.018,6,.05,1)
    chevalement(k,x,y,z,rg)
def chevalement(k,x,y,z,rg):
    """charpente de bois et de fer, 17 m : quatre jambes, contreventements, molette, escalier, jambes de force vers le treuil"""
    H=15.6;b,t=4.35,1.55;q=lambda s,r,u:np.array([x+s*(b+(t-b)*u),y-1.2+(H+1.2)*u if u>0 else y-1.2,z+r*(b+(t-b)*u)])
    for s in(-1,1):
        for r in(-1,1): rondinc(k,q(s,r,0),q(s,r,1),.30);k.boite('betonv',*(q(s,r,.045)+[0,-.75,0]),1.15,1.5,1.15,.08)
    N=[.10,.34,.56,.76,.98]
    for i,u in enumerate(N):
        for s in(-1,1): rondinc(k,q(s,-1,u),q(s,1,u),.18);rondinc(k,q(-1,s,u),q(1,s,u),.18) if i or s>0 else None
        if i:
            v=N[i-1]
            for s in(-1,1):
                for a,c in((-1,1),(1,-1)): k.cyl('rail',tuple(q(s,a,v)),tuple(q(s,c,u)),.035,n=6);(k.cyl('rail',tuple(q(a,s,v)),tuple(q(c,s,u)),.035,n=6) if i>1 or s>0 else None)
                for a in(-1,1): p=q(s,a,u);k.boite('rail',*p,.46,.40,.46,.01)
    T=y+H;k.boite('poutref',x,T+.06,z,4.2,.12,4.2,.01);[k.boite('poutre',x-1.95+i*.30,T+.14,z,.27,.05,4.3+float(rg.uniform(-.2,.2)),.006) for i in range(14)]
    for s in(-1,1): k.boite('poutref',x+s*.75,T+.95,z,.24,1.55,1.0,.02);k.cyl('noir',(x+s*.62,T+1.75,z),(x+s*.90,T+1.75,z),.17,n=16)
    R=1.42                                                       # molette
    c=(x,T+1.75,z);k.cyl('fern',(x-.95,T+1.75,z),(x+.95,T+1.75,z),.07,n=14);k.cyl('fern',(x-.24,T+1.75,z),(x+.24,T+1.75,z),.24,n=18)
    P=[(x,T+1.75+R*math.sin(a),z+R*math.cos(a)) for a in np.linspace(0,2*math.pi,41)]
    for e in(-.09,.09): k.tuyau('rail',[(p[0]+e,p[1],p[2]) for p in P],.05,7,.05,1)
    for i in range(10): a=i*math.pi/5;k.cyl('rail',(x,T+1.75,z),(x,T+1.75+R*math.sin(a),z+R*math.cos(a)),.032,n=6,bouts=False)
    k.cyl('cable2',(x,T+1.75,z-R-.04),(x,y-13,z-.9),.022,n=6);tr=np.array([x+1.0,y+2.2,z+15.2]);k.cyl('cable2',(x,T+1.75+R*.75,z+R*.70),tuple(tr),.022,n=6)
    for s in(-1,1): rondinc(k,(x+s*1.5,T-.2,z+1.6),(x+s*2.6,h1(x+s*2.6,z+9.6)-.6,z+9.6),.26)      # jambes de force
    gardecorps(k,[(x-2.05,z-2.05),(x+2.05,z-2.05),(x+2.05,z+2.05),(x-2.05,z+2.05),(x-2.05,z-2.05)],T+.17,1.0,'rail',1.4,False,.02)
    for i in range(44): k.cyl('rail',(x+b-.1-i*.0608,y+.5+i*.345,z-1.0-.35),(x+b-.1-i*.0608,y+.5+i*.345,z-1.0+.35),.014,n=6)
    for r in(-.35,.35): k.cyl('rail',(x+b-.05,y-.1,z-1.0+r),(x+b-2.8,y+15.9,z-1.0+r),.03,n=7)
    # maison du treuil, à demi ensablée
    mx,mz=x+1.,z+18.;my=h1(mx,mz)-.55;baraque(k,mx,my,mz,7.2,5.4,3.5,rg)
    k.boite('emailv',x-2.6,y+1.75,z-4.05,1.5,.55,.03,.004) if 0 else None;F=Face(k,'z',x-4.42,-1);k.boite('poutref',x-4.36,y+2.35,z+.0,.05,.72,2.3,.006);F.img('z-acces',z,y+2.35,2.1,.52,.012,1.)
def rondinc(k,a,b,c,m='poutref'):
    """poutre équarrie entre deux points"""
    a,b=np.array(a,float),np.array(b,float);h=(0,1,0) if abs((b-a)[1])<.92*np.linalg.norm(b-a) else (1,0,0);e=c/2;k.profil(m,[(-e,-e),(e,-e),(e,e),(-e,e)],tuple(a),tuple(b),h)
def tole(k,m,o,u,v,L,H,on=.076,am=.012,n=None,plie=None):
    """tôle ondulée : ondulations selon u, longueur L, hauteur H le long de v"""
    o,u,v=(np.array(a,float) for a in(o,u,v));w=np.cross(u,v);w/=np.linalg.norm(w);n=n or max(6,int(L/on*4));t=np.linspace(0,L,n+1);d=np.sin(t/on*2*np.pi)*am;A=o+t[:,None]*u+d[:,None]*w;B=A+v*H
    if plie is not None: B=B+w*plie(t)[:,None]
    f=np.cos(t/on*2*np.pi)*am*2*np.pi/on;N=w[None]-f[:,None]*u;N/=np.linalg.norm(N,axis=1)[:,None]
    for s in(1,-1):
        T=np.concatenate([np.stack([A[:-1],A[1:],B[1:]],1),np.stack([A[:-1],B[1:],B[:-1]],1)]);M=np.concatenate([np.stack([N[:-1],N[1:],N[1:]],1),np.stack([N[:-1],N[1:],N[:-1]],1)])
        if s<0: T=T[:,::-1]-w*.004;M=-M[:,::-1]
        k.tri(m,T,M)
def baraque(k,x,y,z,W,D,H,rg):
    """maison du treuil : ossature, tôles, porte béante, tambour visible"""
    for a in np.linspace(-W/2,W/2,4):
        for r in(-1,1): rondinc(k,(x+a,y,z+r*D/2),(x+a,y+H,z+r*D/2),.16)
        rondinc(k,(x+a,y+H,z-D/2),(x+a,y+H+1.25,z),.14);rondinc(k,(x+a,y+H+1.25,z),(x+a,y+H,z+D/2),.14)
    for s in(-1,1): 
        n=int(W/.86)
        for i in range(n):
            a=-W/2+i*W/n
            if s<0 and abs(a+W/n/2)<1.1: continue
            if rg.random()<.10: continue
            hh=H-.02-float(rg.random()<.2)*rg.uniform(.3,1.1);tole(k,'toler' if rg.random()<.6 else 'tolev',(x+a,y,z+s*(D/2+.09)),(1,0,0),(0,1,0),W/n+.03,hh)
        for i in range(int(D/.86)+1):
            a=-D/2+i*D/(int(D/.86)+1)
            if rg.random()<.08: continue
            tole(k,'toler',(x+s*(W/2+.09),y,z+a),(0,0,1),(0,1,0),D/(int(D/.86)+1)+.03,H+.9*(1-abs(a+.4)/(D/2)))
        l=math.hypot(D/2,1.25)
        for i in range(n):
            if rg.random()<.12: continue
            a=-W/2+i*W/n;tole(k,'toler' if rg.random()<.7 else 'tolev',(x+a,y+H-.04,z+s*(D/2+.25)),(1,0,0),(0,1.25/l,-s*(D/2)/l),W/n+.04,l+.22)
    k.cyl('rail',(x-1.1,y+1.5,z),(x+1.3,y+1.5,z),.72,n=26,ch=.02);[k.cyl('fern',(x+e,y+1.5,z),(x+e+.08,y+1.5,z),1.15,n=30,ch=.01) for e in(-1.2,1.3)];[k.boite('betonv',x+e,y+.5,z,.45,1.5,1.5,.03) for e in(-1.65,1.75)]
def ligne(k,rg):
    """la ligne électrique de la mine : seize poteaux du départ jusqu'au puits. Personne n'a plus relevé ceux qui penchent"""
    a,b=np.array(DEPART),np.array(PUITS);d=b-a;L=np.linalg.norm(d);d/=L;o=np.array([d[1],-d[0]]);n=16;S=[]
    for i in range(n):
        t=9+(L-26)*i/(n-1);p=a+d*t+o*(-7.5+3*math.sin(i*1.3));y=h1(*p);p3=np.array([p[0],y,p[1]]);ab=rg.normal(0,.06,2)+np.array([.05,.03]);ab=ab*(4.2 if i in(4,10) else 1);h=7.4+rg.uniform(-.4,.3);s=p3+np.array([ab[0]*h,h*math.sqrt(max(.05,1-ab@ab)),ab[1]*h]);rondin(k,tuple(p3-[0,1.2,0]),tuple(s),.13,rg,'rondinf',9);c=p3+(s-p3)*.93;u=np.array([o[0],0,o[1]]);rondinc(k,c-u*.95,c+u*.95,.12);I=[]
        for e in(-.82,0,.82): q=c+u*e+[0,.06,0];k.cyl('emailb',tuple(q),tuple(q+[0,.17,0]),.045,.03,n=10);I.append(q+[0,.15,0])
        S.append(I);SOL.append((p[0],p[1],.17,.17,y-1,y+h))
    for i in range(n-1):
        for e in range(3):
            if (i,e) in((4,0),(4,2),(9,1),(10,1),(10,2),(12,0)):                    # fil rompu : il pend jusqu'au sable
                p=S[i][e];q=p+(S[i+1][e]-p)*.16;y=h1(q[0],q[2]);k.tuyau('cable2',[tuple(p),tuple(p+(q-p)*.4-[0,2.6,0]),(q[0],y+.4,q[2]),(q[0]+d[0]*1.6,h1(q[0]+d[0]*1.6,q[2]+d[1]*1.6)+.02,q[2]+d[1]*1.6)],.013,5,.6,4);continue
            cable(k,tuple(S[i][e]),tuple(S[i+1][e]),1.1,.012,'cable2',12,5)
SOL=[]
def autocar(k,rg,x=-83.,z=66.,ry=.62):
    """l'autocar du poste de nuit : arrêté au creux d'une dune, le sable jusqu'aux vitres sous le vent"""
    y=min(h1(x+a*math.cos(ry),z-a*math.sin(ry)) for a in(-4.6,0,4.6))-.95;n0=len(k.P);W,H,L=2.44,2.62,9.4;b=lambda m,u,h,v,l,q,d,c=.02,**kw:k.boite(m,u,h,v,l,q,d,c,**kw)
    # caisse : flancs bas, montants, pavillon arrondi
    for s in(-1,1):
        b('carb',0,.98,s*(W/2-.03),L-.1,.86,.06,.02);b('cart',0,1.30,s*(W/2+.004),L-.2,.16,.014,.002);b('carb',0,.58,s*(W/2-.05),L-.6,.12,.05,.01);b('carb',0,2.32,s*(W/2-.03),L-.1,.20,.06,.02);[b('noir',0,.74+j*.0,s*(W/2+.004),L-.3,.02,.01,0) for j in range(1)]
        for i in range(9):
            u=-L/2+.35+i*(L-.7)/8;b('carb',u,1.82,s*(W/2-.03),.075,.86,.06,.01)
            if i<8:
                w=(L-.7)/8-.08;c=u+(L-.7)/16;b('caout',c,1.42,s*(W/2-.03),w,.03,.03,.004);b('caout',c,2.21,s*(W/2-.03),w,.03,.03,.004)
                if not(s<0 and i in(2,5)): b('vitrep',c,1.815,s*(W/2-.035),w,.77,.008,0)
        for u in(-3.0,3.05): k.cyl('caout',(u,.42,s*(W/2-.28)),(u,.42,s*(W/2-.02)),.47,n=26,ch=.03);k.cyl('fern',(u,.42,s*(W/2-.03)),(u,.42,s*(W/2-.012)),.25,n=20);b('noir',u,.92,s*(W/2-.02),1.22,.10,.09,.02)
    n=12;A=np.linspace(0,math.pi,n+1);P=[(2.42+.36*math.sin(a),-(W/2)*math.cos(a)) for a in A]
    for (h0,v0),(h1_,v1) in zip(P[:-1],P[1:]): k.quad('carb',(-L/2,h0,v0),(-L/2,h1_,v1),(L/2,h1_,v1),(L/2,h0,v0));k.quad('carb',(L/2,h0-.04,v0),(L/2,h1_-.04,v1),(-L/2,h1_-.04,v1),(-L/2,h0-.04,v0))
    for u,s in((-L/2,-1),(L/2,1)):
        for (h0,v0),(h1_,v1) in zip(P[:-1],P[1:]): q=[(u,2.42,0),(u,h0,v0),(u,h1_,v1)];k.tri('carb',[q if s<0 else q[::-1]]);k.tri('carb',[q[::-1] if s<0 else q])
        b('carb',u,.98,0,.07,.92,W-.06,.03);b('carb',u,2.34,0,.07,.18,W-.06,.02);[b('carb',u,1.82,v,.07,.86,.10,.01) for v in(-W/2+.07,W/2-.07,0)];[b('vitrep',u,1.83,v,.008,.78,W/2-.2,0) for v in(-W/4,W/4)];b('fern',u+s*.07,.52,0,.10,.20,W-.1,.03)
        for v in(-.84,.84): k.cyl('emailb' if s>0 else 'cart',(u+s*.03,.86,v),(u+s*.06,.86,v),.12,n=18);k.cyl('fern',(u+s*.028,.86,v),(u+s*.05,.86,v),.145,n=18)
    b('noir',0,.50,0,L-.3,.06,W-.2,0);b('poutref',0,.60,0,L-.3,.04,W-.2,0)
    for i in range(8):
        for v in(-.72,.72): u=-3.9+i*.98;b('cuirm',u,.98,v,.46,.12,.88,.04,seg=2);b('cuirm',u-.24,1.36,v,.10,.74,.88,.04,seg=2,rz=.12)
    b('poutre',L/2+.045,2.46,0,.03,.26,1.7,.004)
    c,s=math.cos(ry),math.sin(ry);R=np.array([[c,0,s],[0,1,0],[-s,0,c]])@np.array([[1,0,0],[0,math.cos(.09),-math.sin(.09)],[0,math.sin(.09),math.cos(.09)]])@np.array([[math.cos(.05),-math.sin(.05),0],[math.sin(.05),math.cos(.05),0],[0,0,1]])
    for i in range(n0,len(k.P)): k.P[i]=(k.P[i]@R.T+np.array([x,y,z])).astype('f4');k.N[i]=(k.N[i]@R.T).astype('f4')
    AUTOCAR.update(x=x,y=y,z=z,ry=ry,L=L,W=W,H=2.8)
AUTOCAR={}
GL={'O':['111','101','101','101','111'],'N':['1001','1101','1011','1001','1001'],'E':['111','100','110','100','111'],'S':['111','100','111','001','111'],'T':['111','010','010','010','010'],'1':['1','1','1','1','1']}
def toles11(k,rg,x=-52.,z=34.):
    """ON EST 11 : tôles, planches et bâches posées sur la pente, lisibles depuis la crête d'en face"""
    cu=0;L=[]
    for ch in 'ON EST 11':
        if ch==' ': cu+=2;continue
        g=GL[ch];[L.append((cu+i,j)) for j,r in enumerate(g) for i,v in enumerate(r) if v=='1'];cu+=len(g[0])+1
    d=np.array(PUITS)-np.array(DEPART);d/=np.linalg.norm(d);u=np.array([-d[1],d[0]]);v=-d;e=1.32
    for i,j in L:
        a,b=(i-cu/2+.5)*e,(j-2)*e*1.25;p=np.array([x,z])+u*a+v*b+rg.normal(0,.05,2);y=h1(*p);gx=(h1(p[0]+.5,p[1])-h1(p[0]-.5,p[1]));gz=(h1(p[0],p[1]+.5)-h1(p[0],p[1]-.5));U=np.array([u[0],gx*u[0]+gz*u[1],u[1]]);V=np.array([v[0],gx*v[0]+gz*v[1],v[1]]);U/=np.linalg.norm(U);V/=np.linalg.norm(V);n=np.cross(V,U);n*=np.sign(n[1]);o=np.array([p[0],y,p[1]])+n*(.045+rg.random()*.03)-U*e*.55-V*e*.68
        t=rg.normal(0,.03);U2=U+V*t;tole(k,'toler' if rg.random()<.12 else 'tolec',o,U2/np.linalg.norm(U2),V,e*1.1,e*1.36,n=40)
def pylones(k,rg):
    """les antennes d'ORDRE : trois mâts noirs, froids, neufs ; l'un domine le puits"""
    for x,z,h,r in((PUITS[0]+34,PUITS[1]-26,31,2.6),(PUITS[0]-41,PUITS[1]-37,24,2.1),(PUITS[0]+58,PUITS[1]+31,27,2.3)):
        y=h1(x,z)-.4;k.boite('betonv',x,y+.5,z,3.2,1.6,3.2,.08);b,t=1.05,.34
        q=lambda s,r_,u:np.array([x+s*(b+(t-b)*u),y+1.2+h*u,z+r_*(b+(t-b)*u)])
        for s in(-1,1):
            for r_ in(-1,1): k.cyl('acierz',tuple(q(s,r_,0)),tuple(q(s,r_,1)),.075,.045,n=7)
        m=int(h/1.9)
        for i in range(m):
            a,c=i/m,(i+1)/m
            for s in(-1,1): f=s if i%2 else -s;k.cyl('acierz',tuple(q(-1,s,a) if f>0 else q(1,s,a)),tuple(q(1,s,c) if f>0 else q(-1,s,c)),.030,n=5);k.cyl('acierz',tuple(q(s,-1,a) if f>0 else q(s,1,a)),tuple(q(s,1,c) if f>0 else q(s,-1,c)),.030,n=5)
        parabole(k,x,y+h*.72,z,math.atan2(DEPART[0]-x,DEPART[1]-z)+float(rg.uniform(-.6,.6)),.35,r,1.3,36)
        k.cyl('acierz',(x,y+1.2+h,z),(x,y+h+5.,z),.05,.02,n=7);k.boite('urg',x,y+h+1.4,z,.22,.26,.22,.02);LAM.append((x,y+h+1.4,z));SOL.append((x,z,1.6,1.6,y-1,y+2.2))
LAM=[]
def rochesd(k,rg):
    """affleurements de grès dans les creux"""
    for cx,cz,n in((-118,112,7),(-24,96,8),(64,38,8),(-6,-104,6),(-172,28,6),(112,-88,7),(130,120,6),(-96,-60,7)):
        for i in range(n):
            x,z=cx+rg.normal(0,8),cz+rg.normal(0,6);t=float(rg.uniform(.35,1.) if i else rg.uniform(1.6,2.6));y=h1(x,z);rochers(k,'gresb',[(x,y-t*.30,z,t)],rg)
            if t>.62: SOL.append((x,z,t*.72,t*.72,y-1,y+t*.72))
def broussailles(k,rg):
    for i in range(90):
        x,z=rg.uniform(-215,215,2)
        if np.hypot(x-PUITS[0],z-PUITS[1])<9: continue
        if h1(x,z)>8.2: continue
        y=h1(x,z);s=float(rg.uniform(.35,.95))
        for j in range(9): a=rg.uniform(0,6.28);l=s*rg.uniform(.5,1.);p=(x,y-.04,z);q=(x+math.cos(a)*l*.45,y+l*.45,z+math.sin(a)*l*.45);r=(x+math.cos(a+.3)*l*.8,y+l*rg.uniform(.55,.8),z+math.sin(a+.3)*l*.8);k.tuyau('rondinf',[p,q,r],.010*s+.004,4,.05,1)
def geometrie():
    k=debut21();SOL.clear();LAM.clear();[k.mat(n,c,r,q,detail=1) for n,c,r,q in(('sabled','a58c6c','sable',.97),('gresb','8a6b4e','roche',.95))]
    for n,c,r,q,me in(('betonv','8d857a','beton',.92,0),('toler','6e4a34','rouille',.75,.3),('tolev','8b8f8c','rouille',.6,.4),('tolec','c4c2ba','metal',.5,.4),('carb','c2b48f','peint',.7,.1),('cart','6b2f2a','peint',.65,.1)): k.mat(n,c,r,q,me,detail=1)
    k.mat('vitrep','0d1216','peint',.25,.2);k.mat('urg','ff4a34','lueur',em=14.,vif=1)
    rg=np.random.default_rng(2189);nappe(k);puits(k,rg);ligne(k,rg);autocar(k,rg);toles11(k,rg);pylones(k,rg);rochesd(k,rg);broussailles(k,rg);geometrie.sol=list(SOL);return k.fin()
def observateurs(): return [(PUITS[0]+a,h1(PUITS[0]+a,PUITS[1]+b)+1.7,PUITS[1]+b) for a in(-9,0,9) for b in(-9,9)]
def lumieres(g):
    g['monde']('hdr/nuit21.hdr',1.0,sun=LUNE,sunf=1.25,sunc=(.72,.84,1.),ang=.02)
    for p in LAM: g['lampe'](g,p,260,RO,.2,True) if 'lampe' in g else None
