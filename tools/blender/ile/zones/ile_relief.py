# Relief de l'île d'ORDRE : une seule fonction de hauteur pour le décor, la marche et l'écume. y = 0 au niveau de la mer ; on avance vers −z ; atterrissage en (0, 12).
import numpy as np
from bruits import fbm,ride
S=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
LZ=(0.,12.);PORTE=(0.,-124.);CRATERE=(55.,-318.);R0=196.
CHEMIN=np.array([(0,70),(-5,48),(-3,28),(0,12),(3,-6),(6,-20),(3,-36),(0,-52),(-2,-70),(0,-92),(0,-112),(0,-126)],float)
def distance(x,z,P=CHEMIN):
    x,z=np.asarray(x,float),np.asarray(z,float);D=np.full(np.broadcast(x,z).shape,1e9)
    for a,b in zip(P,P[1:]): d=b-a;t=np.clip(((x-a[0])*d[0]+(z-a[1])*d[1])/(d@d),0,1);D=np.minimum(D,np.hypot(x-a[0]-t*d[0],z-a[1]-t*d[1]))
    return D
def rive(x,z):
    """> 0 sur terre : distance approchée (m) au rivage"""
    x,z=np.asarray(x,float),np.asarray(z,float);u,v=(x-45)/430,(z+235)/335;r=np.hypot(u,v);a=np.arctan2(v,u);k=1+.17*fbm(np.cos(a)*1.4+3,np.sin(a)*1.4,4)+.05*fbm(np.cos(a)*7,np.sin(a)*7+5,3)
    # anse au sud, sous la terrasse ; deux caps
    k=k+.09*np.exp(-((a-1.05)/.16)**2)+.10*np.exp(-((a-2.25)/.17)**2)-.05*np.exp(-((a-1.69)/.20)**2)
    return (k-r)*335
def demi(z):
    """demi-largeur du couloir jouable"""
    z=np.asarray(z,float);return 25-6*S(z,-14,-28)+9*S(z,-38,-50)-13*S(z,-92,-106)+10*S(z,28,60)
def niveau(z):
    z=np.asarray(z,float);return 11.+3.*S(z,-8,-34)+1.5*S(z,-90,-108)-9.6*S(z,26,84)
def couloir(x,z):
    x,z=np.asarray(x,float),np.asarray(z,float);c=np.abs(x-1.6*np.sin(z*.06))-demi(z)-3.4*fbm(z*.045+S(x,-1,1)*30,x*.02+2.,4);return np.where(z>70,np.maximum(c,z-70),np.maximum(c,-126-z))
def hauteur(x,z):
    x,z=np.asarray(x,float),np.asarray(z,float);t=rive(x,z)
    base=np.where(t>0,16*S(t,6,95)+1.6*S(t,0,9)+.035*np.maximum(t,0),.22*t);falaise=S(fbm(x*.006+9,z*.006,3),-.12,.18);base=base+falaise*S(t,3,13)*17*(1-.0*t)
    r=ride(x*.0052+2,z*.0052,6);col=S(t,40,170)*(18+34*np.maximum(r-.55,0))
    d=np.hypot(x-CRATERE[0],z-CRATERE[1]);an=np.arctan2(z-CRATERE[1],x-CRATERE[0]);rr=R0*(1+.10*fbm(np.cos(an)*2,np.sin(an)*2+7,3));q=(d-rr)/62
    anneau=np.exp(-np.where(q<0,q*1.25,q*.86)**2)*(92+46*fbm(np.cos(an)*3+5,np.sin(an)*3,3)+44*(ride(x*.011,z*.011+3,6)-.75));creux=1-S(d,rr-95,rr-25)
    h=base+col*(1-creux)+anneau*S(t,20,110);h=h*(1-creux)+(24+3*fbm(x*.02,z*.02,3))*creux
    h=h+S(t,8,60)*(3.2*fbm(x*.028,z*.028,4)+1.1*fbm(x*.11,z*.11,3))
    # couloir jouable, taillé dans la côte : terrasse, rampe, cour de batterie ; bords rocheux
    c=couloir(x,z);n=niveau(z)+.26*fbm(x*.09,z*.09,3)*S(np.abs(x),3,12)+.06*fbm(x*.5,z*.5,2);k=1-S(c,0,9+4*fbm(x*.07,z*.07+4,2));talus=n+S(c,1,14)*(7.5+5*fbm(x*.045+1,z*.045,3))*S(-z,-60,-14);bordure=h+np.maximum(0,talus-h)*(1-S(c,13,44))*S(-z,-58,-30)
    cm=np.maximum(c,0);plaf=n+4+.42*cm+.0022*cm**2+(5+.10*cm)*np.clip(1.4*(ride(x*.03,z*.03+3,5)-.6),-.6,1.)+S(-z,82,128)*(12+cm*1.2);pl=np.minimum(bordure,plaf);bordure=np.where(z>60,bordure,pl+(bordure-pl)*S(cm,95,190))
    k=k*S(-z,-86,-56);h=bordure*(1-k)+n*k
    return h
def sol(x,z): return hauteur(x,z)
