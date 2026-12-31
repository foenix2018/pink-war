"""Relief du massif du refuge : 1280 m × 1280 m, un point tous les 2 m, raccordé au centre à la vallée existante.
Réseau de vallées → crêtes → ruissellement (gouttes) → falaises → raccord → lac, ruisseau et pistes. Sortie : massif.npz
    python relief.py <relief.so> <dossier de travail>          (relief.so : voir relief.c)"""
import sys,ctypes,json,re,base64,time,numpy as np
from pathlib import Path
from scipy.ndimage import gaussian_filter as G,distance_transform_edt as edt,map_coordinates
from scipy.interpolate import splprep,splev
T0=time.time();log=lambda *a:print('%5.1fs'%(time.time()-T0),*a,flush=True)
C=ctypes.CDLL(sys.argv[1]);W=Path(sys.argv[2]);DIST=Path(__file__).resolve().parents[3]/'dist';fp=ctypes.POINTER(ctypes.c_float);F=lambda a:a.ctypes.data_as(fp)
C.piste.argtypes=[fp,fp,ctypes.c_int,ctypes.c_float,ctypes.c_int,ctypes.c_int,ctypes.c_float,ctypes.POINTER(ctypes.c_int)]
N,PAS,X0,Z0=641,2.0,-640.,-720.
COEUR=(-44.,44.,-14.,50.)                                  # la vallée d'origine garde son décor : aucun triangle du massif ici
gx=X0+np.arange(N)*PAS;gz=Z0+np.arange(N)*PAS;X,Z=np.meshgrid(gx,gz)
S_=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def bruit(x,z,o,s,m=0):
    x=np.ascontiguousarray(x,'f4');z=np.ascontiguousarray(z,'f4');r=np.empty_like(x);C.bruit(F(x),F(z),F(r),x.size,o,s,m);return r.astype(float)
# ---- sol d'origine (0,25 m) : le raccord se fait sur ses vraies hauteurs
src=(DIST/'t01-vallee-data.js').read_text();g=json.loads(re.search(r'GRID=(\{.*?\})',src)[1])
H0=np.frombuffer(base64.b64decode(re.search(r'HEIGHTS="([^"]*)"',src)[1]),'<i2').reshape(g['h'],g['w'])*.01
def ancien(x,z):return map_coordinates(H0,[(z-g['z0'])/g['step']-.5,(x-g['x0'])/g['step']-.5],order=1,mode='nearest')
# ---- vallées : (x, z, altitude du fond, demi-largeur)
# la rivière : elle traverse toute la carte d'est en ouest et sépare le refuge de Vesper. Axe z(x), niveau de l'eau y(x), demi-largeur
from riviere import axe as RZ_,niveau as RY_,DEMI as RD_,PONT
AXES=[[(0,26,0,40),(4,90,-7,46),(-14,180,-15,44),(6,262,-31,62),(-6,322,-46,125),(-10,382,-58,215)],
 [(x_,float(RZ_(x_)),float(RY_(x_))+4.,58) for x_ in range(-760,761,95)],
 [(-14,180,-15,34),(-120,168,-4,30),(-232,96,17,28),(-306,-20,44,26),(-352,-150,74,24),(-352,-262,88,22),(-296,-396,74,30),(-196,-520,58,46),(-60,-586,52,62)],
 [(14,200,-16,30),(116,186,-4,28),(236,112,20,28),(322,-14,48,26),(372,-150,80,24),(372,-280,95,22),(316,-420,76,28),(196,-524,58,40),(60,-590,52,52)]]
P=[];rng=np.random.default_rng(4)
for ax in AXES:
    a=np.array(ax,float);tck,_=splprep(a.T,s=0,k=3);P.append(np.array(splev(np.linspace(0,1,700),tck)).T)
P=np.concatenate(P);wx=(bruit(X*.006,Z*.006,3,11)*26);wz=(bruit(X*.006,Z*.006,3,29)*26)
best=np.full(X.shape,1e9);fond=np.zeros_like(X);num=np.zeros_like(X);den=np.zeros_like(X)
for x,z,y,w in P[::3]:
    d=np.maximum(np.hypot(X+wx-x,Z+wz-z)-w,0);k=1/(d+6)**5;num+=y*k;den+=k;best=np.minimum(best,d)
fond=num/den;d=best
log('vallées')
# ---- versants : pente qui se raidit puis se casse en crêtes ; sommets au-dessus du refuge et sur le pourtour
cr=bruit(X*.0042+wx*.004,Z*.0042+wz*.004,6,51,1);gros=bruit(X*.0021,Z*.0021,3,77)
pente=.34*np.minimum(d,46)+.80*np.maximum(d-46,0);haut=185*(1-np.exp(-pente/185*1.12))
h=fond+haut*(.60+.62*cr+.22*gros)+bruit(X*.02,Z*.02,4,5)*(1.2+5*S_(d,6,70))
def mont(x,z,y,r,al=1.,an=0.):
    c,s=np.cos(an),np.sin(an);u=((X-x)*c+(Z-z)*s)/al;v=-(X-x)*s+(Z-z)*c;q=np.hypot(u,v)/r;return y*np.exp(-(q**1.5)*1.5)
for m in((24,-236,96,150,1.5,.12),(-70,-300,44,110,1.3,-.5),(120,-170,34,100),(-430,-430,70,190),(-560,-90,95,210,1.,0.),(560,-120,110,220),(500,-540,80,200),(-480,250,60,190),(470,270,70,190),(0,-760,90,150,3.,0)):h+=mont(*m)*(.55+.75*cr)
bord=np.minimum.reduce([X-X0,-X0-X,Z-Z0]);au_nord=S_(RZ_(X)-Z,40,150);h+=60*S_(-bord,-130,0)*(.4+cr)*au_nord                                   # le pourtour se ferme, sauf au sud
sud=S_(Z-RZ_(X),RD_-4,RD_+46);h=h*(1-sud)+(RY_(X)+5.5+3.2*bruit(X*.012,Z*.012,4,17)+2.*S_(Z-RZ_(X),40,75))*sud      # rive de Vesper : la plaine commence
# ---- bassin d'origine : le versant repart du haut de sa falaise et de ses talus
rel=np.load(W/'rel.npz');D=rel['d'];rx,rz=float(rel['X0']),float(rel['Z0'])
col=np.array([np.max(np.where(D[int(-18-rz):int(-1-rz),i]>8,D[int(-18-rz):int(-1-rz),i],-99)) for i in range(D.shape[1])]);ok=col>8;xi=np.arange(len(col))+rx+.5
crete=lambda x:np.interp(x,xi[ok],G(np.interp(xi,xi[ok],col[ok]),2.2)[ok])
x0,x1,z0,z1=COEUR;dx=np.maximum(np.maximum(x0-X,X-x1),0);dn=np.maximum(z0-Z,0);ds=np.maximum(Z-z1,0);dc=np.hypot(dx,np.hypot(dn,ds))
xb=np.clip(X,x0,x1);zb=np.clip(Z,z0,z1);bas=ancien(xb,np.maximum(zb,-4.));rive=np.where(Z<=z0+.1,crete(xb),bas)
nord=S_(-Z,2,13);rive=bas*(1-nord)+crete(xb)*nord
flanc=1-S_(Z,30,120)
monte=rive+(.42*dn+.55*dx+9*S_(dx,2,30))*flanc+.12*dx*(1-flanc)-.085*ds
k=1-S_(dc,10,90);k2=(1-S_(dc,50,190))*flanc;h=np.maximum(h,(rive+.42*dc)*k2+h*(1-k2))*flanc+h*(1-flanc);h=h*(1-k)+monte*k
log('versants',h.min().round(),h.max().round())
# ---- ruissellement et éboulis ; les bancs durs restent en falaise
h=h.astype('f4').copy();strat=bruit(X*.004,Z*.004,3,91)*22+h;banc=S_(np.sin(strat*.155)+bruit(X*.03,Z*.03,3,8)*.5,.35,.9)
log('avant',h.min())
def user(n,s):
    dur=(np.clip(1.05-.75*banc,.2,1)*S_(dc,4,46)*(.04+.96*tenu)).astype('f4').copy();C.gouttes(F(h),F(dur),N,n,s)
brut=h.copy();socle=np.maximum(fond-1.2-.25*np.minimum(d,60),brut-34);tenu=S_(d,-1,26)
g4=h[::2,::2].copy();n4=g4.shape[0];dur=(np.clip(1.1-.7*banc,.25,1)*S_(dc,6,60)*(.04+.96*tenu))[::2,::2].astype('f4').copy()
for i_ in range(4):
    C.gouttes(F(g4),F(dur),n4,110000,40+i_);t4=(4.*(.64+.85*banc[::2,::2])).astype('f4').copy();t4[dc[::2,::2]<30]=9;C.eboulis(F(g4),F(t4),n4,10)
from scipy.ndimage import zoom
h=(h+map_coordinates(g4-h[::2,::2],np.meshgrid(np.arange(N)/2,np.arange(N)/2,indexing='ij'),order=1));h=np.maximum(h,socle).astype('f4')
user(260000,1);tal=(PAS*(.70+.95*banc)).astype('f4').copy();tal[dc<30]=9;C.eboulis(F(h),F(tal),N,30);user(240000,2);C.eboulis(F(h),F(tal),N,14)
h=np.maximum(h.astype(float),socle)
# parois : bancs, vires et arêtes, seulement là où la roche affleure
raide=G(S_(np.hypot(*np.gradient(G(h,1.2),PAS)),.62,1.05),1.4)*S_(dc,5,24)
for ep,fo,gr in((17.,.62,61),(6.5,.42,67)):
    u=(h+bruit(X*.013,Z*.013,4,gr)*ep*1.5)/ep;f_=u-np.floor(u);h=h+raide*fo*ep*(S_(f_,.22,.80)-f_)
h=h+raide*((bruit(X*.031+wx*.02,Z*.031+wz*.02,5,71,1)-.42)*11+bruit(X*.11,Z*.11,3,73)*2.2)
# arêtes vives, dièdres et pans coupés : de la roche cassée, pas des plis
ar=1-np.abs(bruit(X*.024+wx*.03,Z*.024+wz*.03,3,171));br_=1-np.abs(bruit(X*.071+wz*.02,Z*.071-wx*.02,3,173));h=h+raide*((ar**2.4-.52)*17+(br_**2-.58)*6.2)
f32=h.astype('f4').copy();dur=(.55*raide+.04).astype('f4').copy();C.gouttes(F(f32),F(dur),N,160000,9);t2=np.full_like(f32,PAS*3.1);C.eboulis(F(f32),F(t2),N,3);h=f32.astype(float)
log('ruissellement',h.max().round(1))
# ---- lac au nord, dans la combe ; ruisseau vers la ville
LAC=(-66.,-588.,51.0);LAC=(LAC[0],LAC[1],float(np.percentile(h[np.hypot((X-LAC[0])/125,(Z-LAC[1])/75)<1],22))-2.5);log('lac',LAC);q=np.hypot((X-LAC[0])/96,(Z-LAC[1])/52)+bruit(X*.012,Z*.012,3,3)*.22
h=np.where(q<1.9,h*S_(q,1.05,1.9)+(LAC[2]-7.5*(1-np.minimum(q,1)**2)+4.*np.maximum(q-1,0))*(1-S_(q,1.05,1.9)),h)
def carte(a,b,g0,evite=None):
    f=G(h,5)[::2,::2].astype('f4').copy();n=f.shape[0];ev=np.zeros((n,n),'f4') if evite is None else evite[::2,::2].astype('f4').copy();ev+=(40*(1-S_(dc,-.1,1)))[::2,::2].astype('f4')*(a[1]<900)
    i=lambda p:int(round((p[1]-Z0)/4))*n+int(round((p[0]-X0)/4));o=np.zeros(n*n,'i4');m=C.piste(F(f),F(ev),n,4.,i(a),i(b),g0,o.ctypes.data_as(ctypes.POINTER(ctypes.c_int)));assert m>1,(a,b,m);o=o[:m][::-1];return np.stack([X0+(o%n)*4.,Z0+(o//n)*4.],1).astype(float)
def souple(p,s=6.,pas=1.):
    p=np.asarray(p,float);l=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.arange(0,l[-1],pas);q=np.stack([np.interp(t,l,p[:,i]) for i in(0,1)],1)
    from scipy.ndimage import gaussian_filter1d as g1
    r=np.stack([g1(q[:,i],s/pas,mode='nearest') for i in(0,1)],1);k=np.minimum(np.minimum(t,t[-1]-t)/(s*2),1)[:,None];return r*k+q*(1-k)
lit=lambda a,x,z:map_coordinates(a,[(z-Z0)/PAS,(x-X0)/PAS],order=1,mode='nearest')
def creuser(p,y,demi,talus,mode='piste'):
    """bande de largeur 2·demi posée à l'altitude y(s), fondue dans le versant"""
    global h
    from scipy.spatial import cKDTree
    k=cKDTree(p);e,i=k.query(np.stack([X.ravel(),Z.ravel()],1),distance_upper_bound=demi+talus);e=e.reshape(X.shape);i=np.minimum(i,len(p)-1).reshape(X.shape);w=1-S_(e,demi,demi+talus);w[~np.isfinite(e)]=0
    if mode=='ruisseau':h=h-(h-y[i])*w
    else:h=h*(1-w)+y[i]*w
    return np.where(np.isfinite(e),e,99.)
from scipy.ndimage import gaussian_filter1d as g1
# ruisseau : naît sous le versant ouest, longe la vallée jusqu'au sud
r=souple(np.array([(-252,84),(-196,122),(-140,150),(-96,172),(-60,190),(-46,226),(-34,262),(-26,300),(-40,335),(-50,360),(-52,float(RZ_(-52))-RD_+3)],float)+rng.normal(0,4,(11,2))*np.r_[np.ones(10),0][:,None],9)
yr=np.minimum.accumulate(g1(lit(h,r[:,0],r[:,1]),10)-.5);yr=np.maximum(np.minimum.accumulate(g1(yr,14)),float(RY_(-52))+.12);eR=creuser(r,yr-1.1,2.2,11,'ruisseau');log('ruisseau',yr[0].round(1),yr[-1].round(1))
# lit de la rivière : grèves en pente douce, chenal de 5 m, culées du pont
def riviere():
    global h
    e=np.abs(Z-RZ_(X))/np.sqrt(1+np.gradient(RZ_(gx),gx)[None]**2)+bruit(X*.02,Z*.02,4,23)*7+bruit(X*.09,Z*.09,2,24)*1.3;e=e.clip(0);y=RY_(X)
    lit_=y-5.2*np.clip(1-(np.minimum(e,RD_)/RD_)**2.6,0,1);greve=y+.10*np.maximum(e-RD_,0)+.35*S_(e,RD_,RD_+9);w=1-S_(e,RD_+4,RD_+26);h=h*(1-w)+np.where(e<RD_,lit_,greve)*w
    # hors du lit, aucune terre plus basse que l'eau
    d_=e-RD_;sol_=y+np.minimum(.10*np.maximum(d_,0)+.35*S_(d_,0,9),3.)+bruit(X*.03,Z*.03,3,26)*.8*S_(d_,8,30);h=np.where((d_>0)&(d_<260),sol_+np.logaddexp(0,(h-sol_)*1.6)/1.6*S_(d_,0,14)+np.maximum(h-sol_,0)*(1-S_(d_,0,14)),h);return e
eV=riviere();log('rivière',float(RY_(-640)),float(RY_(640)))
# ---- pistes : pente longue ≤ 14 %, tracées par coût
Y0=lambda x,z:float(lit(h,np.array([x]),np.array([z]))[0])
pen=np.zeros_like(X)+60*(q<1.22)+3*(eR<8)+60*(eV<RD_+7)
LIEUX=dict(depart=(10,48),fourche=(16,196),ouest=(-352,-222),est=(372,-232),lac=(-10,-512),plage=(-96,-520),belvedere=(-34,-92),guet=(236,-118),sud=(PONT['x'],PONT['z0']-9.),cabane=(-214,-466))
def route(a,b,g0=.115):
    p=souple(carte(LIEUX[a],LIEUX[b],g0,pen),9);y=lit(h,p[:,0],p[:,1]);y=g1(y,22)
    for _ in range(40):                                                 # plafond de pente en long
        g_=np.clip(np.diff(y),-.15,.15);u=np.r_[y[0],y[0]+np.cumsum(g_)];v=np.r_[y[-1]-np.cumsum(g_[::-1])[::-1],y[-1]];t=np.linspace(0,1,len(y));y=u*(1-t)+v*t;y=g1(y,3,mode='nearest')
    if a=='depart':y0_=float(ancien(p[:1,0],p[:1,1])[0]);y=np.linspace(y0_,y[-1],len(y))
    log(a,'→',b,len(p),'m, pente max',np.abs(np.diff(g1(y,2))).max().round(3),'de',y[0].round(1),'à',y[-1].round(1));return p,y
PISTES=[]
for a,b in(('depart','fourche'),('fourche','sud'),('fourche','ouest'),('ouest','lac'),('fourche','est'),('est','lac'),('ouest','belvedere'),('est','guet')):
    p,y=route(a,b)
    if a!='depart':                                                     # départ calé sur la piste déjà creusée
        t=np.clip(np.arange(len(y))/24,0,1);y=y*t+Y0(*LIEUX[a])*(1-t)
    if any(b in q_[0:2] for q_ in PISTES):t=np.clip((len(y)-1-np.arange(len(y)))/24,0,1);y=y*t+Y0(*LIEUX[b])*(1-t)
    if PISTES:   # là où elle rejoint ou croise une autre piste, même altitude, fondue sur 45 m
        from scipy.spatial import cKDTree
        pp=np.concatenate([q_[2] for q_ in PISTES]);yy=np.concatenate([q_[3] for q_ in PISTES])
        e_,i_=cKDTree(pp).query(p);pres=np.where(e_<7)[0]
        if len(pres):
            n_=np.arange(len(p));v_=np.interp(n_,pres,yy[i_[pres]]);d_=np.abs(n_[:,None]-pres[None]).min(1);w_=1-S_(d_,0,45);y=y*(1-w_)+v_*w_
    e=creuser(p,y,3.6,13);PISTES.append((a,b,p,y,e));pen=np.where(e<3,np.minimum(pen,-.35),pen)
# dernière passe commune : là où deux lacets se frôlent, chaque chaussée retrouve sa propre altitude
def largeur(p):
    """demi-chaussée : 3,4 m en ligne, jusqu'à 8,5 m dans une épingle"""
    k=np.arange(len(p));c=lambda d:p[np.clip(k+d,0,len(p)-1)];u,v=p-c(-8),c(8)-p;a=np.abs(np.arctan2(u[:,0]*v[:,1]-u[:,1]*v[:,0],(u*v).sum(1)));return 3.4+5.1*g1(np.maximum.reduce([np.roll(S_(a,.7,1.9),q) for q in range(-5,6)]),3)
def chaussees(t=5.,aires=()):
    global h
    from scipy.spatial import cKDTree
    p=np.concatenate([p[2] for p in PISTES]);y=np.concatenate([p[3] for p in PISTES]);L_=np.concatenate([largeur(p[2]) for p in PISTES]);e,i=cKDTree(p).query(np.stack([X.ravel(),Z.ravel()],1),distance_upper_bound=16+t);e=e.reshape(X.shape);i=np.minimum(i,len(p)-1).reshape(X.shape);e=e-L_[i];w=1-S_(e,0,t);w[~np.isfinite(e)]=0
    for a_ in aires:w*=S_(np.hypot(X-a_[1],Z-a_[2]),a_[4]-7,a_[4]-1)
    h=h*(1-w)+y[i]*w
PLATS=dict(guet=(236,-118,18),belvedere=(-34,-92,15))
def detendre(it=700):
    """altitudes de toutes les pistes ensemble : pente en long ≤ 15 %, talus franchissable entre deux lacets voisins"""
    from scipy.spatial import cKDTree
    p=np.concatenate([p[2] for p in PISTES]);y=np.concatenate([p[3] for p in PISTES]);n=np.cumsum([0]+[len(q_[2]) for q_ in PISTES]);fixe=np.zeros(len(p),bool);fixe[:60]=1
    for a_,b_ in zip(n[:-1],n[1:]):fixe[b_-1]=1
    for q_,(a_,b_) in enumerate(zip(n[:-1],n[1:])):                    # sur une esplanade, la route est déjà à plat
        if PISTES[q_][1] in PLATS:cx,cz,r_=PLATS[PISTES[q_][1]];m_=np.arange(a_,b_)[np.hypot(p[a_:b_,0]-cx,p[a_:b_,1]-cz)<r_];m_=m_[m_>b_-90];y[m_]=y[b_-1];fixe[m_]=1
    P_=cKDTree(p).query_pairs(15.,output_type='ndarray');D_=np.hypot(*(p[P_[:,0]]-p[P_[:,1]]).T);lim=np.where(D_<6.5,.15*D_,.975+.80*(D_-6.5))+.01;k_=np.ones(len(p));k_[fixe]=0;s_=k_[P_].sum(1);ok=s_>0;P_,lim,s_=P_[ok],lim[ok],s_[ok];i_,j_=P_.T
    for _ in range(it):
        d_=y[i_]-y[j_];x_=np.sign(d_)*np.maximum(np.abs(d_)-lim,0)/s_;m_=x_!=0
        if not m_.any():break
        c_=np.bincount(i_[m_],-x_[m_]*k_[i_[m_]],len(y))+np.bincount(j_[m_],x_[m_]*k_[j_[m_]],len(y));nb=np.bincount(i_[m_],minlength=len(y))+np.bincount(j_[m_],minlength=len(y));y=y+1.4*c_/np.maximum(nb,1)
    log('pistes détendues, écart restant',np.abs(x_).max().round(2),'déplacement',np.abs(y-np.concatenate([p[3] for p in PISTES])).max().round(1))
    for q,(a_,b_) in enumerate(zip(n[:-1],n[1:])):PISTES[q]=(*PISTES[q][:3],y[a_:b_],PISTES[q][4])
detendre();chaussees(9.)
from scipy.spatial import cKDTree
_e,_i=cKDTree(np.concatenate([p[2] for p in PISTES])).query(np.stack([X.ravel(),Z.ravel()],1));eP=(_e-np.concatenate([largeur(p[2]) for p in PISTES])[_i]+3.4).reshape(X.shape).clip(0)
# aires planes : le Shaheen s'y pose (appuis à moins de 40 cm)
AIRES=[]
def aire(n,x,z,r0,tal=16,y=None):
    global h
    y=Y0(x,z) if y is None else y;e=np.hypot(X-x,Z-z);w=1-S_(e,r0,r0+tal);h=h*(1-w)+y*w;AIRES.append((n,x,z,y,r0))
aire('belvedere',-34,-92,15);aire('guet',236,-118,17,12);aire('lac',22,-500,16);aire('sud',PONT['x']+37,PONT['z0']-24,15);aire('col-ouest',-374,-236,17,14,Y0(-354,-224));aire('cabane',-226,-478,18)
i=np.unravel_index(np.argmax(np.where((np.abs(X-24)<140)&(np.abs(Z+236)<120),h,-1e9)),h.shape);SOMMET=(X[i],Z[i],h[i]);aire('sommet',X[i],Z[i],10,12,h[i]-4.5)
chaussees(5.,AIRES)
# le lit reprend sa place, puis les deux culées
for a_ in(-1,1):
    zc=PONT['z0']-6 if a_<0 else PONT['z1']+9;ex=np.maximum(np.abs(X-PONT['x'])-8,0);ez=np.maximum(np.abs(Z-zc)-(6 if a_<0 else 9),0);w=1-S_(np.hypot(ex,ez),0,11);h=h*(1-w)+PONT['y']*w
# ---- raccord exact au bassin d'origine
rac=1-S_(dc,0,7);h=h*(1-rac)+np.where((Z>-4)&(Z<67.5),ancien(np.clip(X,-47.8,47.8),np.clip(Z,-4.8,67.7)),h)*rac*((Z>=z0+9)|(dc>0))+h*rac*0 if False else h
prox=(dc<9)&~((np.abs(X-10)<30)&(Z>z1+2)&(eP<8))&(Z>=-4)&(Z<67)&(np.abs(X)<47.8);w=(1-S_(dc,1.5,9))*prox;h=h*(1-w)+ancien(X,Z)*w
haut_=(Z<=z0+.1)&(np.abs(X)<=60);w=(1-S_(dn,0,10))*haut_*(1-S_(np.abs(X),44,60));h=h*(1-w)+(crete(np.clip(X,-52,52))-.4)*w
# derrière et sur les côtés de la falaise : la montagne prend exactement la hauteur de la nappe rocheuse, passe dessous puis la recouvre
from crete import dessus
from scipy.ndimage import minimum_filter,maximum_filter
D_,DX,DZ,DP=dessus();bon=D_>-900;iz,ix=edt(~bon,return_indices=True)[1];F_=G(D_[iz,ix],2);lire=lambda A,x,z:map_coordinates(A,[(z-DZ)/DP,(x-DX)/DP],order=1,mode='nearest')
xc,zc=np.clip(X,-46.5,46.5),np.clip(Z,-18.5,15.5);la=lire(bon.astype(float),xc,zc)>.6;bas_,haut_=lire(minimum_filter(F_,7)-.15,xc,zc),lire(maximum_filter(F_,7)+.15,xc,zc);dans_=(X>x0)&(X<x1)&(Z>z0)&(Z<z1)
cible=bas_+(haut_-bas_)*S_(dc,1.5,4.4);w=(1-S_(dc,4.,15))*la*(Z<15.5)*(eP>8);h=np.where(dans_,np.where(la&(Z<15.5),lire(F_,xc,zc),ancien(xc,np.clip(Z,-4.8,67.7))),h*(1-w)+cible*w)
log('aberrants',int((h<-80).sum()),np.argwhere(h<-80)[:4].tolist())
interieur=(X>x0)&(X<x1)&(Z>z0)&(Z<z1);log('sommet',np.round(SOMMET,1),'min',h.min().round(1),'max',h.max().round(1))
s=np.hypot(*np.gradient(h,PAS));log('pentes : <20°',(s<.36).mean().round(2),'<33°',(s<.65).mean().round(2),'>45°',(s>1).mean().round(2))
# la route continue sur les deux rives ; le bord de la carte est droit entre deux points de 20 m, comme le relief lointain qui s'y raccorde
eP=np.where((Z<=PONT['z0']+16)|(Z>=PONT['z1']-16),np.minimum(eP,np.hypot(np.maximum(np.abs(X-PONT['x'])-2.6,0),np.maximum(PONT['z0']-10-Z,0))),np.maximum(eP,9))
_i=np.arange(N)
for s_ in((0,slice(None)),(N-1,slice(None)),(slice(None),0),(slice(None),N-1)):h[s_]=np.interp(_i,_i[::10],h[s_][::10])
np.savez(W/'massif.npz',eV=eV.astype('f4'),h=h.astype('f4'),interieur=interieur,eP=eP.astype('f4'),eR=eR.astype('f4'),r=r,yr=yr,q=q.astype('f4'),banc=banc.astype('f4'),dc=dc.astype('f4'),pistes=np.array([np.c_[p[2],p[3]] for p in PISTES],dtype=object),noms=np.array([p[:2] for p in PISTES]),aires=np.array(AIRES,dtype=object),lac=np.array(LAC))
