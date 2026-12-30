# œil de la planche projeté sur le globe : iris, blanc ombré, reflet
import sys,cv2,numpy as np,importlib
sys.path.insert(0,'.');from scipy.ndimage import distance_transform_edt as DT
from vol import ss
nom=sys.argv[1];H=importlib.import_module(nom+'_tete');D=np.load(nom+'-tete.npz');x,t,uv=D['Eyes|x'],D['Eyes|t'],D['Eyes|uv'];Z=1024;I=cv2.imread('gt.png').astype('f');p=np.load('gf.npy')[:,:2];K=4;oy,ox=290,190;I=cv2.resize(I[oy:420,ox:480],None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC);Pt=lambda q:(np.asarray(q,float)-[ox,oy])*K+(K-1)/2
A=np.zeros((Z,Z,3),'f');M=np.zeros((Z,Z),bool)
for T in t:
    q=uv[T]*Z-.5;a=x[T];x0,y0=np.maximum(np.floor(q.min(0)-1).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)+1).astype(int),Z-1);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));o,b,c=q;d=(b[0]-o[0])*(c[1]-o[1])-(c[0]-o[0])*(b[1]-o[1])
    if abs(d)<1e-6:continue
    w1=((X-o[0])*(c[1]-o[1])-(c[0]-o[0])*(Y-o[1]))/d;w2=((b[0]-o[0])*(Y-o[1])-(X-o[0])*(b[1]-o[1]))/d;k=(w1>=-.02)&(w2>=-.02)&(w1+w2<=1.02);A[Y[k],X[k]]=(1-w1-w2)[k][:,None]*a[0]+w1[k][:,None]*a[1]+w2[k][:,None]*a[2];M[Y[k],X[k]]=1
out=np.full((Z,Z,3),200.,'f')
if hasattr(H,'GLOBE'):
    from scipy.interpolate import PchipInterpolator as PI
    hx,hy=np.array(H.OEIL_HAUT).T;bx,by=np.array(H.OEIL_BAS).T;fh,fb=PI(hx,hy),PI(bx,by);xi,yi,Ri=H.GLOBE;g=np.random.default_rng(7);k=M;ax=np.abs(A[k][:,0]);y=A[k][:,1];z=A[k][:,2];dx,dy=ax-xi,y-yi;r=np.hypot(dx,dy);th=np.arctan2(dy,dx)
    a=np.clip(ax,hx[0],hx[-1]);dh=y-fh(a);dbas=fb(a)-y
    bl=np.array([172,177,186.])*np.ones((len(ax),3));bl*=(1-.16*ss(13,24,r))[:,None];co=(1-ss(1.5,6.5,ax-hx[0]))[:,None];bl=bl*(1-co)+np.array([128,132,178.])*co
    n=720;f1=np.interp(th,np.linspace(-np.pi,np.pi,n),np.convolve(np.r_[(q:=g.normal(size=n)),q[:8]],np.ones(4)/4,'same')[:n]);f2=np.interp(th*1.0,np.linspace(-np.pi,np.pi,n),np.convolve(np.r_[(q:=g.normal(size=n)),q[:20]],np.ones(14)/14,'same')[:n]);q=r/Ri
    br=np.array(H.IRIS,float)*(1.25+.42*f1*ss(.35,.6,q)+.8*f2)[:,None];br=br*(1+.45*np.exp(-((q-.55)/.16)**2))[:,None];br*=(1-.72*ss(.80,1.,q))[:,None];pu=(1-ss(.36,.43,q))[:,None];br=np.clip(br,4,150)*(1-pu)+np.array([7,7,8.])*pu
    w=(1-ss(.96,1.07,q))[:,None];c=bl*(1-w)+br*w;om=.50+.50*ss(-1.,7.5,dh);om*=.82+.18*ss(-1,3.5,dbas);c*=np.where(z>H.OZ+H.OR*.9,.7,om)[:,None];out[k]=c
G=[[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246],[263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]]
for ids,ir in(() if hasattr(H,'GLOBE') else ((G[0],468),(G[1],473))):
    s=np.sign(p[ir][0]-H.AXF);c0=Pt(p[ir]);ct=np.array(H.OEIL_HAUT+H.OEIL_BAS[::-1],float)*[s,1]+[H.AXF,0];m=np.zeros(I.shape[:2],np.uint8);cv2.fillPoly(m,[Pt(ct).astype(np.int32)],1);m=cv2.erode(m,np.ones((3,3),np.uint8),iterations=9)>0
    Y,X=np.mgrid[:I.shape[0],:I.shape[1]];r=np.hypot(X-c0[0],Y-c0[1]);R=11.8*K
    # hors de l'ouverture : iris complété par symétrie centrale, blanc prolongé
    J=I.copy();yb,xb=np.where((~m)&(r<34*K));blanc=m&(r>R+2.5*K)&(I.min(-1)>120);d,(ia,ib)=DT(~blanc,return_indices=True);J[yb,xb]=I[ia[yb,xb],ib[yb,xb]];k_=r<R+K;ey=Y-c0[1];ex=X-c0[0];ang=np.arcsin(np.clip(ey/np.maximum(r,1e-3),-1,1));lo=-np.arcsin(np.clip(5.4*K/np.maximum(r,1e-3),0,1));hi=np.arcsin(np.clip(8.6*K/np.maximum(r,1e-3),0,1));L_=hi-lo;q_=np.mod(ang-lo,2*L_);a2=lo+np.where(q_>L_,2*L_-q_,q_)   # iris : l'angle est replié dans la partie visible
    J2=cv2.remap(I,(c0[0]+np.sign(ex+1e-6)*r*np.cos(a2)).astype('f'),(c0[1]+r*np.sin(a2)).astype('f'),cv2.INTER_CUBIC);J[k_]=J2[k_]
    J=np.where(((r<R+K)&(cv2.GaussianBlur((~m).astype('f'),(0,0),1.2*K)>.12))[...,None],cv2.GaussianBlur(J,(0,0),.7*K),J)
    l=cv2.GaussianBlur(J,(0,0),1.6*K);f=(~m)[...,None];J=np.where(f&(r>R+K)[...,None],l,J);bd=DT(~m);pr=(np.clip(1-(bd-6*K)/(4*K),0,1)*np.clip((Y-c0[1]+3*K)/(6*K),0,1)*(r>R+1.5*K))[...,None];J=J*(1-pr)+I*pr
    if hasattr(H,'IRIS'):
        # iris brun : dégradé radial, anneau sombre, reflets gardés
        g_=J.mean(-1,keepdims=True)/255;q_=np.clip(r/R,0,1.2)[...,None];br=np.array(H.IRIS,float)*(.55+1.5*g_)*(1-.45*np.clip((q_-.72)/.28,0,1));refl=np.clip((g_-.68)/.2,0,1);br=br*(1-refl)+J*refl;w_=np.clip((1.04-r/R)/.10,0,1)[...,None];J=J*(1-w_)+br*w_
    k=M&(np.sign(A[...,0])==s);xx,yy=Pt(np.c_[H.AXF+A[k][:,0],A[k][:,1]]).T;dx=np.hypot(xx-c0[0],yy-c0[1])
    v=cv2.remap(J.astype('f'),xx[None].astype('f'),yy[None].astype('f'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)[0] if len(xx)<32000 else np.concatenate([cv2.remap(J.astype('f'),xx[i:i+32000][None].astype('f'),yy[i:i+32000][None].astype('f'),cv2.INTER_CUBIC)[0] for i in range(0,len(xx),32000)])
    b_=np.median(I[blanc],0);w=ss(21*K,27*K,dx)[:,None];w=np.maximum(w,(A[k][:,2]>H.OZ+H.OR*.9)[:,None]);out[k]=v*(1-w)+b_*w;print('blanc',b_.round())
i=cv2.distanceTransformWithLabels((~M).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1];yy,xx=np.where(M);l=np.zeros(i.max()+1,int);l[i[yy,xx]]=np.arange(len(yy));out=out[yy[l[i]],xx[l[i]]];cv2.imwrite(nom+'-yeux.png',np.clip(out,0,255).astype(np.uint8))
c=np.zeros((8,8,4),np.uint8);c[:]=[26,31,46,255];cv2.imwrite(nom+'-cils.png',c)
