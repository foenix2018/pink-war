# Vesper autour du parcours : immeubles vrais (baies en retrait, planchers éventrés), rues, gravats, arbres
from zones.commun import *
from zones.arbres import arbre,lointain
CENTRE=(40,14.,-60.);EXPO=DEHORS;DMAX=9;SALE=1.15;PANO=1;KVU=2;MOUILLE=0.
# emprises jouables (x0,x1,z0,z1) : rien de la ville n'y entre
JEU=((-19,19,-13.5,27),(-14,14,-46.5,-13),(12,66.5,-53,-30.8),(21,35,-77,-49),(14.6,54,-106,-75.8),(53.5,87,-100.5,-72.5),(84,127,-101,-85),(115.6,121.4,-87,-65),(109.8,129,-67,-14))
def ecart(x0,x1,z0,z1):
    """distance d'un rectangle aux emprises jouables"""
    d=1e9
    for a,b,c,e in JEU: d=min(d,float(np.hypot(max(0,a-x1,x0-b),max(0,c-z1,z0-e))))
    return d
def loin(c):
    d=np.full(len(c),1e9)
    for a,b,e,f in JEU: d=np.minimum(d,np.hypot(np.maximum(0,np.maximum(a-c[:,0],c[:,0]-b)),np.maximum(0,np.maximum(e-c[:,2],c[:,2]-f))))
    return (d>42)|(c[:,1]<0)
class Immeuble:
    def __init__(s,k,x,z,w,d,n,rg,mur,ruine=0.,pres=True,h=3.15):
        s.k,s.x,s.z,s.rg,s.h=k,x,z,rg,h;s.nx=max(2,int(round(w/3.3)));s.nz=max(2,int(round(d/3.6)));s.n=n;s.w,s.d=w,d;s.dx,s.dz=w/s.nx,d/s.nz;s.mur=mur;s.pres=pres;O=np.ones((s.nx,n,s.nz),bool)
        if ruine>0:
            cx=rg.choice([0,s.nx-1]);cz=rg.choice([0,s.nz-1])
            for i in range(s.nx):
                for j in range(s.nz):
                    q=np.hypot((i-cx)/s.nx,(j-cz)/s.nz);t=n*(1-ruine*max(0,1.15-1.35*q))+rg.normal(0,.7);O[i,int(max(1,round(t))):,j]=False
        s.O=O;s.murs();s.toit()
        if ruine>.25: s.gravats(x+(-1 if cx==0 else 1)*w*.42,z+(-1 if cz==0 else 1)*d*.42,ruine)
    def q(s,m,*p): s.F.setdefault(m,[]).extend([[p[0],p[1],p[2]],[p[0],p[2],p[3]]])
    def baie(s,o,u,L,H,n,rez,s_type):
        """travée : mur percé, tableau, appui, vitrage à croisillon ou trou noir"""
        o,u,n=[np.array(a,float) for a in(o,u,n)];v=np.array([0,1.,0]);P=lambda a,b,c=0.:tuple(o+u*a+v*b+n*c);m=s.mur;rg=s.rg
        if s_type=='plein': s.q(m,P(0,0),P(L,0),P(L,H),P(0,H));return
        a,b,c,e=(L*.12,L*.88,.05,H*.86) if rez else (L*.24,L*.76,.92,H-.42)
        s.q(m,P(0,0),P(a,0),P(a,H),P(0,H));s.q(m,P(b,0),P(L,0),P(L,H),P(b,H));s.q(m,P(a,0),P(b,0),P(b,c),P(a,c));s.q(m,P(a,e),P(b,e),P(b,H),P(a,H))
        if not s.pres: s.q('vitre',P(a,c,-.02),P(b,c,-.02),P(b,e,-.02),P(a,e,-.02));return
        r=-.24;t='betons'
        s.q(t,P(a,c),P(a,c,r),P(a,e,r),P(a,e));s.q(t,P(b,c,r),P(b,c),P(b,e),P(b,e,r));s.q(t,P(a,c),P(b,c),P(b,c,r),P(a,c,r));s.q(t,P(a,e,r),P(b,e,r),P(b,e),P(a,e))
        z=rg.random()
        if rez and z<.5: s.q('toler' if z<.2 else 'tole',P(a,c,r),P(b,c,r),P(b,e,r),P(a,e,r));return
        if z<.30+.0*rez: # vitres tombées : pièce sombre
            s.q('ombre',P(a,c,-1.9),P(b,c,-1.9),P(b,e,-1.9),P(a,e,-1.9));s.q('platre',P(a,c,r),P(a,c,-1.9),P(a,e,-1.9),P(a,e,r));s.q('platre',P(b,c,-1.9),P(b,c,r),P(b,e,r),P(b,e,-1.9));s.q('betons',P(a,e,-1.9),P(b,e,-1.9),P(b,e,r),P(a,e,r))
        elif z<.38 and not rez:
            for i in range(4): y=c+(e-c)*(i+.5)/4;w=(e-c)/4*.42;s.q('planches',P(a,y-w,r+.05),P(b,y-w+.04,r+.05),P(b,y+w,r+.05),P(a,y+w-.03,r+.05))
            return
        else: s.q('vitre',P(a,c,r),P(b,c,r),P(b,e,r),P(a,e,r))
        g='blanc' if s.mur.startswith('brique') else 'sombre';f=.05
        for a1,b1,c1,e1 in((a,b,c,c+f),(a,b,e-f,e),(a,a+f,c,e),(b-f,b,c,e),((a+b)/2-.03,(a+b)/2+.03,c,e),(a,b,c+(e-c)*.66,c+(e-c)*.66+.05)): s.q(g,P(a1,c1,r+.03),P(b1,c1,r+.03),P(b1,e1,r+.03),P(a1,e1,r+.03))
        if not rez: s.k.boite(t,*[float(q) for q in o+u*(a+b)/2+v*(c-.05)+n*.06],*[float(abs(q)) for q in u*(b-a+.2)+v*.1+n*.24],b=0)
    def murs(s):
        s.F={};k,rg,O=s.k,s.rg,s.O;x0,z0=s.x-s.w/2,s.z-s.d/2;aveugle=(rg.random(4)<.18)&(s.n<8);enduit=[rg.choice(['platre','betons','parp','platrev','platre','briques','parp']) for _ in range(7)]
        for i,f,j in np.argwhere(O):
            y=f*s.h;X,Z=x0+i*s.dx,z0+j*s.dz;H=s.h
            for c,(di,dj,o,u,n,L) in enumerate(((0,1,(X,y,Z+s.dz),(1,0,0),(0,0,1),s.dx),(0,-1,(X+s.dx,y,Z),(-1,0,0),(0,0,-1),s.dx),(1,0,(X+s.dx,y,Z+s.dz),(0,0,-1),(1,0,0),s.dz),(-1,0,(X,y,Z),(0,0,1),(-1,0,0),s.dz))):
                a,b=i+di,j+dj;dehors=not(0<=a<s.nx and 0<=b<s.nz)
                if dehors: s.baie(o,u,L,H,n,f==0,'plein' if aveugle[c] or (f and rg.random()<.05) else 'baie')
                elif not O[a,f,b]: # pièce éventrée : cloison peinte, nez de dalle, fers
                    p=np.array(o,float);u_=np.array(u,float);n_=np.array(n,float);e=rg.uniform(-.35,.5);P=lambda q,h,c_=0.:tuple(p+u_*q+np.array([0,h,0])+n_*c_);m=enduit[(i*3+f*5+j)%7]
                    t=rg.random();hh=H*(1 if t<.45 else rg.uniform(.35,.9));h2=H*(1 if t<.45 else rg.uniform(.35,.9));xm=L*rg.uniform(.35,.65);s.q(m,P(0,0),P(xm,0),P(xm,(hh+h2)/2*rg.uniform(.8,1.)),P(0,hh));s.q(m,P(xm,0),P(L,0),P(L,h2),P(xm,(hh+h2)/2*rg.uniform(.8,1.)));
                    if s.pres or rg.random()<.5: # poteaux restés debout, gravats sur la dalle
                        for q_ in(.12,L-.12):
                            if rg.random()<.55: o_=p+u_*q_+n_*rg.uniform(.9,s.dx*.8);hp=H*rg.uniform(.4,1.);k.boite('betons',float(o_[0]),float(y+hp/2),float(o_[2]),.32,float(hp),.32,0,ry=rg.uniform(-.1,.1),rz=rg.uniform(-.06,.06));k.boite('betons',*[float(v_) for v_ in p+u_*q_+n_*.45+np.array([0,-.16,0])],*[float(abs(v_)) for v_ in u_*.3+n_*1.6+np.array([0,.3,0])],0,rz=rg.uniform(-.12,.12))
                    if s.pres: eclats(k,'betons',float((p+u_*L/2-n_*1.1)[0]),float((p+u_*L/2-n_*1.1)[2]),L*.42,.9,4,rg,float(y+.02),(.08,.42))
                    m0=p+u_*L/2+n_*e/2;k.boite('betons',float(m0[0]),float(y-.13),float(m0[2]),float(abs(u_[0])*L+abs(n_[0])*(abs(e)+.2)),.26,float(abs(u_[2])*L+abs(n_[2])*(abs(e)+.2)),0)
                    for _ in range(3 if s.pres else 0):
                        g=p+u_*rg.uniform(.1,L-.1)+n_*max(.1,e);k.cyl('rouille',(float(g[0]),float(y-.12),float(g[2])),tuple(float(q) for q in g+n_*rg.uniform(.3,.9)+np.array([0,rg.uniform(-.6,.2)-.12,0])),.011,n=4,bouts=False)
            if f==s.n-1 or not O[i,f+1,j]:
                m='toitg' if f==s.n-1 else 'betons';s.q(m,(X,y+H,Z+s.dz),(X+s.dx,y+H,Z+s.dz),(X+s.dx,y+H,Z),(X,y+H,Z))
        # bandeaux d'étage et acrotère
        for f in range(1,s.n+1):
            for c,(ax,sg) in enumerate(((2,1),(2,-1),(0,1),(0,-1))):
                m=s.nx if ax==2 else s.nz;occ=[bool(O[i,f-1,s.nz-1 if sg>0 else 0] if ax==2 else O[s.nx-1 if sg>0 else 0,f-1,i]) for i in range(m)];i=0
                if f<s.n and not s.pres: continue
                while i<m:
                    if not occ[i]: i+=1;continue
                    j=i
                    while j<m and occ[j]: j+=1
                    h,e=(.62,.3) if f==s.n else (.16,.1);yy=f*s.h+(.18 if f==s.n else 0);st=s.dx if ax==2 else s.dz;c0=(x0 if ax==2 else z0)+(i+j)/2*st;L=(j-i)*st
                    if ax==2: k.boite('betons',c0,yy,s.z+sg*(s.d/2+e/2-.12),L+.1,h,e,0)
                    else: k.boite('betons',s.x+sg*(s.w/2+e/2-.12),yy,c0,e,h,L+.1,0)
                    i=j
        for m,T in s.F.items(): k.tri(m,T)
    def toit(s):
        k,rg,O=s.k,s.rg,s.O;Y=s.n*s.h;top=np.argwhere(O[:,-1,:]);x0,z0=s.x-s.w/2,s.z-s.d/2
        if len(top)<3: return
        P=lambda:(lambda c:(x0+(c[0]+.5)*s.dx,z0+(c[1]+.5)*s.dz))(top[rg.integers(len(top))])
        for _ in range(int(rg.integers(1,4))):
            x,z=P();t=rg.random()
            if t<.5: k.boite('grisc',x,Y+.65,z,rg.uniform(1.4,2.2),1.1,rg.uniform(1.1,1.6),.03);k.cyl('sombre',(x,Y+1.2,z),(x,Y+1.3,z),.42,n=16)
            elif t<.57: # citerne sur pieds
                for a in(-.8,.8):
                    for b in(-.8,.8): k.cyl('rouille',(x+a,Y,z+b),(x+a,Y+1.8,z+b),.06,n=6,bouts=False)
                k.cyl('galva',(x,Y+1.8,z),(x,Y+4.,z),1.1,n=20);k.cyl('gris',(x,Y+4.,z),(x,Y+4.3,z),1.12,.3,n=20)
            elif t<.85: k.boite(s.mur,x,Y+1.25,z,2.6,2.5,2.8,.02);k.boite('betons',x,Y+2.55,z,2.9,.14,3.1,.02)
            else:
                k.cyl('gris',(x,Y,z),(x,Y+rg.uniform(4,8),z),.05,n=6)
                for h in(2.6,3.2,3.7): k.boite('gris',x,Y+h,z,1.3,.04,.04,0)
        if s.pres:
            for _ in range(2): x,z=P();buisson(k,x,Y,z,rg.uniform(.6,1.2),rg.uniform(.8,1.7),rg,12)
            for _ in range(2):
                c=int(rg.integers(4));L=rg.uniform(3,7);H=rg.uniform(4,Y*.75);u,n,o=[((1,0,0),(0,0,1),(s.x-s.w/2+rg.uniform(0,s.w-L if s.w>L else .1),0,s.z+s.d/2)),((1,0,0),(0,0,-1),(s.x-s.w/2,0,s.z-s.d/2)),((0,0,1),(1,0,0),(s.x+s.w/2,0,s.z-s.d/2)),((0,0,1),(-1,0,0),(s.x-s.w/2,0,s.z-s.d/2+rg.uniform(0,2)))][c]
                lierre(k,o,u,(0,1,0),n,L,H,rg,2.6,(1.,1.7))
    def gravats(s,x,z,r): 
        k,rg=s.k,s.rg;R=min(s.w,s.d)*.62*r+1.5
        eclats(k,'betons',x,z,R,R,46,rg,-.1,(.25,1.1));eclats(k,s.mur,x,z,R*1.1,R*1.1,30,rg,-.1,(.12,.4))
        for _ in range(7):
            a=rg.uniform(0,6.28);d=rg.uniform(0,R*.7);k.boite('betons',x+d*np.cos(a),rg.uniform(.3,1.2),z+d*np.sin(a),rg.uniform(1.5,3.2),.22,rg.uniform(1.,2.2),.03,ry=rg.uniform(0,3),rx=rg.uniform(-.6,.6),rz=rg.uniform(-.5,.5))
def geometrie():
    k=Kit();palette(k);k.mat('ombre','121314','peint',.95);k.mat('toitg','4a4844','gravier',.95);rg=np.random.default_rng(77);pris=[]
    def libre(x,z,w,d,m):
        if ecart(x-w/2,x+w/2,z-d/2,z+d/2)<m: return False
        return all(abs(x-a)>(w+c)/2+2.5 or abs(z-b)>(d+e)/2+2.5 for a,b,c,e in pris)
    murs=['briques','briques','briquea','briquev','beton','betons','platre','betonf','coff','briquea','pierre']
    # premier rang, vu de près : longe les emprises jouables
    for essai in range(2600):
        x,z=rg.uniform(-62,172),rg.uniform(-146,72);w,d=rg.uniform(13,24),rg.uniform(11,18)
        if rg.random()<.5: w,d=d,w
        m=ecart(x-w/2,x+w/2,z-d/2,z+d/2)
        if m<5 or m>16 or not libre(x,z,w,d,5) or sum(p[4]<17 for p in PR)>=34: continue
        pris.append((x,z,w,d));PR.append((x,z,w,d,m));Immeuble(k,x,z,w,d,int(rg.integers(3,7)),rg,str(rg.choice(murs)),rg.choice([0,0,.35,.6,.8]),True)
    for essai in range(3000):
        x,z=rg.uniform(-150,260),rg.uniform(-235,160);w,d=rg.uniform(14,26),rg.uniform(14,24);m=ecart(x-w/2,x+w/2,z-d/2,z+d/2)
        if m<26 or m>125 or not libre(x,z,w,d,26) or len(pris)>=98: continue
        pris.append((x,z,w,d));t=rg.random();Immeuble(k,x,z,w,d,int(rg.integers(5,10)) if t<.62 else int(rg.integers(12,27)),rg,str(rg.choice(['beton','betons','betonf','briques','coff','parp'])),rg.choice([0,0,.3,.5]),False)
    # sol : chaussée du jeu exclue, trottoirs et friches
    # près du parcours la maille descend à 1,5 m et ses nœuds sont décalés : la limite herbe / bitume n'a plus de marches
    T=[]
    def dedans(a,b,p): return any(a>=q[0]-.1 and a+p<=q[1]+.1 and b>=q[2]-.1 and b+p<=q[3]+.1 for q in JEU)
    def noeud(x,z,p):
        if p>2: return (x,-.12,z)
        q=np.sin(np.array([x*12.9898+z*78.233,x*39.346+z*11.135]))*43758.5453;q=q-np.floor(q)-.5;return (x+q[0]*p*.7,-.12,z+q[1]*p*.7)
    def carre(a,b,p):
        A,B_,C_,D_=noeud(a,b,p),noeud(a+p,b,p),noeud(a+p,b+p,p),noeud(a,b+p,p);T.extend([[D_,C_,B_],[D_,B_,A]])
    for a in np.arange(-170,281,6.)[:-1]:
        for b in np.arange(-250,181,6.)[:-1]:
            e=ecart(a,a+6,b,b+6)
            if e>18: carre(a,b,6.);continue
            for u in range(4):
                for v in range(4):
                    if not dedans(a+u*1.5,b+v*1.5,1.5): carre(a+u*1.5,b+v*1.5,1.5)
    T=np.array(T,'f4');c=T.mean(1);h=np.sin(c[:,0]*.071+1)+np.sin(c[:,2]*.093)+np.sin((c[:,0]+c[:,2])*.041)+.30*np.sin(c[:,0]*.61+c[:,2]*.37)*np.sin(c[:,2]*.53-c[:,0]*.29)+.16*np.sin(c[:,0]*1.7)*np.sin(c[:,2]*1.9);k.tri('asphs',T[h<=.42]);k.tri('terre',T[(h>.42)&(h<=.62)]);k.tri('herbe',T[h>.62])
    # arbres et broussailles dans les vides
    n=0
    for _ in range(900):
        x,z=rg.uniform(-60,170),rg.uniform(-140,70);m=ecart(x,x,z,z)
        if m<2.6 or not all(abs(x-a)>c/2+2 or abs(z-b)>e/2+2 for a,b,c,e in pris): continue
        if m<26 and n<26: arbre(k,x,-.12,z,rg.uniform(7,13),rg,0);n+=1
        elif m<8: buisson(k,x,-.12,z,rg.uniform(.8,1.8),rg.uniform(1.,2.4),rg,16)
        elif rg.random()<.4: lointain(k,x,-.12,z,rg.uniform(7,13),rg)
    return fin(k)
PR=[]
def observateurs():
    O=[(-13,2.5,6),(13,2.5,6),(0,2.5,23),(-14,2.5,22),(14,2.5,22),(-9,2.6,-41),(10,2.6,-41),(18,2.6,-41),(30,2.6,-37),(42,2.6,-46),(60,2.6,-41),(19,2.6,-93),(30,2.6,-80),(42,2.6,-92),(51,2.6,-79),(58,2.6,-95),(70,2.6,-78),(83,2.6,-90),(76,2.6,-96),(96,4.6,-92.3),(108,7.5,-87.5),(124,7.5,-87.5),(116,7.5,-98),(124,7.5,-98),(118.5,6.,-80),(119,2.6,-52),(113,2.6,-30),(126,2.6,-22)]
    return O
def lumieres(g): jour(g)
