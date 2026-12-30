# LYLU : tête. Repère de travail = celui de GHJU (yeux, nez, bouche communs) ; W ramène le menton et le cou de LYLU dans ce repère, Wi les rétablit.
from vol import *
import cv2
import ghju_tete as GT
K=GT.K;S0=1.05;AX=335;EY=351;EZ=803;BEY=1.458;BEZ=.124;REF='lgf.npy';RS=1;GLB='ghju-civil-v5';PARTS=GT.PARTS;CADRE=620;ZC=950;ZFIXE=930;REF_BAS=545
AXF=335;AXB=1649;PAUP=GT.PAUP
KF=4.3487;SAX,SEY,SZ,SBX=498.07,79.04,955.7,1491.2   # planche corps -> repère tête
_v=[-100,0,100,200,300,350,400,414.8,439.9,465,480.9,502.4,516.7,570.1,616,716,912];_g=[-100,0,100,200,300,350,400,415,434,456,466.4,483,491,527.5,573.4,673.4,869.4]
W=PI(_v,_g);Wi=PI(_g,_v)
_m=cv2.imread('lt-m.png',0)[:,735:1290]>0 if __import__('os').path.exists('lt-m.png') else np.zeros((793,555),bool)
_f=np.array([np.argmax(r) if r.any() else 0 for r in _m],float)+735;_f=np.convolve(np.pad(_f,3,'edge'),np.array([1,2,3,4,3,2,1])/16,'valid')
_i=np.arange(len(_f));_f=np.where(_i<318,np.interp(_i,[150,205,240,275,318],[832,802,789,781,_f[318]]),_f)   # front : la frange n'est pas la peau
def profil(y):return float(np.interp(y,np.arange(len(_f)),_f))
OVALE=[(x,float(W(y))) for x,y in [(126.2, 391), (123.4, 418.7), (118.5, 448.7), (110.7, 479.7), (100.3, 504.4), (88.7, 522.9), (73.4, 539.5), (59.3, 550.9), (43.9, 560.7), (25.7, 567.6), (0, 570.1)]];COUPE=(1068,545)
OR=28.5;BOUCHE=466.4;OZ=802.5
crane=Loft([(126,-18,18,935,1000),(131,-50,50,898,1045),(140,-76,76,872,1078),(154,-97,97,848,1098),(174,-114,114,825,1114),(198,-126,126,808,1124),(228,-134,134,796,1131),(260,-138,138,790,1134),(295,-138,138,788,1134),(330,-135,135,790,1131),(365,-131,131,795,1124),(400,-125,125,800,1112),(430,-117,117,808,1098),(460,-109,109,820,1086),(490,-102,102,840,1080),(510,-100,100,852,1080)],n=2.15,cap=3)
cou=Loft([(430,-106,106,856,1080),(470,-101,101,872,1080),(500,-99,99,882,1082),(530,-99,99,888,1088),(556,-99.5,99.5,893,1097),(572,-105,105,899,1104),(588,-116,116,903,1108),(606,-130,130,905,1110),(624,-143,143,904,1111),(650,-162,162,901,1112),(690,-170,170,890,1114),(720,-175,175,880,1118)],n=2.2)
HL=PI([700,778,795,825,857,875,895,912,925,936,946,965,996,1018,1030,1043,1064,1100,1200],[165,232,236,255,295,335,371,385,391,372,342,322,308,330,371,430,484,494,498])
def poids_crane(p,p0):
    y=HL(np.clip(p[:,2],700,1200))-p[:,1];w=ss(-10,56,y);ear=ss(118,129,np.abs(p[:,0]))*(p[:,1]>306)*(p[:,1]<450)*(p[:,2]>944)*(p[:,2]<1036);return w*(1-ear),np.c_[np.zeros(len(p)),np.clip(p[:,1],270,430),np.full(len(p),970.)]
poids_cou=GT.poids_cou
def oreille(p):
    R=[]
    e=(np.abs(p[:,0])>128)&(p[:,1]>300)&(p[:,1]<460)
    for s in(1,-1):
        q=p[e&(p[:,0]*s>0)];h=q[q[:,1].argmin()];b=q[q[:,1].argmax()];a=q[q[:,2].argmin()];r=q[q[:,2].argmax()]
        R+=[(h,(s*137,326,1000)),(b,(s*124,421,972)),(r,(s*142,352,1027)),(a,(s*125,374,962))]
        o=q[(q[:,0]*s).argmax()];R.append((o,(s*145,344,1012)))
    for y,z in((470,1080),(300,1131)):
        k=np.argmin(np.abs(p[:,0])*3+np.abs(p[:,1]-y)*1.-p[:,2]*.6);R.append((p[k],(0,y,z)))
    for y in(560,600,640,680):
        zf,zb,x1=[float(cou.f[i](y)) for i in(2,3,1)];b=np.abs(p[:,1]-y)<9
        if b.sum()<4:continue
        q=p[b];k=np.argmin(q[:,2]+np.abs(q[:,0])*2);R.append((q[k],(0,y,zf)))
        for s in(1,-1):k=np.argmax(q[:,0]*s);R.append((q[k],(s*x1,y,(zf+zb)/2)))
    k=p[:,1].argmin();R.append((p[k],(0,151,965)));return R
def _oeil(ids):
    f=np.load('nf.npy')[:,:2]/2;ax,ay=297.6,356.;return [(float(np.abs(f[i,0]-ax).mean()*.8473),float(350.5+(f[i,1].mean()-ay)*.8473)) for i in ids]
OREILLE=(np.array([326,336,348,366,385,398,408,418,430.]),np.array([139,147,152,155,153,148,142,134,124.]))
# paupières : ouverture lue sur la vue de trois quarts, ramenée de face
OEIL_HAUT=_oeil([[133,362],[173,398],[157,384],[158,385],[159,386],[160,387],[161,388],[246,466],[33,263]])
OEIL_BAS=_oeil([[133,362],[155,382],[154,381],[153,380],[145,374],[144,373],[163,390],[7,249],[33,263]])
def PROJ(p,C0,X):
    X=np.array(X,float);X[:,1]=Wi(X[:,1]);return GT.PROJ(p,C0,X)

ARETE=.35;LARG=1090;ETIRE=GT.ETIRE
def relief_cou(phi,y):
    """muscles du cou : sterno-cléido-mastoïdien, larynx, creux au-dessus du sternum (phi : 0 devant, pi derrière)"""
    t=np.clip((y-505)/165,0,1);c=np.radians(104-86*t);m=4.2*np.exp(-((np.abs(phi)-c)/np.radians(13))**2)*ss(500,530,y);g=2.6*np.exp(-((np.abs(phi)-c+np.radians(27))/np.radians(13))**2)*ss(520,560,y)
    l=3.6*np.exp(-(phi/np.radians(15))**2)*np.exp(-((y-572)/20)**2)+1.5*np.exp(-(phi/np.radians(14))**2)*ss(535,560,y)*(1-ss(610,640,y));return m-g+l
def trapeze(phi,y,zc,R):
    """la peau rejoint l'intérieur du col : trapèzes et haut du buste sous le t-shirt"""
    import lylu as L
    KT=1/KF;yb=Wi(y)*KT+79.04-350.5*KT;ok=np.full(len(y),True);best=R.copy();sx,cz_=np.sin(phi),np.cos(phi)
    for r in np.arange(60,230,1.5):
        X,Z=r*sx*KT,(zc-r*cz_-802.5)*KT+955.7;d=L.tee_plein(X,yb,Z);ok&=(d<-3.5)|(r<R*.6);best=np.where(ok,r,best)
    Z=(zc-best*cz_-802.5)*KT+955.7;w=ss(-15.,-3.,-L.col(yb,Z));R0=R;R=R-np.maximum(R-np.maximum(best,R*.62),0)*ss(-2.,2.,-L.col(yb,Z));return (best-R)*ss(-5.,1.5,-L.col(yb,Z))*(best>R*.8)+R-R0   # jamais au travers du col
def anneau(a,y,k=1.):
    th=np.pi*(-1.+2*a);x0,x1,zf,zb=[f(y) for f in cou.f];n=2.2;c,s=np.sin(th),np.cos(th);q=(np.abs(c)**n+np.abs(s)**n)**(-1/n);A,B=(x1-x0)/2*c*q,(zb-zf)/2*s*q;r=np.hypot(A,B);phi=np.arctan2(A,B);R=r+relief_cou(phi,y);R=R+trapeze(phi,y,(zf+zb)/2,R);k=k*R/r;return np.stack([(x0+x1)/2+A*k,y,(zf+zb)/2-B*k],1)
COUPE_COU=556
_c=[]
def COU_():
    import machoire
    if not _c:_c.append(machoire.Cou(__import__(__name__)))
    return _c[0]
def gorge(a,b):return COU_().gorge(a,b)
def pose_cou(U):
    """bas du cou : exactement la section relevée, pour un raccord invisible avec la gorge"""
    y=U[:,1];x0,x1,zf,zb=[f(np.clip(y,430,720)) for f in cou.f];cz=(zf+zb)/2;dx,dz=U[:,0]/((x1-x0)/2),(U[:,2]-cz)/((zb-zf)/2);r=(np.abs(dx)**2.2+np.abs(dz)**2.2)**(1/2.2);w=ss(524,541,y)*1.;rr=np.hypot(U[:,0],U[:,2]-cz);phi=np.arctan2(U[:,0],cz-U[:,2]);k=1+(1/np.maximum(r,.2)*(1+relief_cou(phi,y)*r/np.maximum(rr,1))-1)*w;return np.c_[U[:,0]*k,y,cz+(U[:,2]-cz)*k]
def oreille2(U,W_,n0,src,ar):
    """pavillon d'origine (non froissé) placé à la taille, à l'inclinaison et à l'écartement de la planche"""
    B=np.load('base-ghju.npz',allow_pickle=True)['Skin|v'][src]*1900*[1,-1,-1];nw=len(U);P=np.zeros((nw,3));o=np.zeros(nw,bool);P[W_[:n0]]=B[:n0];o[W_[:n0]]=1
    S=np.zeros((nw,3));c=np.zeros(nw)
    for i,j in((0,1),(1,0)):
        k=o[ar[:,j]]&~o[ar[:,i]];np.add.at(S,ar[k,i],P[ar[k,j]]);np.add.at(c,ar[k,i],1)
    m=~o&(c>0);P[m]=S[m]/c[m][:,None];ax=np.abs(P[:,0]);dy=P[:,1]+2728;dz=P[:,2]+72+dy*.18;d=np.hypot(dz/31,dy/55);d[ax<92]=9
    for _ in range(5):   # arrondi des facettes
        s_=np.zeros_like(P);n_=np.zeros(nw);[(np.add.at(s_,ar[:,i],P[ar[:,j]]),np.add.at(n_,ar[:,i],1)) for i,j in((0,1),(1,0))];f_=np.where(o,.16,.5)*(d<2.4);P=P+(s_/np.maximum(n_,1)[:,None]-P)*f_[:,None]
    ax=np.abs(P[:,0]);dy=P[:,1]+2728;dz=P[:,2]+72;h=np.clip(ax-126,0,None);V=np.c_[125+(ax-126)*1.0+h*.42,370.6+dy*1.253,994.2+dz*1.536+dy*.06];an=(d>1.35)&(d<1.8);V[:,0]+=np.median((np.abs(U[:,0])-V[:,0])[an])*1.;print('oreille : décalage',np.median((np.abs(U[:,0])-V[:,0])[an]).round(2),'max',V[d<1,0].max().round(1))
    for i_ in range(16):   # ourlet régulier
        s_=np.zeros_like(V);n_=np.zeros(nw);[(np.add.at(s_,ar[:,i],V[ar[:,j]]),np.add.at(n_,ar[:,i],1)) for i,j in((0,1),(1,0))];V=V+(s_/np.maximum(n_,1)[:,None]-V)*(ss(136,150,V[:,0])*(d<1.6))[:,None]*(.5 if i_%2==0 else -.46)
    w=(1-ss(1.38,2.7,d))[:,None];np.savez('oreille-l.npz',V=V,d=d);V[:,0]*=np.sign(U[:,0]);return U*(1-w)+V*w
def _normales_cou(p):
    """normales de la surface théorique du cou : identiques de part et d'autre du raccord"""
    from scipy.spatial import cKDTree
    a,y=np.meshgrid(np.arange(240)/240,np.linspace(505,672,70),indexing='ij');q=anneau(a.ravel(),y.ravel()).reshape(240,70,3);da=np.roll(q,-1,0)-np.roll(q,1,0);dy=np.gradient(q,axis=1);n=np.cross(da,dy);n/=np.linalg.norm(n,axis=-1,keepdims=True);c=q.mean(0,keepdims=True);n*=np.sign((n*(q-c))[...,::2].sum(-1,keepdims=True));d,i=cKDTree(q.reshape(-1,3)).query(p,k=4);w=1/(d+.3);m=(n.reshape(-1,3)[i]*w[...,None]).sum(1);return m/np.linalg.norm(m,axis=1,keepdims=True)
def _raccord_cou(p):
    """0 loin du cou, 1 au contact : fond les ombres du dessous du menton dans la gorge"""
    from scipy.spatial import cKDTree
    a,y=np.meshgrid(np.arange(240)/240,np.linspace(515,600,50),indexing='ij');d,_=cKDTree(anneau(a.ravel(),y.ravel())).query(p);return (1-ss(1.5,24,d))*ss(500,518,p[:,1])
def fond_oreille(D):return []
PH=(226,24,712,752)   # mèches de la vue de trois quarts, posées à l'échelle 1 dans l'atlas
def cheveux(box):
    from meches_l import meches
    v,N,T,u=meches();x0,y0,w,h=box;return [('Meches',v,N,T,(u*[w-8,h-12]+[x0+4,y0+6])/2048)]
def lin1(x):return (np.asarray(x,float)/255)**2.2
def inter(p,ids,k=1.):
    m=np.zeros((1199,1312),np.uint8);cv2.fillPoly(m,[cv2.convexHull((p[ids,:2]).astype(np.int32))],1);return m
KU=.8473;AXn,EYn,ZXn=297.6,356.,1049.
def FXY(x,y):return (AXn+x/KU)*2,(EYn+(Wi(y)-350.5)/KU)*2          # vue de face (nf.png)
def SXY(z,y):return (ZXn-(z-802.5)/KU-560)*2,(EYn+(Wi(y)-350.5)/KU)*2  # profil (np.png)
def _uni(I,garde,T,s=26,ex=.86):
    """retire l'éclairage peint (basses fréquences), garde le grain et les traits"""
    lum=I.max(-1);w=I[...,2]-I[...,0];pk=(garde&(w>30)&(lum>80)&(lum<250)).astype('f');B=cv2.GaussianBlur(pk,(0,0),s);L=cv2.GaussianBlur(I*pk[...,None],(0,0),s)/np.maximum(B,1e-4)[...,None]
    if T is None:T=np.median(I[(pk>0)&(np.abs(lum-np.percentile(lum[pk>0],66))<8)],0)
    c=np.clip(B*3,0,1)[...,None];g=1+(np.clip(T/np.maximum(L,20),.75,2.2)**ex-1)*c;return I*cv2.GaussianBlur(g.astype('f'),(0,0),6),T
def _bouche_trous(J,ok,T):
    from scipy.ndimage import distance_transform_edt as DT
    d,(a,c)=DT(~ok,return_indices=True);R=J[a,c];R=cv2.GaussianBlur(R,(0,0),14)*.45+T*.55;f=cv2.GaussianBlur((~ok).astype('f'),(0,0),2.5)[...,None];return J*(1-f)+R*f
def vues():
    I=cv2.imread('nf.png').astype('f');q=np.load('nf.npy');h,l=I.shape[:2];lum=I.max(-1);w=I[...,2]-I[...,0];Y,X=np.mgrid[:h,:l].astype('f')
    def P(ids,k=1):
        m=np.zeros((h,l),np.uint8);cv2.fillPoly(m,[cv2.convexHull(q[ids,:2].astype(np.int32))],1);return cv2.dilate(m,np.ones((k,k),np.uint8))>0
    sc=P([276,283,282,295,285,300,293,334,296,336],15)|P([46,53,52,65,55,70,63,105,66,107],15)
    dedans=P([33,263,133,362,61,291,17,1,4,358,129,55,285,152,378,149,361,132,340,111]);peau=cv2.erode(((w>30)&(lum>84)).astype(np.uint8),np.ones((7,7),np.uint8))>0;ok=peau|dedans|sc
    yeux=[[33,133,159,145,158,153,160,144,246,7],[263,362,386,374,385,380,387,373,466,249]];nu=peau&~sc&~P([61,291,0,17,37,267,84,314],9)
    for e in yeux:nu&=~P(e,17)
    J,T=_uni(I,nu,None);print('teinte',T.round())
    for e in yeux:J=cv2.inpaint(np.clip(J,0,255).astype(np.uint8),P(e+([130,243] if 33 in e else [359,463]),13).astype(np.uint8)*255,5,cv2.INPAINT_TELEA).astype('f')
    e=np.zeros((h,l),'f')   # cernes ramenés vers la joue
    for i in([226,31,228,229,230,231,232,233,244,112,243,190,56,28,27,29,30,247,130],[446,261,448,449,450,451,452,453,464,341,463,414,286,258,257,259,260,467,359]):e=np.maximum(e,P(i).astype('f'))
    e=cv2.GaussianBlur(e*(~sc),(0,0),7)[...,None]*.95;b=cv2.GaussianBlur(J,(0,0),9);J=J*(1-e)+e*(T*(b/T)**.12*np.clip(J/np.maximum(b,1),.5,1.5)**.95)
    lv=np.zeros((h,l),np.uint8);cv2.fillPoly(lv,[q[[61,185,40,39,37,0,267,269,270,409,291,308,415,310,311,312,13,82,81,80,191,78],:2].astype(np.int32)],1);lv=cv2.GaussianBlur(lv.astype('f'),(0,0),2.5)[...,None];J=J*(1+.45*lv)
    for sg in(1,-1):
        cx,cy=FXY(sg*31.,336.);k=np.exp(-(((X-cx)/26)**2+((Y-cy)/30)**2))[...,None]*(~sc)[...,None];J=J*(1+.38*k)
    li=np.zeros((h,l),np.uint8);cv2.fillPoly(li,[q[[61,146,91,181,84,17,314,405,321,375,291,308,324,318,402,317,14,87,178,88,95,78],:2].astype(np.int32)],1);li=cv2.GaussianBlur(li.astype('f'),(0,0),2.5)[...,None];J=J*(1-li*np.array([.20,.20,.12],'f'))
    sb=cv2.GaussianBlur((sc&(J.max(-1)<105)).astype('f'),(0,0),2)[...,None];J=J*(1+.45*sb)+5*sb
    J=_bouche_trous(J,ok,T);fr=(1-ss(470,560,Y))*(~sc);fr=cv2.GaussianBlur(fr.astype('f'),(0,0),6)[...,None]*.7;J=J*(1-fr)+fr*(T*(cv2.GaussianBlur(J,(0,0),30)/T)**.25)
    S=cv2.imread('np.png').astype('f');lu=S.max(-1);ws=S[...,2]-S[...,0];Y,X=np.mgrid[:S.shape[0],:S.shape[1]].astype('f');pp=cv2.morphologyEx(((ws>28)&(lu>66)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9),np.uint8));n_,lb,st,_=cv2.connectedComponentsWithStats(pp);g=lb==1+np.argmax(st[1:,4]);g=cv2.erode(cv2.morphologyEx(g.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25),np.uint8)),np.ones((7,7),np.uint8))>0;g&=~((lu<70)&(X>620))|((Y>600)&(Y<900)&(X<640))
    K,_=_uni(S,g&(ws>30),T);K=_bouche_trous(K,g,T);cv2.imwrite('b1.jpg',np.hstack([np.clip(J,0,255),np.clip(K,0,255)])[::2,::2]);return dict(Q=J.astype('f'),T=T,S=K.astype('f'))
def couleur(m,p,n,V,s):
    x,y,z=p.T
    if m=='Coin':
        k=(1-ss(30.5,35,np.abs(x)))[:,None];return lin1([112,116,124])*(1-k)+lin1([84,88,128])*k,np.full(len(p),.35)
    T=lin1(V['T']);ax=np.abs(x);ore=(z>940)&(z<1040)&(ax>112)&(y>300)&(y<446);o=s(V['Q'],*FXY(x,y));o2=s(V['S'],*SXY(z,y));k=ss(.48,.80,np.abs(n[:,0]))*np.where(y<388,ss(90,104,ax),ss(66,92,ax));k=np.where(ore,1.,np.maximum(k,ss(112,122,ax)))[:,None];o=o*(1-k)+o2*k
    f=np.degrees(np.arctan2(x,977-z));r0_,y0_=COU_().arete(f);e=y0_-y;sous=e<.6;av=1-ss(38,88,np.abs(f))   # e : hauteur au-dessus de l'arête de la mâchoire
    w=ss(2,13,e+4*(1-av));dq=np.clip(-e,0,None);af=np.abs(f);w=np.maximum(np.where(sous,0,w),np.maximum(ss(26,58,dq)*sous,ss(46,66,af)))*(1-ss(1062,1085,z));w=np.where(ore,1.,w)[:,None];g_=np.random.default_rng(1).normal(0,1,len(p))[:,None];Tn=T*(1+.035*np.sin(x*.05+2)*np.sin(y*.06)+.018*g_[:,0])[:,None]
    d_=np.clip(-e,0,None);occ=1-.17*av*ss(0,12,d_)*(1-ss(26,92,d_))-.10*(1-ss(0,40,e))*(e>0)*av-.08*sous*av*ss(0,12,d_);Tn=Tn*occ[:,None];o=o*w+Tn*(1-w)
    # joues : traits du bas du visage gardés, front uni ; ligne des cils
    from scipy.interpolate import PchipInterpolator as P_
    hx,hy=np.array(OEIL_HAUT).T;bx,by=np.array(OEIL_BAS).T;a=np.clip(ax,hx[0],hx[-1]);du=P_(hx,hy)(a)-y;dl=y-P_(bx,by)(a);zo=(z<880)*(ax>hx[0]-1.5)*(ax<hx[-1]+3);ep=1.2+1.5*ss(42,76,ax)
    wl=(zo*(dl<-1.)*ss(-9,-7,du)*(1-ss(ep*.55,ep*1.25,du))*(.62+.36*ss(34,44,ax)))[:,None];wb=(zo*ss(-5,-3.5,dl)*(1-ss(.2,1.1,dl))*(du<-3))[:,None]*.55;o=o*(1-wb)+lin1([104,120,176])*wb;o=o*(1-wl)+lin1([18,20,28])*wl
    lf=np.exp(-((y-467.4-2.6*(ax/50)**2)/2.1)**2)*(1-ss(46,56,ax))*(z<835);o=o*(1-.30*lf)[:,None]   # ligne de contact des lèvres
    # cuir chevelu sombre sous les mèches
    h=HL(np.clip(z,700,1200))-y;k=ss(3,17,h+4*np.sin(ax*.55)+3*np.sin(z*.6))*ss(.85,1.1,np.where(ax>90,((z-990-(394-y)*.1)/42)**2+((y-376)/66)**2,9.));o=o*(1-k[:,None])+lin1([19,24,31])*k[:,None]
    r=.58-.05*ss(.62,.9,-n[:,2])*(y<430);lev=((x/48)**2+((y-468)/17)**2<1);r=np.where(lev,.44,r);r=np.where(np.maximum(wl,wb)[:,0]>.25,.9,r);r=r+(.92-r)*np.clip(lf*1.6,0,1);r=np.where(k>.5,1.,r)
    oc=ore&(np.abs(n[:,0])<.35)&(((z-988)/20)**2+((y-392)/24)**2<1);o=np.where(oc[:,None],o*.7,o);return o,r
def queue(out,rug,M,box,L,Z):
    """fibres : châtain très foncé, racines sombres, pointes un peu plus claires"""
    g=np.random.default_rng(3);x0,y0,w,h=box;n=8;R=np.arange(w);fi=np.zeros((h,w),'f')
    for f,q in((1.8,.6),(4,.8),(12,.6)):fi+=q*cv2.resize(g.normal(size=(7,int(w/f)+2)).astype('f'),(w,h),interpolation=cv2.INTER_CUBIC)
    fi/=fi.std();v=np.linspace(0,1,h)[:,None];u=(R/w*n)%1;bord=np.exp(-((u-.5)/.36)**4)[None];l=27+24*v+11*fi*(.6+.8*v)+17*np.clip(fi,0,3)*ss(.2,.7,v);l=np.clip(l*(.55+.45*bord),7,120)[...,None];out[y0:y0+h,x0:x0+w]=lin1(l*np.array([.74,.94,1.22]));rug[y0:y0+h,x0:x0+w]=.95;M[y0:y0+h,x0:x0+w]=np.maximum(M[y0:y0+h,x0:x0+w],0)
IRIS=(22,31,43);GLOBE=(57.5,350.5,11.7)   # centre et rayon de l'iris sur la planche

def recul_oeil(p):
    """coin extérieur de l'œil : profondeur lue sur les vues de trois quarts et de profil (globe, paupières et cils ensemble)"""
    p=p.copy();ax=np.abs(p[:,0]);p[:,2]+=13*ss(60,83,ax)*(1-ss(86,112,ax))*ss(306,336,p[:,1])*(1-ss(372,402,p[:,1]))*(1-ss(880,920,p[:,2]));return p
