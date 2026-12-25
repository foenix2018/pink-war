# Relief de la vallée : une seule fonction de hauteur, pour le décor et pour la marche. x à droite, z vers le joueur, la grotte s'ouvre à z = −8, la ville est vers +z.
import numpy as np
from bruits import fbm,ride
CHEMIN=np.array([(1.2,-9.),(.6,0),(-1.2,10),(-1.6,20),(.4,30),(1.6,40),(5.,48),(12.,53.5),(21.,56),(31.,60),(40.,68)],float)
def distance(x,z,P=CHEMIN):
    x,z=np.asarray(x,float),np.asarray(z,float);D=np.full(np.broadcast(x,z).shape,1e9)
    for a,b in zip(P,P[1:]): d=b-a;t=np.clip(((x-a[0])*d[0]+(z-a[1])*d[1])/(d@d),0,1);D=np.minimum(D,np.hypot(x-a[0]-t*d[0],z-a[1]-t*d[1]))
    return D
S=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def bord(x): return -8.+.011*np.asarray(x,float)**2                   # pied de la falaise
def demi(z): return 13.5+3.2*np.sin(np.asarray(z,float)*.09+1.)            # demi-largeur du fond de vallée
def hauteur(x,z):
    x,z=np.asarray(x,float),np.asarray(z,float);d=distance(x,z);sente=1-S(d,1.3,3.6)
    h=.34*fbm(x*.075,z*.075,4)+.10*fbm(x*.33+9,z*.33,3)
    # flancs : pierriers puis épaulements
    c=np.abs(x+1.5*np.sin(z*.05))-demi(z);f=np.maximum(c,0);h=h+.055*f**1.55*(1+.35*fbm(x*.06+3,z*.06,3))+S(c,0,16)*2.6*ride(x*.045,z*.045+4,5)
    h=h-S(z,58,120)*0
    # rebord vers la ville : bourrelet de rochers, puis la pente tombe
    r=z-(57.5+3.2*np.sin(x*.11)+.004*x*x);h=h*(1-S(r,2,16)*.75)+.55*S(r,-7,-1)*(1-S(r,0,5))-.19*np.maximum(r-1,0)*S(r,1,6)
    ouest=S(d,2.2,6);h=h*(1-sente)+sente*(.05*fbm(x*.5,z*.5,2)-.02)*(1) + (-S(z,54,72)*3.2*sente)*S(x,16,40)
    return h
def ornieres(x,z):
    d=distance(x,z);return -.055*(np.exp(-((d-.78)/.20)**2))-.05*(1-S(d,1.2,2.2))
def sol(x,z): return hauteur(x,z)+ornieres(x,z)
