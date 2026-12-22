# Corps d'homme musclé en champ de distance, muscle par muscle, posé sur le squelette de LYLU.
# Repère Blender : x latéral, y profondeur (avant = -y), z hauteur ; mètres. Symétrique par |x|.
import numpy as np
V=lambda *a:np.array(a,'f')
SH,EL,HA=V(.185,-.016,1.451),V(.360,-.018,1.252),V(.493,-.208,1.124)
HI,KN,AN=V(.108,.008,.984),V(.151,-.030,.546),V(.196,-.009,.101)
def rot(ax,ay,az):
    a,b,c=np.radians([ax,ay,az]);X=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);Y=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Z=np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]]);return (Z@Y@X).astype('f')
def ell(P,c,r,R=None):
    q=P-np.asarray(c,'f')
    if R is not None:q=q@R
    r=np.asarray(r,'f');k0=np.sqrt(((q/r)**2).sum(-1));k1=np.sqrt(((q/(r*r))**2).sum(-1));return k0*(k0-1)/np.maximum(k1,1e-6)
def cone(P,a,b,ra,rb):
    a=np.asarray(a,'f');b=np.asarray(b,'f');d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def su(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def base(a,b):   # repère du membre : colonnes = (axe, avant, extérieur)
    u=(b-a)/np.linalg.norm(b-a);f=V(0,-1,0);f=f-u*(f@u);f/=np.linalg.norm(f);o=np.cross(u,f);
    if o[2]<0:o=-o
    return np.stack([u,f,o],1)
def on(a,b,t,f=0,o=0):
    B=base(a,b);return a+(b-a)*t+B[:,1]*f+B[:,2]*o
def torse(P):
    d=ell(P,(0,-.010,1.325),(.158,.114,.200))
    d=su(d,ell(P,(0,-.004,1.435),(.150,.082,.080)),.05)
    d=su(d,ell(P,(0,-.004,1.120),(.130,.093,.170)),.07)
    d=su(d,ell(P,(0,.004,.975),(.156,.106,.120)),.06)
    d=su(d,ell(P,(.074,.048,.935),(.084,.082,.095)),.04)                       # fessiers
    d=su(d,ell(P,(.052,-.095,1.372),(.080,.026,.072),rot(6,0,12)),.024);d=su(d,ell(P,(.108,-.080,1.376),(.068,.031,.062),rot(4,-18,34)),.026)       # grand pectoral, plat et carré
    d=su(d,cone(P,(.110,-.088,1.385),(.180,-.040,1.432),.036,.034),.034)        # faisceau vers l'épaule
    d=su(d,cone(P,(.138,.022,1.360),(.098,.040,1.150),.046,.032),.040)          # grand dorsal
    d=su(d,ell(P,(.088,.070,1.385),(.066,.034,.085)),.030)                      # omoplate, rhomboïdes
    d=su(d,cone(P,(.033,.066,1.28),(.036,.070,1.03),.030,.032),.022)            # lombaires
    d=su(d,ell(P,(.034,-.086,1.130),(.033,.018,.130)),.018)                     # grand droit
    d=su(d,ell(P,(.108,-.020,1.070),(.036,.072,.085)),.040)                     # obliques
    d=su(d,cone(P,(.034,.024,1.560),(.158,.004,1.492),.040,.028),.040)          # trapèze supérieur
    d=su(d,ell(P,(.040,.066,1.455),(.062,.030,.115)),.030)                      # trapèze moyen
    d=su(d,cone(P,(.018,-.070,1.478),(.160,-.030,1.494),.010,.012),.020)        # clavicule
    return d
def cou(P):
    d=cone(P,(0,.002,1.50),(0,-.022,1.66),.064,.057)
    return su(d,cone(P,(.012,-.062,1.492),(.055,.004,1.650),.013,.016),.014)     # sterno-cléido-mastoïdien
def deltoide(P):
    ins=on(SH,EL,.54,0,.026);d=cone(P,on(SH,EL,.02,.036,.012),ins,.045,.024)
    d=su(d,cone(P,on(SH,EL,.00,0,.030),ins,.050,.027),.018)
    return su(d,cone(P,on(SH,EL,.02,-.038,.012),ins,.045,.024),.016)
def bras(P):
    d=cone(P,SH,EL,.050,.041)
    d=su(d,ell(P,on(SH,EL,.60,.021,-.002),(.095,.043,.041),base(SH,EL)),.014)    # biceps
    d=su(d,ell(P,on(SH,EL,.48,-.024,.002),(.115,.043,.046),base(SH,EL)),.014)    # triceps
    return su(d,deltoide(P),.018)
def avantbras(P):
    B=base(EL,HA);d=cone(P,EL,HA,.040,.0265)
    d=su(d,ell(P,on(EL,HA,.20,.004,.013),(.105,.036,.036),B),.014)               # long supinateur
    return su(d,ell(P,on(EL,HA,.27,.0,-.012),(.105,.038,.035),B),.014)           # fléchisseurs
def jambe(P):
    d=cone(P,HI,KN,.086,.058);B=base(HI,KN)
    d=su(d,ell(P,on(HI,KN,.45,.030,.008),(.180,.064,.074),B),.03);d=su(d,ell(P,on(HI,KN,.82,.028,-.022),(.060,.030,.030),B),.02)
    d=su(d,ell(P,on(HI,KN,.50,-.032,0),(.170,.058,.064),B),.03);C=base(KN,AN)
    d=su(d,cone(P,KN,AN,.052,.036),.02);return su(d,ell(P,on(KN,AN,.28,-.030,0),(.125,.043,.050),C),.02)
def mir(P):
    Q=P.copy();Q[...,0]=np.abs(Q[...,0]);return Q
def corps(P,parts=('torse','cou','bras','avantbras','jambe')):
    P=mir(P);d=torse(P)
    if 'cou' in parts:d=su(d,cou(P),.030)
    if 'bras' in parts:d=su(d,bras(P),.026)
    if 'avantbras' in parts:d=su(d,avantbras(P),.016)
    if 'jambe' in parts:d=su(d,jambe(P),.03)
    return d
def champ(f,lo,hi,h):
    ax=[np.arange(lo[i],hi[i]+h,h,dtype='f') for i in range(3)];out=np.empty([len(a) for a in ax],'f')
    for i in range(0,len(ax[0]),16):
        out[i:i+16]=f(np.stack(np.meshgrid(ax[0][i:i+16],ax[1],ax[2],indexing='ij'),-1))
    return out,ax

# --- t-shirt : le tissu porte sur les trapèzes, les deltoïdes et les pectoraux, puis tombe droit
def section(P,z,a,av,ar,cx=2.3):
    """tube vertical super-elliptique ; tables de demi-largeur, avant, arrière selon la hauteur"""
    w=np.interp(P[...,2],z,a);f=np.interp(P[...,2],z,av);b=np.interp(P[...,2],z,ar);c=(b-f)/2;m=(b+f)/2
    k=(np.abs(P[...,0]/w)**cx+np.abs((P[...,1]-m)/c)**cx)**(1/cx);return (k-1)*np.minimum(w,c)
MANCHE=.60
def tissu(P):
    P=mir(P);z=P[...,2]
    d=su(torse(P),cou(P),.030);d=su(d,cone(P,(0,.052,1.44),(0,.032,1.60),.036,.030),.03);d=su(d,bras(P),.050)-(.006+.002*np.clip((1.40-z)/.25,0,1))
    t=section(P,[.84,.92,1.02,1.12,1.22,1.30,1.36,1.42],[.190,.183,.158,.142,.158,.166,.145,.09],[-.128,-.122,-.110,-.108,-.129,-.127,-.105,-.06],[.145,.141,.118,.102,.102,.105,.088,.05])
    t=np.maximum(t,(z-1.42)*.9);d=su(d,t,.045)
    tube=cone(P,on(SH,EL,.10),on(SH,EL,1.2),.060,.063);tube=np.maximum(tube,-((P-on(SH,EL,.22))@((EL-SH)/np.linalg.norm(EL-SH))));d=su(d,tube,.030)
    return d
