# La Fonderie : haut fourneau, poche de coulée, rigoles de métal en fusion encastrées, escalier du Contrôle
from zones.commun import *
CENTRE=(0,3.4,172);DMAX=40;SALE=1.15;EXPO=7.;VIF=.42;MOUILLE=0.
COUL=PL['coulees'];BAS=PL['bassins'];TAB=PL['tabliers'];LAV=-.30
def rects(e=0.):
    R=[]
    for c in COUL:
        for a,b in zip(c['p'],c['p'][1:]): l=c['l']+e;R.append((min(a[0],b[0])-l,max(a[0],b[0])+l,min(a[1],b[1])-l,max(a[1],b[1])+l))
    return R
def dans(x,z,R): return any(a<x<b and c<z<d for a,b,c,d in R)
def disque(x,z,e=0.): return any((x-a)**2+(z-b)**2<(r+e)**2 for a,b,r in BAS)
def dalle(k,mat,x0,x1,z0,z1):
    R=rects();Q=[(x-r-.5,x+r+.5,z-r-.5,z+r+.5) for x,z,r in BAS];X=sorted({x0,x1,*[v for r in R+Q for v in r[:2] if x0<v<x1]});Z=sorted({z0,z1,*[v for r in R+Q for v in r[2:] if z0<v<z1]});T=[]
    for a,b in zip(X,X[1:]):
        for c,d in zip(Z,Z[1:]):
            m=((a+b)/2,(c+d)/2)
            if dans(*m,R): continue
            if dans(*m,Q):
                nx,nz=max(1,round((b-a)/.24)),max(1,round((d-c)/.24))
                for i in range(nx):
                    for j in range(nz):
                        p,q,r,s=a+(b-a)*i/nx,a+(b-a)*(i+1)/nx,c+(d-c)*j/nz,c+(d-c)*(j+1)/nz
                        if not disque((p+q)/2,(r+s)/2): T+=[[(p,0,s),(q,0,s),(q,0,r)],[(p,0,s),(q,0,r),(p,0,r)]]
            else: T+=[[(a,0,d),(b,0,d),(b,0,c)],[(a,0,d),(b,0,c),(a,0,c)]]
    k.tri(mat,T)
def geometrie():
    k=K();rg=np.random.default_rng(35);z0,z1=146.2,208.2;k.mob=[];dalle(k,'sol',-26.4,26.4,z0,z1)
    # rigoles : margelles et parois réfractaires, métal en fusion
    def bord(a,b,n): # margelle entre deux points (x,z), n vers l'extérieur
        a,b,n=[np.array(v,float) for v in(a,b,n)];L=np.linalg.norm(b-a);d=(b-a)/L;m=max(1,round(L/.46))
        for i in range(m):
            c=a+d*L*(i+.5)/m
            if disque(*c,.12) or dans(*(c-n*.1),rects(-.02)) is False or dans(*(c+n*.12),rects(0.)): continue
            o=c+n*.17;k.boite('refract' if (i*7)%5 else 'refractf',o[0],.012,o[1],(L/m-.012) if abs(d[0])>.5 else .36,.085,.36 if abs(d[0])>.5 else (L/m-.012),.012);k.quad('refractf',*[(p[0],y,p[1]) for p,y in((c-d*L/m/2,-1.),(c+d*L/m/2,-1.),(c+d*L/m/2,.03),(c-d*L/m/2,.03))][::1 if d[0]*n[1]-d[1]*n[0]<0 else -1])
    for x0,x1,za,zb in rects(): bord((x0,za),(x1,za),(0,-1));bord((x0,zb),(x1,zb),(0,1));bord((x0,za),(x0,zb),(-1,0));bord((x1,za),(x1,zb),(1,0))
    ruban(k,'lave',[(13.2,177),(-14.55,177)],1.05,LAV);ruban(k,'lave',[(-13.5,178.05),(-13.5,199)],1.05,LAV+.004);ruban(k,'lave',[(7,178.05),(7,197)],.85,LAV+.004);ruban(k,'lave',[(-14.55,190),(-20.5,190)],.85,LAV)
    for x,z,r in BAS:
        n=int(r*13);t=np.arange(n)*2*math.pi/n;nappe(k,'laveb' if r>2.5 else 'lave',x,z,r-.02,LAV+.01,40)
        for i,a in enumerate(t):
            b=a+2*math.pi/n;c,s=math.cos((a+b)/2),math.sin((a+b)/2)
            if dans(x+c*(r+.1),z+s*(r+.1),rects(.02)): continue
            o=[(x+q*math.cos(w),z+q*math.sin(w)) for q,w in((r,a+.004),(r+.42,a+.004),(r+.42,b-.004),(r,b-.004))];y=.055;M_='refract' if i%4 else 'refractf'
            k.quad(M_,*[(p[0],y,p[1]) for p in o[::-1]]);k.quad(M_,(o[1][0],0,o[1][1]),(o[1][0],y,o[1][1]),(o[2][0],y,o[2][1]),(o[2][0],0,o[2][1]));k.quad('refractf',(o[3][0],-1,o[3][1]),(o[3][0],y,o[3][1]),(o[0][0],y,o[0][1]),(o[0][0],-1,o[0][1]))
    # tabliers isolés : tôle larmée au ras du sol, rives jaunes, garde-corps du côté du métal
    for x0,x1,za,zb in TAB[:4]:
        k.entre('larmee',(x0,-.03,za),(x1,.022,zb),.004);[k.boite('jauneu',(x0+x1)/2,.025,z,x1-x0,.006,.12,0) for z in(za+.07,zb-.07)];[k.boite('jauneu',x,.025,(za+zb)/2,.12,.006,zb-za,0) for x in(x0+.07,x1-.07)];[k.boite('fer',(x0+x1)/2,-.12,za+(zb-za)*q,x1-x0,.16,.10,.004) for q in(.2,.5,.8)]
        if x1-x0>4 and za>180: [garde_corps(k,[(x0+.35,.02,z),(x1-.35,.02,z)],pas=1.2) for z in(za+.04,zb-.04)]
        else: [garde_corps(k,[(x,.02,za+.35),(x,.02,zb-.35)],pas=1.2) for x in(x0+.04,x1-.04)]
    # enveloppe : brique jusqu'à neuf mètres, roche et voûte
    mur(k,'brique','z',z0,.5,-26.5,26.5,0,21,[(-3.02,3.02,0,5.1)]);mur(k,'brique','z',z1-.5,.5,-26.5,26.5,0,21,[(-3.02,3.02,0,5.1)])
    mur(k,'brique','x',-26.7,.5,z0,z1,0,9);mur(k,'brique','x',26.05,.5,z0,z1,0,9,[(158.98,163.02,3.6,7.0),(166.,182.,4.7,6.9)])
    for s in(-1,1): k.boite('betonc',s*26.0,9.1,177.2,1.2,.35,62,.04);k.boite('briquef',s*26.0,.5,177.2 if s<0 else 186,.18,1.,62 if s<0 else 44,.01)
    Zr=np.arange(z0-.2,z1+1,1.5);G=np.array([[(26.6*(-math.cos(math.pi*t)) if abs(math.cos(math.pi*t))<.97 else -26.6*np.sign(math.cos(math.pi*t)),9.+14.5*math.sin(math.pi*t)**.72,z) for z in Zr] for t in np.linspace(0,1,40)])
    rocher(k,'rochef',G,1.6,lambda p:np.array([p[0]/27,max(.2,(p[1]-9)/14),0]),.7,1.3,31.)
    ZP=[151.2,163.6,176.,188.4,200.8]
    for z in ZP:
        for s in(-1,1):
            if s>0 and z<166: k.boite('briquef',25.9,4.5+2.2,z,.5,4.6,1.0,.02);poteau(k,25.6,z,9.3,15.,.5,'ferc',riv=False,col=False);continue
            if s<0 and 183<z<197: continue
            poteau(k,s*25.2,z,0,15.,.56,'ferc')
        treillis(k,(-25.4,16.6,z),(25.4,16.6,z),1.7,.6,'fer',.11,2.3)
    for s in(-1,1): k.ipe('ferc',(s*24.2,15.3,z0+.6),(s*24.2,15.3,z1-.6),.7,.34,.026);k.boite('acier',s*24.2,15.7,177.2,.1,.1,61,.006)
    # haut fourneau : creuset, étalages, cuve cerclée, couronne de vent, tuyères rougeoyantes
    fx,fz=17.6,177.
    for (y0,r0),(y1,r1),m in(((0,3.3),(3.4,3.3),'refractf'),((3.4,3.3),(5.6,3.9),'refract'),((5.6,3.9),(12.4,2.9),'brique'),((12.4,2.9),(14.2,1.5),'toler'),((14.2,1.5),(21.5,1.3),'toler')): k.cyl(m,(fx,y0,fz),(fx,y1,fz),r0,r1,n=48,bouts=False)
    for y,r in((.12,3.42),(1.7,3.40),(3.4,3.44),(5.6,4.02),(7.3,3.76),(9.,3.50),(10.7,3.25),(12.4,3.0)): k.cyl('rouille',(fx,y-.10,fz),(fx,y+.10,fz),r,n=48);None
    k.solide(fx,fz,6.7,6.7,12,0,'concrete',disque=True)
    P=[(fx+4.75*math.cos(a),4.55,fz+4.75*math.sin(a)) for a in np.linspace(0,2*math.pi,41)];k.tuyau('rouille',P,.34,14,.05,1)
    for i,a in enumerate(np.arange(8)*math.pi/4+math.pi/8):
        c,s=math.cos(a),math.sin(a);k.tuyau('rouille',[(fx+4.7*c,4.4,fz+4.7*s),(fx+4.6*c,3.2,fz+4.6*s),(fx+3.2*c,2.7,fz+3.2*s)],.14,10,.3);k.cyl('fer',(fx+3.28*c,2.72,fz+3.28*s),(fx+3.55*c,2.83,fz+3.55*s),.24,n=18)
        o=np.array([fx+3.33*c,1.95,fz+3.33*s]);k.cyl('fer',o,o+[c*.10,0,s*.10],.20,n=18);k.cyl('braise',o+[c*.10,0,s*.10],o+[c*.115,0,s*.115],.13,n=16)
    conduite(k,[(fx+4.75,4.55,fz),(24.6,4.55,fz),(24.6,13.2,fz),(24.6,13.2,205.5)],.34,'rouille',3.5,n=18)
    # trou de coulée : arche rougeoyante et bec
    k.boite('fer',fx-3.35,1.05,fz,.5,2.5,2.9,.06);k.boite('laveb',fx-3.62,.42,fz,.05,1.35,1.5,.01);k.entre('refractf',(fx-4.4,-.9,fz-1.4),(fx-3.2,-.36,fz+1.4),.02);[k.boite('refract',fx-3.75,.36,fz+s*1.02,.95,.72,.42,.03) for s in(-1,1)];k.solide(fx-3.6,fz,1.3,2.9,2.3,0,'concrete')
    piece(k,('ferc','jauneu','fer','acier'),'volet');q=lambda m:m+'@volet';k.mob.append(dict(n='volet',x=fx-3.9,z=fz));k.boite(q('ferc'),fx-3.98,3.5,fz,.12,1.9,2.5,.02);[k.boite(q('fer'),fx-4.06,3.5+y,fz,.06,.12,2.4,.01) for y in(-.7,0,.7)];k.boite(q('jauneu'),fx-4.06,2.66,fz,.05,.16,2.4,.01);[k.boite('fer',fx-3.98,2.6,fz+s*1.36,.24,4.6,.16,.02) for s in(-1,1)]
    None
    # four adossé au mur ouest : façade de brique, voussure, gueule ouverte, bec vers le bassin
    zf=190.;k.boite('refractf',-25.4,3.6,zf-3.9,1.9,7.2,3.4,.05);k.boite('refractf',-25.4,3.6,zf+3.9,1.9,7.2,3.4,.05);k.boite('refractf',-25.4,5.7,zf,1.9,3.0,4.6,.05);k.boite('brique',-25.4,8.1,zf,2.3,1.9,11.6,.05);k.solide(-25.4,zf,2.1,11.2,9,0,'concrete')
    for i in range(11): a=math.pi*i/10;k.boite('refract',-24.35,2.6+2.05*math.sin(a),zf+2.05*math.cos(a),.35,.62,.50,.02,rx=-(a-math.pi/2))
    k.quad('braise',(-26.0,.2,zf+1.8),(-26.0,.2,zf-1.8),(-26.0,4.3,zf-1.8),(-26.0,4.3,zf+1.8));k.entre('refractf',(-26,-.2,zf-1.7),(-24.1,.1,zf+1.7),.02);k.quad('laveb',(-26,.12,zf+1.0),(-24.2,.12,zf+1.0),(-24.2,.12,zf-1.0),(-26,.12,zf-1.0));k.quad('laveb',(-24.2,.12,zf+.8),(-23.7,-.28,zf+.7),(-23.7,-.28,zf-.7),(-24.2,.12,zf-.8))
    for s in(-1,1): [k.boite('rouille',-24.38,y,zf+s*3.9,.10,.28,3.6,.02) for y in(1.2,3.4,5.6)]
    k.image('four2',(-24.21,7.75,zf+1.35),(0,0,-2.7),(0,.8,0),.3)
    # poche de coulée suspendue au-dessus du grand bassin : filet de métal
    lx,lz=-13.5,203.0;piece(k,('laveb',),'filet');k.mob.append(dict(n='filet'))
    for d in(-1.3,1.3): k.boite('jaune',0,16.4,lz+d,48.2,.95,.5,.03);[k.boite('jaune',x,16.4,lz+d,.06,.86,.56,.004) for x in np.arange(-22,22.1,2.2)]
    k.boite('fer',lx,17.1,lz,2.6,.7,3.2,.06);[k.cyl('acier',(lx+u*1.75,16.7,lz),(lx+u*1.75,11.7,lz),.035,n=8,bouts=False) for u in(-1,1)];k.boite('jaune',lx,11.5,lz,4.1,.5,.5,.06);[k.boite('jaune',lx+u*1.8,10.3,lz,.18,2.4,.42,.04) for u in(-1,1)]
    tl=.62;L=lambda r,h,a:(lx+r*math.cos(a),9.4+h*math.cos(tl)+r*math.sin(a)*math.sin(tl)*-1,lz+r*math.sin(a)*math.cos(tl)*1-h*math.sin(tl)*1)
    # la poche bascule vers le bassin (z décroissant)
    def tronc(m,r0,h0,r1,h1,inv=False):
        T=[];n=40
        for i in range(n):
            a,b=i*2*math.pi/n,(i+1)*2*math.pi/n;p=[L(r0,h0,a),L(r0,h0,b),L(r1,h1,b),L(r1,h1,a)];t=[[p[0],p[2],p[1]],[p[0],p[3],p[2]]];T+=[x[::-1] for x in t] if inv else t
        k.tri(m,T,lisse_n(np.array(T,'f4'),40))
    tronc('toler',.01,-1.5,1.25,-1.5);tronc('toler',1.25,-1.5,1.62,1.35);tronc('refractf',1.62,1.35,1.34,1.35);tronc('refractf',1.34,1.35,1.1,-1.1,False)
    for h in(-1.0,.1,1.15): r=np.interp(h,[-1.5,1.35],[1.25,1.62])+.05;tronc('rouille',r,h-.12,r,h+.12)
    tronc('laveb',.01,.72,1.28,.72);[k.cyl('fer',(lx+u*1.5,9.4,lz),(lx+u*2.0,9.4,lz),.2,n=20) for u in(-1,1)]
    bx,by,bz=L(1.5,1.35,-math.pi/2);T=[(bx,by-.02,bz+.05),(bx,by-.25,bz-.28),(bx,by-1.4,bz-.60),(bx,by-4,bz-.86),(bx,LAV,bz-1.02)];k.tuyau('laveb@filet',T,.17,12,.4,4);nappe(k,'laveb@filet',bx,bz-1.02,.9,LAV+.02,24)
    # escalier du Contrôle : volée, palier, habillage fermé dessous
    marches(k,21.6,26.0,150,158,0,3.6,mat='larmee',n=21);k.entre('larmee',(21.55,3.52,158),(26.05,3.6,164.05),.006);k.boite('ferc',23.8,3.36,164.0,4.5,.32,.10,.01);k.boite('ferc',21.62,3.36,161,.10,.32,6.1,.01)
    k.tri('gris',[[(21.6,0,150.15),(21.6,3.42,158),(21.6,0,158)]]);k.quad('gris',(21.6,0,158),(21.6,3.4,158),(21.6,3.4,164),(21.6,0,164));k.quad('gris',(21.6,0,164),(21.6,3.4,164),(26,3.4,164),(26,0,164))
    for i in range(4): k.solide(21.68,151+i*2,.16,2,3.6*(i+.5)/4 if i else .3,0,'metal')
    k.solide(21.68,161,.16,6,3.5,0,'metal');k.solide(23.8,163.95,4.4,.16,3.5,0,'metal');[k.boite('fer',21.57,1.7,z,.06,3.3,.10,.008) for z in(158.2,160.2,162.2,163.8)]
    garde_corps(k,[(21.66,0,150.05),(21.66,3.6,158),(21.66,3.6,163.95)]);garde_corps(k,[(21.66,3.6,163.95),(25.9,3.6,163.95)])
    porte(k,2,1);porte(k,4,-1)
    # cadre de la porte du Contrôle, au niveau du palier
    porte(k,3,-1);k.image('controle',(26.0,7.3,159.0),(0,0,4.0),(0,.56,0),.32)
    # baie vitrée du Contrôle
    k.boite('ferc',26.02,4.62,174,.34,.18,16.3,.02);k.boite('ferc',26.02,6.98,174,.34,.18,16.3,.02);[k.boite('ferc',26.02,5.8,z,.26,2.3,.14,.01) for z in np.arange(166,182.1,2.0)];k.boite('verref',26.12,5.8,174,.04,2.2,16,0);k.solide(26.2,174,.16,16,2.3,4.65,'glass')
    for i in(7,8): pupitre(k,PUP[i])
    # couverts : lingotières, lingots, palettes de réfractaires, cuve à laitier, poche au sol
    def lingotiere(x,z,ry,vide=False):
        M=pose(ry,x,0,z);g=bmesh.new();a=[g.verts.new(M(u*.52,0,v*.62)) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))];b=[g.verts.new(M(u*.42,1.25,v*.52)) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))];g.faces.new(a);g.faces.new(b[::-1]);[g.faces.new((a[i],b[i],b[(i+1)%4],a[(i+1)%4])) for i in range(4)];bmesh.ops.recalc_face_normals(g,faces=g.faces);bmesh.ops.bevel(g,geom=g.edges[:],offset=.05,segments=2,profile=.5,affect='EDGES');k.bm('fonte',g);k.boite('ombre' if vide else 'cendre',*M(0,1.252,0),.60,.012,.76,0,ry=ry)
        for s in(-1,1): k.tuyau('fer',[M(s*.44,.85,-.2),M(s*.62,.85,-.2),M(s*.62,.85,.2),M(s*.44,.85,.2)],.045,8,.06)
        k.solide(x,z,1.05,1.24,1.26,0,'metal',ry)
    for i,(x,z,r) in enumerate(((-6.4,168.2,.1),(-7.8,168.5,-.05),(-6.9,169.9,.02),(10.2,167.2,.0),(11.6,167.0,.12),(1.,188.4,.05),(-.3,188.6,-.1),(12.4,196.4,.1),(-6.6,193.2,.0),(-6.5,194.7,.08))): lingotiere(x,z,r,i%3==1)
    for x,z,r in((-18.6,169.6,.05),(5.0,164.0,-.06),(-4.4,184.0,.1),(20.8,190.6,.0),(1.6,203.2,-.05)):
        M=pose(r,x,0,z);[k.boite('bois',*M(u,.06,0),.14,.12,1.3,.008,ry=r) for u in(-.6,0,.6)]
        for j in range(5): [k.boite(('refract','refractf')[(i+j*3)%5==0],*M(-.55+(i%3)*.55,.21+j*.18,-.45+(i//3)*.45),.535,.172,.435,.01,ry=r) for i in range(9) if not(j==4 and i in(0,1,2,5))]
        k.solide(x,z,1.7,1.35,1.0,0,'brick',r)
    k.cyl('fonte',(-20.4,.55,176.2),(-20.4,1.9,176.2),1.05,1.45,n=32);k.cyl('cendre',(-20.4,1.72,176.2),(-20.4,1.78,176.2),1.38,n=32);k.cyl('fonte',(-20.4,.2,176.2),(-20.4,.55,176.2),.6,1.05,n=32);k.boite('ferc',-20.4,.16,176.2,2.5,.3,1.8,.03);k.solide(-20.4,176.2,2.7,2.7,1.9,0,'metal',disque=True)
    k.cyl('toler',(20.6,.1,200.6),(20.6,2.3,200.6),1.15,1.45,n=36);k.cyl('refractf',(20.6,2.2,200.6),(20.6,2.31,200.6),1.45,1.3,n=36);k.cyl('ombre',(20.6,2.31,200.6),(20.6,2.315,200.6),1.2,n=36);[k.cyl('rouille',(20.6,y,200.6),(20.6,y+.2,200.6),r,n=36) for y,r in((.5,1.29),(1.5,1.41))];k.solide(20.6,200.6,2.8,2.8,2.3,0,'metal',disque=True)
    caissep(k,-17.4,154.4,1.8,1.2,1.2,.05);caissep(k,9.4,153.8,1.6,1.1,1.1,-.1,'vert');muret(k,5.6,171.2,2.4);muret(k,-2.8,199.8,2.4,ry=.1);muret(k,13.4,186.8,2.4,ry=1.45);[fut(k,x,0,z,m) for x,z,m in((-23.8,152,'rouille'),(-23.2,152.7,'bleu'),(17.2,205.8,'rouille'))]
    rk=[(-24.6,.0,206.4,1.1),(-23.4,0,206.9,.7),(23.8,0,206.6,.9)];rochers(k,'rochec',rk,rg)
    # réseaux
    conduite(k,[(-23.4,10.6,z0+.6),(-23.4,10.6,z1-.6)],.24,'rouille',3.4,n=16);gaine(k,(9.2,13.4,z0+.6),(9.2,13.4,z1-.6),.7,haut=15.8,pas=2.6);k.chemin('galva',(25.6,10.2,z0+.6),(25.6,10.2,z1-.6),.4,.08,[('cable',.024),('noir',.02),('cable',.02)]);armoire(k,-14.2,146.98,0,2.4,2.1,.6);armoire(k,8.6,207.4,math.pi,2.4,2.1,.6,'vert')
    # marquages
    for s in(-1,1): k.boite('jauneu',s*1.6,.004,160,.10,.006,26,0);k.boite('jauneu',s*1.6,.004,193.,.10,.006,24,0)
    bandes(k,-2.3,2.3,174.1,174.8,.0055);bandes(k,-2.3,2.3,179.2,179.9,.0055);bandes(k,-2.6,2.6,205.6,206.4,.0055);k.image('danger',(4.6,6.6,z0+.53),(4.8,0,0),(0,.75,0),.32);k.image('passerelles',(1.6,5.62,z1-.68),(-3.2,0,0),(0,.6,0),.32)
    # lampes : rares, la lumière vient du métal
    for x,z,on in((0,152.4,1),(-14,156.8,0),(12,158.4,1),(-18,166.,1),(0,166.6,0),(0,194.4,1),(18,194.,0),(14.6,204.,1),(-20.4,204,0)):
        suspension(k,x,8.6,z,15.8,'sodiumb' if on else 'papier',.46)
        if on: k.lum.append(('spot',(x,8.45,z),(x,0,z),300,(1,.72,.42),100,False))
    applique(k,25.95,6.6,158.6,(-1,0,0),'chaud',.12);k.lum.append(('spot',(25.7,6.5,158.6),(23.6,3.6,159.6),40,(1,.8,.52),120,False));[applique(k,s*2.95,5.4,z1-.58,(0,0,-1),'rouges',.10) for s in(-1,1)];k.lum.append(('spot',(0,5.9,z1-.9),(0,0,204.6),30,(1,.3,.2),110,False))
    eclats(k,'refractf',-9.6,171.6,2.2,1.4,30,rg,0,(.03,.14));eclats(k,'refractf',3.6,190.4,1.6,1.6,26,rg,0,(.03,.12))
    return fin(k,'fonderie')
def observateurs(): return grilleobs(-22,22,148,206,9,13,(.9,1.75))+grilleobs(22.2,25.6,151,163,2,5,(1.75,))+grilleobs(-14,14,152,202,4,5,(5.,))+[(28,5.4,z) for z in(168,174,180)]
def lumieres(g): g['nuit'](.0);allume(g,'fonderie')
