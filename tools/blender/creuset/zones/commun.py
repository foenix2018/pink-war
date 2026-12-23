# matières, charpente, roche, machines et collisions communes au Creuset des Cendres
import bpy,json,math,random,bmesh,numpy as np
from mathutils import Matrix,Vector,noise
from prep import *
from kit import Kit as KitBase
PL=json.load(open('plan.json'));PORTES=PL['portes'];PUP=PL['pupitres'];RES=PL['reserves'];ARN=PL['arene'];EXPO=1.;GRIS=(.5,.6,.8)
def H(x,z): # même loi que creusetHeight
    c=lambda v,a,b:max(a,min(b,v))
    if z<54.2: return 13. if z<=8 else 13-6*(z-8)/16 if z<24 else 7. if z<=32 else 7-7*(z-32)/18 if z<50 else 0.
    if 146<=z<208.2: return 3.6 if x>26.2 else 3.6*c((z-150)/8,0,1) if x>=21.55 and 150<z<=164.05 else 0.
    if 208.2<=z<258.2:
        if 218.05<z<247.95: return 6. if x>10 else -6. if x<-10 else 0.
        return c((abs(x)-6)/12,0,1)*6*np.sign(x)
    return 4*c((z-356)/10,0,1) if z>=352.2 else 0.
PALETTE='''
beton 86827a coffrage .8;betonc 9c978c beton .75;betonf 5d5b57 coffrage .85;sol 55534f sol .40;solf 3f3e3d sol .5;solc 66635e sol .4;dalle 77736c beton .7;enduit a8a294 platre .85;enduitv 6f7f76 platre .8;enduitb 4d5a58 platre .8
roche 4a4542 roche .9;rochef 35312f roche .92;rochec 625a53 roche .88;cendre 55504c gravier .97;sable 6e5a45 gravier .97
fer 2b2e32 metal .5 .5;ferc 474c52 metal .48 .5;gris 5a6066 metal .5 .3;grisc 7d8489 metal .48 .3;acier 8f979a metal .32 .75;galva 969d9e metal .42 .7;fonte 3a3735 metal .62 .4;alu a9afb0 metal .35 .7;laiton a07c3c metal .35 .75;cuivre 8a5535 metal .38 .75
rouille 6a3f2a rouille .85;rouillef 47302a rouille .9;tole 5c6164 tole .5 .5;toler 6b4434 tole .8 .2;larmee 5d6164 larmee .5 .5;larmeef 3f4346 larmee .55 .5
refract 9a6b4c refract .88;refractf 5a4034 refract .9;brique 7f4a39 brique .85;briquef 543630 brique .88
jaune b98a1c metal .45;jauneu 8f7226 metal .6;rouge 8e2220 metal .42;ordre 9a1f3d metal .45;ordref 55182a metal .5;blanc c9c6bb metal .45;ivoire cfc8b4 metal .5;vert 4a5f55 metal .5 .1;vertc 73897c metal .5;bleu 35495a metal .5
noir 191a1b peint .65;caout 222324 peint .85;cable 25272a peint .6;plast 3b3f42 peint .5;joint 141516 peint .9;bois 6f5236 planche .7;papier d2c8ab peint .9;toile 6a6450 tissu .95;carton 95774d peint .9;huile 14130f peint .25;ombre 0c0d0e peint .95;eau 0f1113 eau .035;vitre 2c363d vitre .06 1.'''
LUEUR='''neutre fff0dc 24;froid d8eaff 26;sodium ffb164 20;chaud ffcf98 24;rouges ff3524 5;roses ff5a94 9;verts 4dff97 3;ambre ffab4c 6;ecran 86c8d8 1.3;ecrana ffb56a 1.6;blancb fff6ea 60;froidb e2efff 70;sodiumb ffbd78 60'''
def palette(k):
    for a in PALETTE.replace('\n',';').split(';'):
        w=a.split()
        if len(w)>=4: k.mat(w[0],w[1][:6],w[2],float(w[3]),float(w[4]) if len(w)>4 else 0.)
    for a in LUEUR.split(';'): n,c,e=a.split();k.mat(n,c,'lueur',em=float(e))
    for n in('roche','rochef','rochec','cendre','sable'): k.mt[k.T[n]]['detail']=1
    k.mat('caillebotis','6b7074','caillebotis',.5,.5);k.mat('caillebotisf','45494d','caillebotis',.55,.5)
    k.mat('verre','cfe0e6','verre',.1,verre=1,o=.14);k.mat('verref','8fa6ac','verre',.1,verre=1,o=.30);k.mat('blindage','a9c6c0','verre',.1,verre=1,o=.22)
    # métal en fusion : lumière vive, cuite à part. La couleur sert à la cuisson, le jeu anime la surface.
    k.mat('lave','ff7a2a','lave',em=14,vif=1);k.mat('laveb','ffa24a','lave',em=26,vif=1);k.mat('braise','ff5a1c','lueur',em=7,vif=1)
    k.mat('lavef','ff7a2a','lave',em=14);k.mat('lavem','ff7a2a','lave',em=5.);k.mat('plasma','ff6aa8','lueur',em=60,vif=1);k.mat('plasmac','ffe4f0','lueur',em=90,vif=1)
class K(KitBase):
    def __init__(s): super().__init__();s.col=[];s.lum=[];s.img={};palette(s)
    # ---- collisions
    def solide(s,x,z,w,d,h,y=0.,mat='metal',yaw=0.,disque=False,parts=None,tirs=True,nom='',pente=0.):
        s.col.append(dict(x=round(float(x),3),z=round(float(z),3),hx=round(w/2,3),hz=round(d/2,3),y=round(float(y),3),h=round(float(h),3),s=mat,**({'yaw':round(float(yaw),4)} if yaw else {}),**({'disque':1} if disque else {}),**({'pente':round(float(pente),4)} if pente else {}),**({'parts':[[round(float(v),3) for v in p] for p in parts]} if parts else {}),**({} if tirs else {'tirs':0}),**({'n':nom} if nom else {})))
    def bloc(s,mat,x,y,z,w,h,d,b=.012,ry=0.,surf='metal',seg=1): # boîte pleine posée à y, avec sa collision
        s.boite(mat,x,y+h/2,z,w,h,d,b,seg,ry=ry);s.solide(x,z,w,d,h,y,surf,ry)
    def tri(s,mat,P,N=None,U=None):
        super().tri(mat,P,N,U)
    def image(s,nom,p,u,v,eclat=.6):
        """pochoir ou plaque : p coin bas gauche, u et v bords (m)"""
        n='img-'+nom
        if n not in s.T: s.T[n]=len(s.mt);s.mt.append(dict(n=n,c=[1,1,1],role='image',r=1,m=0,img=nom,alpha=True,eclat=eclat))
        p,u,v=[np.array(q,float) for q in(p,u,v)];s.tri(n,[[p,p+u,p+u+v],[p,p+u+v,p+v]],None,[[(0,0),(1,0),(1,1)],[(0,0),(1,1),(0,1)]])
def pose(ry,x,y,z):
    c,s=math.cos(ry),math.sin(ry);return lambda u,h,v:(x+u*c+v*s,y+h,z-u*s+v*c)
def rivets(k,mat,P,n,r=.018):
    """têtes de rivets : pyramides à six pans"""
    n=np.array(n,float);n/=np.linalg.norm(n);a=np.cross(n,[0,1,0] if abs(n[1])<.9 else [1,0,0]);a/=np.linalg.norm(a);b=np.cross(n,a);T=[]
    c=[(math.cos(i*math.pi/3),math.sin(i*math.pi/3)) for i in range(6)]
    for p in np.asarray(P,float):
        o=[p+(a*u+b*v)*r for u,v in c];i_=[p+(a*u+b*v)*r*.55+n*r*.55 for u,v in c]
        for i in range(6): j=(i+1)%6;T+=[[o[i],o[j],i_[j]],[o[i],i_[j],i_[i]]]
        T+=[[i_[0],i_[i],i_[i+1]] for i in range(1,5)]
    k.tri(mat,T)
def mur(k,mat,axe,v,ep,a0,a1,y0,y1,trous=(),col=True,surf='concrete'):
    """mur droit à l'abscisse v (épaisseur ep vers +), percé de baies (b0,b1,h0,h1)"""
    A=sorted({a0,a1,*[t[0] for t in trous],*[t[1] for t in trous]})
    def m(p,q,h0,h1):
        if q-p<.01 or h1-h0<.01: return
        if axe=='z': k.entre(mat,(p,h0,v),(q,h1,v+ep),0)
        else: k.entre(mat,(v,h0,p),(v+ep,h1,q),0)
        if col: (k.solide((p+q)/2,v+ep/2,q-p,ep,h1-h0,h0,surf) if axe=='z' else k.solide(v+ep/2,(p+q)/2,ep,q-p,h1-h0,h0,surf))
    for p,q in zip(A,A[1:]):
        t=[t for t in trous if t[0]<=p+1e-6 and t[1]>=q-1e-6]
        if not t: m(p,q,y0,y1)
        else:
            y=y0
            for b in sorted(t,key=lambda b:b[2]): m(p,q,y,b[2]);y=b[3]
            m(p,q,y,y1)
def garde_corps(k,P,h=1.06,mat='jaune',mat2='ferc',plinthe=True,pas=1.6,col=True,fin_=True):
    """lisse, sous-lisse, montants, plinthe le long de P [(x,y,z)…]"""
    P=[np.array(p,float) for p in P]
    k.tuyau(mat,[p+[0,h,0] for p in P],.024,8,.08,3);k.tuyau(mat2,[p+[0,h*.54,0] for p in P],.017,6,.05,2)
    for a,b in zip(P,P[1:]):
        d=b-a;L=np.linalg.norm(d[[0,2]]);n=max(1,round(L/pas));u=d/np.linalg.norm(d)
        for i in range(n+1 if b is P[-1] and fin_ else n):
            p=a+d*i/n;k.cyl(mat2,p,p+[0,h,0],.02,n=8,bouts=False);k.boite(mat2,p[0],p[1]+.008,p[2],.11,.016,.11,.003)
        if plinthe:
            q=np.array([0,.07,0]);w=np.cross(u,[0,1,0])*.006;k.tri(mat2,[[a+w,b+w,b+w+2*q],[a+w,b+w+2*q,a+w+2*q],[a-w,b-w+2*q,b-w],[a-w,a-w+2*q,b-w+2*q]])
        if col:
            m=(a+b)/2;yaw=math.atan2(d[0],d[2]);T=[[*(a+[0,h,0]),*(b+[0,h,0]),.03],[*(a+[0,h*.54,0]),*(b+[0,h*.54,0]),.022]]+[[*(a+d*i/n),*(a+d*i/n+[0,h,0]),.026] for i in range(n+1)]
            k.solide(m[0],m[2],.10,L+.04,h+.04,m[1],'metal',yaw,parts=T,nom='garde-corps',pente=d[1]/L if abs(d[1])>.02 else 0.)
def grillage(k,x0,x1,z0,z1,y,mat='caillebotis',f=None,sol=.45):
    """plancher de caillebotis, y constant ou fonction (x,z)"""
    nx=max(1,int((x1-x0)/1.2));nz=max(1,int((z1-z0)/1.2));f=f or (lambda x,z:y);T=[];U=[]
    X=np.linspace(x0,x1,nx+1);Z=np.linspace(z0,z1,nz+1)
    for i in range(nx):
        for j in range(nz):
            p=[(X[a],f(X[a],Z[b]),Z[b]) for a,b in((i,j),(i,j+1),(i+1,j+1),(i+1,j))];q=[(a[0]/.264,a[2]/.264) for a in p];T+=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]];U+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
    k.tri(mat,T,None,U)
def marches(k,x0,x1,za,zb,ya,yb,axe='z',mat='larmee',limon='ferc',n=None,limons=True):
    """volée de marches en tôle larmée entre deux limons (axe : sens de la montée ou de la descente)"""
    L=abs(zb-za);n=n or max(2,round(abs(yb-ya)/.175));d=np.sign(zb-za);g=L/n
    def B(mat,u,y,w,du,h,dw,b=.004): (k.boite(mat,w,y,u,dw,h,du,b) if axe=='z' else k.boite(mat,u,y,w,du,h,dw,b))
    c,w=(x0+x1)/2,x1-x0
    for i in range(n):
        u=za+d*g*(i+.5);y=ya+(yb-ya)*(i+.5)/n;B(mat,u,y-.02,c,g+.03,.04,w-.12);B('jauneu',u+d*(g/2-.02)*np.sign(yb-ya)*-1,y+.002,c,.045,.012,w-.14,.002)
    if limons:
        for s in(x0+.03,x1-.03):
            a=(s,ya-.13,za) if axe=='z' else (za,ya-.13,s);b=(s,yb-.13,zb) if axe=='z' else (zb,yb-.13,s);k.profil(limon,[(-.03,-.14),(.03,-.14),(.03,.18),(-.03,.18)],a,b)
def treillis(k,a,b,h=1.,l=.5,mat='ferc',m=.07,pas=None,haut=(0,1,0),plats=True):
    """poutre à treillis : quatre membrures, diagonales, goussets"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;v=np.array(haut,float);u=np.cross(d,v);u/=np.linalg.norm(u);v=np.cross(u,d);n=max(2,round(L/(pas or h)));c=[u*l/2*i+v*h/2*j for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]
    q=[(-m/2,-m/2),(m/2,-m/2),(m/2,m/2),(-m/2,m/2)]
    for o in c: k.profil(mat,q,a+o,b+o,tuple(v))
    e=m*.32;qd=[(-e,-e),(e,-e),(e,e),(-e,e)]
    for i in range(n):
        p,r=a+d*L*i/n,a+d*L*(i+1)/n;s=i%2
        for x,y in((0,3),(1,2)): k.profil(mat,qd,p+(c[x] if s else c[y]),r+(c[y] if s else c[x]),tuple(u))
        for x,y in((0,1),(3,2)): k.profil(mat,qd,p+(c[x] if s else c[y]),r+(c[y] if s else c[x]),tuple(v))
def poteau(k,x,z,y0,y1,l=.42,mat='ferc',socle='betonc',riv=True,col=True,ry=0):
    """poteau composé riveté : âme, semelles, cornières, platine boulonnée"""
    M=pose(ry,x,0,z);e=.022
    for s in(-1,1): k.boite(mat,*M(0,(y0+y1)/2,s*(l/2-e/2)),l,y1-y0,e,.004,ry=ry)
    k.boite(mat,*M(0,(y0+y1)/2,0),e,y1-y0,l-e*2,0,ry=ry)
    for s in(-1,1):
        for t in(-1,1): k.boite(mat,*M(t*(e/2+.035),(y0+y1)/2,s*(l/2-e-.008)),.07,y1-y0,.016,0,ry=ry);k.boite(mat,*M(t*(e/2+.008),(y0+y1)/2,s*(l/2-e-.035)),.016,y1-y0,.07,0,ry=ry)
    k.boite(socle,*M(0,y0+.14,0),l+.34,.28,l+.34,.02,ry=ry);k.boite(mat,*M(0,y0+.30,0),l+.16,.035,l+.16,.006,ry=ry)
    for s in(-1,1):
        for t in(-1,1): k.cyl('acier',M(s*(l/2+.03),y0+.30,t*(l/2+.03)),M(s*(l/2+.03),y0+.38,t*(l/2+.03)),.018,n=6)
    if riv:
        Y=np.arange(y0+.5,min(y1,y0+7.5),.30)
        for s in(-1,1): rivets(k,mat,[M(t*l*.33,y,s*l/2) for y in Y for t in(-1,1)],np.array(M(0,0,s))-np.array(M(0,0,0)))
    if col: k.solide(x,z,l+.10,l+.10,y1-y0,y0,'metal',ry);k.solide(x,z,l+.34,l+.34,.28,y0,'concrete',ry)
def conduite(k,P,r,mat='gris',bride=3.,acc='ferc',n=16,coude=None,supports=None,col=False):
    """tuyauterie à brides boulonnées"""
    k.tuyau(mat,P,r,n,coude or r*2.2,6);P=[np.array(p,float) for p in P]
    for a,b in zip(P,P[1:]):
        d=b-a;L=np.linalg.norm(d);d/=L
        for t in np.arange(min(L*.5,bride*.5),L-.1,bride):
            p=a+d*t
            for s in(-1,1): k.cyl(acc,p+d*s*.004,p+d*s*(.004+.03),r*1.34+.012,n=n)
            if r>.09:
                x=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);x/=np.linalg.norm(x);y=np.cross(d,x)
                for i in range(8): w=(x*math.cos(i*.785)+y*math.sin(i*.785))*(r*1.17+.006);k.cyl('acier',p+w-d*.05,p+w+d*.05,.011+r*.02,n=6)
        if supports is not None and abs(d[1])<.3:
            for t in np.arange(.6,L,3.): p=a+d*t;k.cyl('fer',p+[0,r,0],[p[0],supports,p[2]],.012,n=6,bouts=False);k.cyl('fer',p-d*.025,p+d*.025,r+.012,n=n)
def gaine(k,a,b,r,mat='galva',haut=None,pas=1.5,n=22):
    """gaine d'air à manchons, suspendue"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;k.cyl(mat,a,b,r,n=n);u=np.cross(d,[0,1.,0])
    for t in np.arange(pas/2,L,pas):
        p=a+d*t;k.cyl(mat,p-d*.03,p+d*.03,r+.018,n=n)
        if haut and int(t/pas)%2==0: [k.cyl('acier',p+u*s*(r+.01),[*(p+u*s*(r+.01))[:1],haut,(p+u*s*(r+.01))[2]],.007,n=5,bouts=False) for s in(-1,1)]
def piece(k,mats,nom):
    """matières jumelles rangées dans un groupe mobile du jeu"""
    for m in mats:
        n=m+'@'+nom
        if n not in k.T: k.T[n]=len(k.mt);k.mt.append(dict(k.mt[k.T[m]],n=n,part=nom))
def bras(k,x,z,ry,nom,mat='jaune',a1=.5,a2=-1.35,a3=-.7,y=0.,socle=.35):
    """bras robotisé à six axes ; tout ce qui tourne sur l'embase appartient au groupe nom"""
    piece(k,(mat,'fer','ferc','noir','acier','ordre'),nom);q=lambda m:m+'@'+nom;M=pose(ry,x,y,z)
    k.boite('betonc',x,y+socle/2,z,1.3,socle,1.3,.03);k.cyl('ferc',(x,y+socle,z),(x,y+socle+.22,z),.46,.42,n=30);k.solide(x,z,1.3,1.3,socle,y,'concrete');k.solide(x,z,.9,.9,1.5,y,'metal',disque=True)
    b=y+socle+.22;k.cyl(q(mat),(x,b,z),(x,b+.42,z),.40,.34,n=30);P=lambda u,h:np.array(M(0,h-y,u));o=np.array([0,b+.62]);L1,L2,L3=1.55,1.35,.55
    e1=o+L1*np.array([math.sin(a1),math.cos(a1)]);t2=a1-a2;e2=e1+L2*np.array([math.sin(t2),math.cos(t2)]);t3=t2-a3;e3=e2+L3*np.array([math.sin(t3),math.cos(t3)]);cote=np.array(M(1,0,0))-np.array(M(0,0,0))
    for c,r,l in((o,.27,.62),(e1,.21,.56),(e2,.15,.40)): c=P(*c);k.cyl(q('fer'),c-cote*l/2,c+cote*l/2,r,n=26);k.cyl(q(mat),c-cote*l*.36,c+cote*l*.36,r*1.12,n=26);[k.cyl(q('acier'),c+cote*s*l/2,c+cote*s*(l/2+.03),r*.5,n=16) for s in(-1,1)]
    def membre(m,a,b_,w0,w1,h0,h1):
        A,B_=P(*a),P(*b_);d=B_-A;d/=np.linalg.norm(d);n=np.cross(cote,d);v=[A+cote*sx*w0/2+n*sy*h0/2 for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]+[B_+cote*sx*w1/2+n*sy*h1/2 for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]
        g=bmesh.new();v=[g.verts.new(p) for p in v];[g.faces.new([v[i] for i in f]) for f in((0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))];bmesh.ops.recalc_face_normals(g,faces=g.faces);bmesh.ops.bevel(g,geom=g.edges[:],offset=.035,segments=2,profile=.5,affect='EDGES');k.bm(m,g)
    membre(q(mat),o,e1,.36,.28,.42,.30);membre(q(mat),e1,e2,.26,.20,.34,.20);membre(q('fer'),e2,e3,.13,.11,.13,.11)
    n=P(*(e1+[.0,.16]));k.tuyau(q('noir'),[P(o[0]-.30,o[1]+.1),P(*(o*.4+e1*.6+[-.34,.12])),P(*(e1+[-.16,.30])),P(*(e1*.4+e2*.6+[.05,.30])),P(*(e2+[0,.16]))],.035,8,.3,5)
    c=P(*e3);d=c-P(*e2);d/=np.linalg.norm(d);k.cyl(q('ferc'),c,c+d*.07,.12,n=20)
    for s in(-1,1): membre(q('acier'),e3+np.array([math.sin(t3),math.cos(t3)])*.05,e3+np.array([math.sin(t3+s*.5),math.cos(t3+s*.5)])*.34,.05,.03,.07,.03)
    return dict(n=nom,x=x,z=z)
def vanne(k,p,d,r=.2,mat='rouge',corps='fonte'):
    """vanne à volant : corps, chapeau, tige, volant à cinq branches"""
    p,d=np.array(p,float),np.array(d,float);d/=np.linalg.norm(d);k.cyl(corps,p,p+d*.16,r*.55,n=18);k.cyl(corps,p+d*.16,p+d*.20,r*.7,n=18);k.cyl('acier',p+d*.2,p+d*.36,.016,n=8);x=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);x/=np.linalg.norm(x);y=np.cross(d,x);o=p+d*.34
    k.tuyau(mat,[o+(x*math.cos(t)+y*math.sin(t))*r for t in np.linspace(0,2*math.pi,25)],.016,8,.001,1);[k.cyl(mat,o,o+(x*math.cos(t)+y*math.sin(t))*r,.010,n=6) for t in np.arange(5)*2*math.pi/5];k.cyl(mat,o-d*.02,o+d*.03,.03,n=12)
def bruitr(p,g=1.):
    v=Vector(p)*.13*g;return noise.fractal(v,1.,2.,5)+.55*abs(noise.noise(v*2.6))-.25
def rocher(k,mat,grille,force,sens,g=1.,strate=0.,graine=0.):
    """paroi rocheuse : grille (nu,nv,3) déplacée le long de sens(p) ; strate accentue les lits horizontaux"""
    A=np.array(grille,float);nu,nv,_=A.shape
    for i in range(nu):
        for j in range(nv):
            p=A[i,j];q=p+graine;f=bruitr(q,g)
            if strate: f+=strate*(noise.noise(Vector((q[0]*.05,q[1]*.9,q[2]*.05)))+.5*noise.noise(Vector((q[0]*.12,q[1]*2.3,q[2]*.12))))
            A[i,j]=p+np.array(sens(p),float)*force*f
    T=[];
    for i in range(nu-1):
        for j in range(nv-1):
            a,b,c,d=A[i,j],A[i+1,j],A[i+1,j+1],A[i,j+1]
            T+=[[a,b,c],[a,c,d]] if (i+j)%2 else [[a,b,d],[b,c,d]]
    # normales adoucies : la pierre garde ses arêtes vives au-delà de 38°
    T=np.array(T,'f4');k.tri(mat,T,lisse_n(T,38));return A
def lisse_n(T,angle):
    f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n=f/np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-9);_,v=np.unique(np.round(T.reshape(-1,3)/1e-3).astype(np.int64),axis=0,return_inverse=True);v=v.reshape(-1);t=np.arange(len(T)).repeat(3);o=np.argsort(v,kind='stable');b=np.r_[0,np.cumsum(np.bincount(v))];N=np.zeros((len(v),3));c=math.cos(math.radians(angle))
    for i in range(len(b)-1):
        s=o[b[i]:b[i+1]];q=t[s];G=n[q]@n[q].T>c;N[s]=G@f[q]
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);return N.reshape(-1,3,3)
def rochers(k,mat,P,rg):
    """blocs tombés : (x,y,z,taille)"""
    for x,y,z,t in P:
        m=bmesh.new();bmesh.ops.create_icosphere(m,subdivisions=2,radius=1);o=rg.uniform(0,50,3)
        for v in m.verts: v.co*=1+.55*noise.noise(Vector(v.co)*1.1+Vector(o))+.2*noise.noise(Vector(v.co)*2.7+Vector(o))
        m.transform(Matrix.Diagonal((t,t*rg.uniform(.6,.85),t*rg.uniform(.75,1.1),1)));k.bm(mat,m,Matrix.Translation((x,y+t*.32,z))@Matrix.Rotation(rg.uniform(0,6.28),4,'Y')@Matrix.Rotation(rg.uniform(-.4,.4),4,'X'),32)
def ruban(k,nom,P,l,y,echelle=.22):
    """surface de métal en fusion le long d'un chenal ; u suit le courant"""
    P=[np.array(p,float) for p in P];T=[];U=[];s=0.
    for a,b in zip(P,P[1:]):
        d=b-a;L=np.linalg.norm(d);d/=L;n=np.array([d[1],-d[0]]);m=max(1,int(L/1.5))
        for i in range(m):
            p,q=a+d*L*i/m,a+d*L*(i+1)/m;e=l
            c=[(*(p+n*e),),(*(p-n*e),),(*(q-n*e),),(*(q+n*e),)];X=[(c_[0],y,c_[1]) for c_ in c];V=[((s+L*i/m)*echelle,e*echelle),((s+L*i/m)*echelle,-e*echelle),((s+L*(i+1)/m)*echelle,-e*echelle),((s+L*(i+1)/m)*echelle,e*echelle)]
            t=[[X[0],X[1],X[2]],[X[0],X[2],X[3]]];u=[[V[0],V[1],V[2]],[V[0],V[2],V[3]]]
            if np.cross(np.subtract(t[0][1],t[0][0]),np.subtract(t[0][2],t[0][0]))[1]<0: t=[x[::-1] for x in t];u=[x[::-1] for x in u]
            T+=t;U+=u
        s+=L
    k.tri(nom,T,None,U)
def nappe(k,nom,x,z,r,y,n=32,echelle=.22,rz=None):
    t=np.arange(n)*2*math.pi/n;rz=rz or r;p=[(x+r*math.cos(a),y,z+rz*math.sin(a)) for a in t];u=[((q[0]+7)*echelle,q[2]*echelle) for q in p];c=(x,y,z);uc=((x+7)*echelle,z*echelle)
    k.tri(nom,[[c,p[(i+1)%n],p[i]] for i in range(n)],None,[[uc,u[(i+1)%n],u[i]] for i in range(n)])
def suspension(k,x,y,z,haut,lum='neutre',r=.34,mat='ferc',on=True):
    """réflecteur industriel émaillé suspendu"""
    k.cyl('noir',(x,y+.30,z),(x,haut,z),.010,n=6,bouts=False);k.cyl(mat,(x,y+.12,z),(x,y+.32,z),.10,.07,n=16);k.cyl(mat,(x,y-.10,z),(x,y+.13,z),r,.11,n=28,bouts=False);k.cyl('blanc',(x,y-.095,z),(x,y+.12,z),r*.97,.10,n=28,bouts=False);k.cyl(lum if on else 'papier',(x,y-.07,z),(x,y-.03,z),r*.72,n=24)
def projo(k,p,vers,w,c=(1,.9,.78),lum='chaud',angle=62,mat='fer',vif=False,vrai=True,t=.34):
    """projecteur orientable : étrier, corps ailette, vitre lumineuse, et son faisceau dans la cuisson"""
    p,v=np.array(p,float),np.array(vers,float);d=v-p;d/=np.linalg.norm(d);x=np.cross(d,[0,1,0]);x/=max(np.linalg.norm(x),1e-6)
    if not np.isfinite(x).all() or np.linalg.norm(x)<.5: x=np.array([1.,0,0])
    y=np.cross(x,d);R=Matrix(((x[0],y[0],d[0],p[0]),(x[1],y[1],d[1],p[1]),(x[2],y[2],d[2],p[2]),(0,0,0,1)))
    def B(mat,o,s,b=.01):
        m=bmesh.new();bmesh.ops.create_cube(m,size=1);bmesh.ops.scale(m,vec=s,verts=m.verts)
        if b: bmesh.ops.bevel(m,geom=m.edges[:],offset=min(b,min(s)*.4),segments=1,profile=.5,affect='EDGES')
        k.bm(mat,m,R@Matrix.Translation(o))
    B(mat,(0,0,-.10),(t,t*.8,.16),.02);[B(mat,(0,i*t*.13,-.20),(t*.8,.012,.07),0) for i in range(-3,4)];B(mat,(0,0,-.005),(t+.05,t*.8+.05,.04),.01);B(lum,(0,0,.018),(t-.03,t*.8-.03,.01),0);[B(mat,(i*(t/2+.03),0,-.09),(.014,.07,.22),0) for i in(-1,1)]
    if vrai: k.lum.append(('spot',(p+d*.06).tolist(),v.tolist(),w,c,angle,vif))
def applique(k,x,y,z,n,lum='chaud',r=.11,cage='ferc'):
    """hublot étanche à grille"""
    n=np.array(n,float);p=np.array([x,y,z],float);k.cyl(cage,p,p+n*.05,r+.03,n=20);k.cyl(lum,p+n*.05,p+n*.11,r,r*.7,n=20);a=np.cross(n,[0,1,0]);b=np.array([0,1.,0])
    for u in(-.5,.5): k.tuyau(cage,[p+a*u*r*1.1-b*r*1.05+n*.05,p+a*u*r*1.1-b*r*.6+n*.13,p+a*u*r*1.1+b*r*.6+n*.13,p+a*u*r*1.1+b*r*1.05+n*.05],.007,5,.03,2)
    k.tuyau(cage,[p-a*r*1.05+n*.05,p-a*r*.6+n*.135,p+a*r*.6+n*.135,p+a*r*1.05+n*.05],.007,5,.03,2)
def reglette(k,x,y,z,L=1.6,axe='z',lum='neutre',susp=None,mat='blanc'):
    w,d=(.20,L) if axe=='z' else (L,.20);k.boite(mat,x,y,z,w,.08,d,.012);w2,d2=(.13,L-.1) if axe=='z' else (L-.1,.13);k.boite(lum,x,y-.045,z,w2,.02,d2,.006)
    if susp: [k.cyl('acier',(x+(0 if axe=='z' else q),y,z+(q if axe=='z' else 0)),(x+(0 if axe=='z' else q),susp,z+(q if axe=='z' else 0)),.006,n=5,bouts=False) for q in(-L*.38,L*.38)]
def pupitre(k,p,mat='gris',acc='ordre',y=None):
    """pupitre de commande : socle, caisson, plan incliné, casquette d'écran ; l'afficheur est posé par le jeu"""
    x,z,ry=p['x'],p['z'],p['yaw'];y=H(x,z) if y is None else y;M=pose(ry,x,y,z);b=lambda m,u,h,v,w,H_,d,e=.01,rx=0:k.boite(m,*M(u,h,v),w,H_,d,e,ry=ry,rx=rx)
    b('fer',0,.04,-.02,.86,.08,.52);b(mat,0,.44,-.04,.80,.74,.46,.02);b(mat,0,.44,.196,.66,.60,.02,.006);[b('fer',0,h,.21,.52,.018,.012,0) for h in(.30,.36,.42)];b('acier',.26,.60,.215,.05,.09,.02,.006)
    b(mat,0,.86,.03,.94,.12,.62,.025);b('fer',0,.945,.10,.86,.03,.44,.008,.32)
    for i in range(4): k.cyl(['rouge','jaune','blanc','vertc'][i],M(-.30+i*.115,.965-.0,.17),M(-.30+i*.115,.995,.18),.028,n=14)
    for i in range(5): k.cyl('noir',M(-.32+i*.07,1.0,.03),M(-.32+i*.07,1.035,.04),.014,n=10)
    k.cyl('noir',M(.26,.96,.12),M(.26,.985,.128),.07,n=20);b('acier',.26,1.0,.13,.02,.03,.13,.004)
    b(mat,0,1.24,-.17,.90,.52,.12,.03);b('noir',0,1.25,-.105,.80,.40,.02,.006);b(mat,0,1.515,-.06,.94,.04,.32,.01);b(acc,0,1.53,.10,.94,.05,.012,.003)
    k.tuyau('cable',[M(-.3,.12,-.29),M(-.3,.03,-.34),M(-.5,.03,-.42)],.022,8,.06);k.tuyau('noir',[M(-.22,.12,-.29),M(-.22,.03,-.34),M(-.4,.03,-.55)],.016,8,.06)
    k.solide(x,z,.90,.58,1.5,y,'metal',ry,nom='pupitre')
def reserve(k,x,z,n,y=None):
    """réserve d'urgence : armoire rouge à deux portes, trousse et chargeurs visibles"""
    y=H(x,z) if y is None else y;ry=math.atan2(n[0],n[2]);M=pose(ry,x,y,z);b=lambda m,u,h,v,w,H_,d,e=.008:k.boite(m,*M(u,h,v),w,H_,d,e,ry=ry)
    b('fer',0,.05,0,.96,.10,.42);b('rouge',0,.98,-.16,.96,1.76,.06);[b('rouge',s*.46,.98,0,.04,1.76,.38) for s in(-1,1)];b('rouge',0,1.84,0,.96,.04,.38);[b('ferc',0,h,0,.88,.02,.34) for h in(.12,.62,1.06,1.46)]
    b('blanc',-.18,1.26,.02,.40,.26,.24,.03);k.image('croix',M(-.30,1.15,.142),np.subtract(M(1,0,0),M(0,0,0))*.24,(0,.24,0),.9)
    for i in range(6): b('fer',.10+i*.055,1.18,.02,.034,.22,.10)
    for i in range(3): b('vert',-.24+i*.24,.74,.02,.20,.22,.26,.02)
    b('carton',-.2,.26,.0,.36,.26,.28);b('jaune',.2,.23,.0,.28,.2,.26,.02);b('froid',0,1.80,.12,.7,.02,.05,0)
    for s in(-1,1): q=pose(ry+s*1.9,*M(s*.48,0,.19));k.boite('rouge',*q(-s*.235,.98,.0),.47,1.72,.03,.008,ry=ry+s*1.9)
    k.solide(x,z,1.0,.46,1.86,y,'metal',ry,nom='reserve')
def armoire(k,x,z,ry=0,w=.8,h=2.,d=.5,mat='gris',y=0.,voy=('verts','ambre'),grille=True):
    """armoire électrique"""
    M=pose(ry,x,y,z);k.boite('fer',*M(0,.05,0),w-.04,.1,d-.04,.004,ry=ry);k.boite(mat,*M(0,.1+h/2,0),w,h,d,.014,ry=ry);n=max(1,round(w/.7))
    for i in range(n):
        u=-w/2+w*(i+.5)/n;l=w/n;k.boite(mat,*M(u,.1+h/2,d/2+.008),l-.03,h-.05,.018,.006,ry=ry);k.boite('acier',*M(u+l*.36,.1+h*.52,d/2+.03),.022,.13,.025,.005,ry=ry)
        if grille: [k.boite('fer',*M(u,.24+j*.035,d/2+.018),l*.62,.014,.006,0,ry=ry) for j in range(6)]
        for j,v in enumerate(voy): k.cyl(v,M(u-l*.3+j*.06,h-.08,d/2+.015),M(u-l*.3+j*.06,h-.08,d/2+.03),.012,n=10)
        k.boite('papier',*M(u-l*.05,h*.72,d/2+.019),.12,.08,.003,0,ry=ry)
    k.solide(x,z,w,d,h+.1,y,'metal',ry)
def fut(k,x,y,z,mat='bleu',h=.88,r=.29,col=True):
    for a,b,e in((0,.02,1),(.02,.29,.985),(.29,.31,1.02),(.31,.57,.985),(.57,.59,1.02),(.59,.86,.985),(.86,.88,1)): k.cyl(mat,(x,y+a*h/.88,z),(x,y+b*h/.88,z),r*e,n=20)
    k.cyl('fer',(x+r*.55,y+h,z),(x+r*.55,y+h+.02,z),.035,n=10)
    if col: k.solide(x,z,r*2,r*2,h,y,'metal',disque=True)
def bobine(k,x,z,r=.7,l=.8,y=0.,mat='bois',cab='noir',ry=0):
    """touret de câble posé sur ses joues"""
    M=pose(ry,x,y,z);[k.cyl(mat,M(s*l/2,r,0),M(s*(l/2+.05),r,0),r,n=32) for s in(-1,1)];k.cyl(cab,M(-l/2,r,0),M(l/2,r,0),r*.78,n=32)
    for i in range(int(l/.07)): k.cyl(cab,M(-l/2+.01+i*.07,r,0),M(-l/2+.06+i*.07,r,0),r*.80,n=32,bouts=False)
    k.solide(x,z,l+.1,r*1.7,r*2,y,'wood',ry)
def caissep(k,x,z,w=1.5,h=1.,d=1.,ry=0,mat='gris',acc='ordre',y=0.,col=True):
    """caisse de transport ORDRE : coins, nervures, sauterelles, patins"""
    M=pose(ry,x,y,z);b=lambda m,u,H_,v,a,c,e,f=.008:k.boite(m,*M(u,H_,v),a,c,e,f,ry=ry)
    b(mat,0,.08+(h-.08)/2,0,w-.06,h-.08,d-.06,.02);[b('fer',s*w*.32,.04,0,.14,.08,d-.02) for s in(-1,1)]
    for s in(-1,1):
        for t in(-1,1): b('fer',s*(w/2-.05),.08+(h-.08)/2,t*(d/2-.05),.11,h-.06,.11,.012)
        for q in np.linspace(-w*.27,w*.27,max(2,int(w/.5))): b(mat,q,.08+(h-.08)/2,s*(d/2-.02),.06,h-.2,.03)
        b(acc,0,h*.72,s*(d/2-.022),w-.24,.10,.02,.003);b('acier',s*w*.25,h-.12,d/2-.005,.07,.10,.03,.006)
    b('fer',0,h-.01,0,w-.02,.03,d-.02,.01)
    if col: k.solide(x,z,w,d,h,y,'metal',ry)
def muret(k,x,z,w=2.4,h=1.15,d=.55,ry=0,mat='betonc',y=0.,bande=True):
    """élément de barrage en béton, profil évasé, crochets de levage"""
    M=pose(ry,x,y,z);m=bmesh.new();s=[(-d/2,0),(d/2,0),(d/2,.12),(d*.24,.38),(d*.17,h),(-d*.17,h),(-d*.24,.38),(-d/2,.12)];A=[m.verts.new(M(-w/2,b,a)) for a,b in s];B=[m.verts.new(M(w/2,b,a)) for a,b in s];n=len(s);[m.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i])) for i in range(n)];m.faces.new(A[::-1]);m.faces.new(B);bmesh.ops.recalc_face_normals(m,faces=m.faces);bmesh.ops.bevel(m,geom=[e for e in m.edges],offset=.012,segments=1,profile=.5,affect='EDGES');k.bm(mat,m,None,30)
    for u in(-w*.28,w*.28): k.tuyau('rouille',[M(u-.07,h-.02,0),M(u-.07,h+.09,0),M(u+.07,h+.09,0),M(u+.07,h-.02,0)],.012,6,.04)
    if bande:
        for t in(-1,1):
            for i in range(int(w/.36)): k.boite('jauneu' if i%2 else 'noir',*M(-w/2+.2+i*.36,h-.13,t*(d*.185)),.34,.14,.012,0,ry=ry,rx=-t*.028)
    k.solide(x,z,w,d*.62,h,y,'concrete',ry);k.solide(x,z,w,d,.2,y,'concrete',ry)
def eclats(k,mat,x,z,rx,rz,n,rg,y=0.,t=(.03,.22)):
    for i in range(n):
        a=rg.uniform(0,6.283);d=abs(rg.normal(0,.45));s=float(rg.uniform(*t)*(1.1-.6*min(1,d)));m=bmesh.new();bmesh.ops.create_icosphere(m,subdivisions=1,radius=1)
        for v in m.verts: v.co*=rg.uniform(.62,1.05)
        m.transform(Matrix.Diagonal((s,s*rg.uniform(.45,.8),s*rg.uniform(.7,1.1),1)));k.bm(mat,m,Matrix.Translation((x+np.cos(a)*d*rx,y+s*.28,z+np.sin(a)*d*rz))@Matrix.Rotation(rg.uniform(0,6.28),4,'Y')@Matrix.Rotation(rg.uniform(-.4,.4),4,'X'),25)
def flaque(k,x,z,rx,rz,rg,y=.006,a=0,mat='eau'):
    n=36;t=np.arange(n)*2*np.pi/n;r=1+sum(rg.uniform(.05,.16)*np.sin(t*w+rg.uniform(0,6.3)) for w in(2,3,5,7));X=r*np.cos(t)*rx;Z=r*np.sin(t)*rz;c,s=np.cos(a),np.sin(a);X,Z=X*c-Z*s+x,X*s+Z*c+z
    k.tri(mat,[[(x,y,z),(X[(i+1)%n],y,Z[(i+1)%n]),(X[i],y,Z[i])] for i in range(n)])
def chaine(k,a,b,t=.09,mat='fer'):
    """chaîne à maillons alternés"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;x=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]);x/=np.linalg.norm(x);y=np.cross(d,x);n=max(1,int(L/(t*1.45)))
    for i in range(n):
        p=a+d*L*(i+.5)/n;w=(x if i%2 else y)*t*.42;q=d*t*.86;k.tuyau(mat,[p-w-q*.6,p-w+q*.6,p-w*.4+q,p+w*.4+q,p+w+q*.6,p+w-q*.6,p+w*.4-q,p-w*.4-q,p-w-q*.6],t*.13,5,.02,1)
def bandes(k,x0,x1,z0,z1,y=.004,pas=.5,axe='x',a='jauneu',b='noir'):
    """marquage de danger au sol : chevrons jaunes et noirs"""
    L=(x1-x0) if axe=='x' else (z1-z0);n=max(1,int(L/pas));l=(z1-z0) if axe=='x' else (x1-x0)
    for i in range(n):
        u=i*L/n;w=L/n;m=a if i%2 else b;q=[(u,0),(u+w,0),(min(L,u+w+l*.6),l),(min(L,u+l*.6),l)]
        P=[((x0+p,y,z0+v) if axe=='x' else (x0+v,y,z0+p)) for p,v in q]
        if axe=='x': P=P[::-1]
        k.quad(m,*P)
    if axe=='x': k.quad(b,(x0,y-.001,z1),(x1,y-.001,z1),(x1,y-.001,z0),(x0,y-.001,z0))
    else: k.quad(b,(x0,y-.001,z1),(x1,y-.001,z1),(x1,y-.001,z0),(x0,y-.001,z0))
# ---- portes : chaque demi-épaisseur appartient à la zone qui la voit
def porte(k,i,cote,mat='gris',acc='ordre',cadre='ferc'):
    """cadre et vantaux de la porte i ; cote −1 : face vue depuis le secteur d'avant, +1 : depuis le suivant"""
    p=PORTES[i];l,h=p['l'],p['h'];ax=p['axe'];y=H(p['x']-(.6 if ax=='x' else 0),p['z']) if i!=3 else 3.6
    def B(m,u,hh,v,w,H_,d,b=.012,part=None,rz=0):
        if part:
            n=m+'@'+part
            if n not in k.T: k.T[n]=len(k.mt);k.mt.append(dict(k.mt[k.T[m]],n=n,part=part))
            m=n
        if ax=='z': k.boite(m,p['x']+u,y+hh,p['z']+v,w,H_,d,b,rz=rz)
        else: k.boite(m,p['x']+v,y+hh,p['z']+u,d,H_,w,b,rx=-rz)
    s=cote
    # cadre : jambages, linteau, verrous, gyrophares
    for t in(-1,1):
        B(cadre,t*(l/2+.20),h/2+.1,s*.46,.42,h+.2,.34,.02);B('fer',t*(l/2+.03),h/2,s*.30,.06,h,.5,.006);B('jauneu',t*(l/2+.20),1.2,s*.635,.16,2.2,.012,.003)
        for q in range(4): B('noir',t*(l/2+.20),.38+q*.55,s*.643,.162,.26,.008,0)
        for q in(.5,1.6,2.7,h-.5): B('acier',t*(l/2+.20),q,s*.64,.24,.10,.03,.01)
    B(cadre,0,h+.30,s*.46,l+.82,.60,.36,.03);B('fer',0,h+.02,s*.30,l,.06,.5,.004);B(acc,0,h+.34,s*.645,l*.62,.34,.012,.003)
    for t in(-1,1): B('ambre',t*(l/2-.05),h+.34,s*.68,.20,.12,.10,.03)
    # vantaux : deux demi-portes qui coulissent
    for t,n in((-1,'vG'),(1,'vD')):
        P=f'porte{i}{n}';c=t*l/4;w=l/2
        B(mat,c,h/2,s*.09,w,h,.17,.012,P);B(mat,c,h/2,s*.185,w-.22,h-.24,.05,.02,P)
        for q in np.linspace(.55,h-.55,4): B('fer',c,q,s*.215,w-.30,.09,.03,.01,P)
        for a in(-1,1): B('fer',c+a*(w/2-.09),h/2,s*.19,.11,h-.06,.05,.01,P)
        B(acc,c-t*(w*.28),h*.55,s*.22,w*.26,h*.30,.03,.01,P);B('acier',c-t*(w/2-.16),1.15,s*.235,.07,.42,.05,.02,P)
        for q in range(6): B('jauneu' if q%2 else 'noir',c-t*(w/2-.045),.25+q*.2,s*.212,.07,.19,.02,0,P)
    # collisions du cadre (les vantaux sont ceux du jeu)
    for t in(-1,1):
        if ax=='z': k.solide(p['x']+t*(l/2+.20),p['z']+s*.42,.42,.44,h+.3,y,'metal')
        else: k.solide(p['x']+s*.42,p['z']+t*(l/2+.20),.44,.42,h+.3,y,'metal')
def fin(k,nom=None):
    import __main__
    if nom:
        json.dump(getattr(k,'mob',[]),open(f'cuit/{nom}-mob.json','w'));json.dump(k.col,open(f'cuit/{nom}-col.json','w'));json.dump(k.lum,open(f'cuit/{nom}-lum.json','w'))
    return k.fin()
def allume(g,k_ou_nom,f=1.):
    for t,p,v,w,c,a,vif in json.load(open(f'cuit/{k_ou_nom}-lum.json')): g['projecteur'](p,v,w*f*(1. if vif else .62),c,a,.10,.55,vif)
def grilleobs(x0,x1,z0,z1,nx,nz,Y=(1.7,)): return [(float(x),float(H(x,z)+y),float(z)) for x in np.linspace(x0,x1,nx) for z in np.linspace(z0,z1,nz) for y in Y]
