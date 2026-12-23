# paroi rocheuse et blocs (repris du Creuset)
import math,numpy as np,bmesh
from mathutils import Matrix,Vector,noise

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
