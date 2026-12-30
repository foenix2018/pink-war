# Volumes par coupes horizontales mesurées sur la planche ; unités : pixels de la planche (x depuis l'axe, y image, z = colonne de la vue de côté)
import numpy as np
from scipy.interpolate import PchipInterpolator as PI
from nets import nets
class Loft:
    """rows : y, x0, x1, z avant, z arrière (px). n : carrure de la coupe."""
    def __init__(s,rows,n=2.4,cap=6,nb=None):
        R=np.array(sorted(rows),float);s.y0,s.y1=R[0,0],R[-1,0];s.f=[PI(R[:,0],R[:,k]) for k in range(1,5)];s.n=n;s.nb=nb or n;s.cap=cap
    def rho(s,X,Y,Z):
        y=np.clip(Y,s.y0,s.y1);a,b,f,k=[g(y) for g in s.f];cx=(a+b)/2;cz=f*.5+k*.5;dx=X-cx;dz=Z-cz;hx=(b-a)/2;hz=(k-f)/2
        n=np.where(dz>0,s.nb,s.n);r=(np.abs(dx/hx)**n+np.abs(dz/hz)**n)**(1/n);return r,dx,dz,hx,hz
    def __call__(s,X,Y,Z):
        r,dx,dz,hx,hz=s.rho(X,Y,Z);L=np.hypot(dx,dz);m=np.minimum(hx,hz);d=np.where(r>.35,L*(1-1/np.maximum(r,1e-3)),-m*(1-r))
        c=np.maximum(s.y0-Y,Y-s.y1);q=s.cap;return np.where((d>-q)&(c>-q),np.hypot(np.maximum(d+q,0),np.maximum(c+q,0))-q,np.maximum(d,c))
def su(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k/4
def smax(a,b,k):return -su(-a,-b,k)
def ell(X,Y,Z,c,r):
    q=np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2);return (q-1)*min(r)
def ss(a,b,x):u=np.clip((x-a)/(b-a),0,1);return u*u*(3-2*u)
def surface(F,lo,hi,h):
    ax=[np.arange(lo[i],hi[i]+h,h,dtype='f') for i in range(3)];G=np.empty([len(a) for a in ax],'f')
    X,Z=np.meshgrid(ax[0],ax[2],indexing='ij')
    for a in range(0,len(ax[1]),16):
        y=ax[1][a:a+16];G[:,a:a+16,:]=F(X[:,None,:],y[None,:,None]*np.ones_like(X)[:,None,:],Z[:,None,:]*np.ones((1,len(y),1),'f'))
    return nets(G,ax)
def grad(F,p,e=.6):
    g=np.stack([F(*(p+np.eye(3)[i]*e).T)-F(*(p-np.eye(3)[i]*e).T) for i in range(3)],1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-6)
def colle(F,p,n=3):
    for _ in range(n):p=p-grad(F,p)*np.clip(F(*p.T),-1.5,1.5)[:,None]*.8
    return p
def lisse(v,q,k=.5,n=2,fixe=None):
    E=np.concatenate([q[:,[0,1]],q[:,[1,2]],q[:,[2,3]],q[:,[3,0]]]);E=np.concatenate([E,E[:,::-1]]);c=np.bincount(E[:,0],minlength=len(v))[:,None]
    for _ in range(n):
        s=np.zeros_like(v);np.add.at(s,E[:,0],v[E[:,1]]);w=v+(s/np.maximum(c,1)-v)*k;v=w if fixe is None else np.where(fixe[:,None],v,w)
    return v

def cone(X,Y,Z,a,b,ra,rb):
    a,b=np.array(a,float),np.array(b,float);u=b-a;L=u@u;t=np.clip(((X-a[0])*u[0]+(Y-a[1])*u[1]+(Z-a[2])*u[2])/L,0,1)
    return np.sqrt((X-a[0]-t*u[0])**2+(Y-a[1]-t*u[1])**2+(Z-a[2]-t*u[2])**2)-(ra+(rb-ra)*t)
def norme(F,X,Y,Z,e=.8):
    d=F(X,Y,Z);g=np.sqrt(((F(X+e,Y,Z)-F(X-e,Y,Z))**2+(F(X,Y+e,Z)-F(X,Y-e,Z))**2+(F(X,Y,Z+e)-F(X,Y,Z-e))**2))/(2*e);return d/np.clip(g,.6,4)
