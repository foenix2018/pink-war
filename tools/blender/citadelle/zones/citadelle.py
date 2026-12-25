# Citadelle (chapitre 19) : éléments communs aux neuf salles. Mêmes cotes que les plans du jeu (dist/m19bis-*-plan.js).
from zones.commun import *
import zones.commun as _c
_c.PALETTE+=";larmeem 545a5d larmee .52 .5"
_c.LUEUR+=";plasmarose ff5fa6 9;plasmav c58bff 7;bleut 6fb4ff 5;rosec ff7fb0 12;vitrailr ff4f8e 1.6;vitrailb 6c93e8 1.5"
_pal=_c.palette
def palette(k):
    _pal(k);k.mat('verrec','ffd6ea','verre',.1,verre=1,o=.16)
_c.palette=palette
def baie(k,axe,v,a0,a1,h0,h1,n=4,m=3,mat='ferc',verre='verref',casse=(),rg=None,ep=.10):
    """baie d'atelier : cadre, petits fers, carreaux dont certains manquent"""
    B=lambda M,u,y,w,h,d,b=.004:(k.boite(M,u,y,v,w,h,d,b) if axe=='z' else k.boite(M,v,y,u,d,h,w,b));c=(a0+a1)/2;L=a1-a0;H_=h1-h0
    for u in(a0+.05,a1-.05): B(mat,u,(h0+h1)/2,.10,H_,ep*1.6)
    for y in(h0+.05,h1-.05): B(mat,c,y,L,.10,ep*1.6)
    for i in range(1,n): B(mat,a0+L*i/n,(h0+h1)/2,.045,H_,ep)
    for j in range(1,m): B(mat,c,h0+H_*j/m,L,.045,ep)
    for i in range(n):
        for j in range(m):
            if (i,j) in casse or (rg is not None and rg.random()<.22): continue
            B(verre,a0+L*(i+.5)/n,h0+H_*(j+.5)/m,L/n-.04,H_/m-.04,.012,0)
def echelle(k,x,z,y0,y1,n=(0,0,1),mat='jaune',cage=True):
    n=np.array(n,float);u=np.array([n[2],0,-n[0]]);o=np.array([x,0,z],float)
    for s in(-1,1): k.cyl(mat,o+u*s*.23+[0,y0,0],o+u*s*.23+[0,y1+.9,0],.022,n=8)
    for y in np.arange(y0+.3,y1,.3): k.cyl('fer',o-u*.23+[0,y,0],o+u*.23+[0,y,0],.013,n=6,bouts=False)
    if cage:
        for y in np.arange(y0+2.4,y1+.8,.9): k.tuyau(mat,[o+u*.36*math.cos(a)+n*.70*math.sin(a)+[0,y,0] for a in np.linspace(0,math.pi,11)],.012,5,.02,1)
        for a in(.6,1.57,2.54): p=o+u*.36*math.cos(a)+n*.70*math.sin(a);k.cyl(mat,p+[0,y0+2.4,0],p+[0,y1+.8,0],.010,n=5,bouts=False)
def tablier(k,x0,x1,z0,z1,y,rg,mat='larmee',rive='jauneu',ep=.29,pas=2.0,axe='z'):
    """passerelle lourde : tôles larmées à joints, longerons et traverses en I sous le tablier, rives jaunes"""
    n=max(1,round((z1-z0)/pas));m=max(1,round((x1-x0)/2.4))
    for i in range(n):
        a,b=z0+(z1-z0)*i/n,z0+(z1-z0)*(i+1)/n
        for j in range(m):
            c,d=x0+(x1-x0)*j/m,x0+(x1-x0)*(j+1)/m;k.entre(mat if rg.random()>.16 else 'larmeem',(c+.006,y-.030,a+.006),(d-.006,y,b-.006),.003)
            for u,v in((c+.09,a+.09),(d-.09,a+.09),(c+.09,b-.09),(d-.09,b-.09)): k.cyl('acier',(u,y-.002,v),(u,y+.006,v),.017,n=6)
        k.ipe('ferc',(x0+.1,y-.17,a+.02),(x1-.1,y-.17,a+.02),.24,.12,.012)
    for x in(x0+.10,x1-.10): k.ipe('ferc',(x,y-.24,z0),(x,y-.24,z1),.42,.18,.016)
    for q in range(1,3): x=x0+(x1-x0)*q/3;k.ipe('fer',(x,y-.24,z0),(x,y-.24,z1),.36,.16,.014)
def pilecroix(k,x0,x1,z,y0,y1,mat='ferc'):
    """palée sous un tablier : deux poteaux, croix de Saint-André, semelles"""
    for x in(x0,x1): poteau(k,x,z,y0,y1,.34,mat,riv=False,col=False)
    k.ipe(mat,(x0-.4,y1-.14,z),(x1+.4,y1-.14,z),.3,.16,.014);h=(y1-y0)
    for a,b in((x0,x1),(x1,x0)): k.profil(mat,[(-.05,-.05),(.05,-.05),(.05,.05),(-.05,.05)],(a,y0+.6,z),(b,y1-.5,z))
def bras3(k,x,z,ry,nom,y=0.,mat='jaune',a1=.5,a2=1.4,ech=1.):
    """bras robotisé en trois pièces mobiles (tourelle, bras, avant-bras) ; renvoie les pivots"""
    piece(k,(mat,'fer','ferc','noir','acier','ordre','ambre'),nom+'0');piece(k,(mat,'fer','ferc','noir','acier','ordre','ambre'),nom+'1');piece(k,(mat,'fer','ferc','noir','acier','ordre','ambre'),nom+'2')
    M=pose(ry,x,y,z);E=ech;b=y+.30;c=np.array(M(1,0,0))-np.array(M(0,0,0));q=lambda m,i:m+'@'+nom+str(i);P=lambda u,h:np.array(M(0,h-y,u))
    k.cyl('ferc',(x,y,z),(x,b,z),.74*E,.66*E,n=32);[k.cyl('acier',(x+.68*E*math.cos(a),y+.05,z+.68*E*math.sin(a)),(x+.68*E*math.cos(a),y+.14,z+.68*E*math.sin(a)),.03,n=6) for a in np.arange(10)*.628]
    k.cyl(q(mat,0),(x,b,z),(x,b+.46*E,z),.58*E,.50*E,n=32);o=np.array([0,b+.82*E]);L1,L2=2.3*E,2.0*E
    for s in(-1,1): k.boite(q(mat,0),*(P(0,b+.72*E)+c*s*.36*E),.16*E,.72*E,.70*E,.05,2,ry=ry);k.cyl(q('acier',0),P(*o)+c*s*.44*E,P(*o)+c*s*.50*E,.20*E,n=18)
    def m3(mt,a,b_,w0,w1,h0,h1,d=None):
        A,B_=P(*a),P(*b_);d=B_-A;d/=np.linalg.norm(d);n=np.cross(c,d);v=[A+c*sx*w0/2+n*sy*h0/2 for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]+[B_+c*sx*w1/2+n*sy*h1/2 for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]
        g=bmesh.new();v=[g.verts.new(p) for p in v];[g.faces.new([v[i] for i in f]) for f in((0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))];bmesh.ops.recalc_face_normals(g,faces=g.faces);bmesh.ops.bevel(g,geom=g.edges[:],offset=.045*E,segments=2,profile=.5,affect='EDGES');k.bm(mt,g)
    e1=o+L1*np.array([math.sin(a1),math.cos(a1)]);t=a1+a2;d2=np.array([math.sin(t),math.cos(t)]);e2=e1+L2*d2
    k.cyl(q('fer',1),P(*o)-c*.28*E,P(*o)+c*.28*E,.32*E,n=26);m3(q(mat,1),o,e1,.44*E,.32*E,.52*E,.36*E);m3(q('fer',1),o+[-.30*E,.1],e1+[-.22*E,-.35*E],.12*E,.12*E,.14*E,.12*E);k.cyl(q('fer',1),P(*e1)-c*.32*E,P(*e1)+c*.32*E,.27*E,n=26);[k.cyl(q('acier',1),P(*e1)+c*s*.32*E,P(*e1)+c*s*.36*E,.15*E,n=16) for s in(-1,1)]
    k.tuyau(q('noir',1),[P(*(o+[-.34*E,.05])),P(*(o*.5+e1*.5+[-.40*E,.0])),P(*(e1+[-.30*E,.05]))],.042*E,8,.3,5);m3(q('ordre',1),o*.62+e1*.38,o*.38+e1*.62,.46*E,.45*E,.18*E,.18*E)
    m3(q(mat,2),e1,e1+d2*L2*.72,.34*E,.24*E,.40*E,.26*E);k.cyl(q('ferc',2),P(*(e1+d2*L2*.70)),P(*(e1+d2*L2*.86)),.17*E,.13*E,n=20);m3(q('fer',2),e1+d2*L2*.86,e2,.16*E,.13*E,.18*E,.15*E);k.cyl(q('ferc',2),P(*e2)-c*.13*E,P(*e2)+c*.13*E,.13*E,n=18)
    f=np.array([math.sin(t+.5),math.cos(t+.5)]);m3(q('acier',2),e2,e2+f*.34*E,.12*E,.07*E,.12*E,.07*E);k.cyl(q('fer',2),P(*(e2+f*.34*E)),P(*(e2+f*.60*E)),.04*E,.022*E,n=12);k.tuyau(q('noir',2),[P(*(e1+[-.1*E,.30*E])),P(*(e1+d2*L2*.5+[0,.36*E])),P(*(e2+[0,.16*E]))],.036*E,8,.3,5)
    r=lambda v:[round(float(w),4) for w in v];k.mob.append(dict(n=nom,x=x,z=z,axe=r(c),p0=r((x,b,z)),p1=r(P(*o)),p2=r(P(*e1)),pointe=r(P(*(e2+f*.60*E)))))
def coque_bois(k): pass
