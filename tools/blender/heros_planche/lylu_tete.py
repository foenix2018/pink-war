# LYLU : tête. Repère de travail = celui de GHJU (yeux, nez, bouche communs) ; W ramène le menton et le cou de LYLU dans ce repère, Wi les rétablit.
from vol import *
import cv2
import ghju_tete as GT
K=GT.K;S0=1.05;AX=335;EY=351;EZ=803;BEY=1.458;BEZ=.124;REF='lgf.npy';RS=1;GLB='ghju-civil-v5';PARTS=GT.PARTS;CADRE=620;ZC=950;ZFIXE=930;REF_BAS=545
AXF=335;AXB=1649;PAUP=GT.PAUP
KF=4.3487;SAX,SEY,SZ,SBX=498.07,79.04,955.7,1491.2   # planche corps -> repère tête
_v=[-100,0,100,200,300,350,400,430,470,487,518,558,604,700,900];_g=[-100,0,100,200,300,350,400,429,466.4,483,502,527.5,574,674,874]
W=PI(_v,_g);Wi=PI(_g,_v)
_m=cv2.imread('lt-m.png',0)[:,735:1290]>0 if __import__('os').path.exists('lt-m.png') else np.zeros((793,555),bool)
_f=np.array([np.argmax(r) if r.any() else 0 for r in _m],float)+735;_f=np.convolve(np.pad(_f,3,'edge'),np.array([1,2,3,4,3,2,1])/16,'valid')
def profil(y):return float(np.interp(y,np.arange(len(_f)),_f))
OVALE=[(121,404),(119,420),(116,436),(111.5,450),(104.5,464),(96,477),(85.5,490),(73,502),(60,511),(46,518),(30,524),(14,527.5),(0,528)];COUPE=(1068,545)
OR=28.5;BOUCHE=466.4;OZ=802.5
crane=Loft([(150,-20,20,930,1010),(154,-52,52,893,1050),(162,-78,78,870,1078),(174,-98,98,848,1096),(192,-114,114,828,1110),(212,-125,125,812,1120),(238,-133,133,801,1128),(265,-137,137,795,1132),(295,-137,137,794,1133),(330,-134,134,796,1130),(365,-129,129,800,1123),(400,-122,122,806,1112),(430,-114,114,815,1098),(460,-106,106,824,1085),(490,-101,101,840,1078),(510,-100,100,850,1076)],n=2.15,cap=3)
cou=Loft([(430,-106,106,856,1088),(470,-101,101,866,1080),(500,-100,100,870,1078),(530,-99,99,872,1080),(556,-101,101,877,1084),(572,-107,107,883,1088),(588,-119,119,888,1090),(606,-133,133,893,1093),(624,-145,145,896,1096),(650,-162,162,898,1102),(690,-170,170,890,1110),(720,-175,175,880,1118)],n=2.2)
HL=PI([700,790,806,830,862,884,900,922,938,952,985,1012,1030,1050,1070,1200],[172,240,247,256,274,322,372,404,398,358,350,366,446,480,496,500])
def poids_crane(p,p0):
    y=HL(np.clip(p[:,2],700,1200))-p[:,1];w=ss(-10,56,y);ear=ss(118,129,np.abs(p[:,0]))*(p[:,1]>336)*(p[:,1]<450)*(p[:,2]>948)*(p[:,2]<1028);return w*(1-ear),np.c_[np.zeros(len(p)),np.clip(p[:,1],270,430),np.full(len(p),970.)]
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
OREILLE=(np.array([326,336,348,366,385,398,408,418,430.]),np.array([139,147,152,155,153,148,142,134,124.]))
# paupières : ouverture lue sur la vue de trois quarts, ramenée de face
OEIL_HAUT=[(30.7, 356.2), (34, 353.85), (38.3, 350.77), (42.7, 347.68), (47.1, 345.17), (52.1, 343.7), (58.2, 343.3), (64.3, 343.34), (69.3, 343.93), (74.3, 344.9), (78.7, 346.42), (81.8, 348.6)]
OEIL_BAS=[(30.7, 356.2), (34, 356.04), (38.8, 355.99), (45.5, 355.85), (52.1, 355.9), (58.8, 355.7), (64.9, 355.13), (70.9, 353.89), (75.9, 352.14), (79.8, 349.71), (81.8, 348.6)]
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
    ax=np.abs(P[:,0]);dy=P[:,1]+2728;dz=P[:,2]+72;h=np.clip(ax-126,0,None);V=np.c_[125+(ax-126)*1.0+h*.28,394+dy*1.0,986+dz*1.24+dy*.05];an=(d>1.35)&(d<1.8);V[:,0]+=np.median((np.abs(U[:,0])-V[:,0])[an])*1.;print('oreille : décalage',np.median((np.abs(U[:,0])-V[:,0])[an]).round(2),'max',V[d<1,0].max().round(1))
    w=(1-ss(1.05,2.6,d))[:,None];V[:,0]*=np.sign(U[:,0]);return U*(1-w)+V*w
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
    v,N,T,u,f=meches();x0,y0,w,h=box;uv=np.where(f[:,None]>0,u-[PH[0],PH[1]]+[x0+4,y0+2],u*[w-8,h-PH[3]-12]+[x0+4,y0+PH[3]+8]);return [('Meches',v,N,T,uv/2048)]
def lin1(x):return (np.asarray(x,float)/255)**2.2
def inter(p,ids,k=1.):
    m=np.zeros((1199,1312),np.uint8);cv2.fillPoly(m,[cv2.convexHull((p[ids,:2]).astype(np.int32))],1);return m
def vues():
    I=cv2.imread('lq.png').astype('f');q=np.load('lq.npy');lum=I.max(-1);w=I[...,2]-I[...,0];Y,X=np.mgrid[:1199,:1312].astype('f')
    # visage sous les sourcils : tout est gardé ; ailleurs, seulement la peau
    B1=[276,283,282,295,285,300,293,334,296,336];B2=[46,53,52,65,55,70,63,105,66,107]
    dedans=inter(q,[33,263,133,362,61,291,17,1,4,358,129,55,285,152,378,149,361,340,346]);sc=cv2.dilate(np.maximum(inter(q,B1),inter(q,B2)),np.ones((5,5),np.uint8));sc[(cv2.GaussianBlur(lum,(0,0),1.2)<46)&(Y<425)]=0
    peau=(w>30)&(lum>88)&(X>370)&(Y<960);peau=cv2.erode(peau.astype(np.uint8),np.ones((7,7),np.uint8))>0;ok=peau|(dedans>0)|(sc>0);ok&=~((X>690)&(Y<470)&(lum<95));ok[815:]&=(X[815:]<820)
    # ombres peintes retirées
    pk=(peau&(lum>95)&(lum<252)).astype('f');pk[(sc>0)|(inter(q,[61,291,0,17,37,267,84,314])>0)]=0
    for ids in([33,133,159,145,158,153,160,144],[263,362,386,374,385,380,387,373]):pk[cv2.dilate(inter(q,ids),np.ones((15,15),np.uint8))>0]=0
    def bas(J,s):
        o=cv2.GaussianBlur(J*(pk if J.ndim==2 else pk[...,None]),(0,0),s);d=np.maximum(cv2.GaussianBlur(pk,(0,0),s),1e-4);return o/(d if J.ndim==2 else d[...,None])
    ref=np.percentile(bas(lum,24)[pk>0],66);T=np.median(I[(pk>0)&(np.abs(lum-ref)<8)],0);print('teinte',T);L=bas(I,24);g=np.clip((T/np.maximum(L,20)),.8,2.4)**.86;couv=np.clip(cv2.GaussianBlur(pk,(0,0),10)*3,0,1)[...,None];g=1+(g-1)*couv;g=cv2.GaussianBlur(g.astype('f'),(0,0),5);J=I*g
    # yeux : paupières recouvertes de peau
    for ids in([33,133,159,145,158,153,160,144,246,7],[263,362,386,374,385,380,387,373,466,249]):
        o=inter(q,ids)*255;J=cv2.inpaint(np.clip(J,0,255).astype(np.uint8),o,4,cv2.INPAINT_TELEA).astype('f')
    tr_=np.zeros(I.shape[:2],np.uint8);tr_[352:412,598:628]=1;tr_[372:428,416:438]=1;tr_[(lum>74)]=0;tr_=cv2.dilate(tr_,np.ones((5,5),np.uint8));J=cv2.inpaint(np.clip(J,0,255).astype(np.uint8),tr_*255,3,cv2.INPAINT_TELEA).astype('f')
    # cernes et creux du regard ramenés à la joue
    e=np.zeros(I.shape[:2],'f')
    for ids in([226,31,228,229,230,231,232,233,244,112,243,190,56,28,27,29,30,247,130],[446,261,448,449,450,451,452,453,464,341,463,414,286,258,257,259,260,467,359]):e=np.maximum(e,inter(q,ids).astype('f'))
    hp=np.maximum(inter(q,[226,31,130,33,133,190,56,28,27,29,30,247,161,159,157]),inter(q,[446,261,359,263,362,414,286,258,257,259,260,467,388,386,384])).astype('f');e=e*(1-.55*hp)
    e=cv2.GaussianBlur(e*(sc==0),(0,0),7)[...,None];b=cv2.GaussianBlur(J,(0,0),9);J=J*(1-e)+e*(T*(b/T)**.25*np.clip(J/np.maximum(b,1),.6,1.5)**.45)
    # lèvre du haut et commissures : ombre peinte atténuée
    lv=cv2.GaussianBlur(cv2.erode(cv2.fillPoly(np.zeros(I.shape[:2],np.uint8),[q[[61,185,40,39,37,0,267,269,270,409,291,308,415,310,311,312,13,82,81,80,191,78],:2].astype(np.int32)],1),np.ones((3,3),np.uint8)).astype('f'),(0,0),2)[...,None];J=J*(1+.42*lv)
    for i,dx in((291,13),(61,-9)):
        cx,cy=q[i,0]+dx,q[i,1]+2;k=np.exp(-(((X-cx)/13)**2+((Y-cy)/13)**2))[...,None]*.7;J=J*(1-k)+k*T*.97
    # cheveux retirés du front et des tempes
    from scipy.ndimage import distance_transform_edt as DT
    d,(a,c)=DT(~ok,return_indices=True);R=J[a,c];R=cv2.GaussianBlur(R,(0,0),14)*.45+T*.55;f=cv2.GaussianBlur((~ok).astype('f'),(0,0),2.2)[...,None];J=J*(1-f)+R*f
    fr=((1-ss(352,384,Y))*(sc==0)).astype('f');fr=cv2.GaussianBlur(fr,(0,0),6)[...,None]*.85;J=J*(1-fr)+fr*(T*(cv2.GaussianBlur(J,(0,0),30)/T)**.25)
    c3=np.load('lylu-3q.npz');cv2.imwrite('lq-peau.png',np.clip(J,0,255));return dict(Q=J.astype('f'),T=T,cam=c3['cam'],C0=c3['C0'],Q0=I)
def couleur(m,p,n,V,s):
    x,y,z=p.T
    if m=='Coin':return np.tile(lin1([84,92,142]),(len(p),1)),np.full(len(p),.35)
    T=lin1(V['T']);ax=np.abs(x);uq=PROJ(V['cam'],V['C0'],np.c_[ax,y,z]);o=s(V['Q'],uq[:,0],uq[:,1]);sa,ca=np.sin(V['cam'][0]),np.cos(V['cam'][0]);dq=np.sign(x)*n[:,0]*sa-n[:,2]*ca;ore=(z>947)&(z<1026)&(ax>112)&(y>336)&(y<452)
    w=ss(.12,.45,dq)*(1-ss(985,1030,z));w=np.where(ore,ss(-.05,.25,dq+.3),w)*(1-ss(560,585,y));w=w*(1-ss(520,532,y)) if 0 else w
    f=np.degrees(np.arctan2(x,977-z));r0_,y0_=COU_().arete(f);e=y0_-y;sous=e<.6;av=1-ss(38,88,np.abs(f))   # e : hauteur au-dessus de l'arête de la mâchoire
    w=np.where(ore,w,w*ss(2,13,e+4*(1-av)));w=np.where(sous,0,w)[:,None];g_=np.random.default_rng(1).normal(0,1,len(p))[:,None];Tn=T*(1+.035*np.sin(x*.05+2)*np.sin(y*.06)+.018*g_[:,0])[:,None]
    d_=np.clip(-e,0,None);occ=1-.17*av*ss(0,12,d_)*(1-ss(26,92,d_))-.10*(1-ss(0,40,e))*(e>0)*av-.08*sous*av*ss(0,12,d_);Tn=Tn*occ[:,None];o=o*w+Tn*(1-w)
    # joues : traits du bas du visage gardés, front uni ; ligne des cils
    from scipy.interpolate import PchipInterpolator as P_
    hx,hy=np.array(OEIL_HAUT).T;bx,by=np.array(OEIL_BAS).T;a=np.clip(ax,hx[0],hx[-1]);du=P_(hx,hy)(a)-y;dl=y-P_(bx,by)(a);zo=(z<880)*(ax>hx[0]-1.5)*(ax<hx[-1]+3);ep=1.2+1.5*ss(42,76,ax)
    wl=(zo*(dl<-1.)*ss(-9,-7,du)*(1-ss(ep*.55,ep*1.25,du))*(.62+.36*ss(34,44,ax)))[:,None];wb=(zo*ss(-5,-3.5,dl)*(1-ss(.2,1.1,dl))*(du<-3))[:,None]*.55;o=o*(1-wb)+lin1([104,120,176])*wb;o=o*(1-wl)+lin1([18,20,28])*wl
    lf=np.exp(-((y-467.4-2.6*(ax/50)**2)/2.1)**2)*(1-ss(46,56,ax))*(z<835);o=o*(1-.62*lf)[:,None]   # ligne de contact des lèvres
    # cuir chevelu sombre sous les mèches
    h=HL(np.clip(z,700,1200))-y;k=ss(3,17,h+4*np.sin(ax*.55)+3*np.sin(z*.6))*ss(.85,1.1,np.where(ax>90,((z-986-(394-y)*.1)/37)**2+((y-396)/52)**2,9.));o=o*(1-k[:,None])+lin1([14,13,15])*k[:,None]
    r=.58-.05*ss(.62,.9,-n[:,2])*(y<430);lev=((x/48)**2+((y-468)/17)**2<1);r=np.where(lev,.44,r);r=np.where(np.maximum(wl,wb)[:,0]>.25,.9,r);r=r+(.92-r)*np.clip(lf*1.6,0,1);r=np.where(k>.5,1.,r)
    oc=ore&(np.abs(n[:,0])<.35)&(((z-988)/20)**2+((y-392)/24)**2<1);o=np.where(oc[:,None],o*.7,o);return o,r
def queue(out,rug,M,box,L,Z):
    """photo des mèches (fond remplacé par les mèches voisines) + bandes de fibres pour l'arrière"""
    from scipy.ndimage import distance_transform_edt as DT
    g=np.random.default_rng(3);x0,y0,w,h=box;I=cv2.imread('lq.png').astype('f');K=masque_ch();d,(a,c)=DT(~K,return_indices=True);J=I[a,c];X,Y,W_,H_=PH;P=J[Y:Y+H_,X:X+W_];d_=d[Y:Y+H_,X:X+W_];k_=np.maximum(ss(3,12,d_),ss(8,20,P[...,2]-P[...,0]))[...,None];k_=np.maximum(k_,cv2.GaussianBlur(k_.astype('f'),(0,0),1.5)[...,None]);P=np.clip(P*(1-k_)+np.array([36.,32.,35.])*k_,4,200);out[y0:y0+h,x0:x0+w]=lin1([24,22,24]);out[y0+2:y0+2+H_,x0+4:x0+4+W_]=lin1(P);rug[y0:y0+h,x0:x0+w]=.8
    y1=y0+H_+4;h1=h-H_-4;n=8;R=np.arange(w);fi=np.zeros((h1,w),'f')
    for f,q in((2.2,.55),(5,.8),(13,.6)):fi+=q*cv2.resize(g.normal(size=(5,int(w/f)+2)).astype('f'),(w,h1),interpolation=cv2.INTER_CUBIC)
    fi/=fi.std();v=np.linspace(0,1,h1)[:,None];u=(R/w*n)%1;bord=np.exp(-((u-.5)/.36)**4)[None];l=31+7*fi+12*np.exp(-((v-.40)/.24)**2)*np.clip(fi+.5,0,3)*.7;l=np.clip(l*(.6+.4*bord),9,105)[...,None];out[y1:y1+h1,x0:x0+w]=lin1(l*np.array([1.,.96,1.]));M[y0:y0+h,x0:x0+w]=np.maximum(M[y0:y0+h,x0:x0+w],0)
def masque_ch():
    I=cv2.imread('lq.png').astype(int);m=(I.max(-1)>0);q=np.load('lq.npy');fond=(I[...,0]-I[...,2]>9);peau=(I[...,2]-I[...,0]>26)&(I.max(-1)>70);K=~fond&~peau;K[790:]=False;K[:,:226]=False;K[:,945:]=False;K&=~(inter(q,[33,133,263,362,61,291,152,4,55,285,300,70,105,334,361,132,365,397])>0);K=cv2.morphologyEx(K.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(K);k=1+np.argmax(st[1:,4]);return cv2.erode((l==k).astype(np.uint8),np.ones((3,3),np.uint8))>0
IRIS=(15,24,46)
