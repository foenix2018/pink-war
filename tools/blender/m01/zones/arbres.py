from zones.commun import *
from mathutils import Vector
def lointain(k,x,y,z,H,rg):
    """arbre de lisière (au-delà de 45 m) : fût et grands rameaux sur une couronne irrégulière"""
    k.cyl('ecorce',(x,y,z),(x,y+H*.55,z),H*.022,H*.01,n=5,bouts=False);T,N,U=[],[],[];c0=np.array([x,y+H*.6,z])
    for i in range(24):
        a=i*2.4+rg.uniform(-.3,.3);h=-.8+1.75*(i+.5)/24;r=np.sqrt(max(.05,1-(h*.95)**2))*rg.uniform(.7,1.05);p=c0+np.array([np.cos(a)*r*H*.25,h*H*.36,np.sin(a)*r*H*.25]);n=(p-c0)/np.linalg.norm(p-c0)
        s=H*rg.uniform(.26,.36);w=np.array([-np.sin(a),0,np.cos(a)]);u=np.array([np.cos(a)*.35,1.,np.sin(a)*.35]);u/=np.linalg.norm(u);p=p-u*s*.5;A,B=p-w*s/2,p+w*s/2;C,D=B+u*s,A+u*s;n=(n*.8+np.array([0,.4,0]));n/=np.linalg.norm(n);n=tuple(n)
        T+=[[A,B,C],[A,C,D]];N+=[[n]*3]*2;U+=[[(0,0),(1,0),(1,1)],[(0,0),(1,1),(0,1)]]
    k.tri('feuille',T,N,U)
def lisiere(k,cx,cz,hauteur,n,rg,libre,r0=62,r1=98):
    for i in range(n):
        a=i*2*np.pi/n+rg.uniform(-.03,.03);d=rg.uniform(r0,r1);x,z=cx+d*np.cos(a),cz+d*np.sin(a)
        if libre(x,z): lointain(k,x,float(hauteur(x,z))-.2,z,rg.uniform(8,14),rg)
def arbre(k,x,y,z,H,rg,dens=1.):
    """charpente ramifiée et rameaux photographiés ; normales tournées vers l'extérieur de la couronne"""
    fin_=[];c0=Vector((x,y+H*.62,z))
    def br(p,d,L,r,n):
        pts=[p]
        for i in range(4):
            d=(d+Vector((rg.normal(0,.13),rg.normal(.05,.08),rg.normal(0,.13)))).normalized();p=p+d*L/4;pts.append(p)
        s=(9,6,4,3)[n];pas=(1,1,2,4)[n]+(1 if n==1 and not dens else 0)
        for i in range(0,4,pas):
            j=min(4,i+pas)
            if n<3 or dens: k.cyl('ecorce',pts[i],pts[j],r*(1-.16*i),r*(1-.16*j),n=s,bouts=False)
        if n>=2: fin_.extend([(q,d) for q in (pts[2:] if dens else pts[3:])])
        if n==3: return
        m=(9,6,5)[n] if dens else (7,5,3)[n]
        for i in range(m):
            b0=min(.72,max(.42,2.7/(H*.62))) if dens else .42;t=(b0 if n==0 else .3)+((1.04-b0) if n==0 else .7)*(i+rg.random()*.6)/m;j=min(3,int(t*4));q=pts[j].lerp(pts[j+1],t*4-j);a=i*2.4+rg.uniform(0,1);u=d.orthogonal().normalized();v=d.cross(u);o=u*np.cos(a)+v*np.sin(a);e=rg.uniform(.55,.95) if n else rg.uniform(.7,1.05)
            br(q,(d*np.cos(e)+o*np.sin(e)).normalized(),L*rg.uniform(.5,.68)*(1-.25*t if n==0 else 1),r*(1-.6*t)*.55,n+1)
    br(Vector((x,y-.1,z)),Vector((rg.normal(0,.04),1,rg.normal(0,.04))),H*.62,H*.021,0)
    T,N,U=[],[],[]
    for q,d in fin_:
        if dens and q.y<y+2.45: continue   # aucun rameau à hauteur d'homme : on passe dessous
        for w in range(2 if rg.random()<dens else 1):
            a=rg.uniform(0,6.28);h=Vector((np.cos(a),rg.uniform(-.25,.75),np.sin(a))).normalized();u=(h*.8+d*.4).normalized();s=rg.uniform(.75,1.25)*H*(.085 if dens else .13);v=u.cross(Vector((rg.normal(),rg.normal(),rg.normal()))).normalized();A=q-v*s/2;B=q+v*s/2;C=B+u*s;D=A+u*s;n=((q+u*s*.5)-c0);n=(n.normalized()*.8+Vector((0,.35,0))).normalized()[:]
            T+=[[A[:],B[:],C[:]],[A[:],C[:],D[:]]];N+=[[n]*3]*2;U+=[[(0,0),(1,0),(1,1)],[(0,0),(1,1),(0,1)]]
    k.tri('feuille',T,N,U)
