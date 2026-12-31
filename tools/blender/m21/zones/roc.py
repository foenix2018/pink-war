# roche creusée : volume défini par une distance signée (galeries, chambres), déformé par du bruit, puis surface extraite (nets de surface)
import numpy as np
from scipy.ndimage import map_coordinates
_r=np.random.default_rng(1121);_G=_r.uniform(-1,1,(48,48,48)).astype('f4')
def bruit3(x,y,z):
    """bruit de valeur 3D lissé, période 48"""
    f=lambda a:(lambda i,t:i+t*t*(3-2*t))(np.floor(a),a-np.floor(a))
    return map_coordinates(_G,[f(x)%48,f(y)%48,f(z)%48],order=1,mode='grid-wrap')
def fbm3(x,y,z,o=4,g=.5):
    s=0;a=1.
    for i in range(o): s=s+a*bruit3(x+i*7.3,y+i*3.1,z-i*5.7);x,y,z=x*2.03,y*2.03,z*2.03;a*=g
    return s
def cellules(x,y,z,g=0):
    """blocs fracturés : Voronoï 3D, valeur propre à chaque bloc et distance au joint"""
    xi,yi,zi=(np.floor(a).astype(int) for a in(x,y,z));b=np.full(x.shape,9.,'f4');b2=b.copy();v=np.zeros(x.shape,'f4')
    for i in(-1,0,1):
        for j in(-1,0,1):
            for k in(-1,0,1):
                a,c,d=(xi+i+g)%48,(yi+j)%48,(zi+k)%48;r1=_G[a,c,d];r2=_G[(a+11)%48,c,d];r3=_G[a,(c+17)%48,d];e=np.sqrt((x-xi-i-.5-.36*r1)**2+(y-yi-j-.5-.36*r2)**2+(z-zi-k-.5-.36*r3)**2);n=e<b;b2=np.where(n,b,np.minimum(b2,e));v=np.where(n,_G[(a+5)%48,(c+23)%48,d],v);b=np.where(n,e,b)
    return v,b2-b
def galerie(X,Y,Z,x0,x1,z0,z1,h,r=.9,y0=0.):
    """parallélépipède creusé à arêtes hautes arrondies : négatif dans le vide"""
    dx=np.maximum(x0-X,X-x1);dz=np.maximum(z0-Z,Z-z1);dy=Y-(y0+h);dh=np.maximum(dx,dz);a=np.maximum(dh+r,0);b=np.maximum(dy+r,0)
    return np.minimum(np.maximum(dh+r,dy+r),0)+np.hypot(a,b)-r
def union(a,b,k=.5):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def nets(D,o,p):
    """surface D=0 (vide négatif), faces tournées vers le vide : sommets, quadrilatères"""
    s=D<0;c=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)];n=np.array(D.shape)-1;q=lambda i,j,k:(slice(i,i+n[0]),slice(j,j+n[1]),slice(k,k+n[2]))
    m=sum(s[q(*t)].astype('i1') for t in c);act=(m>0)&(m<8);I=np.argwhere(act);id_=np.full(n,-1);id_[act]=np.arange(len(I));A=np.zeros((len(I),3));w=np.zeros(len(I))
    for u in range(3):
        for t in c:
            if t[u]: continue
            e=tuple(1 if v==u else t[v] for v in range(3));a=D[tuple((I+t).T)];b=D[tuple((I+e).T)];g=(a<0)!=(b<0);f=np.where(g,a/np.where(g,a-b,1),0);P=np.tile(np.array(t,float),(len(I),1));P[:,u]+=f;A+=P*g[:,None];w+=g
    V=(I+A/w[:,None])*p+np.array(o);F=[]
    for u in range(3):
        v,x=(u+1)%3,(u+2)%3;k=[slice(None)]*3;k[u]=slice(0,-1);l=[slice(None)]*3;l[u]=slice(1,None);a=s[tuple(k)];b=s[tuple(l)];E=np.argwhere(a!=b);E=E[(E[:,v]>0)&(E[:,x]>0)&(E[:,v]<n[v])&(E[:,x]<n[x])&(E[:,u]<n[u])];d=a[tuple(E.T)]
        g=[]
        for i,j in((1,1),(0,1),(0,0),(1,0)): t=E.copy();t[:,v]-=i;t[:,x]-=j;g.append(id_[tuple(t.T)])
        g=np.stack(g,1);F.append(np.where(d[:,None],g[:,::-1],g))
    return V,np.concatenate(F)
def creuse(champ,lo,hi,pas=.2,cible=None,ang=42,garde=None):
    """triangles et normales de la roche. champ(X,Y,Z) ; garde(centres)→bool"""
    from zones.roche import lisse_n
    from modeles import allege
    ax=[np.arange(a,b+pas*.5,pas) for a,b in zip(lo,hi)];X,Y,Z=np.meshgrid(*ax,indexing='ij');V,F=nets(champ(X,Y,Z),lo,pas);T=np.concatenate([V[F[:,[0,1,2]]],V[F[:,[0,2,3]]]])
    if garde is not None: T=T[garde(T.mean(1))]
    if cible and len(T)>cible: T=np.asarray(allege(T,cible)[0],'f8')
    return T,lisse_n(T,ang)
