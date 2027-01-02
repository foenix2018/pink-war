# Atelier : pièces de vêtement découpées dans la surface ajustée, avec ourlets, renforts et cols en relief.
import numpy as np,pickle,cv2
import ajuste as AJ
from ajuste import *
S=620.;T=1024
V0,F0,W0,GN,J=charge('m');PK=pickle.load(open('uv1.pkl','rb'));NB=len(GN)
POS={'haut':{0:(6,6),3:(6+345,6),1:(6,6+470),2:(6+250,6+470)},'bas':{0:(6,6),1:(6+476,6)}}
TE={}
class Piece:
    """attributs par sommet : A = [pos 3 | normale 3 | uv 2 | masque 1 | poids NB]"""
    def __init__(s,A,F):s.A=A;s.F=F
    P=property(lambda s:s.A[:,:3]);N=property(lambda s:s.A[:,3:6]);U=property(lambda s:s.A[:,6:8]);M=property(lambda s:s.A[:,8]);W=property(lambda s:s.A[:,9:])
    def copie(s):return Piece(s.A.copy(),[list(f) for f in s.F])
    def coupe(s,g):
        """garde g>=0, arêtes nettes interpolées"""
        A=[a for a in s.A];g=list(g);cl={};F=[]
        def pt(i,j):
            k=(min(i,j),max(i,j))
            if k not in cl:
                a,b=k;t=g[a]/(g[a]-g[b]);cl[k]=len(A);A.append(s.A[a]*(1-t)+s.A[b]*t);g.append(0.)
            return cl[k]
        for f in s.F:
            o=[]
            for i,j in zip(f,f[1:]+f[:1]):
                if g[i]>=0:o.append(i)
                if (g[i]>=0)!=(g[j]>=0):o.append(pt(i,j))
            o=[x for k,x in enumerate(o) if x!=o[k-1]]
            if len(o)>=3:F.append(o)
        q=Piece(np.array(A),F);return q.net()
    def net(s):
        u=np.unique(np.concatenate([np.array(f) for f in s.F])) if s.F else np.array([],int);m=-np.ones(len(s.A),int);m[u]=np.arange(len(u));return Piece(s.A[u],[[int(m[i]) for i in f] for f in s.F])
    def bords(s):
        """arêtes de bord géométriques (coutures uv ignorées), orientées comme la face"""
        k=cle(s.P);C={}
        for f in s.F:
            for i,j in zip(f,f[1:]+f[:1]):
                if k[i]!=k[j]:C.setdefault((min(k[i],k[j]),max(k[i],k[j])),[]).append((i,j))
        return [v[0] for v in C.values() if len(v)==1]
    def ourlet(s,t=.012,r=.002,sel=None):
        """bord replié vers l'intérieur : tranche + retour"""
        B=s.bords()
        if sel is not None:B=[(i,j) for i,j in B if sel(s.P[i]) and sel(s.P[j])]
        A=[a for a in s.A];m={}
        k=cle(s.P);NM={}
        for i,j in B:
            for a in(i,j):NM.setdefault(k[a],[]).append(s.N[a])
        def c(i):
            if i in m:return m[i]
            n=np.mean(NM[k[i]],0);n/=np.linalg.norm(n)+1e-9;a=s.A[i].copy();a[:3]-=n*t;a[3:6]=-n*.2+a[3:6]*.1;m[i]=len(A);A.append(a);return m[i]
        F=s.F+[[j,i,c(i),c(j)] for i,j in B];return Piece(np.array(A),F)
    def offset(s,d):
        q=s.copie();q.A[:,:3]+=q.N*np.asarray(d).reshape(-1,1);return q
def cle(P,e=2e-5):
    return np.unique(np.round(P/e).astype(np.int64),axis=0,return_inverse=True)[1].ravel()
def joint(L):
    A=[];F=[];o=0
    for p in L:A.append(p.A);F+=[[i+o for i in f] for f in p.F];o+=len(p.A)
    return Piece(np.concatenate(A),F)
def lisse_n(p,garde=.5):
    """normales lisses par position, angle vif conservé au-delà de 60°"""
    k=cle(p.P);FN=[];
    for f in p.F:
        q=p.P[f];n=sum(np.cross(q[i]-q[0],q[i+1]-q[0]) for i in range(1,len(f)-1));FN.append(n)
    FN=np.array(FN);L=np.linalg.norm(FN,axis=1,keepdims=True)+1e-15;U=FN/L;inc={}
    for fi,f in enumerate(p.F):
        for i in f:inc.setdefault(k[i],[]).append(fi)
    A=[];F=[];cache={}
    for fi,f in enumerate(p.F):
        o=[]
        for i in f:
            n=sum(FN[j] for j in inc[k[i]] if U[j]@U[fi]>garde);n=n/(np.linalg.norm(n)+1e-15);c=(i,)+tuple(np.round(n,2))
            if c not in cache:cache[c]=len(A);a=p.A[i].copy();a[3:6]=n;A.append(a)
            o.append(cache[c])
        F.append(o)
    return Piece(np.array(A),F)
def base(t,part):
    """surface ajustée à la planche, sommets dédoublés aux coutures uv"""
    z=np.load(f'fit-{t}.npz');P=z['P'];N=normales(P,F0);D=PK[part];A=[];F=[];c={}
    for fi,uv,k in zip(D['f'],D['uv'],D['isl']):
        o=[]
        for i,u in zip(F0[fi],uv):
            q=(u*S+np.array(POS[part][k]))/T;key=(i,k)+tuple(np.round(q,5))
            if key not in c:c[key]=len(A);A.append(np.r_[P[i],N[i],q,0,W0[i]])
            o.append(c[key])
        F.append(o)
    return Piece(np.array(A),F),z
def sd_poly(x,y,Q):
    """distance signée (pixels, + dedans) à un polygone"""
    Q=np.asarray(Q,'f4').reshape(-1,1,2);return np.array([cv2.pointPolygonTest(Q,(float(a),float(b)),True) for a,b in zip(x,y)])
class Vue:
    def __init__(s,z):s.cyp=float(z['cyp']);s.f,s.d=[float(a) for a in z['cx']]
    def face(s,P):return s.f+P[:,0]*S_,SOL-P[:,2]*S_
    def dos(s,P):return s.d-P[:,0]*S_,SOL-P[:,2]*S_
    def profil(s,P):return s.cyp+P[:,1]*S_,SOL-P[:,2]*S_
def I3(a):return np.array(a,float)
iB=lambda *m:[i for i,n in enumerate(GN) if any(x in n for x in m)]
BRAS=iB('UpperArm','UpArm','Forearm','ForeTwist','Hand')
def bras(p):return p.W[:,BRAS].sum(1)
def t_bras(P):
    """abscisse le long du bras (0 épaule, 1 coude, 2 poignet)"""
    X=np.c_[np.abs(P[:,0]),P[:,1:]];a,b,c=[I3(POSE[k]) for k in('UpperArm','Forearm','Hand')]
    u=(X-a)@(b-a)/((b-a)@(b-a));v=(X-b)@(c-b)/((c-b)@(c-b));return np.where(v>0,1+v,np.minimum(u,1))
def poids_proche(P,src,k=4):
    d,i=cKDTree(src.P).query(P,k=k);w=1/(d+.003)**2;w/=w.sum(1,keepdims=True);return (src.W[i]*w[...,None]).sum(1)
def bande(C,D,H,src,ep=.003,rang=4,bomb=.0,uv=None,ferme=False,retour=True):
    """col / capuche : suite de points C, direction D, hauteur H ; face extérieure, tranche, face intérieure"""
    n=len(C);A=[];F=[];R=[]
    prof=[(t,0) for t in np.linspace(0,1,rang)]
    lig=[(t,1) for t in np.linspace(0,1,rang)]+([(t,-1) for t in np.linspace(1,0,rang)] if retour else [])
    T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1,keepdims=True)+1e-9
    Dn=D/np.linalg.norm(D,axis=1,keepdims=True);No=np.cross(T_,Dn);No/=np.linalg.norm(No,axis=1,keepdims=True)+1e-9
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    for a,(t,c) in enumerate(lig):
        for i in range(n):
            b=bomb*np.sin(t*np.pi)*(1 if np.ndim(bomb)==0 else 1);p=C[i]+Dn[i]*H[i]*t+No[i]*(b+ep*.5*c)
            u0,v0,r=uv;q=np.array([u0+L[i]*S,v0+t*H.max()*S*r+(0 if c>0 else 0)])/T if uv else np.zeros(2)
            A.append(np.r_[p,No[i]*c,q,0,np.zeros(NB)])
    m=len(lig)
    for a in range(m-1):
        for i in range(n-1):F.append([a*n+i,a*n+i+1,(a+1)*n+i+1,(a+1)*n+i])
    p=Piece(np.array(A),F);p.A[:,9:]=poids_proche(np.tile(C,(m,1)),src);return p
