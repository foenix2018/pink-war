# La Descente : galerie inclinée dans le basalte, palier ouvert sur une faille où coule la lave
from zones.commun import *
CENTRE=(0,8.8,27);DMAX=60;SALE=1.;MOUILLE=.35;VIF=1.;EXPO=7.
def S(z): # sol lissé suivi par la voûte
    return np.interp(z,[-2,7,10,23,26,30,33,48,51,56],[13,13,12.5,7.3,7,7,6.8,.7,0,0])
def larg(z): return float(np.interp(z,[-2,20,24,32,36,47,51,56],[5.0,5.0,6.5,6.5,5.1,5.1,6.4,6.4]))
def coupe_(z,n=46,b=-1.6): # profil en fer à cheval, du pied gauche au pied droit
    w=larg(z);y=S(z);P=[]
    for t in np.linspace(0,1,n):
        s=t*2-1;a=abs(s)
        if a>.62: u=(a-.62)/.38;P.append((np.sign(s)*w,y+3.1-(3.1-b)*u))
        else: q=s/.62*math.pi/2;P.append((w*math.sin(q),y+3.1+3.9*math.cos(q)**.85))
    return P
def geometrie():
    k=K();rg=np.random.default_rng(5)
    Z=np.arange(-.6,54.9,.46);G=np.array([[(x,y,z) for x,y in coupe_(z)] for z in Z]).transpose(1,0,2)
    def dehors(p): c=np.array([0,S(p[2])+2.4,p[2]]);d=p-c;d[2]=0;return d/max(np.linalg.norm(d),.1)
    A=[]
    # voûte entière, puis on retire les mailles qui bouchent la faille
    m0=len(k.P);R=rocher(k,'roche',G,.95,lambda p:dehors(p)*(1. if 1 else 0),1.25,.9,3.);P,N,U=k.P.pop(),k.N.pop(),k.U.pop();mm=k.m.pop();c=P.mean(1)
    trou=(c[:,0]<-4.4)&(c[:,2]>23.9)&(c[:,2]<32.1)&(c[:,1]>5.2)&(c[:,1]<11.6);k.P.append(P[~trou]);k.N.append(N[~trou]);k.U.append(U[~trou]);k.m.append(mm[~trou])
    # la faille : poche rocheuse, lac de lave quinze mètres plus bas
    th=np.linspace(math.pi*.40,math.pi*1.60,46);ph=np.linspace(-1.35,1.25,34);C=np.array([-6.4,2.5,28.])
    g=np.array([[C+np.array([12.5*math.cos(t)*math.cos(f),12.5*math.sin(f),9.5*math.sin(t)*math.cos(f)]) for f in ph] for t in th])
    rocher(k,'rochef',g,2.3,lambda p:(p-C)/np.linalg.norm(p-C),.75,1.6,9.)
    nappe(k,'laveb',-12.,28.,8.5,-6.2,34,.13,8.)
    rochers(k,'rochef',[(-9.5,-6.6,24,1.5),(-14,-6.6,33,2.),(-8.4,-6.7,31.5,1.2),(-16,-6.6,25,1.7),(-12.2,-6.7,28.4,.9)],rg)
    # tablettes et blocs tombés au pied des parois
    B=[]
    for z in np.arange(1.5,50,1.15):
        for s in(-1,1):
            if s<0 and 22<z<34 or 23<z<33: continue
            w=larg(z);B.append((s*(w-.35+rg.uniform(-.25,.15)),S(z)-.55,z,rg.uniform(.22,.62)))
    rochers(k,'rochec',B,rg)
    # radier : béton brut de part et d'autre de l'escalier
    for za,zb in((-.6,8),(8,24),(24,32),(32,50),(50,54.2)):
        ya,yb=H(0,za),H(0,zb);w=6.9
        if za in(24,50) or za<0: k.quad('solc' if za==24 else 'sol',(-w if za!=24 else -5.55,ya,zb),(w,yb,zb),(w,ya,za),(-w if za!=24 else -5.55,ya,za))
        else:
            for a,b in((-w,-2.72),(2.72,w)): k.quad('beton',(a,yb-.42,zb),(b,yb-.42,zb),(b,ya-.42,za),(a,ya-.42,za))
            for s in(-1,1): k.quad('betonf',*[(s*2.72,y,z) for y,z in(((ya-.42),za),((yb-.42),zb),(yb-.02,zb),(ya-.02,za))][::s])
    k.boite('betonc',-5.45,6.55,28,.34,.92,8.3,.03)   # about du palier au-dessus du vide
    for z in(24.0,26.7,29.3,32.0): k.boite('ferc',-5.9,6.2,z,1.0,.22,.16,.02);k.profil('ferc',[(-.06,-.06),(.06,-.06),(.06,.06),(-.06,.06)],(-6.3,6.1,z),(-5.5,4.2,z))
    # escaliers
    marches(k,-2.7,2.7,8,24,13,7,mat='larmee',n=38);marches(k,-2.7,2.7,32,50,7,0,mat='larmee',n=44)
    for s in(-1,1):
        garde_corps(k,[(s*2.78,13,1.2 if s<0 else 5.2),(s*2.78,13,8),(s*2.78,7,23.9)]);garde_corps(k,[(s*2.78,7,32.1),(s*2.78,0,50)])
    garde_corps(k,[(-5.32,7,24.1),(-5.32,7,31.9)]);garde_corps(k,[(-2.86,7,23.9),(-5.32,7,23.95)]);garde_corps(k,[(-5.32,7,32.05),(-2.86,7,32.1)]);garde_corps(k,[(2.86,7,23.9),(5.3,7,23.9)]);garde_corps(k,[(5.3,7,32.1),(2.86,7,32.1)])
    # voie de skip à droite, treuil, wagonnet arrêté
    for za,zb in((1.4,8),(8,24),(24,32),(32,49.5)):
        ya,yb=H(0,za)-.42,H(0,zb)-.42
        if za==24: ya=yb=7.
        for x in(3.35,4.35): k.ipe('rouille',(x,ya+.14,za),(x,yb+.14,zb),.12,.07,.012)
        n=int((zb-za)/.75)
        if za!=24: [k.boite('bois',3.85,ya+(yb-ya)*(i+.5)/n+.05,za+(zb-za)*(i+.5)/n,1.5,.12,.20,.012,rx=math.atan2(ya-yb,zb-za)) for i in range(n)]
    sk=math.atan2(6,16);cs,ss=math.cos(sk),math.sin(sk)
    def W(u,h,v): return (3.85+u,H(0,17)-.42+.2+h*cs-v*ss,17+v*cs+h*ss)
    m=bmesh.new();q=[m.verts.new(W(u*a,h,v*b)) for h,a,b in((.42,.42,.7),(1.35,.66,1.0)) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))];[m.faces.new([q[i] for i in f]) for f in((0,1,2,3),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0))];bmesh.ops.recalc_face_normals(m,faces=m.faces);k.bm('toler',m,None,20)
    m=bmesh.new();q=[m.verts.new(W(u*.60,1.18,v*.94)) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))];m.faces.new(q[::-1]);k.bm('cendre',m)
    for u in(-1,1):
        k.cyl('rouille',W(u*.68,1.34,-1.0),W(u*.68,1.34,1.0),.03,n=8)
        for v in(-.55,.55): k.cyl('fer',W(u*.44,.14,v),W(u*.55,.14,v),.17,n=22);k.cyl('fer',W(u*.40,.14,v),W(u*.44,.14,v),.20,n=22)
    k.solide(3.85,17,1.4,2.2,1.6,H(0,17)-.5,'metal',nom='skip')
    k.cyl('acier',W(0,.4,-1.0),(3.85,13.35,2.6),.014,n=6)
    k.boite('fer',3.85,13.12,2.4,1.5,.24,1.3,.02);k.cyl('ferc',(3.35,13.62,2.4),(4.35,13.62,2.4),.32,n=26);[k.cyl('jauneu',(x-.03,13.62,2.4),(x+.03,13.62,2.4),.50,n=30) for x in(3.32,4.38)];k.boite('gris',4.62,13.6,2.4,.42,.5,.6,.04);k.solide(3.95,2.4,1.7,1.3,1.1,13,'metal',nom='treuil')
    # cintres métalliques, bois de garnissage
    for i,z in enumerate(np.arange(.9,53.5,3.05)):
        if 23.2<z<32.8 and 1:
            pass
        P=[(x*(1-.035),y,z) for x,y in coupe_(z,15,-.4)]
        if 23.6<z<32.4: P=[p for p in P if not(p[0]<-4 and p[1]<11.2)]
        for a,b in zip(P,P[1:]): k.profil('toler' if i%3 else 'rouille',[(-.075,-.05),(.075,-.05),(.075,.0),(.03,.06),(-.03,.06),(-.075,.0)],a,b,(0,0,1))
        for q in range(2,len(P)-2,4): p=np.array(P[q]);k.boite('fer',*p,.2,.2,.24,.02)
        if i%2 and not 21<z<33:
            for s in(-1,1):
                for h in np.arange(.5,3.0,.24):
                    if rg.random()<.72: k.boite('bois',s*(larg(z+1.5)*.985-.02),S(z+1.5)+h,z+1.52,.05,.21,2.95,.008,rx=-math.atan2(S(z+3)-S(z),3))
    # réseaux : air comprimé, exhaure, câbles
    X=lambda z,o:larg(z)-o
    zz=[1.2,8,16,23.5];conduite(k,[(-4.25,S(z)+3.35,z) for z in zz],.10,'vert',3.4);zz=[33.4,38,44,50,53.6];conduite(k,[(-4.25,S(z)+3.35,z) for z in zz],.10,'vert',3.4)
    k.tuyau('noir',[(4.62,S(z)+3.0+(.0 if i%2 else -.28),z) for i,z in enumerate(np.arange(1,53.8,1.55))],.022,7,.5,3);k.tuyau('cable',[(4.66,S(z)+3.12+(.0 if i%2 else -.22),z) for i,z in enumerate(np.arange(1,53.8,1.55))],.030,7,.5,3)
    vanne(k,(-4.25,S(12)+3.35,12),(1,0,0),.17);vanne(k,(-4.25,S(41)+3.35,41),(1,0,0),.17)
    # tête de puits : mur de béton, ascenseur de service verrouillé
    mur(k,'beton','z',-.55,.5,-6.5,6.5,11.5,21.5,[(-1.5,1.5,13,15.7)],surf='concrete')
    for s in(-1,1): k.boite('gris',s*.74,14.3,-.34,1.46,2.6,.08,.012);k.boite('ferc',s*1.6,14.35,-.02,.2,2.9,.14,.015);[k.boite('ferc',s*.74,h,-.29,1.2,.05,.04,.006) for h in(13.5,14.3,15.1)]
    k.solide(0,-.35,3,.2,2.7,13,'metal');k.boite('ferc',0,15.85,-.02,3.4,.3,.14,.015);k.boite('ordre',0,16.4,-.03,2.6,.5,.05,.01);k.image('creuset',(-1.25,16.2,.0),(2.5,0,0),(0,.4,0),.5)
    k.coffret('gris','ferc',2.15,14.4,-.05,.34,.5,.16,(0,0,1),('rouges',))
    # mur du sas
    mur(k,'beton','z',54.25-.65,.62,-7.2,7.2,-1.,9.,[(-2.72,2.72,0,4.7)]);porte(k,0,-1)
    k.boite('ordre',4.5,2.9,53.55,2.3,.66,.04,.01);k.image('securite',(5.5,2.65,53.525),(-2.0,0,0),(0,.5,0),.34)
    pupitre(k,PUP[0]);armoire(k,4.9,30.6,-math.pi/2,.8,1.9,.42,y=7.);armoire(k,4.9,25.5,-math.pi/2,.7,1.7,.42,'vert',7.,('rouges',))
    fut(k,-4.6,0,51.4,'rouille');fut(k,-4.0,0,51.0,'bleu');caissep(k,4.4,51.6,1.3,.9,.9,.2,'gris');None
    k.boite('jauneu',-5.32,7.75,28,.02,.34,1.5,.004);k.image('vide',(-5.305,7.6,28.7),(0,0,-1.4),(0,.3,0),.3)
    # lampes : hublots grillagés, un sur trois éteint
    for i,z in enumerate((3.2,10.2,16.5,22.4,34.4,40.6,46.7,52.2)):
        s=1 if i%2 else -1;x=s*(larg(z)-.42);y=S(z)+3.45;on=i not in(2,5)
        if z in(22.4,34.4): s=1;x=larg(z)-.4
        applique(k,x,y,z,(-s,-.25,0),'sodiumb' if on else 'papier',.13)
        if on: k.lum.append(('spot',(x-s*(.5 if i==0 else .25),y-.1,z),(x-s*3.2,y-4.5,z),{0:170,1:120}.get(i,62),(1,.66,.36),128,False))
    reglette(k,4.0,9.75,28.0,1.5,'z','froidb',11.8);k.lum.append(('spot',(4.0,9.6,28.),(4.0,7.,28.),24,(.86,.93,1),120,False))
    applique(k,-1.9,16.1,-.02,(0,0,1),'rouges',.10);k.lum.append(('spot',(0,16.6,.4),(0,13,3.4),150,(1,.72,.42),128,False))
    return fin(k,'descente')
def observateurs(): return grilleobs(-2.3,2.3,1,53,3,27,(.9,1.75,3.2))+grilleobs(-4.8,4.8,24.5,31.5,5,4,(.6,1.75,3.6))
def lumieres(g): g['nuit'](.0);allume(g,'descente')
