# coiffure de LYLU (planche du 30 décembre, 3 vues) : coupe courte à épis. Volume = silhouettes de face et de profil, implantation = épi à l'arrière du sommet, pointes redressées
import numpy as np
from vol import *
import lylu_tete as H
EPI=np.array([10,112,1052.])
# corps de la coiffure (hors pointes) : hauteur, demi-largeur, avant, arrière
ENV=np.array([(78,34,925,1062),(90,66,880,1080),(106,92,846,1092),(126,116,812,1108),(147,137,788,1122),(168,152,766,1134),(190,162,748,1146),(212,168,734,1154),(234,172,726,1159),(256,174,730,1162),(280,174,745,1163),(305,170,758,1162),(330,162,766,1160),(352,154,774,1156),(380,146,785,1150),(405,138,795,1138),(430,128,805,1120),(455,117,820,1104),(490,107,838,1088),(540,104,850,1084)],float)
def enveloppe(p):
    y=np.clip(p[:,1],78,540);a,zf,zb=[np.interp(y,ENV[:,0],ENV[:,k]) for k in(1,2,3)];zc=(zf+zb)/2;return ((np.abs(p[:,0])/a)**2.2+(np.abs(p[:,2]-zc)/((zb-zf)/2))**2.2)**(1/2.2)-1+np.maximum(78-p[:,1],0)*.03
def centre(p):return np.c_[np.zeros(len(p)),np.clip(p[:,1],250,430),np.full(len(p),965.)]
def rayon(p,f):
    c=centre(p);d=p-c;d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6);lo=np.full(len(p),20.);hi=np.full(len(p),330.)
    for _ in range(20):
        m=(lo+hi)/2;i=f(c+d*m[:,None])<0;lo=np.where(i,m,lo);hi=np.where(i,hi,m)
    return c,d,lo
def pose(p,niv):
    c,d,r0=rayon(p,lambda q:H.crane(*q.T));_,_,r1=rayon(p,enveloppe);return c+d*(r0+1.5+np.maximum(r1-r0-1.5,4)*niv)[:,None],d
AZ=[0,20,35,47,60,72,77,81,92,104,113,122,133,150,180];LY=[226,229,243,292,344,392,386,340,320,310,336,424,484,494,496]
def azim(q):return np.degrees(np.arctan2(np.abs(q[:,0]),965-q[:,2]))
def limite(q,al):
    a=azim(q);return np.interp(a,AZ,LY)+al*np.interp(a,[0,40,60,100,180],[16,12,7,4,7])
def champ(q,n):
    """du sommet arrière vers l'avant, les côtés et la nuque ; les côtés tombent, la frange part vers l'avant"""
    v=q-EPI;v-=n*(v*n).sum(1,keepdims=True);v/=np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-6);b=np.array([0,1.,0])-n*n[:,1:2];k=ss(170,310,q[:,1])[:,None];w=v*(1-.45*k)+b*(.10+1.1*k);w[:,2]+=.30*ss(.5,.9,np.abs(n[:,0]))*ss(250,330,q[:,1]);return w/np.maximum(np.linalg.norm(w,axis=1,keepdims=True),1e-6)
def guides(n,g,la_=1.):
    i=np.arange(n*3)+.5;ph=i*2.399963;co=1-i/(n*3)*1.72;si=np.sqrt(1-co**2);p=np.c_[si*np.cos(ph)*140,300-co*170,965+si*np.sin(ph)*170]+g.normal(0,4,(n*3,3));q,_=pose(p,0.);k=(q[:,1]<H.HL(np.clip(q[:,2],700,1200))-3)&~((np.abs(q[:,0])>98)&(q[:,1]>312)&(q[:,2]>946)&(q[:,2]<1032))&(q[:,1]<486);q=q[k];q=q[g.permutation(len(q))[:n]];c=max(n//(4 if la_>12 else 6),8);a=np.arange(c)*2.39996;rr=np.linspace(.03,1,c)**.8*(92 if la_>12 else 80);e,_=pose(EPI+np.c_[rr*np.cos(a),np.zeros(c),rr*np.sin(a)],0.);q[:c]=e;return q   # l'épi du sommet est garni
def meches(gr=5):
    g=np.random.default_rng(gr);V=[];N=[];T=[];U=[];b=0
    #   nombre, niveau à la racine, niveau à la pointe, longueur, largeur, brins par épi, segments
    for n,na,nb,lon,la,sous,SEG,ret in((300,.04,(.22,.42),(46,66),30,1,3,22),(310,.08,(.45,.80),(56,82),19,1,4,13),(300,.10,(.80,1.15),(62,98),10,2,3,3),(230,.14,(1.0,1.5),(62,106),5.4,2,4,-5)):
        q=guides(n,g,la);n=len(q);h=np.interp(q[:,1],[126,230,310,400,490],[1.05,1.,.80,.56,.34])*np.interp(azim(q),[0,40,70],[1.12,1.,1.]);lo=g.uniform(*lon,n)*h;ne=g.uniform(*nb,n)*np.interp(q[:,1],[130,200,330,420,490],[1.12 if la<12 else 1.9,1.05 if la<12 else 1.45,.95,.8,.7]);al=g.normal(0,1,n);dev=g.normal(0,.22 if la<12 else .12,n);vr=g.normal(0,.35 if la<12 else .15,n)
        P=np.zeros((n,SEG+1,3));R=np.zeros_like(P);p=q.copy();t=None
        for k in range(SEG+1):
            u=k/SEG;P[:,k],d=pose(p,na+(ne-na)*u**.95);R[:,k]=d;w=champ(P[:,k],d);w+=np.cross(d,w)*(dev+vr*(u-.3))[:,None];w-=d*(w*d).sum(1,keepdims=True);w/=np.maximum(np.linalg.norm(w,axis=1,keepdims=True),1e-6);t=w if t is None else t*.45+w*.55;t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-6);ds=lo/SEG;r=np.clip((limite(P[:,k],al)-ret-P[:,k,1])/np.maximum(t[:,1]*ds*max(SEG-k,1),1e-3),.06,1);r=np.where(t[:,1]>.05,r,1);p=P[:,k]+t*(ds*r)[:,None]
        P[:,1:-1]=.25*P[:,:-2]+.5*P[:,1:-1]+.25*P[:,2:];lg=np.linalg.norm(np.diff(P,axis=1),axis=2).sum(1);tr=np.abs((P[:,-1]-P[:,0])/np.maximum(np.linalg.norm(P[:,-1]-P[:,0],axis=1,keepdims=True),1e-6));bas_=q[:,1]>230;gd=(lg>np.maximum(13,lo*.34))&~(bas_&(tr[:,1]<.55))&(P[:,-1,1]>46);P,R,q=[a[gd] for a in(P,R,q)];n=len(P);an=np.zeros(n)
        for s in range(sous):
            of=g.normal(0,1,(n,3));u=np.linspace(0,1,SEG+1)[None,:,None];tg=np.gradient(P,axis=1);tg/=np.maximum(np.linalg.norm(tg,axis=2,keepdims=True),1e-6);bi=np.cross(R,tg);bi/=np.maximum(np.linalg.norm(bi,axis=2,keepdims=True),1e-6);nr=np.cross(tg,bi);nr*=np.sign((nr*R).sum(2,keepdims=True));X=P+((bi*of[:,:1,None]*(1.5+9*u)+nr*of[:,1:2,None]*5*u+tg*of[:,2:3,None]*7*u) if s else 0)
            w=(la*g.uniform(.75,1.25,n))[:,None,None]*np.interp(u,[0,.25,.55,.8,1],[.5 if la>12 else .75,1,.72,.36,.01]);e=np.minimum(w*.28,4.);c=np.stack([X+bi*w*.5,X+nr*e,X-bi*w*.5],2);ns=np.stack([bi*.7+nr*.6,nr,-bi*.7+nr*.6],2)*.75+R[:,:,None]*.45;col=g.integers(0,8,n)
            U.append(np.stack([np.broadcast_to((col[:,None,None]+np.array([.06,.5,.94]))/8,(n,SEG+1,3)),np.broadcast_to(np.linspace(.02 if la<12 else .0,.98 if la<12 else .45,SEG+1)[None,:,None],(n,SEG+1,3))],-1).reshape(-1,2));V.append(c.reshape(-1,3));N.append(ns.reshape(-1,3))
            j=(np.arange(SEG)[:,None]*3+np.arange(2)).ravel();j2=j+1;t0=np.concatenate([np.stack([j,j+3,j2+3],1),np.stack([j,j2+3,j2],1)]);T.append((t0[None]+np.arange(n)[:,None,None]*(SEG+1)*3).reshape(-1,3)+b);b+=n*(SEG+1)*3
    # épis dressés du dessus et du front : partent droit du cuir chevelu, penchés vers l'avant et les côtés
    q=guides(900,g);q=q[(q[:,1]<205)&(q[:,2]<1085)];q=q[:165];n=len(q);SEG=3;d=pose(q,0.)[1];w=champ(q,d)+np.cross(d,champ(q,d))*g.normal(0,.55,n)[:,None];lo=g.uniform(74,122,n)*np.interp(q[:,2],[790,850,1085],[.9,1.05,.85]);le=g.uniform(.9,1.9,n);u=np.linspace(0,1,SEG+1)[None,:,None];ax=d*le[:,None]+w;ax/=np.linalg.norm(ax,axis=1,keepdims=True);P=q[:,None]+ax[:,None]*(lo[:,None,None]*u)+w[:,None]*(lo[:,None,None]*.22*u**2)+np.array([0,1.,0])*(lo[:,None,None]*.10*u**2)
    for s in range(3):
        of=g.normal(0,1,(n,2));bi=np.cross(d,ax);bi/=np.maximum(np.linalg.norm(bi,axis=1,keepdims=True),1e-6);nr=np.cross(ax,bi);nr*=np.sign((nr*d).sum(1,keepdims=True));X=P+(bi*of[:,:1]*5+nr*of[:,1:]*3)[:,None]*(1-.75*u);la=g.uniform(4.2,7.2,n)[:,None,None]*np.interp(u,[0,.3,.65,1],[.9,1,.6,.01]);c=np.stack([X+bi[:,None]*la*.5,X+nr[:,None]*la*.3,X-bi[:,None]*la*.5],2);ns=np.stack([np.broadcast_to((bi*.7+nr*.6)[:,None],X.shape),np.broadcast_to(nr[:,None],X.shape),np.broadcast_to((-bi*.7+nr*.6)[:,None],X.shape)],2)*.75+d[:,None,None]*.45;col=g.integers(0,8,n)
        U.append(np.stack([np.broadcast_to((col[:,None,None]+np.array([.06,.5,.94]))/8,(n,SEG+1,3)),np.broadcast_to(np.linspace(.1,.98,SEG+1)[None,:,None],(n,SEG+1,3))],-1).reshape(-1,2));V.append(c.reshape(-1,3));N.append(ns.reshape(-1,3));j=(np.arange(SEG)[:,None]*3+np.arange(2)).ravel();j2=j+1;t0=np.concatenate([np.stack([j,j+3,j2+3],1),np.stack([j,j2+3,j2],1)]);T.append((t0[None]+np.arange(n)[:,None,None]*(SEG+1)*3).reshape(-1,3)+b);b+=n*(SEG+1)*3
    # sous-couche pleine du sommet : on ne voit pas au travers des épis
    na_,ne_=48,14;az,el=np.meshgrid(np.linspace(0,2*np.pi,na_+1),np.radians(np.linspace(0,78,ne_)),indexing='ij');az,el=az.ravel(),el.ravel();d0=np.c_[np.sin(el)*np.sin(az),-np.cos(el),np.sin(el)*np.cos(az)];p0=np.array([0,250,965.])+d0*150;q0,d1=pose(p0,0.);nv_=.38*(.45+.55*ss(4,34,np.degrees(el)))*(1-ss(52,76,np.degrees(el)))*(1-.55*ss(150,235,q0[:,1]));q0,d1=pose(p0,nv_-.02)
    U.append(np.c_[(az/(2*np.pi)*8)%1.*.12+.44/8+np.floor(az/(2*np.pi)*7.99)/8,.10+.35*np.degrees(el)/78]);V.append(q0);N.append(d1);i,j=np.meshgrid(np.arange(na_),np.arange(ne_-1),indexing='ij');k=(i*ne_+j).ravel();t0=np.concatenate([np.stack([k,k+1,k+ne_+1],1),np.stack([k,k+ne_+1,k+ne_],1)]);f0=np.cross(q0[t0[:,1]]-q0[t0[:,0]],q0[t0[:,2]]-q0[t0[:,0]]);nt=(f0*d1[t0].mean(1)).sum()
    f1=np.cross(V[0][T[0][:,1]]-V[0][T[0][:,0]],V[0][T[0][:,2]]-V[0][T[0][:,0]]);n1=(f1*N[0][T[0]].mean(1)).sum();T.append((t0 if nt*n1>0 else t0[:,::-1])+b);b+=len(q0)
    V,N,T,U=[np.concatenate(a) for a in(V,N,T,U)];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);T=T[:,::-1] if (f*N[T].mean(1)).sum()<0 else T
    print('mèches',len(T),'triangles',V.min(0).round(),V.max(0).round());return V,N,T,U
