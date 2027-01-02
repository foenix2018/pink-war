from pieces import *
import sys,pickle
def raster(p,faces,T=T):
    """texels couverts : position et normale interpolées"""
    X=np.zeros((T,T,3),'f4');N=np.zeros((T,T,3),'f4');C=np.zeros((T,T),bool)
    for f in faces:
        for a in range(1,len(f)-1):
            t=[f[0],f[a],f[a+1]];u=p.U[t]*T-.5;lo=np.floor(u.min(0)-1).astype(int).clip(0,T-1);hi=np.ceil(u.max(0)+1).astype(int).clip(0,T-1)
            d=(u[1,0]-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(u[1,1]-u[0,1])
            if abs(d)<1e-9:continue
            gx,gy=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));b=((gx-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(gy-u[0,1]))/d;c=((u[1,0]-u[0,0])*(gy-u[0,1])-(gx-u[0,0])*(u[1,1]-u[0,1]))/d
            k=(b>=-.02)&(c>=-.02)&(b+c<=1.02);w=np.stack([1-b-c,b,c],-1)[k];X[gy[k],gx[k]]=w@p.P[t];N[gy[k],gx[k]]=w@p.N[t];C[gy[k],gx[k]]=1
    N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9;return X,N,C
def lit(I,x,y):
    x=np.asarray(x,'f4').ravel();y=np.asarray(y,'f4').ravel();n=len(x);k=4096;m=(-n)%k;X=np.pad(x,(0,m)).reshape(-1,k);Y=np.pad(y,(0,m)).reshape(-1,k)
    if n==0:return np.zeros((0,)+I.shape[2:],'f4')
    r=cv2.remap(I,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);return r.reshape((-1,)+I.shape[2:])[:n]
class Planche:
    def __init__(s,t,v):
        s.v=v;s.t=t;s.I=cv2.imread(t+'.png').astype('f4');m=cv2.imread(t+'-m.png',0);s.m=cv2.erode(m,np.ones((5,5),'u1')).astype('f4')/255
        # bras et main du profil : ils cachent le flanc et la hanche
        s.occ=np.zeros(m.shape,'u1');cv2.fillPoly(s.occ,[np.array([[748,215],[835,215],[832,330],[806,400],[790,440],[782,478],[775,505],[768,540],[752,558],[724,558],[698,540],[696,505],[712,462],[738,380],[750,300]],'i4')],1);s.occ=cv2.dilate(s.occ,np.ones((17,17) if t in('uni','blo') else (37,37),'u1'))>0
    def couleur(s,X,N,bras_=None,droite=False,haut=False):
        """mélange des trois vues, pondéré par l'orientation"""
        v=s.v;P=X;n=len(P);B=np.zeros(n,bool) if bras_ is None else bras_;res=np.zeros((n,3));fait=np.zeros(n,bool)
        for seuil in((.22,.04,-.06) if s.t=='blo' else (.22,.12)):
            ac=np.zeros((n,3));aw=np.zeros(n)
            for nom in('face','dos','profil'):
                x,y=getattr(v,nom)(P);d=-N[:,1] if nom=='face' else N[:,1] if nom=='dos' else np.abs(N[:,0])*(N[:,0]*P[:,0]>0)
                k=lit(s.m,x,y)>.98
                if nom=='profil':
                    k&=~(~B&s.occ[y.round().astype(int).clip(0,1023),x.round().astype(int).clip(0,1535)])
                    if haut:d=np.where(B,d,np.where(d>.8,d,0))
                    if s.t=='uni':k&=~(B&(P[:,0]<0)&(x>762)&(x<827)&(y>212)&(y<296))
                if s.t=='tee' and haut:
                    c_=lit(s.I,x,y);k&=(c_.mean(1)<182);k&=~(((c_[:,2]-c_[:,0]>7)|(y>(252 if nom!='profil' else 250)))&B&(t_bras(P)<.36))&~((c_[:,2]-c_[:,0]>16)&~B)
                if s.t=='blo' and haut:k&=~((lit(s.I,x,y).mean(1)<150)&(P[:,2]>1.44)&(np.abs(P[:,0])>.07))
                w=np.clip(d-seuil,0,1)**2.2*(1.15 if nom=='profil' else 1)*k;ac+=lit(s.I,x,y)*w[:,None];aw+=w
            g=(aw>2e-3)&~fait;res[g]=(ac/np.maximum(aw,1e-6)[:,None])[g];fait|=g
        return res,fait
def comble(C,K,cov):
    """texels sans vue : diffusion depuis les voisins"""
    M=((cov&~K)*255).astype('u1');o=C.copy();a=C*K[...,None];w=K.astype('f4')
    r=np.zeros_like(C);rw=np.zeros(K.shape,'f4')
    for s in(2,4,8,16,40,100):
        b=cv2.GaussianBlur(a,(0,0),s);q=cv2.GaussianBlur(w,(0,0),s);t=(rw==0)&(q>.02);r[t]=(b/np.maximum(q,1e-5)[...,None])[t];rw[t]=1
    g=(M>0);r[rw==0]=C[rw==0];o[g]=r[g]
    # grain : détail fin d'une zone bien vue, en mosaïque miroir
    H=C-cv2.GaussianBlur(C,(0,0),3);E=cv2.erode((K&cov).astype('u1'),np.ones((97,97),'u1'))
    if E.any():
        v=cv2.GaussianBlur((H**2).sum(2),(0,0),24);v[E==0]=1e9;y,x=np.unravel_index(np.argmin(v),v.shape);q=H[y-48:y+48,x-48:x+48];q=np.hstack([q,q[:,::-1]]);q=np.vstack([q,q[::-1]]);q=np.tile(q,(6,6,1))[:C.shape[0],:C.shape[1]];o[g]+=q[g]
    return o
def deborde(C,cov,n=12):
    C=C.copy();c=cov.astype('u1')
    for _ in range(n):
        d=cv2.dilate(c,np.ones((3,3),'u1'));b=cv2.blur(C*c[...,None],(3,3));q=cv2.blur(c.astype('f4'),(3,3));t=(d>0)&(c==0);C[t]=(b/np.maximum(q,1e-5)[...,None])[t];c=d
    return C
TIS={'uni':None}
def atlas_haut(nom,p,i,opt):
    b,v,t=i['b'],i['v'],i['t'];PL=Planche(t,v);C=np.zeros((T,T,3),'f4');cov=np.zeros((T,T),bool);K=cov.copy()
    X,N,c=raster(b,b.F);br=bras(b);bm=np.zeros((T,T),bool)
    fb=[f for f in b.F if br[f].mean()>.5];_,_,bm=raster(b,fb)
    col,ok=PL.couleur(X[c],N[c],bm[c],haut=True);C[c]=col;K[c]=ok;cov|=c
    C=comble(C,K,cov)
    # ouverture : le maillot et la peau visibles sont remplacés par le tissu voisin (rien ne dépasse au bord)
    for q in i['cols']:
        m=len(q.A)//2;fo=[f for f in q.F if max(f)<m];X,N,c=raster(q,fo);col,ok=PL.couleur(X[c],N[c],np.zeros(c.sum(),bool));CC=np.zeros_like(C);KK=np.zeros_like(K);CC[c]=col;KK[c]=ok&(np.linalg.norm(col-opt['tissu'],axis=1)<opt['tol'])&(np.abs(col[:,2]-col[:,0]-(opt['tissu'][2]-opt['tissu'][0]))<14);CC[c&~KK]=opt['tissu'];CC=comble(CC,KK,c);C[c]=CC[c];cov|=c
    for q in i['che']:
        _,_,c=raster(q,q.F);X,N,_=raster(q,q.F);x,y=v.face(X[c]);
        a,z=opt['che'](y);x=np.clip(x,a,z);C[c]=lit(cv2.GaussianBlur(PL.I,(0,0),.6),x,np.maximum(y,opt.get('ymin',170)));cov|=c
    for q in i.get('pans',[]):
        X,N,c=raster(q,q.F);col,ok=PL.couleur(X[c],N[c]);CC=np.zeros_like(C);KK=np.zeros_like(K);CC[c]=col;KK[c]=ok;CC=comble(CC,KK,c);C[c]=CC[c];cov|=c
    return C,cov
def chaussure_couleur(c,PL,service):
    X,N,k=raster(c,[f for f in c.F if c.P[f,0].mean()>=-1e-6 or True]);P=X[k];n=N[k];n=n*[np.sign(1),1,1]
    x1,y1=c.x1+P[:,1]*S_,SOL-P[:,2]*S_;fx=(417 if service else 414)+np.abs(P[:,0])*S_;ac=np.zeros((len(P),3));aw=np.zeros(len(P))
    for (x,y,w) in((x1,y1,np.clip(np.abs(n[:,0])+.35*np.clip(n[:,2],0,1)-.15,0,1)**2*1.3),(fx,y1,np.clip(-n[:,1]+.25*np.clip(n[:,2],0,1)-.3,0,1)**2),):
        y=np.minimum(y,971);y=np.maximum(y,908) if service else np.maximum(y,899);q=lit(PL.m,x,y)>.9;w=w*q;ac+=lit(PL.I,x,y)*w[:,None];aw+=w
    C=np.zeros((T,T,3),'f4');K=np.zeros((T,T),bool);C[k]=ac/np.maximum(aw,1e-6)[:,None];K[k]=aw>1e-3;return comble(C,K,k),k
def atlas_bas(service):
    p,i=pantalon(service);PL=Planche(i['t'],i['v']);b=i['b'];X,N,c=raster(b,b.F);C=np.zeros((T,T,3),'f4');K=np.zeros((T,T),bool);br=np.zeros(c.sum(),bool)
    col,ok=PL.couleur(X[c],N[c]);C[c]=col;K[c]=ok;C=comble(C,K,c);cov=c.copy();ch=chaussure(service,None);Cc,k=chaussure_couleur(ch,PL,service);C[k]=Cc[k];cov|=k
    return p,ch,C,cov
TR=lambda y:(np.interp(y,[150,160,175,190,205,225,233],[304,308,314,322,329,332.5,333]),np.interp(y,[150,160,175,190,205,225,233],[362,358,354,346,338,333.5,333]))
OPT={'uniforme':dict(tissu=np.array([58,38,32.]),tol=60,che=lambda y:(a:=TR(np.clip(y,150,212)))),'blouse':dict(tissu=np.array([218,214,212.]),tol=75,che=lambda y:(np.interp(np.clip(y,150,200),[150,165,185,200],[308,314,322,329]),np.interp(np.clip(y,150,200),[150,165,185,200],[357,354,346,339]))),
 'sweat':dict(tissu=np.array([68,64,62.]),tol=50,che=lambda y:(np.interp(y,[165,190,215,240,300,400,463],[297,303,309,314,314,311,308]),np.interp(y,[165,190,215,240,300,400,463],[362,356,351,347,347,360,364]))),'tee':dict(tissu=np.array([150,148,146.]),tol=60,che=None)}
if __name__=='__main__':
    import sys
    R={}
    for f in(uniforme,blouse,sweat,tee):
        p,i=f();C,cov=atlas_haut(f.__name__,p,i,OPT[f.__name__]);C=deborde(C,cov);cv2.imwrite(f'at-{f.__name__}.png',C.clip(0,255));R[f.__name__]=p
    p,i=pantalon(True,True);R['bas-blouse']=p
    for s,n in((1,'bas-service'),(0,'bas-civil')):
        p,ch,C,cov=atlas_bas(s);cv2.imwrite(f'at-{n}.png',deborde(C,cov).clip(0,255));R[n]=p;R['chaussure-'+n[4:]]=ch
    pickle.dump({k:(p.A,p.F,getattr(p,'L',0)) for k,p in R.items()},open('pieces.pkl','wb'))
