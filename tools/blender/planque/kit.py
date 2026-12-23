# kit de modélisation Blender (bmesh) : pièces en repère moteur (x, y haut, z), rangées par matière
import bpy,bmesh,math,numpy as np
from mathutils import Matrix,Vector
class Kit:
    def __init__(s): s.mt=[];s.T={};s.P=[];s.N=[];s.U=[];s.m=[]
    def mat(s,nom,c,role='metal',r=.5,m=0.,**k):
        """c : couleur sRGB hexadécimale"""
        v=np.array([int(c[i:i+2],16) for i in(0,2,4)])/255.;v=np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);s.T[nom]=len(s.mt);s.mt.append(dict(n=nom,c=v.tolist(),role=role,r=r,m=m,**k));return nom
    def tri(s,mat,P,N=None,U=None):
        P=np.asarray(P,'f4');f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);ok=np.linalg.norm(f,axis=1)>1e-10;P=P[ok]
        if N is None: N=np.repeat((f[ok]/np.linalg.norm(f[ok],axis=1,keepdims=True))[:,None],3,1)
        else: N=np.asarray(N,'f4')[ok]
        s.U.append(np.zeros((len(P),3,2),'f4') if U is None else np.asarray(U,'f4')[ok])
        s.P.append(P);s.N.append(N.astype('f4'));s.m.append(np.full(len(P),s.T[mat]))
    def bm(s,mat,b,M=None,angle=40):
        """bmesh → triangles, normales lissées sous l'angle donné et pondérées par l'aire"""
        if M is not None: b.transform(M)
        bmesh.ops.triangulate(b,faces=b.faces[:]);b.normal_update();c=math.cos(math.radians(angle));P=[];N=[]
        for f in b.faces:
            a=f.calc_area();p=[];n=[]
            for l in f.loops:
                v=Vector((0,0,0))
                for g in l.vert.link_faces:
                    if g.normal.dot(f.normal)>c: v+=g.normal*g.calc_area()
                p.append(l.vert.co[:]);n.append(v.normalized()[:] if v.length>0 else f.normal[:])
            P.append(p);N.append(n)
        b.free();s.tri(mat,P,N)
    def boite(s,mat,x,y,z,w,h,d,b=.008,seg=1,ry=0,rx=0,rz=0):
        """boîte centrée, arêtes chanfreinées"""
        m=bmesh.new();bmesh.ops.create_cube(m,size=1);bmesh.ops.scale(m,vec=(w,h,d),verts=m.verts);b=min(b,.45*min(w,h,d))
        if b>0: bmesh.ops.bevel(m,geom=m.edges[:],offset=b,segments=seg,profile=.5,affect='EDGES')
        s.bm(mat,m,Matrix.Translation((x,y,z))@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(rz,4,'Z'))
    def entre(s,mat,a,b,c=.004): # boîte par ses deux coins
        a,b=np.minimum(a,b),np.maximum(a,b);o=(a+b)/2;d=b-a;s.boite(mat,*map(float,o),*map(float,d),b=c)
    def cyl(s,mat,a,b,r,r2=None,n=14,bouts=True,ch=0):
        a,b=Vector(a),Vector(b);d=b-a;m=bmesh.new();bmesh.ops.create_cone(m,cap_ends=bouts,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length)
        if ch: bmesh.ops.bevel(m,geom=[e for e in m.edges if len(e.link_faces)==2 and any(len(f.verts)>4 for f in e.link_faces)],offset=ch,segments=2,profile=.5,affect='EDGES')
        s.bm(mat,m,Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4())
    def tuyau(s,mat,pts,r,n=10,coude=.12,k=5):
        """tube le long d'une ligne, coudes arrondis"""
        P=[Vector(p) for p in pts];Q=[P[0]]
        for i in range(1,len(P)-1):
            a=(P[i-1]-P[i]);b=(P[i+1]-P[i]);t=min(coude,a.length*.45,b.length*.45);a=P[i]+a.normalized()*t;b=P[i]+b.normalized()*t
            for j in range(k+1): u=j/k;Q.append(a*(1-u)**2+P[i]*2*u*(1-u)+b*u*u)
        Q.append(P[-1]);R=[];d=(Q[1]-Q[0]).normalized();x=d.orthogonal().normalized()
        for i,q in enumerate(Q):
            t=(Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)]).normalized();x=(x-t*x.dot(t)).normalized();y=t.cross(x);R.append([(q+(x*math.cos(w)+y*math.sin(w))*r,(x*math.cos(w)+y*math.sin(w))) for w in np.arange(n)*2*math.pi/n])
        T=[];N=[]
        for i in range(len(R)-1):
            for j in range(n):
                a,b,c,d=R[i][j],R[i][(j+1)%n],R[i+1][(j+1)%n],R[i+1][j];T+=[[a[0][:],b[0][:],c[0][:]],[a[0][:],c[0][:],d[0][:]]];N+=[[a[1][:],b[1][:],c[1][:]],[a[1][:],c[1][:],d[1][:]]]
        s.tri(mat,T,N)
    def profil(s,mat,sec,a,b,haut=(0,1,0),ferme=True):
        """section 2D (u latéral, v haut) extrudée de a à b"""
        a,b=Vector(a),Vector(b);d=(b-a).normalized();h=Vector(haut);u=d.cross(h).normalized();h=u.cross(d);m=bmesh.new();A=[m.verts.new(a+u*p[0]+h*p[1]) for p in sec];B=[m.verts.new(b+u*p[0]+h*p[1]) for p in sec];n=len(sec)
        for i in range(n if ferme else n-1): m.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
        if ferme: m.faces.new(A[::-1]);m.faces.new(B)
        bmesh.ops.recalc_face_normals(m,faces=m.faces) if ferme else None;s.bm(mat,m,None,30)
    def ipe(s,mat,a,b,h=.2,l=.1,e=.008,haut=(0,1,0)):
        t=e*1.5;w=l/2;H=h/2;s.profil(mat,[(-w,-H),(w,-H),(w,-H+t),(e/2,-H+t),(e/2,H-t),(w,H-t),(w,H),(-w,H),(-w,H-t),(-e/2,H-t),(-e/2,-H+t),(-w,-H+t)],a,b,haut)
    def quad(s,mat,a,b,c,d): s.tri(mat,[[a,b,c],[a,c,d]])
    # ---- équipements
    def chemin(s,mat,a,b,l=.3,h=.06,cables=None,pend=None,pas=1.5):
        """chemin de câbles : longerons, barreaux, câbles, suspentes"""
        a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;u=np.cross(d,[0,1,0])
        for k in(-1,1): s.profil(mat,[(-.012,0),(.012,0),(.012,.004),(-.008,.004),(-.008,h-.004),(.012,h-.004),(.012,h),(-.012,h)],a+u*k*l/2,b+u*k*l/2)
        for t in np.arange(.12,L,.3): p=a+d*t;s.boite(mat,*p,*(np.abs(u)*l+np.abs(d)*.03+[0,.012,0]),b=0)
        if cables:
            for i,(c,r) in enumerate(cables): o=u*(-l/2+.05+(l-.1)*i/max(1,len(cables)-1));s.cyl(c,a+o+[0,.012+r,0],b+o+[0,.012+r,0],r,n=6,bouts=False)
        if pend:
            for t in np.arange(.3,L,pas):
                for k in(-1,1): p=a+d*t+u*k*l/2;s.cyl(mat,p,[p[0],pend,p[2]],.005,n=5,bouts=False)
    def gaine(s,mat,a,b,r,joint=1.1,acc=None,pend=None):
        """gaine spiralée avec manchons et colliers"""
        a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;s.cyl(mat,a,b,r,n=28)
        for t in np.arange(.08,L,.16): s.cyl(mat,a+d*t,a+d*(t+.012),r+.005,n=28)
        for t in np.arange(joint/2,L,joint*2):
            p=a+d*t;s.cyl(acc or mat,p-d*.02,p+d*.02,r+.014,n=28)
            if pend: [s.cyl(acc or mat,p+[0,0,0]+np.cross(d,[0,1,0])*k*(r+.01),[*(p+np.cross(d,[0,1,0])*k*(r+.01))[[0]],pend,(p+np.cross(d,[0,1,0])*k*(r+.01))[2]],.006,n=5,bouts=False) for k in(-1,1)]
    def grille(s,mat,fond,x,y,z,w,h,n=(0,0,1),lames=8):
        """grille de ventilation : cadre et lames inclinées, tournée vers n"""
        a=math.atan2(n[0],n[2]);M=lambda p:(x+p[0]*math.cos(a)+p[2]*math.sin(a),y+p[1],z-p[0]*math.sin(a)+p[2]*math.cos(a));e=.03
        for q in((0,h/2,w,e),(0,-h/2,w,e),(-w/2,0,e,h),(w/2,0,e,h)): s.boite(mat,*M((q[0],q[1],.015)),q[2]+(e if q[3]==e else 0),q[3],.04,.006,ry=a)
        s.boite(fond,*M((0,0,-.01)),w,h,.01,0,ry=a)
        for i in range(lames): s.boite(mat,*M((0,-h/2+h*(i+.5)/lames,.012)),w-.01,h/lames*.85,.004,0,ry=a,rx=.6)
    def coffret(s,corps,det,x,y,z,w,h,p,n=(0,0,1),voyants=None):
        """coffret mural : porte, charnières, poignée, presse-étoupes"""
        a=math.atan2(n[0],n[2]);M=lambda q:(x+q[0]*math.cos(a)+q[2]*math.sin(a),y+q[1],z-q[0]*math.sin(a)+q[2]*math.cos(a))
        s.boite(corps,*M((0,0,p/2)),w,h,p,.012,ry=a);s.boite(corps,*M((0,0,p+.008)),w-.03,h-.03,.018,.007,ry=a)
        for k in(-.35,.35): s.cyl(det,M((-w/2+.02,h*k-.03,p+.02)),M((-w/2+.02,h*k+.03,p+.02)),.008,n=8)
        s.boite(det,*M((w/2-.05,0,p+.03)),.024,.11,.022,.006,ry=a)
        for k in range(max(2,int(w/.12))): q=-w/2+w*(k+.5)/max(2,int(w/.12));s.cyl(det,M((q,-h/2-.035,p/2)),M((q,-h/2,p/2)),.014,n=8)
        for i,v in enumerate(voyants or []): s.cyl(v,M((-w/2+.07+i*.05,h/2-.07,p+.01)),M((-w/2+.07+i*.05,h/2-.07,p+.026)),.011,n=10)
    def extincteur(s,rouge,noir,x,y,z,n=(0,0,1)):
        nx,nz=n[0],n[2];X,Z=x+nx*.1,z+nz*.1;s.cyl(rouge,(X,y,Z),(X,y+.42,Z),.08,n=20,ch=.02);s.cyl(rouge,(X,y+.42,Z),(X,y+.5,Z),.078,.03,n=20);s.cyl(noir,(X,y+.5,Z),(X,y+.55,Z),.022);s.boite(noir,X+nx*.03,y+.57,Z+nz*.03,.03+abs(nx)*.12,.02,.03+abs(nz)*.12,.005);s.tuyau(noir,[(X,y+.53,Z),(X+nz*.11,y+.5,Z+nx*.11),(X+nz*.1,y+.18,Z+nx*.1)],.011,8,.08);s.boite(noir,x+nx*.01,y+.3,z+nz*.01,.1 if nz else .02,.06,.1 if nx else .02,.004)
    def pont(s,jaune,det,cable,xa,xb,z,y,rails=None):
        """pont roulant : poutre-caisson, sommiers, chariot, palan, crochet"""
        L=xb-xa;s.boite(jaune,(xa+xb)/2,y,z,L,.34,.2,.012);[s.boite(jaune,(xa+xb)/2,y+k*.165,z,L,.018,.27,.003) for k in(-1,1)]
        for x in(xa+.09,xb-.09):
            s.boite(jaune,x,y-.02,z,.2,.26,1.7,.02)
            for k in(-.68,.68): s.cyl(det,(x-.07,y-.17,z+k),(x+.07,y-.17,z+k),.085,n=20)
        c=xa+L*.36;s.boite(det,c,y-.27,z,.62,.2,.42,.02);s.cyl(jaune,(c-.42,y-.42,z),(c+.42,y-.42,z),.13,n=24,ch=.015)
        for k in(-.05,.05): s.cyl(cable,(c+k,y-.42,z),(c+k,y-1.15,z),.007,n=6)
        s.boite(jaune,c,y-1.24,z,.2,.2,.1,.03,seg=2);s.tuyau(det,[(c,y-1.32,z),(c,y-1.42,z),(c+.07,y-1.5,z),(c,y-1.58,z),(c-.075,y-1.5,z)],.02,10,.05)
    def fin(s): return np.concatenate(s.P),np.concatenate(s.N),np.concatenate(s.U),np.concatenate(s.m),s.mt
