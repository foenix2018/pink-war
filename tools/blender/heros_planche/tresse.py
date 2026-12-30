# queue-de-cheval : tube mesuré sur les vues de côté et de dos, mèches en ruban par-dessus. Repère tête (px)
import numpy as np
from scipy.interpolate import PchipInterpolator as PI
C=np.array([ # z, y, demi-épaisseur (profil), demi-largeur, décalage x
(1056,132,22,25,0),(1066,122,25,27,0),(1078,109,28,31,0),(1094,97,34,44,0),(1118,90,43,58,0),(1143,101,49,66,0),(1158,122,49,70,2),(1167,145,48,72,3),(1174,172,48,71,4),(1179,200,47,69,4),(1184,235,45.5,73,9),(1186,270,45,71,14),(1188,300,48,69,18),(1192,340,55,68,13),(1191,370,61,69,7),(1189,397,63,70,3),(1181,423,61,71,6),(1173,447,60,71,8),(1170,472,63,71,12),(1173,497,66,71.5,14),(1179,522,67,69,17),(1185,547,64,67,16),(1187,572,57,65.5,9),(1185,597,55,65,3),(1185,622,50,65,0),(1188,647,42,63,2),(1190,672,36,57,1),(1193,697,29,50,0),(1198,722,22,38,-6),(1201,744,15,25,-12),(1202,758,7,11,-14)],float)
L=np.r_[0,np.cumsum(np.hypot(*np.diff(C[:,:2],axis=0).T))];f=[PI(L,C[:,k]) for k in range(5)]
def anneau(s,th,r=1.):
    """point de la surface à l'abscisse s, angle th (0 = +x, 90 = dehors/arrière)"""
    z,y,e,l,x=[g(s) for g in f];dz,dy=f[0].derivative()(s),f[1].derivative()(s);n=np.hypot(dz,dy);tz,ty=dz/n,dy/n
    oz,oy=-ty,tz   # normale dans le plan du profil
    k=np.where((oz>0)|((np.abs(oz)<.2)&(oy<0)),1,-1);k=1
    c,s_=np.cos(th),np.sin(th);m=2.25;q=(np.abs(c)**m+np.abs(s_)**m)**(-1/m)
    return np.stack([x+l*q*c*r,y+e*q*s_*r*oy,z+e*q*s_*r*oz],-1)
def sillon(s,th):   # masses de mèches
    a=th+.55*np.sin(s*.021+1)+.25*np.sin(s*.043);return 1-.075*np.abs(np.sin(a*3.5+.6*np.sin(s*.012)))**.6-.035*np.abs(np.sin(a*8+1.3))
def tube(ns=96,nt=56):
    s=np.linspace(0,L[-1],ns);th=np.linspace(0,2*np.pi,nt+1);S,T=np.meshgrid(s,th,indexing='ij');r=np.where(S<34,1,sillon(S,T)*(1-0)+0);v=anneau(S.ravel(),T.ravel(),r.ravel())
    i=np.arange((ns-1)*nt).reshape(ns-1,nt);a=(np.arange(ns-1)[:,None]*(nt+1)+np.arange(nt)).ravel();q=np.stack([a,a+1,a+nt+2,a+nt+1],1)
    return v,q,np.stack([T.ravel()/(2*np.pi),S.ravel()/L[-1]],1)
def meches(n=70,seg=13,seed=4):
    g=np.random.default_rng(seed);V=[];Q=[];U=[];b=0
    for i in range(n):
        s0=g.uniform(40,L[-1]*.62);s1=min(s0+g.uniform(190,420),L[-1]+g.uniform(-14,16));t0=g.uniform(0,2*np.pi);am=g.uniform(.03,.10);ph=g.uniform(0,6.28);w0=g.uniform(.45,1.0)
        if i<40:w0*=1.7;s0=g.uniform(L[-1]*.55,L[-1]*.8);s1=L[-1]+g.uniform(-30,22)
        s=np.linspace(s0,s1,seg);u=np.linspace(0,1,seg);th=t0+am*np.sin(s*.02+ph)+.10*(u-.5)*g.normal();sc=np.minimum(s,L[-1]-2);r=1.0+.05*np.sin(np.pi*u)*g.uniform(.1,1.)+.004;w=w0*np.minimum(1,np.minimum(u*5,(1-u)*2.2))+.25
        c=anneau(sc,th,r);over=np.maximum(s-sc,0)[:,None];c=c+over*np.array([0,1,.1]);d=.03;e=anneau(sc,th+d,r)-anneau(sc,th-d,r);e/=np.maximum(np.linalg.norm(e,axis=1,keepdims=True),1e-6)
        V+=[c-e*w[:,None],c+e*w[:,None]]
        for k in range(seg-1):Q.append((b+k,b+seg+k,b+seg+k+1,b+k+1))
        tu=th/(2*np.pi);tu=tu-np.floor(tu.mean());dt=w/np.maximum(f[3](sc)*2*np.pi*.8,20);U+=[np.stack([tu-dt,sc/L[-1]],1),np.stack([tu+dt,sc/L[-1]],1)];b+=2*seg
    return np.concatenate(V),np.array(Q),np.concatenate(U)
