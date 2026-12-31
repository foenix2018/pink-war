"""Les chaînes autour de la carte : 6 400 m × 6 400 m, un point tous les 10 m, érodées comme le massif et raccordées à son bord.
Au nord, à l'est et à l'ouest, des sommets enneigés ; au sud de la rivière, la plaine de Vesper.
    python lointain.py <relief.so> <travail>      après relief.py et lumiere.py  →  lointain.npz"""
import sys,ctypes,time,numpy as np
from pathlib import Path
from scipy.ndimage import gaussian_filter as G,map_coordinates,distance_transform_edt as edt,minimum_filter
sys.path.insert(0,str(Path(__file__).resolve().parent));from riviere import axe,niveau,largeur,DEMI,PONT
T0=time.time();log=lambda *a:print('%5.1fs'%(time.time()-T0),*a,flush=True)
C=ctypes.CDLL(sys.argv[1]);W=Path(sys.argv[2]);fp=ctypes.POINTER(ctypes.c_float);F=lambda a:a.ctypes.data_as(fp)
C.soleil.argtypes=[fp,fp,fp,ctypes.c_int,ctypes.c_float,fp,ctypes.c_float,fp];C.ciel.argtypes=[fp,ctypes.c_int,ctypes.c_float,fp]
M=np.load(W/'massif.npz',allow_pickle=True);K=np.load(W/'carte.npz');hn=M['h'].astype(float)
S_=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def bruit(x,z,o,s,m=0):
    x=np.ascontiguousarray(x,'f4');z=np.ascontiguousarray(z,'f4');r=np.empty_like(x);C.bruit(F(x),F(z),F(r),x.size,o,s,m);return r.astype(float)
PRES=lambda x,z:map_coordinates(hn,[(z+720)/2,(x+640)/2],order=1,mode='nearest')
N,P=641,10.;gx=-3200+np.arange(N)*P;gz=-3280+np.arange(N)*P;X,Z=np.meshgrid(gx,gz)
dehors=lambda x,z:np.hypot(np.maximum(np.abs(x)-640,0),np.maximum(np.abs(z+80)-640,0))
def ecart(x,z):return np.abs(z-axe(x))/np.sqrt(1+((axe(x+5)-axe(x-5))/10)**2)
r=dehors(X,Z);wx,wz=bruit(X*.0016,Z*.0016,3,201)*170,bruit(X*.0016,Z*.0016,3,203)*170
cr=bruit((X+wx)*.00135,(Z+wz)*.00135,6,205,1);gros=bruit(X*.0006,Z*.0006,3,207);eV=ecart(X,Z);Lg=largeur(X)
i0,i1=256,384;dans=np.zeros((N,N),bool);dans[i0:i1+1,i0:i1+1]=True;pres=PRES(np.clip(X,-640,640),np.clip(Z,-720,560));bord=dans.copy();bord[i0+1:i1,i0+1:i1]=False
# plaine de Vesper au sud ; rivière, plaine et bord de la carte gardent leur altitude : ce sont les exutoires des vallées
pl=S_(Z-axe(X)+wz*.3,20,260)*(1-S_(np.abs(X+wx)-(Z-500)*.35,1250,1900));plaine=niveau(X)+6+bruit(X*.0021,Z*.0021,4,17)*11+8*S_(Z-axe(X),60,900)
fond=niveau(X)+5+np.maximum(eV-Lg-30,0)*.05;fixe=(dans|(eV<Lg+45)|(pl>.5));fixe[[0,-1]]=True;fixe[:,[0,-1]]=True
h=np.where(dans,pres,np.where(pl>.5,plaine,np.where(eV<Lg+45,fond,60+90*(cr+gros*.4)+25*S_(r,0,900))))
C.fleuves.argtypes=[fp,fp,ctypes.POINTER(ctypes.c_ubyte),ctypes.c_int,ctypes.c_float,ctypes.c_float,ctypes.c_float,ctypes.c_int]
g=h.astype('f4').copy();fx=fixe.astype('u1').copy();U=((.62+.75*S_(gros,-.25,.35)+.55*S_(-Z,700,2300)+.5*(cr-.3))*(.10+.90*S_(edt(~(fixe&~dans))*P,20,900))*(.9+.5*bruit(X*.006,Z*.006,3,211))).clip(.03).astype('f4').copy()
C.fleuves(F(g),F(U),fx.ctypes.data_as(ctypes.POINTER(ctypes.c_ubyte)),N,P,.0205,16.,60);h=g.astype(float);dx_,dz_=[bruit(X*.0034,Z*.0034,3,s)*7.5*S_(edt(~fixe)*P,20,260) for s in(221,223)];jj,ii=np.indices((N,N));h=map_coordinates(h,[jj+dz_,ii+dx_],order=1,mode='nearest');log('incision',h.min().round(),h.max().round())
strat=bruit(X*.0009,Z*.0009,3,91)*60+h;banc=S_(np.sin(strat*.05)+bruit(X*.007,Z*.007,3,8)*.5,.35,.9);libre=S_(edt(~fixe)*P,0,60)
def versants(tal,it):
    global h
    g=(h/5).astype('f4').copy();t=(2*tal).astype('f4').copy();t[fixe]=9;C.eboulis(F(g),F(t),N,it);h=np.where(fixe,h,g*5.)
versants(.80+.55*banc,60)
raide=G(S_(np.hypot(*np.gradient(G(h,1.),P)),.55,.95),1.2)*libre
for ep,fo,gr in((62.,.34,61),(27.,.30,67)):
    u=(h+bruit(X*.0032,Z*.0032,4,gr)*ep*1.5)/ep;f_=u-np.floor(u);h=h+raide*fo*ep*(S_(f_,.22,.80)-f_)
ar=1-np.abs(bruit(X*.0082+wx*.002,Z*.0082+wz*.002,4,171));h=h+raide*(ar**2.4-.52)*38+libre*bruit(X*.012,Z*.012,4,173)*5
g=(h/5).astype('f4').copy();dur=(.6*libre).astype('f4').copy();C.gouttes(F(g),F(dur),N,170000,9);h=g.astype(float)*5;versants(np.full_like(h,1.5),4)
# lit de la rivière, puis raccord : l'écart au bord de la carte s'étale et s'efface vers l'extérieur
def lit(h,X,Z,e,L):
    y=niveau(X);b=y-5.2*np.clip(1-(np.minimum(e,L)/L)**2.6,0,1);gr=y+.10*np.maximum(e-L,0)+.35*S_(e,L,L+9);w=1-S_(e,L+6,L+44);return h*(1-w)+np.where(e<L,b,gr)*w
h=lit(h,X,Z,eV,Lg)
ecart_=np.where(dans,PRES(np.clip(X,-640,640),np.clip(Z,-720,560))-h,0.)
_,ix=edt(~bord,return_indices=True);D0=ecart_[ix[0],ix[1]];niv=[D0]+[G(D0,s) for s in(3,7,15,28)];k=np.clip(np.log2(1+r/18),0,3.999);ki=k.astype(int);kf=k-ki;A_=np.stack(niv);J,I=np.indices((N,N));D1=A_[ki,J,I]*(1-kf)+A_[ki+1,J,I]*kf
h=h+D1*(1-S_(r,40,460));loin_=S_(np.maximum(np.abs(X),np.abs(Z+80)),1900,2750)*S_(Z-axe(X),-500,100);h=h*(1-loin_)+np.minimum(h,niveau(X)+8+6*cr)*loin_      # au sud, rien ne se découpe devant la ville;h=np.where(eV<Lg+30,lit(h,X,Z,eV,Lg),h);h[bord]=PRES(X[bord],Z[bord])
vu=np.where(dans,PRES(np.clip(X,-640,640),np.clip(Z,-720,560)),h);bas=minimum_filter(vu,3)-5;h=np.where(dans&~bord,bas,h);log('relief',h[~dans].min().round(1),h[~dans].max().round(1),'pente >45°',(np.hypot(*np.gradient(vu,P))>1).mean().round(3))
# ---- lumière et couleur, 1 024 × 1 024 (6,25 m)
n=1024;pas=6400/n;c=(np.arange(n)+.5)*pas;X,Z=np.meshgrid(c-3200,c-3280);ij=[(Z+3280)/P,(X+3200)/P];E=lambda a,o=1:map_coordinates(a,ij,order=o,mode='nearest');B=lambda f,o,s,m=0:bruit(X*f,Z*f,o,s,m)
hh=E(vu,3);r=dehors(X,Z);eV=ecart(X,Z);Lg=largeur(X);pl=E(pl);h2=hh+raide.max()*0+E(raide)*(B(.02,4,71,1)-.42)*9
gz_,gx_=np.gradient(h2,pas);pente=np.hypot(gx_,gz_);nn=np.dstack([-gx_,np.ones_like(hh),-gz_]);nn/=np.linalg.norm(nn,axis=2,keepdims=True)
roc=S_(pente+B(.012,4,31)*.35+B(.05,2,33)*.16,.62,.94)*S_(eV,Lg+2,Lg+12);neige=S_(hh+B(.008,4,41)*60-22*nn[...,2],190,250)*S_(1.6-pente,0,.55)
grav=1-S_(eV+B(.03,3,27)*9,Lg+6,Lg+22);den=S_(B(.0055,5,55)+.34,.05,.36)*(1-S_(pente,.66,.95))*(1-S_(hh+B(.013,3,19)*40,150,200))*S_(eV+B(.02,3,29)*12,Lg+14,Lg+40)*(1-pl*S_(B(.0030,4,83),-.22,.08));f=S_(den,.15,.55)
h3=h2+f*(B(.075,2,87)*9+B(.028,3,88)*7);gz_,gx_=np.gradient(h3,pas);nc=np.dstack([-gx_,np.ones_like(hh),-gz_]);nc/=np.linalg.norm(nc,axis=2,keepdims=True)
SOL=K['SOL'].astype('f4');a=h2.astype('f4').copy();vis=np.empty_like(a);C.soleil(F(a),None,None,n,pas,F(SOL),4.,F(vis));vis=vis.copy();cl=np.empty_like(a);C.ciel(F(a),n,pas,F(cl));ndl=np.clip(nc@SOL,0,1)
L=(vis*ndl)[...,None]*np.array([1.,.56,.38])*2.55+(cl*(.72+.28*nc[...,1]))[...,None]*np.array([.40,.37,.56])*.86+((1-nc[...,1])*.7+.12)[...,None]*np.array([.30,.17,.12])*.55*(.4+.6*cl[...,None])
mel=lambda a,b,t:a*(1-t[...,None])+b*t[...,None];co=lambda *c:np.broadcast_to(np.array(c,float),(n,n,3))
v1,v2,v3=B(.011,4,61),B(.05,4,63),B(.03,3,65);herbe=mel(co(.070,.078,.030),co(.128,.098,.048),S_(v1+v2*.5,-.25,.35));herbe=mel(herbe,co(.115,.098,.062),S_(hh+v2*30,120,185)*.7)
# plaine : parcelles, haies et chemins
an=.31;u_,w_=(X*np.cos(an)+Z*np.sin(an)+B(.0012,2,301)*120)/170,(-X*np.sin(an)+Z*np.cos(an)+B(.0012,2,303)*120)/105;w2=w_+.5*(np.floor(u_)%2);ch=np.sin(np.floor(u_)*12.99+np.floor(w2)*78.23)*43758.5;ch-=np.floor(ch)
teinte=np.array([[.115,.095,.040],[.072,.080,.030],[.150,.112,.055],[.060,.066,.030],[.098,.070,.045]])[(ch*4.999).astype(int)];fu,fw=u_-np.floor(u_),w2-np.floor(w2);haie=np.minimum(np.minimum(fu,1-fu)*170,np.minimum(fw,1-fw)*105)<5.5
teinte=np.where((haie&(ch>.22))[...,None],np.array([.026,.032,.016]),teinte);herbe=mel(herbe,teinte,pl*S_(Z-axe(X),70,170))
herbe=mel(herbe,co(.030,.040,.020)*(1+.5*v2[...,None]),f);roche=mel(co(.118,.094,.080),co(.190,.158,.134),S_(v1+v2*.7,-.35,.4));terre=mel(co(.128,.096,.068),co(.175,.142,.110),S_(v3,-.3,.3))
# la route de Vesper part du pont
rt=np.stack([np.linspace(PONT['z1'],3100,900)]*2,1);rt[:,0]=PONT['x']+np.sin((rt[:,1]-PONT['z1'])/520)*95*S_(rt[:,1],620,1100)-S_(rt[:,1],900,3000)*180
from scipy.spatial import cKDTree
dr=cKDTree(rt).query(np.c_[X.ravel(),Z.ravel()],distance_upper_bound=40)[0].reshape(n,n);route=1-S_(dr,3.5,9)
Tt=mel(herbe,roche,roc);Tt=mel(Tt,terre,np.maximum(grav,route*.9));Tt=mel(Tt,co(.62,.64,.70),neige);p_=np.clip(niveau(X)-hh,0,9);Tt=np.where((p_>0)[...,None]&(eV<Lg+12)[...,None],Tt*np.array([.45,.55,.6])*np.exp(-p_*.35)[...,None],Tt)
hf=h2;L=L*np.clip(1+(.34*np.tanh((hf-G(hf,1.6))/3.2)+.30*np.tanh((hf-G(hf,5))/11)+.24*np.tanh((hf-G(hf,16))/42))*(.35+.65*roc),.30,1.65)[...,None]
coul=Tt*L;rg=np.random.default_rng(77)
# fenêtres et feux des faubourgs, de plus en plus serrés vers la ville
q=rg.random((n,n));lum=(q<(.0010+.028*S_(Z,1300,3000))*pl*S_(Z-axe(X),180,500)+.05*(np.abs(dr-9)<4)*S_(Z,700,1400));coul=coul+lum[...,None]*np.array([1.,.52,.20])*rg.uniform(.25,1.1,(n,n))[...,None]
# raccord des couleurs au bord de la carte
kc=K['coul'];cc=np.clip(X,-638,638),np.clip(Z,-718,558);bc=np.dstack([map_coordinates(G(kc[...,i],3),[(cc[1]+720)/1.25-.5,(cc[0]+640)/1.25-.5],order=1,mode='nearest') for i in range(3)]);w=(1-S_(r,0,55))[...,None]*.7;coul=coul*(1-w)+bc*w
# ---- lisière : la forêt continue 380 m au-delà du bord
px,pz=rg.uniform(-1020,1020,90000),rg.uniform(-1100,940,90000);rr=dehors(px,pz);at=lambda a:map_coordinates(a,[(pz+3280)/pas-.5,(px+3200)/pas-.5],order=1);ok=(rr>1.5)&(rr<380)&(rg.random(90000)<at(den)*(1-.65*S_(rr,120,380)));px,pz,rr=px[ok],pz[ok],rr[ok]
garde=[];case={}
for i,(x,z) in enumerate(zip(px,pz)):
    a,b=int(x//5.2),int(z//5.2)
    if any((x-u)**2+(z-v)**2<23 for da in(-1,0,1) for db in(-1,0,1) for u,v in case.get((a+da,b+db),())):continue
    case.setdefault((a,b),[]).append((x,z));garde.append(i)
garde=np.array(garde)[:7000];px,pz=px[garde],pz[garde];yy=map_coordinates(h,[(pz+3280)/P,(px+3200)/P],order=1);H=(15.5-6.5*np.clip((yy-60)/140,0,1))*rg.uniform(.7,1.3,len(px));so,ci=[map_coordinates(a.astype(float),[(pz+3280)/pas-.5,(px+3200)/pas-.5],order=1) for a in(vis,cl)]
arbres=np.c_[px,yy-.4,pz,H,np.clip(so,0,1),np.clip(ci,0,1),np.where(H<8.5,2,rg.integers(0,2,len(px)))]
np.savez(W/'lointain.npz',h=h,coul=np.clip(coul,0,None).astype('f4'),poids=np.clip(np.dstack([roc,np.maximum(grav,route*.6),neige]),0,1).astype('f4'),arbres=arbres)
import cv2
I_=np.clip(coul*1.9,0,1);I_=np.where(I_<.0031,I_*12.92,1.055*np.maximum(I_,1e-6)**(1/2.4)-.055);cv2.imwrite(str(W/'loin.jpg'),(I_*255).astype('u1')[...,::-1]);log('lointain : roche %.2f neige %.2f forêt %.2f'%((roc>.5).mean(),(neige>.5).mean(),(f>.5).mean()),'lisière',len(arbres))
