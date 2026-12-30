# ouverture de l'œil recalée sur la planche + cils modélisés. Entrée <nom>-tete0.npz, sortie <nom>-tete.npz
import sys,numpy as np,importlib
sys.path.insert(0,'.');from vol import ss
from scipy.interpolate import PchipInterpolator as PI
from scipy.spatial import cKDTree
nom=sys.argv[1];H=importlib.import_module(nom+'_tete');D=dict(np.load(nom+'-tete0.npz',allow_pickle=True));X=D['Skin|x'];T=D['Skin|t'];E=D['Eyes|x']
HAUT=np.array(H.OEIL_HAUT,float);BAS=np.array(H.OEIL_BAS,float)
fh=PI(HAUT[:,0],HAUT[:,1]);fb=PI(BAS[:,0],BAS[:,1]);xs=np.linspace(HAUT[0,0],HAUT[-1,0],160);cont=np.r_[np.c_[xs,fh(xs)],np.c_[xs,fb(xs)][::-1]];C=cont.mean(0)
TH=np.linspace(-np.pi,np.pi,181)
def rayon(poly):
    a=np.arctan2(poly[:,1]-C[1],poly[:,0]-C[0]);r=np.hypot(*(poly-C).T);o=np.argsort(a);return np.interp(TH,a[o],r[o],period=2*np.pi)
rs=rayon(cont)
def sphere(e):
    A=np.c_[2*e,np.ones(len(e))];s=np.linalg.lstsq(A,(e**2).sum(1),rcond=None)[0];return s[:3],np.sqrt(s[3]+(s[:3]**2).sum())
def ouverture(X,c,R):
    st=.25;gx=np.arange(20,96,st);gy=np.arange(328,376,st);Z=np.full((len(gy),len(gx)),1e9);v=X[T];k=(v[:,:,0].max(1)>20)&(v[:,:,0].min(1)<96)&(v[:,:,1].max(1)>328)&(v[:,:,1].min(1)<376)&(v[:,:,2].min(1)<900)
    for o,b,d in v[k]:
        n=(b[0]-o[0])*(d[1]-o[1])-(d[0]-o[0])*(b[1]-o[1])
        if abs(n)<1e-9:continue
        i0,i1=np.searchsorted(gx,[min(o[0],b[0],d[0]),max(o[0],b[0],d[0])]);j0,j1=np.searchsorted(gy,[min(o[1],b[1],d[1]),max(o[1],b[1],d[1])])
        if i0==i1 or j0==j1:continue
        x_,y_=np.meshgrid(gx[i0:i1],gy[j0:j1]);w1=((x_-o[0])*(d[1]-o[1])-(d[0]-o[0])*(y_-o[1]))/n;w2=((b[0]-o[0])*(y_-o[1])-(x_-o[0])*(b[1]-o[1]))/n;m=(w1>=0)&(w2>=0)&(w1+w2<=1);z=o[2]+w1*(b[2]-o[2])+w2*(d[2]-o[2]);q=Z[j0:j1,i0:i1];q[m]=np.minimum(q[m],z[m])
    gX,gY=np.meshgrid(gx,gy);ro2=(gX-c[0])**2+(gY-c[1])**2;zs=c[2]-np.sqrt(np.maximum(R**2-ro2,0));vide=Z>zs+np.where(ro2<R*R,0,2)
    r=np.zeros(len(TH));rr=np.arange(0,45,.25)
    for i,a in enumerate(TH):
        jx=np.clip(((C[0]+rr*np.cos(a)-20)/st).round().astype(int),0,len(gx)-1);jy=np.clip(((C[1]+rr*np.sin(a)-328)/st).round().astype(int),0,len(gy)-1);m=~vide[jy,jx];m[:8]=False;r[i]=rr[np.argmax(m)] if m.any() else 30
    return r,Z
_,W_=np.unique(X.round(3),axis=0,return_inverse=True);W_=W_.ravel();TW=W_[T];nw=W_.max()+1
ar=np.unique(np.sort(np.concatenate([TW[:,[0,1]],TW[:,[1,2]],TW[:,[2,0]]]),1),axis=0);deg=np.bincount(ar.ravel(),minlength=nw)[:,None]
def lisse(X,n=14):
    U=np.zeros((nw,3));U[W_]=X;a=np.abs(U[:,0])
    d1=np.hypot((a-29.),(U[:,1]-358.6)*1.1);d2=np.hypot(a-83.5,U[:,1]-350);w=(np.maximum(1-ss(6,12,d1),.8*(1-ss(4,8,d2)))*(U[:,2]<900))[:,None]
    for _ in range(n):
        s_=np.zeros_like(U);np.add.at(s_,ar[:,0],U[ar[:,1]]);np.add.at(s_,ar[:,1],U[ar[:,0]]);U+=(s_/np.maximum(deg,1)-U)*w*.6
    return U[W_]
c,R=sphere(E[E[:,0]>0]);print('globe',c.round(1),R.round(1),'centre ouverture',C.round(1))
for it in range(5):
    rm,ZB=ouverture(X,c,R);k=np.exp(-.5*(np.arange(-3,4)/1.3)**2);k/=k.sum();rl=np.convolve(np.r_[rm[-4:-1],rm,rm[1:4]],k,'valid');print('passe',it,'écart bord moyen',np.abs(rm-rs).mean().round(2),'max',np.abs(rm-rs).max().round(1))
    if it==4:break
    if it in(1,2):X=lisse(X,14 if it==1 else 4)
    for sg in(1,-1):
        p=X*[sg,1,1];d=p[:,:2]-C;r=np.hypot(*d.T);a=np.arctan2(d[:,1],d[:,0]);m=(r<62)&(p[:,2]<905);RM=np.interp(a,TH,rl);RS=np.interp(a,TH,rs);port=np.where(d[:,1]<0,17,24)+10*np.abs(np.cos(a));r2=np.where(r<=RM,r*RS/np.maximum(RM,1),r+(RS-RM)*(1-ss(0,1,(r-RM)/port)));q=p.copy();q[:,:2]=C+d*(r2/np.maximum(r,1e-6))[:,None]
        # la paupière reste posée sur le globe
        v0=np.linalg.norm(p-c,axis=1);ro=np.hypot(q[:,0]-c[0],q[:,1]-c[1]);w=(1-ss(R+4,R+13,v0))*(ro<v0*.93)*(p[:,2]<c[2]);zn=c[2]-np.sqrt(np.maximum(v0**2-ro**2,0));q[:,2]+=(zn-q[:,2])*w;X[m]=(q*[sg,1,1])[m]
# dernier millimètre : bord de paupière à épaisseur constante contre le globe
U=np.zeros((nw,3));U[W_]=X   # mâchoire et joue : petites marches effacées
wj=(ss(62,80,np.abs(U[:,0]))*ss(385,408,U[:,1])*(1-ss(530,560,U[:,1]))*ss(800,830,U[:,2])*(1-ss(975,995,U[:,2])))[:,None]
lib=~((np.abs(U[:,0])>96)&(U[:,1]<405)&(U[:,2]>935));wj=wj*lib[:,None]
for k_ in range(24):
    s_=np.zeros_like(U);np.add.at(s_,ar[:,0],U[ar[:,1]]);np.add.at(s_,ar[:,1],U[ar[:,0]]);U+=(s_/np.maximum(deg,1)-U)*wj*(.5 if k_<12 else .55 if k_%2==0 else -.5)
def passe(w,n,taubin):
    global U
    for k_ in range(n):
        s_=np.zeros_like(U);np.add.at(s_,ar[:,0],U[ar[:,1]]);np.add.at(s_,ar[:,1],U[ar[:,0]]);U=U+(s_/np.maximum(deg,1)-U)*w[:,None]*((.6 if k_%2==0 else -.62) if taubin else .5)
ax_=np.abs(U[:,0]);hl=H.HL(np.clip(U[:,2],700,1200))-U[:,1]
passe(ss(2,22,hl),60,True);passe(ss(8,30,hl),5,False)          # crâne : arrondi continu
passe(ss(26,34,ax_)*(1-ss(86,98,ax_))*ss(362.5,368,U[:,1])*(1-ss(392,408,U[:,1]))*(U[:,2]<880),14,False)   # poche sous l'œil
passe(ss(92,99,ax_)*ss(905,925,U[:,2])*(1-ss(950,957,U[:,2]))*ss(312,322,U[:,1])*(1-ss(405,416,U[:,1])),10,False)   # devant l'oreille
if nom=='lylu':
    NB0=len(np.unique(D['src']))
    # commissures, dessous du menton et cou : plis effacés ; dents en retrait (bouche fermée)
    passe(ss(14,6,np.hypot(ax_-52,(U[:,1]-474)*.8))*(U[:,2]<880),18,False)
    U[:,1]+=3.4*np.exp(-(U[:,0]/25)**4)*np.exp(-((U[:,1]-466)/9)**2)*(U[:,2]<850)-2.2*np.exp(-((ax_-45)/9)**2)*np.exp(-((U[:,1]-472)/10)**2)*(U[:,2]<870)
    # ligne médiane ramenée exactement sur le contour de profil de la planche (front, nez, lèvres, menton)
    for tour in range(3):
        ry=np.arange(212,520,2.5);zm=np.array([U[(np.abs(U[:,0])<4.5)&(np.abs(U[:,1]-y)<3.2)&(U[:,2]<905),2].min(initial=1e3) for y in ry]);dz=np.array([H.profil(y) for y in ry])-zm;dz=np.where(np.abs(dz)>30,0,dz);dz=np.convolve(np.pad(dz,2,'edge'),[.1,.2,.4,.2,.1],'valid');print('médiane',dz.round(1)[::6])
        la=np.interp(U[:,1],[212,262,325,350,372,428,440,455,480,500,522],[95,95,46,15,16,20,24,36,44,44,48]);U[:,2]+=np.interp(U[:,1],ry,dz,left=0,right=0)*np.exp(-np.abs(U[:,0]/la)**2.6)*(1-ss(40,75,U[:,2]-np.interp(U[:,1],ry,zm)))
    U=H.oreille2(U,W_,int((D['src'][:len(np.unique(D['src']))]==np.unique(D['src'])).sum()) if 0 else NB0,D['src'],ar);dO=np.hypot((U[:,2]-991)/50,(U[:,1]-368)/68);passe(ss(1.15,1.4,dO)*(1-ss(2.2,2.8,dO))*ss(80,100,ax_),16,False);tw_=W_[D['Skin|t']];U,D['garde']=H.COU_().pose(U,tw_,(dO<1.12)&(U[:,1]<452))
    for q in('Teeth','Tongue'):D[q+'|x']=D[q+'|x']+[0,0,22.]
X=U[W_];D['Skin|x']=X;arbre=None
g=np.random.default_rng(7);P=[];Q=[];S_=[];b=0;arbre=cKDTree(X);SEG=5
def zpeau(x,y):return float(ZB[int(np.clip((y-328)/.25,0,ZB.shape[0]-1)),int(np.clip((x-20)/.25,0,ZB.shape[1]-1))])
def racine(x,y,haut):
    y2=y-1.0 if haut else y+1.1;z=min(zpeau(x,y2),zpeau(x,y2-.5 if haut else y2+.5));z=z if z<1e6 else c[2]-R-1;return np.array([x,y2,z+.15])
# coins de l'œil : caroncule et conjonctive, du globe jusqu'au bord de la paupière
CO=[]
for xa,xc in((41.,30.9),(74.5,81.6)):
    a=np.linspace(0,1,9);b_=np.linspace(-.06,1.06,7);G=[]
    zc=min(zpeau(xc+(-1.5 if xc<50 else 1.5),358.6 if xc<50 else 350),c[2]-6)+1.4
    for u in a:
        x=xa+(xc-xa)*u;y0,y1=float(fh(np.clip(x,*HAUT[[0,-1],0])))-.7,float(fb(np.clip(x,*HAUT[[0,-1],0])))+.7
        for k in b_:
            y=y0+(y1-y0)*k;ro2=min((x-c[0])**2+(y-c[1])**2,(R*.985)**2);zs=c[2]-np.sqrt(R*R-ro2);h=zc-1.1*np.exp(-((u-.72)/.22)**2)*np.exp(-((k-.55)/.4)**2)*(xc<50);G.append([x,y,zs-.25+(min(h,zs)-zs)*ss(0,.8,u)])
    j=(np.arange(8)[:,None]*7+np.arange(6)).ravel();CO.append((np.array(G),np.concatenate([np.stack([j,j+7,j+8],1),np.stack([j,j+8,j+1],1)])))
cv=np.concatenate([CO[0][0],CO[1][0]]);ct=np.concatenate([CO[0][1],CO[1][1]+len(CO[0][0])]);D['Coins|x']=np.r_[cv,cv*[-1,1,1]];D['Coins|t']=np.r_[ct,ct+len(cv)];print('coins z',cv[:,2].min().round(),cv[:,2].max().round())
for haut,n,x0,x1 in((1,92,35.,82.5),(0,40,42.,80.)):
    for i in range(n):
        u=(i+g.uniform(.2,.8))/n;x=x0+(x1-x0)*u;f=fh if haut else fb;y=float(f(x));o=racine(x,y,haut);ev=np.interp(u,[0,.35,1],[-.45,.05,1.0])+g.normal()*.07
        L=(np.interp(u,[0,.3,.75,1],[3.2,6.,8.6,7.2]) if haut else np.interp(u,[0,.5,1],[1.6,2.8,3.4]))*g.uniform(.82,1.1)*(.72 if nom=='lylu' else 1.);d0=np.array([ev*.55,.10 if haut else .35,-1.]);d0/=np.linalg.norm(d0);up=np.array([ev*.55,-1.05 if haut else .55,.12])
        t=np.linspace(0,1,SEG)[:,None];cc=o+L*(d0*t*.85+up*t**2*.62);tg=np.array([1,float(f.derivative()(x)),0]);tg/=np.linalg.norm(tg);w=((.21 if haut else .13)*(1-t**1.6)+.03);P+=[cc-tg*w,cc+tg*w];S_+=[haut]*(2*SEG)
        for k in range(SEG-1):Q+=[(b+k,b+SEG+k,b+SEG+k+1),(b+k,b+SEG+k+1,b+k+1)]
        b+=2*SEG
v=np.concatenate(P);t=np.array(Q);O=len(v);V=np.r_[v,v*[-1,1,1]];D['Eyelashes|x']=V;D['Eyelashes|t']=np.r_[t,t[:,::-1]+O];D['Eyelashes|uv']=np.full((len(V),2),.5)
rac=np.repeat(V.reshape(-1,SEG,3)[:,0],SEG,0) if False else V[(np.arange(len(V))//SEG)*SEG];M=D['Skin|m'];dd,ii=arbre.query(rac,k=6);w=1/(dd+.3);w/=w.sum(1,keepdims=True)
D['Eyelashes|m']=(M[ii]*w[...,None,None]).sum(1).astype(M.dtype) if M.shape[0]==len(X) else (M[:,ii]*w[None,...,None]).sum(2).astype(M.dtype)
[D.__setitem__(k,H.recul_oeil(D[k])) for k in('Skin|x','Eyes|x','Eyelashes|x','Coins|x') if k in D] if hasattr(H,'recul_oeil') else None
np.savez(nom+'-tete.npz',**D);print('cils',len(t)*2,'triangles')
