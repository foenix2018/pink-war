# triangles d'une zone → classes « plan » (lightmap) / « sommet » (éclairage par sommet), UV métriques, atlas
import json,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
META=json.load(open('src/meta.json'))
def srgb(c): c=np.clip(np.array(c,'f8'),0,1);return np.where(c<.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def charge(test):
    """triangles (P[n,3,3], N[n,3,3], U[n,3,2], m[n]) dont le centre passe test(c, indice)"""
    A=[]
    for q in META:
        z=np.load(f"src/{q['i']}.npz");P=z['p'][z['i']];c=P.mean(1);k=test(c,q)
        if k is False or not np.any(k): continue
        A.append((P[k],z['n'][z['i']][k],z['u'][z['i']][k],np.full(k.sum(),q['i'])))
    return [np.concatenate(x) for x in zip(*A)]
def soude(P,q=2e-4):
    k=np.round(P.reshape(-1,3)/q).astype(np.int64);_,i=np.unique(k,axis=0,return_inverse=True);return i.reshape(-1,3)
def regions(P,m):
    """composantes coplanaires connexes"""
    V=soude(P);n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);A=np.linalg.norm(n,axis=1)/2;n/=np.maximum(2*A,1e-12)[:,None]
    e=np.sort(np.stack([V[:,[0,1]],V[:,[1,2]],V[:,[2,0]]],1).reshape(-1,2),1);t=np.repeat(np.arange(len(P)),3);key=e[:,0]*(V.max()+1)+e[:,1];o=np.argsort(key,kind='stable');key,t=key[o],t[o]
    s=np.where(key[1:]==key[:-1])[0];a,b=t[s],t[s+1];ok=((n[a]*n[b]).sum(1)>.9995)&(m[a]==m[b])&(np.abs(((P[a,0]-P[b,0])*n[a]).sum(1))<.002)
    a,b=a[ok],b[ok];_,r=connected_components(coo_matrix((np.ones(len(a)),(a,b)),shape=(len(P),len(P))),directed=False);return r,n,A
def cadres(P,r,n,A,sel):
    """rectangle de chaque région : repère (o,u,v), taille"""
    out=[];o=np.argsort(r,kind='stable');s=np.searchsorted(r[o],np.arange(r.max()+2))
    for k in np.where(sel)[0]:
        t=o[s[k]:s[k+1]];nn=n[t[np.argmax(A[t])]];p=P[t].reshape(-1,3)
        # axe de la plus longue arête : rectangle serré
        E=(P[t][:,[1,2,0]]-P[t]).reshape(-1,3);u=E[np.argmax((E**2).sum(1))];u/=np.linalg.norm(u);v=np.cross(nn,u);a,b=p@u,p@v
        out.append((k,t,u,v,a.min(),b.min(),np.ptp(a),np.ptp(b)))
    return out
def range_(W,H,S,pad=2):
    """étagères ; renvoie positions ou None"""
    o=np.argsort(-H);x=y=0;h=0;X=np.zeros(len(W),int);Y=np.zeros(len(W),int)
    for i in o:
        w=W[i]+pad;hh=H[i]+pad
        if x+w>S: x=0;y+=h;h=0
        if w>S or y+hh>S-4: return None
        X[i],Y[i]=x,y;x+=w;h=max(h,hh)
    return X,Y
def atlas(F,S,dmax=64):
    lo,hi=.5,dmax
    f=lambda d:(np.maximum(2,np.ceil(np.array([c[6] for c in F])*d)).astype(int)+1,np.maximum(2,np.ceil(np.array([c[7] for c in F])*d)).astype(int)+1)
    for _ in range(12):
        d=(lo+hi)/2;W,H=f(d);fl=H>W;r=range_(np.where(fl,H,W),np.where(fl,W,H),S)
        if r is None: hi=d
        else: lo=d;best=(d,W,H,fl,r)
    return best
def coupe(P,N,U,m,l=.7):
    """arêtes longues coupées en deux jusqu'à l (détails éclairés par sommet)"""
    for _ in range(7):
        E=np.linalg.norm(P[:,[1,2,0]]-P,axis=2);k=E.argmax(1);w=E.max(1)>l
        if not w.any(): break
        i=np.where(w)[0];a=k[i];b=(a+1)%3;c=(a+2)%3;g=lambda X:(X[i,a],X[i,b],X[i,c]);p,n,u=g(P),g(N),g(U);mid=lambda x:(x[0]+x[1])/2
        s=lambda x:(np.stack([x[0],mid(x),x[2]],1),np.stack([mid(x),x[1],x[2]],1));p1,p2=s(p);n1,n2=s(n);u1,u2=s(u)
        P=np.concatenate([P[~w],p1,p2]);N=np.concatenate([N[~w],n1,n2]);U=np.concatenate([U[~w],u1,u2]);m=np.concatenate([m[~w],m[i],m[i]])
    return P,N,U,m
def metrique(P,n):
    """UV en mètres, projection sur l'axe dominant"""
    a=np.abs(n).argmax(1);u=np.where((a==0)[:,None],P[:,:,2],P[:,:,0]);v=np.where((a==1)[:,None],P[:,:,2],P[:,:,1]);return np.stack([u,v],2).astype('f4')
