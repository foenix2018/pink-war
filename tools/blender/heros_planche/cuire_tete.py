# atlas « peau + cheveux » 2048 : tête (dépliage d'origine, visage agrandi), cou, gorge, queue-de-cheval, mains
import sys,cv2,numpy as np,importlib
sys.path.insert(0,'.');sys.path.insert(0,'../lylu_visage')
from vol import *;from isl import islands
from scipy.interpolate import PchipInterpolator
nom=sys.argv[1];H=importlib.import_module(nom+'_tete');D=np.load(nom+'-tete.npz');Z=2048
x,t,uv=D['Skin|x'],D['Skin|t'],D['Skin|uv'].astype(float);t0_=t
if 'garde' in D.files:t=t[D['garde']]
N=np.zeros_like(x);n=np.cross(x[t[:,1]]-x[t[:,0]],x[t[:,2]]-x[t[:,0]])
_,iv=np.unique(x.round(2),axis=0,return_inverse=True);S=np.zeros((iv.max()+1,3))
for k in range(3):np.add.at(S,iv[t[:,k]],n)
N=S[iv];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
if (N*(x-[0,350,960])).sum(1).mean()<0:N=-N;t=t[:,::-1]
g=islands(uv,t0_);nu=np.zeros_like(uv);ids=sorted(np.unique(g),key=lambda i:-(g==i).sum())
def place(m,x0,y0,w,h):
    a,b=uv[m].min(0),uv[m].max(0);nu[m]=(uv[m]-a)/np.maximum(b-a,1e-6)*[w,h]+[x0,y0]
def etire(m,x0,y0,w,h,fx,fy):
    a,b=uv[m].min(0),uv[m].max(0);q=(uv[m]-a)/(b-a);q[:,0]=PchipInterpolator(*fx)(q[:,0]);q[:,1]=PchipInterpolator(*fy)(q[:,1]);nu[m]=q*[w,h]+[x0,y0]
etire(g==ids[0],10,10,H.LARG,2028,*H.ETIRE);place(g==ids[1],H.LARG+40,10,2028-H.LARG-40,400)
k_=0
for i in ids[2:]:place(g==i,H.LARG+40+k_*70,424,60,90);k_+=1
_,wi=np.unique(x.round(3),axis=0,return_inverse=True);wi=wi.ravel();nw=wi.max()+1;tw=wi[t];ar=np.unique(np.sort(np.concatenate([tw[:,[0,1]],tw[:,[1,2]],tw[:,[2,0]]]),1),axis=0);dg=np.maximum(np.bincount(ar.ravel(),minlength=nw),1)[:,None];Ns=np.zeros((nw,3));Ns[wi]=N
for _ in range(40):
    s_=np.zeros_like(Ns);np.add.at(s_,ar[:,0],Ns[ar[:,1]]);np.add.at(s_,ar[:,1],Ns[ar[:,0]]);Ns=.5*Ns+.5*s_/dg
# ombrage du visage adouci (lumière diffusée par la peau) ; nez et lèvres gardent plus de relief
from vol import ss
xa=np.abs(x[:,0]);md_=(1-ss(925,960,x[:,2]))*ss(262,290,x[:,1])*(1-ss(535,560,x[:,1]))*.72;nz_=(1-ss(26,40,xa))*ss(360,380,x[:,1])*(1-ss(425,440,x[:,1]));lv_=np.exp(-(xa/50)**4-((x[:,1]-468)/20)**4);md_=md_*(1-.45*nz_)*(1-.4*lv_);Ns=Ns[wi];Ns/=np.maximum(np.linalg.norm(Ns,axis=1,keepdims=True),1e-9);N=N*(1-md_[:,None])+Ns*md_[:,None];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
nq=np.zeros(len(t),bool) if 'garde' in D.files else (x[t][:,:,1].min(1)>547)&(x[t][:,:,2].max(1)>965);print('nuque retirée',nq.sum());t=t[~nq];P=[('Peau',x,N,t,nu/Z)]
# gorge : prolonge le cou sous le t-shirt
def nappe(fn,nu_,nv,box):
    a,b=np.meshgrid(np.linspace(0,1,nu_),np.linspace(0,1,nv),indexing='ij');v=fn(a.ravel(),b.ravel());i=(np.arange(nu_-1)[:,None]*nv+np.arange(nv-1)).ravel();T=np.concatenate([np.stack([i,i+nv,i+nv+1],1),np.stack([i,i+nv+1,i+1],1)])
    n=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]);N=np.zeros_like(v);[np.add.at(N,T[:,k],n) for k in range(3)];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);return v,N,T,np.stack([(box[0]+a.ravel()*box[2])/Z,(box[1]+b.ravel()*box[3])/Z],1)
X0=H.LARG+40;W=2028-X0;v,n_,T,u=nappe(H.gorge,*((97,19) if nom=='lylu' else (26,12)),(X0,530,W,170));
if ((n_[:,::2]*(v-v.mean(0))[:,::2]).sum(1).mean()<0 if nom=='lylu' else n_[:,2].mean()>0):n_=-n_;T=T[:,::-1]
if hasattr(H,'normales_cou'):
    n_=H.normales_cou(v);nc=H.normales_cou(x);w_=np.maximum(ss(530,543,x[:,1]),H.raccord_cou(x) if hasattr(H,'raccord_cou') else 0)[:,None];N_=N*(1-w_)+nc*w_;N_/=np.maximum(np.linalg.norm(N_,axis=1,keepdims=True),1e-9);P[0]=(P[0][0],x,N_,P[0][3],P[0][4])
if nom=='lylu':   # ombrage continu de part et d'autre de l'arête
    from scipy.spatial import cKDTree
    Tb=T[(T%19>0).all(1)];n2=np.cross(v[Tb[:,1]]-v[Tb[:,0]],v[Tb[:,2]]-v[Tb[:,0]]);n3=np.zeros_like(v);[np.add.at(n3,Tb[:,k],n2) for k in range(3)];n3[::19]=n3[1::19];n3/=np.maximum(np.linalg.norm(n3,axis=1,keepdims=True),1e-9);n_=n3*np.sign((n3*n_).sum(1).mean())
    iu=np.unique(P[0][3]);d_,k_=cKDTree(x[iu]).query(v);w_=(1-ss(0,9,d_))[:,None];n_[0:19]=n_[-19:]=(n_[0:19]+n_[-19:])/2;xb,nb=v[1::19],n_[2::19].copy();db,kb=cKDTree(xb).query(x[iu]);mi=P[0][2][iu]*.62+nb[kb]*.38;mi/=np.linalg.norm(mi,axis=1,keepdims=True);wb=(1-ss(0,7,db))[:,None];P[0][2][iu]=P[0][2][iu]*(1-wb)+mi*wb;P[0][2][iu]/=np.linalg.norm(P[0][2][iu],axis=1,keepdims=True);n_=n_*(1-w_)+P[0][2][iu[k_]]*w_;n_/=np.linalg.norm(n_,axis=1,keepdims=True)
P.append(('Peau',v,n_,T,u))
for i,(v,n_,T,u) in enumerate(H.fond_oreille(D)):P.append(('Peau',v,n_,T,(u*[60,60]+[X0+380+i*70,440])/Z))
if 'Coins|x' in D.files:
    v=D['Coins|x'];T=D['Coins|t'];nv=len(v)//4
    for i in range(4):
        w=v[i*nv:(i+1)*nv];q=T[(T//nv==i).all(1)]-i*nv;q=q if np.cross(w[q[:,1]]-w[q[:,0]],w[q[:,2]]-w[q[:,0]])[:,2].mean()<0 else q[:,::-1];l_=w.min(0);P.append(('Coin',w,np.tile([0,0,-1.],(nv,1)),q,((w[:,:2]-l_[:2])/np.ptp(w[:,:2],axis=0)*[60,60]+[X0+530+(i%4)*68,440])/Z))
if hasattr(H,'cheveux'):
    for m,v,n_,T,u in H.cheveux((X0,1010,W,1028)):P.append((m,v,n_,T,u))
A=np.zeros((Z,Z,6),'f');M=np.full((Z,Z),-1,np.int16)
for ip,(m,v,n_,T,u) in enumerate(P):
    if m=='Meches':continue
    q_=u[T]*Z-.5;at=np.concatenate([v[T],n_[T]],2)
    for q,a in zip(q_,at):
        x0,y0=np.maximum(np.floor(q.min(0)-1).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)+1).astype(int),Z-1);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));o,b,c=q;d=(b[0]-o[0])*(c[1]-o[1])-(c[0]-o[0])*(b[1]-o[1])
        if abs(d)<1e-6:continue
        w1=((X-o[0])*(c[1]-o[1])-(c[0]-o[0])*(Y-o[1]))/d;w2=((b[0]-o[0])*(Y-o[1])-(X-o[0])*(b[1]-o[1]))/d;w0=1-w1-w2;k=(w0>=-.02)&(w1>=-.02)&(w2>=-.02)
        A[Y[k],X[k]]=w0[k][:,None]*a[0]+w1[k][:,None]*a[1]+w2[k][:,None]*a[2];M[Y[k],X[k]]=ip
lin=lambda x:(np.clip(x,0,255)/255)**2.2;enc=lambda x:np.clip(x,0,1)**(1/2.2)*255
def sm(I,u,v):return np.concatenate([cv2.remap(I,u[i:i+32000][None].astype('f'),v[i:i+32000][None].astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[0] for i in range(0,len(u),32000)])
V=H.vues();out=np.zeros((Z,Z,3),'f');rug=np.full((Z,Z),.55,'f')
for ip,(m,*_) in enumerate(P):
    ys,xs=np.where(M==ip)
    if not len(ys):continue
    p=A[ys,xs,:3];nn=A[ys,xs,3:];nn=nn/np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6);c,r=H.couleur(m,p,nn,V,lambda I,u,v:lin(sm(I,u,v)));out[ys,xs]=c;rug[ys,xs]=r
LT=__import__('tresse').L
H.queue(out,rug,M,(X0,1010,W,1028),LT[-1],Z) if hasattr(H,'queue') else None
H.mains(out,rug,M,nom,(X0,720,W,280)) if hasattr(H,'mains') else None
K=M>=0
def deborde(I):
    i=cv2.distanceTransformWithLabels((~K).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1];yy,xx=np.where(K);l=np.zeros(i.max()+1,int);l[i[yy,xx]]=np.arange(len(yy));return I[yy[l[i]],xx[l[i]]]
img=deborde(enc(out).astype('f'));cv2.imwrite(nom+'-peau.png',img);cv2.imwrite(nom+'-peaurug.png',deborde(np.dstack([rug*0,rug*255,rug*0+255]).astype('f')))
G=cv2.cvtColor(np.clip(img,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype('f');chev=(rug<.5)&K if not hasattr(H,'CHEV') else K
h=np.clip(cv2.GaussianBlur(G,(0,0),1.1)-cv2.GaussianBlur(G,(0,0),6),-16,16)*np.where(rug<.47,.05,.028);h=np.where(K,h,0).astype('f');dx=cv2.Sobel(h,cv2.CV_32F,1,0)/8*1.;dy=cv2.Sobel(h,cv2.CV_32F,0,1)/8
q=np.dstack([np.ones_like(h),dy,-dx]);q/=np.linalg.norm(q,axis=-1,keepdims=True);cv2.imwrite(nom+'-peaurel.png',deborde(((q*.5+.5)*255).astype('f')))
O={}
for i,(m,v,n_,T,u) in enumerate(P):O[f'{i}|{m}|v'],O[f'{i}|{m}|n'],O[f'{i}|{m}|t'],O[f'{i}|{m}|uv']=v,n_,T,u
np.savez(nom+'-tetefin.npz',**O);print('atlas tête',{m:len(T) for m,_,_,T,_ in P})
