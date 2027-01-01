# la falaise : crique encaissée, sept paliers taillés par la mer, restes de l'ancien escalier des détenus
from zones.prison import *
PLAN=(.10,1.0);CENTRE=(1.,-12.,196.);DMAX=70;SALE=.35;MOUILLE=.10;EXPO=2.6;COUPE=1.2;POSE=0;KVU=2;VOISINS=4;VOISINS_ROLES=('roche','gravier')
PAL=[(-12,1,212,228,-28,-28),(-3,8,203,212,-26.4,-26.4),(4,14,189,201,-19,-19),(-11,0,178,195,-17.2,-17.2),(-9,2,164,178,-8,-8),(-3,4,161.3,164,-6.2,-6.2),(-3,4,158.6,161.3,-4.4,-4.4),(-3,4,151.6,158.6,0,-4.4)]   # x0 x1 z0 z1 y(z0) y(z1)
def sbox(X,Y,Z,x0,x1,y1,z0,z1,ev=.10):
    """colonne de roche : boîte évasée vers le bas, négative dedans"""
    e=ev*np.clip(y1-Y,0,30);dx=np.abs(X-(x0+x1)/2)-(x1-x0)/2-e;dz=np.abs(Z-(z0+z1)/2)-(z1-z0)/2-e*.5;dy=Y-y1;a,b,c=(np.maximum(q,0) for q in(dx,dy,dz));return np.sqrt(a*a+b*b+c*c)+np.minimum(np.maximum(np.maximum(dx,dy),dz),0)
_B=np.random.default_rng(313).uniform(0,1,256)
def bancs(X,Y,Z,f=.62):
    """strates : bancs durs en saillie, joints creusés"""
    u=(Y+.10*X+.06*Z+.9*bruit3(X*.07,Y*.05,Z*.07))*f;i=np.floor(u);t=u-i;b=_B[i.astype(int)%256];n=_B[(i.astype(int)+1)%256];s=np.clip((t-.80)/.20,0,1);return b*(1-s)+n*s-.55*np.exp(-((t-.84)/.07)**2)
def creteG(x,z): return np.interp(z,[146,158,172,188,204,220,236],[5.0,6.2,5.4,1.5,-5.,-11.5,-20.])+.10*np.minimum(-x-14,18)
def creteD(x,z): return np.interp(z,[146,158,172,188,204,220,236],[4.6,5.0,3.2,-1.0,-8.,-16.,-24.])+.08*np.minimum(x-15,18)
def champ(X,Y,Z):
    c,j=cellules(X*.30+.05*Y,Y*.34,Z*.27);st=bancs(X,Y,Z);gr=fbm3(X*.16,Y*.16,Z*.16,3,.5);fi=fbm3(X*.95,Y*.95,Z*.95,3,.5)
    bru=1.15*(st-.45)+.75*gr+.85*c*np.clip(1-np.abs(Y+14)/40,.4,1)-.45*np.exp(-(j/.09)**2)+.13*fi
    xl=-15.2-2.2*lis(205,232,Z)+1.3*np.sin(Z*.13+1);xr=16.6+1.6*lis(206,232,Z)+1.1*np.sin(Z*.17);rl=.16*np.clip(Y+30,0,40)
    d=np.maximum(X-xl+rl*.55,Y-creteG(X,Z));d=np.minimum(d,np.maximum(xr-X+rl*.50,Y-creteD(X,Z)));d=np.minimum(d,np.maximum(Z-(152.5+.05*np.clip(-Y,0,30)),Y+.35+.0*X))
    for i,(x0,x1,z0,z1,ya,yb) in enumerate(PAL):
        if i==7: d=np.minimum(d,np.maximum(sbox(X,Y,Z,x0+.2,x1-.2,0.,z0-1,z1+.2),Y-(yb+(ya-yb)*np.clip((z1-Z)/(z1-152),0,1))))
        elif i: d=np.minimum(d,sbox(X,Y,Z,x0+.25,x1-.25,ya,z0+.1,z1-.1,.07 if i!=3 else .10))
    # remplissages bas : la roche relie les paliers au flanc, le vide reste ouvert du côté de la mer
    for x0,x1,z0,z1,y in((-17,-10,176,197,-19.4),(-17,-8,160,179,-10.6),(13,18,186,203,-21.2),(-16,-3,202,213,-27.9),(4,18,150,160,-9.),(-16,-3,150,162,-7.)): d=np.minimum(d,sbox(X,Y,Z,x0,x1,y,z0,z1,.12))
    for x,y,z,r in((9.6,-31.,207,3.0),(12.6,-32,222,2.6),(5.5,-33.,217,2.2),(3.,-32.6,233,2.4),(-17,-29,234,5),(9,-31,178,3.4),(6.5,-32.4,186,2.4)): d=np.minimum(d,np.sqrt((X-x)**2+((Y-y)*1.3)**2+(Z-z)**2)-r)
    D=-d+bru*.9
    # sols praticables : plats au pied, usés ; l'air au-dessus reste libre
    usure=.045*fbm3(X*.55,Y*0+2,Z*.55,3)-.03
    for i,(x0,x1,z0,z1,ya,yb) in enumerate(PAL):
        if i==0: continue
        y=ya+(yb-ya)*np.clip((Z-(152 if i==7 else z0))/(z1-(152 if i==7 else z0)),0,1);m=.10;q=(X>x0+m)&(X<x1-m)&(Z>z0+(m if i!=7 else -1))&(Z<z1-m*.2);t=y+usure-Y;D=np.where(q&(Y>y-.9),np.minimum(np.where(Y<y+.25,t,D),np.where(Y<y+4.2,t,D)),D)
    b=np.minimum(np.minimum(X+13.6,2.6-X),np.minimum(Z-211.4,229-Z));D=np.where((b>0)&(Y>-28.6),np.minimum(D,-28.10-.02*np.clip(Z-224,0,9)-Y),D)
    return np.where(Z<152.2,np.minimum(D,np.where(np.abs(X)<7.7,-.45-Y,D)),D)
def sans_iles(T,N,mini=900):
    """retire les éclats de roche détachés de la falaise"""
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    q=np.round(T.reshape(-1,3)*500).astype('i8');_,i=np.unique(q,axis=0,return_inverse=True);i=i.reshape(-1,3);n=i.max()+1;a=np.r_[i[:,0],i[:,1]];b=np.r_[i[:,1],i[:,2]];_,c=connected_components(coo_matrix((np.ones(len(a)),(a,b)),(n,n)),False);l=c[i[:,0]];k=np.bincount(l)[l]>=mini;return T[k],N[k]
LO,HI=(-36.,-35.2,149.4),(37.,9.4,238.)
def roche_f(pas=float(__import__("os").environ.get("PAS",".34")),cible=int(__import__("os").environ.get("TRI","128000"))):
    import os
    f=f'brut/falaise-{pas}-{cible}.npz'
    if os.path.exists(f) and not os.environ.get('REFAIRE'): z=np.load(f);return z['T'],z['N']
    T,N=creuse(champ,LO,HI,pas,cible,52,lambda c:(np.abs(c[:,0]-.5)<36)&(c[:,2]>149.9)&(c[:,2]<237.4)&(c[:,1]>-34.9));T,N=sans_iles(T,N);np.savez(f,T=T.astype('f4'),N=N.astype('f4'));return T,N
def plage(k,rg):
    """sable gris et galets de la crique, rides vers l'eau"""
    X=np.linspace(-15.,3.4,58);Z=np.linspace(210.6,233.,70);x,z=np.meshgrid(X,Z,indexing='ij');b=np.minimum(np.minimum(x+12.2,1.2-x),np.minimum(z-211.8,228.2-z));y=-28.+.02*np.sin(z*2.3+x*.7)-.03-.30*np.clip(-b,0,9)**1.15-.5*lis(228,233,z);P=np.stack([x,y,z],-1);T=np.concatenate([np.stack([P[:-1,:-1],P[:-1,1:],P[1:,1:]],2),np.stack([P[:-1,:-1],P[1:,1:],P[1:,:-1]],2)]).reshape(-1,3,3);k.tri('plage',T,lisse_n(T,80))
    L=[(float(rg.uniform(-12.6,1.6)),-28.02,float(rg.uniform(212.4,229)),float(rg.uniform(.04,.13))) for _ in range(190)];rochers(k,'galet',L,rg)
    rochers(k,'blocf',[(-13.3,-28.4,214.5,1.3),(-13.6,-28.5,217.6,.9),(-13.0,-28.3,226.5,1.1),(2.3,-28.7,213.6,1.0),(2.6,-28.9,220.4,1.2),(1.9,-28.6,226.6,.8),(-11.9,-28.2,229.6,1.2),(-4.5,-28.5,230.6,1.0)],rg)
def escalier(k,rg):
    """escalier de béton des débarquements, dynamité : volées brisées accrochées au flanc gauche"""
    for (x,y,z),n,s,t in(((-12.2,-28.,221.),7,-1,.05),((-13.6,-22.6,203.5),8,-1,-.16),((-13.4,-13.6,186.),6,-1,.20),((-11.6,-7.4,170.),5,-1,-.10)):
        for i in range(n):
            a=(x+.05*rg.normal(),y+.19*i,z+s*.30*i);k.boite('bprisons',*a,1.5,.20,.34,.012,rz=t*.4,rx=.02*rg.normal())
        k.profil('bprisons',[(-.62,-.34),(.62,-.34),(.62,-.10),(-.62,-.10)],(x,y-.02,z+.1),(x,y+.19*n-.02,z+s*.30*n))
        for j in range(5): q=x-.55+j*.27;k.tuyau('rouf',[(q,y+.19*n-.15,z+s*.30*n),(q+.04*rg.normal(),y+.19*n+.10+.1*rg.random(),z+s*(.30*n+.45)),(q+.12*rg.normal(),y+.19*n+.02+.3*rg.random(),z+s*(.30*n+.75))],.009,5,.1,3)
        for j in(0,n//2): k.cyl('rou',(x+.66,y+.19*j,z+s*.30*j),(x+.66+.03*rg.normal(),y+.19*j+.95,z+s*.30*j),.020,n=7)
        k.tuyau('rou',[(x+.66,y+.9,z),(x+.66,y+.9+.19*(n//2),z+s*.30*(n//2)),(x+.9,y+.7+.19*n,z+s*(.30*n+.5))],.018,7,.1,3)
def prises(k,rg):
    """ferrures : barres de main des trois rebords, deux ancrages de grappin"""
    for x,y,z in((-1,-26.4,212.),(0,-6.2,164.),(0,-4.4,161.3)):
        for u in(-.9,0,.9): k.boite('rou',x+u,y+.015,z-.30,.12,.03,.34,.006);k.cyl('acpc',(x+u,y+.03,z-.36),(x+u,y+.05,z-.36),.018,n=6)
        k.tuyau('galv',[(x-1.15,y+.02,z-.16),(x-1.15,y+.05,z-.03),(x+1.15,y+.05,z-.03),(x+1.15,y+.02,z-.16)],.026,9,.06,3)
        hublot(k,x+1.55,y+.10,z-.35,(0,1,0),9,(1.,.70,.40),'lampa',r=.07,portee=.3)
    for x,y,z in((7,-18.2,201.1),(-3,-7.2,178.1)):
        k.cyl('acps',(x,y-.85,z-.42),(x,y+.16,z-.42),.075,n=14,ch=.01);k.boite('rou',x,y-.82,z-.42,.42,.05,.42,.01);[k.cyl('acpc',(x+a,y-.80,z-.42+b),(x+a,y-.75,z-.42+b),.02,n=6) for a in(-.15,.15) for b in(-.15,.15)]
        k.boite('acps',x,y,z-.22,.09,.10,.42,.012);w=np.arange(17)*np.pi/8;k.tuyau('peintj',[(x+.15*float(np.cos(t)),y+.15*float(np.sin(t)),z) for t in w],.026,9,.02,1);k.cyl('lampa',(x,y+.16,z-.42),(x,y+.22,z-.42),.05,.03,n=12);lum((x,y+.45,z-.1),16,(1.,.68,.36),r=.06)
def egout(k,rg):
    """bouche du collecteur dans la paroi : la prison se vide dans la mer"""
    x,y,z=10.4,-24.9,202.0;w=np.linspace(0,2*np.pi,25)
    for r0,r1,z0,z1,m in((1.02,1.28,z-2.2,z+.55,'bprisons'),):
        for a,b in zip(w[:-1],w[1:]):
            p=lambda r,t,q:(x+r*float(np.cos(t)),y+r*float(np.sin(t)),q);k.quad(m,p(r1,a,z1),p(r1,b,z1),p(r1,b,z0),p(r1,a,z0));k.quad(m,p(r0,a,z0),p(r0,b,z0),p(r0,b,z1),p(r0,a,z1));k.quad(m,p(r0,a,z1),p(r0,b,z1),p(r1,b,z1),p(r1,a,z1))
    k.cyl('noir',(x,y,z-2.1),(x,y,z-2.05),1.02,n=24)
    for u in np.arange(-.84,.9,.28): h=float(np.sqrt(1.0-u*u));k.cyl('rou',(x+u,y-h,z+.30),(x+u,y+h,z+.30),.028,n=8)
    for v in(-.4,.4): h=float(np.sqrt(1.0-v*v));k.cyl('rouf',(x-h,y+v,z+.33),(x+h,y+v,z+.33),.022,n=7)
def debris(k,rg):
    """grève : bidons, filet, caisse de ravitaillement, panneau rongé"""
    k.boite('rou',-10.9,-27.35,213.3,.10,1.5,.10,.01,rz=.08);k.boite('peintg',-10.95,-26.72,213.38,1.25,.74,.035,.01,rz=.08);image(k,'p-acces',(-10.95,-26.72,213.40),(0,0,1),1.15,.64,1.,.006) if 0 else None
    for x,z,t in((-10.6,221.6,.3),(-10.1,222.3,1.2),(-11.3,222.6,.0)): k.cyl('rouf',(x,-28.02,z),(x+.05*t,-27.16,z),.29,n=20,ch=.02);[k.cyl('rou',(x+.02*t,-27.75+h,z),(x+.02*t,-27.73+h,z),.30,n=20) for h in(0,.28)]
    for i in range(3): x,z=-8.9+i*.1,217.+i*1.05;k.boite('boisp',x,-27.84,z,2.9,.07,.22,.01,ry=.25+.1*rg.normal(),rz=.02)
    k.tuyau('cablen',[(-9.4,-27.95,215.),(-8.2,-27.97,216.2),(-8.9,-27.96,218.),(-10.2,-27.95,219.4),(-11.6,-27.9,219.)],.035,7,.6,5)
def geometrie():
    k=debutp();rg=np.random.default_rng(1401);T,N=roche_f();y=T.mean(1)[:,1];w=y<-30.6+.5*np.sin(T.mean(1)[:,0]*.5);k.tri('falaise',T[~w],N[~w]);k.tri('falaiseh',T[w],N[w]);plage(k,rg);escalier(k,rg);prises(k,rg);egout(k,rg);debris(k,rg);geometrie.lum=list(LUM);return k.fin()
def observateurs():
    L=[]
    for x0,x1,z0,z1,ya,yb in PAL:
        for x in np.linspace(x0+.6,x1-.6,3):
            for z in np.linspace(z0+.6,z1-.6,3): L+=[(float(x),float(ya+(yb-ya)*(z-z0)/(z1-z0)+h),float(z)) for h in(1.0,2.6)]
    return L+[(2,-15,192),(2,-22,203),(6,-22,203),(-3,-12,180),(0,9.6,120),(0,1.7,140),(0,5,126),(-10,7.6,-67)]
LUNE=(-.52,.60,.62)
def lumieres(g): g['monde'](None,0) if 0 else g['nuit'](.16,(.40,.46,.74));soleil(g);lampes8(g,geometrie.lum)
def soleil(g,f=1.15):
    d=g['bpy'].data.lights.new('lune','SUN');d.energy=f;d.angle=.02;d.color=(.66,.79,1.);o=g['bpy'].data.objects.new('lune',d);g['bpy'].context.collection.objects.link(o);v=Vector(g['B'](np.array(LUNE)));o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
