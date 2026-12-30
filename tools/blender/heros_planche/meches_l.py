# coiffure de LYLU d'après la planche : volume = silhouettes de face / côté / dos ; sens et fibres des mèches = vue de trois quarts (en miroir de l'autre côté)
import numpy as np,cv2
from vol import *
import lylu_tete as H
EPI=np.array([8,106,985.]);C=np.array([0,300,965.])
# enveloppe mesurée : hauteur, demi-largeur, avant, arrière
ENV=np.array([(60,8,950,1010),(74,40,915,1032),(90,84,872,1056),(108,113,830,1088),(128,129,806,1105),(150,143,788,1118),(168,160,778,1134),(184,169,768,1142),(200,174,754,1153),(216,181,749,1169),(232,190,745,1173),(264,190,742,1174),(296,180,752,1174),(312,168,760,1171),(328,154,768,1168),(360,144,776,1160),(392,139,790,1147),(424,132,800,1123),(456,121,820,1106),(500,112,835,1086),(540,108,850,1080)],float)
def enveloppe(p):
    y=np.clip(p[:,1],60,540);a,zf,zb=[np.interp(y,ENV[:,0],ENV[:,k]) for k in(1,2,3)];zc=(zf+zb)/2;return ((np.abs(p[:,0])/a)**2.2+(np.abs(p[:,2]-zc)/((zb-zf)/2))**2.2)**(1/2.2)-1+np.maximum(60-p[:,1],0)*.02
def centre(p):return np.c_[np.zeros(len(p)),np.clip(p[:,1],250,430),np.full(len(p),965.)]
def rayon(p,f):
    c=centre(p);d=p-c;d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6);lo=np.full(len(p),20.);hi=np.full(len(p),330.)
    for _ in range(20):
        m=(lo+hi)/2;i=f(c+d*m[:,None])<0;lo=np.where(i,m,lo);hi=np.where(i,hi,m)
    return c,d,lo
def crane(p):return H.crane(*p.T)
def pose(p,niv):
    """point à la fraction niv entre le cuir chevelu et l'enveloppe"""
    c,d,r0=rayon(p,crane);_,_,r1=rayon(p,enveloppe);r=r0+2+np.maximum(r1-r0-2,3)*niv;return c+d*r[:,None],d
def limite(q,al,court=0.):
    a=np.degrees(np.arctan2(np.abs(q[:,0]),-(q[:,2]-965)));y=np.interp(a,[0,16,30,44,54,62,69,75,80,96,106,118,140,180],[318,336,352,366,392,412,406,366,346,340,356,440,490,498])
    raie=np.exp(-((q[:,0]-26)/16)**2)*(q[:,2]<870);return y-raie*46+al*np.where(a>100,6,15)-court*np.where(a<58,1.,np.where(a>100,.8,.35))
def champ(q,n,x0):
    v=q-EPI;v=v-n*(v*n).sum(1,keepdims=True);v/=np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-6);b=np.array([0,1.,0])-n*n[:,1:2];k=ss(150,300,q[:,1])[:,None];w=v*(1-.35*k)+b*(.25+1.25*k)
    fr=(1-ss(850,930,q[:,2]))*ss(140,190,q[:,1]);w[:,0]+=fr*np.sign(x0-26)*.85*np.exp(-((x0-26)/70)**2);return w/np.maximum(np.linalg.norm(w,axis=1,keepdims=True),1e-6)
# --- lecture de la photo
Q=np.load('lylu-3q.npz');I=cv2.cvtColor(cv2.imread('lq.png'),cv2.COLOR_BGR2GRAY).astype('f');K=H.masque_ch()
J=cv2.GaussianBlur(np.sqrt(I),(0,0),1.6);gx,gy=cv2.Sobel(J,5,1,0),cv2.Sobel(J,5,0,1);m_=cv2.erode(K.astype(np.uint8),np.ones((5,5),np.uint8)).astype('f');B=lambda a:cv2.GaussianBlur(a*m_,(0,0),9);A11,A22,A12=B(gx*gx),B(gy*gy),B(gx*gy)
ANG=.5*np.arctan2(2*A12,A11-A22)+np.pi/2;COH=np.sqrt((A11-A22)**2+4*A12**2)/np.maximum(A11+A22,1e-6)*(cv2.GaussianBlur(m_,(0,0),4)>.6)
UX,UY=np.cos(ANG),np.sin(ANG)
def uvph(p):return H.PROJ(Q['cam'],Q['C0'],np.c_[np.abs(p[:,0]),p[:,1],p[:,2]])
def lit(a,uv):return cv2.remap(a.astype('f'),uv[:,:1].astype('f'),uv[:,1:].astype('f'),cv2.INTER_NEAREST)[:,0]
sa,ca=np.sin(Q['cam'][0]),np.cos(Q['cam'][0])
def vu(p,n):return np.abs(n[:,0])*sa-n[:,2]*ca
def sens(p,n,x0):
    c=champ(p,n,x0);sg=np.where(p[:,0]<0,-1.,1.);M=np.stack([sg,np.ones(len(p)),np.ones(len(p))],1);pa,na,ca_=p*M,n*M,c*M;t1=ca_;t2=np.cross(na,t1);u0=uvph(pa);j1=(uvph(pa+t1*3)-u0)/3;j2=(uvph(pa+t2*3)-u0)/3;d=np.c_[lit(UX,u0),lit(UY,u0)];det=j1[:,0]*j2[:,1]-j1[:,1]*j2[:,0];det=np.where(np.abs(det)<.05,.05,det);a=(d[:,0]*j2[:,1]-d[:,1]*j2[:,0])/det;b=(j1[:,0]*d[:,1]-j1[:,1]*d[:,0])/det;s=np.where(a<0,-1,1);w=t1*(a*s)[:,None]+t2*(b*s)[:,None];w/=np.maximum(np.linalg.norm(w,axis=1,keepdims=True),1e-6)
    k=(ss(.18,.42,vu(pa,na))*ss(.2,.5,lit(COH,u0))*ss(.05,.35,np.abs(a)/np.hypot(a,b).clip(1e-6))*(1-ss(330,380,p[:,1])))[:,None];w=(w*k*1.3+ca_*(1-k)+ca_*.12)*M;return w/np.maximum(np.linalg.norm(w,axis=1,keepdims=True),1e-6)
def guides(n,g):
    i=np.arange(n*3)+.5;ph=i*2.399963;co=1-i/(n*3)*1.72;si=np.sqrt(1-co**2);p=np.c_[si*np.cos(ph)*140,300-co*170,965+si*np.sin(ph)*170]+g.normal(0,4,(n*3,3));q,_=pose(p,0.);k=(q[:,1]<H.HL(np.clip(q[:,2],700,1200))-6)&~((np.abs(q[:,0])>98)&(q[:,1]>338)&(q[:,2]>944)&(q[:,2]<1032))&(q[:,1]<480);q=q[k];return q[g.permutation(len(q))[:n]]
def couronne(n,g):
    a=np.arange(n)*2.39996;r=g.uniform(6,60,n);q,_=pose(EPI+np.c_[r*np.cos(a),np.zeros(n),r*np.sin(a)],0.);return q
def meches(gr=5):
    g=np.random.default_rng(gr);V=[];N=[];T=[];U=[];F=[];b=0
    #        nombre, niveau, longueur, largeur, brins, segments
    for n,niv,lon,la,sous,SEG,ct in((110,.42,(65,110),48,1,4,96),(150,.70,(70,125),30,1,5,74),(-24,.80,(80,140),22,1,7,40),(215,.92,(75,140),16,1,6,36),(-40,.98,(85,150),14,2,7,8),(230,1.0,(80,155),7.5,3,6,-6)):
        q=guides(n,g) if n>0 else couronne(-n,g);n=len(q);lo=g.uniform(*lon,n)*np.interp(q[:,1],[130,300,420,500],[1.05,.95,.62,.40]);al=g.normal(0,1,n);x0=q[:,0]+0.;rac=g.uniform(.25,.6,n);ec=g.uniform(-.05,.22,n)*(niv>.9)*(1-.75*ss(300,400,q[:,1]));dev=g.normal(0,.10,n);nv=niv*g.uniform(.93,1.03,n)
        P=np.zeros((n,SEG+1,3));R=np.zeros_like(P);p=q.copy();t=None
        for k in range(SEG+1):
            u=k/SEG;f=nv*(rac+(1-rac)*ss(0,.34,u))*(1-.10*ss(.6,1,u))+ec*ss(.55,1,u)**1.4;P[:,k],d=pose(p,f);R[:,k]=d;w=sens(P[:,k],d,x0);w+=np.cross(d,w)*dev[:,None];w-=d*(w*d).sum(1,keepdims=True);w/=np.maximum(np.linalg.norm(w,axis=1,keepdims=True),1e-6);t=w if t is None else t*.4+w*.6;t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-6);ds=lo/SEG;r=np.clip((limite(P[:,k],al,ct)-P[:,k,1])/np.maximum(t[:,1]*ds*max(SEG-k,1),1e-3),.10,1);r=np.where(t[:,1]>.05,r,1);p=P[:,k]+t*(ds*r)[:,None]
        for _ in range(3):P[:,1:-1]=.25*P[:,:-2]+.5*P[:,1:-1]+.25*P[:,2:]
        lg=np.linalg.norm(np.diff(P,axis=1),axis=2).sum(1);az=np.degrees(np.arctan2(np.abs(P[:,-1,0]),965-P[:,-1,2]));gd=(lg>np.maximum(26,la*.9))|(az<56);P,R,al,x0,q,lo=[a[gd] for a in(P,R,al,x0,q,lo)];n=len(P)   # mèches écrasées contre l'oreille retirées
        for s in range(sous):
            of=g.normal(0,1,(n,2));u=np.linspace(0,1,SEG+1)[None,:,None];tg=np.gradient(P,axis=1);tg/=np.maximum(np.linalg.norm(tg,axis=2,keepdims=True),1e-6);bi=np.cross(R,tg);bi/=np.maximum(np.linalg.norm(bi,axis=2,keepdims=True),1e-6);nr=np.cross(tg,bi);X=P+(bi*(of[:,:1,None]*5+of[:,1:2,None]*9*(u-.4)) if sous>1 else 0)
            w=(la*g.uniform(.75,1.2,n))[:,None,None]*np.interp(u,[0,.12,.38,.62,.82,1],[.75,.98,1,.72,.38,.02]);e=np.minimum(w*.20,4.2);c=np.stack([X+bi*w*.5,X+nr*e,X-bi*w*.5],2);ns=np.stack([bi*.6+nr*.6,nr,-bi*.6+nr*.6],2);ns=ns*.7+R[:,:,None]*.5
            pm=c.reshape(-1,3);uv=uvph(pm);vis=vu(P[:,SEG//2],R[:,SEG//2])>.22;mi=lit(K,uvph(P[:,SEG//2]))>.5;ph=vis&mi&(P[:,SEG//2,1]<470);col=g.integers(0,8,n)
            st=np.stack([np.broadcast_to((col[:,None,None]+np.array([.06,.5,.94]))/8,(n,SEG+1,3)),np.broadcast_to(np.linspace(.66 if niv in(.42,.80,.98) else .02,.98,SEG+1)[None,:,None],(n,SEG+1,3))],-1).reshape(-1,2);fl=np.repeat(ph,(SEG+1)*3);U.append(np.where(fl[:,None],np.clip(uv,[H.PH[0]+3,H.PH[1]+3],[H.PH[0]+H.PH[2]-4,H.PH[1]+H.PH[3]-4]),st));F.append(fl);V.append(pm);N.append(ns.reshape(-1,3))
            j=(np.arange(SEG)[:,None]*3+np.arange(2)).ravel();j2=j+1;t0=np.concatenate([np.stack([j,j+3,j2+3],1),np.stack([j,j2+3,j2],1)]);T.append((t0[None]+np.arange(n)[:,None,None]*(SEG+1)*3).reshape(-1,3)+b);b+=len(pm)
    V,N,T,U,F=np.concatenate(V),np.concatenate(N),np.concatenate(T),np.concatenate(U),np.concatenate(F);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);T=T[:,::-1] if (f*N[T].mean(1)).sum()<0 else T
    print('mèches',len(T),'triangles, photo',round(F.mean(),2),V.min(0).round(),V.max(0).round());return V,N,T,U,F
