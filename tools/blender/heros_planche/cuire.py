# étape 4 : couleur (planche projetée), relief des plis, rugosité -> <h>-tenue.png, <h>-relief.png, <h>-rug.png
import sys,time,cv2,numpy as np,importlib
from vol import ss
nom=sys.argv[1];H=importlib.import_module(nom);R=np.load(nom+'-red.npz');U=np.load(nom+'-uv.npz');Z=2048
A=np.zeros((Z,Z,6),'f');P=np.full((Z,Z),-1,np.int8);t0=time.time();noms=list(H.FIN)
for ip,p in enumerate(noms):
    v,t,n,uv=R[p+'_v'],R[p+'_t'],R[p+'_n'],U[p+'_uv']*Z-.5;at=np.concatenate([v[t],n[t]],2)
    for q,a in zip(uv,at):
        x0,y0=np.maximum(np.floor(q.min(0)-1).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)+1).astype(int),Z-1);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));u,b,c=q
        d=(b[0]-u[0])*(c[1]-u[1])-(c[0]-u[0])*(b[1]-u[1])
        if abs(d)<1e-6:continue
        w1=((X-u[0])*(c[1]-u[1])-(c[0]-u[0])*(Y-u[1]))/d;w2=((b[0]-u[0])*(Y-u[1])-(X-u[0])*(b[1]-u[1]))/d;w0=1-w1-w2;k=(w0>=-.02)&(w1>=-.02)&(w2>=-.02)
        A[Y[k],X[k]]=w0[k][:,None]*a[0]+w1[k][:,None]*a[1]+w2[k][:,None]*a[2];P[Y[k],X[k]]=ip
print('trame',round(time.time()-t0,1),'occupation',round((P>=0).mean(),2))
lin=lambda x:(np.clip(x,0,255)/255)**2.2;enc=lambda x:np.clip(x,0,1)**(1/2.2)*255
V=H.vues();out=np.zeros((Z,Z,3),'f');rug=np.zeros((Z,Z),'f');met=np.zeros((Z,Z),'f')
sm=lambda I,u,v:cv2.remap(I,u.astype('f'),v.astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
for ip,p in enumerate(noms):
    ys,xs=np.where(P==ip);x,y,z=A[ys,xs,:3].T;N=A[ys,xs,3:];N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
    F,S,B=V[p];def_=lambda I,u,v:sm(I,u[None],v[None])[0] if len(u)<32000 else np.concatenate([sm(I,u[i:i+32000][None],v[i:i+32000][None])[0] for i in range(0,len(u),32000)])
    f=def_(F,H.CX+x,y);b=def_(B,H.CXB-x,y);s=def_(S,z,y);e=5
    wf=np.maximum(-N[:,2],0)**e*H.BIAIS.get(p,1);wb=np.maximum(N[:,2],0)**e;ws=np.minimum(np.abs(N[:,0])+.8*np.abs(N[:,1]),1)**e+1e-4
    if hasattr(H,'poids_vue'):wf,ws,wb=H.poids_vue(p,x,y,z,N,wf,ws,wb)
    c=(lin(f)*wf[:,None]+lin(s)*ws[:,None]+lin(b)*wb[:,None])/(wf+ws+wb)[:,None]
    c,r,m=H.peint(p,x,y,z,N,c);out[ys,xs]=c;rug[ys,xs]=r;met[ys,xs]=m
M=P>=0
# grain de tissu
rng=np.random.default_rng(5);g=cv2.GaussianBlur(rng.normal(size=(Z,Z)).astype('f'),(0,0),.8);g/=g.std();out*=(1+.035*g*(P!=noms.index('chaussure')))[...,None]
def deborde(I):
    i=cv2.distanceTransformWithLabels((~M).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1];yy,xx=np.where(M);l=np.zeros(i.max()+1,int);l[i[yy,xx]]=np.arange(len(yy));return I[yy[l[i]],xx[l[i]]]
img=deborde(enc(out).astype('f'));cv2.imwrite(nom+'-tenue.png',img)
# relief : luminance locale (éclairage doux venant du haut) -> pente, sans les liserés
L=np.log(np.maximum(cv2.cvtColor(np.clip(img,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype('f'),6));pk=(img[...,2]-img[...,1])>45;L=np.where(pk,cv2.GaussianBlur(np.where(pk,0,L),(0,0),12)/np.maximum(cv2.GaussianBlur((~pk).astype('f'),(0,0),12),.05),L)
b1=cv2.GaussianBlur(L,(0,0),1.6);hp=np.clip(b1-cv2.GaussianBlur(L,(0,0),26),-.35,.35);fin_=np.clip(L-b1,-.2,.2)
h=hp*5.5+fin_*1.2+.10*g;h=np.where(M,h,0)
dx=cv2.Sobel(h,cv2.CV_32F,1,0)/8;dy=cv2.Sobel(h,cv2.CV_32F,0,1)/8
n=np.dstack([np.ones_like(h),(dy+hp*.55),-dx]);n[...,1]=(dy+hp*.55);n[...,2]=-dx;n/=np.linalg.norm(n,axis=-1,keepdims=True);nn=deborde(((n*.5+.5)*255).astype('f'));cv2.imwrite(nom+'-relief.png',nn)
cv2.imwrite(nom+'-rug.png',deborde(np.dstack([met*255,rug*255,np.full_like(rug,255)]).astype('f')))   # B métal, G rugosité, R occlusion
print('cuisson',round(time.time()-t0,1))
