from vol import *
import cv2
K=.2385*2.165e-3;S0=1.05;AX=330;EY=351;EZ=803;BEY=1.458;BEZ=.124;REF='gf.npy';RS=1;GLB='ghju-civil-v5';PARTS=['Eyes','Eyelashes','Teeth','Tongue','Mouth'];CADRE=620;ZC=950;ZFIXE=930;REF_BAS=545
_m=cv2.imread('gt-m.png',0)[:,740:1290]>0;_f=np.array([np.argmax(r) if r.any() else 0 for r in _m],float)+740
def profil(y):return float(np.interp(y,np.arange(len(_f)),_f))
OVALE=[(116,404),(113.5,420),(110,436),(105.5,450),(99.5,464),(92,477),(82,490),(70,502),(58,511),(45,518),(30,524),(14,527.5),(0,528)];COUPE=(1068,545)
OR=28.5;BOUCHE=466.4;OZ=802.5;PAUP=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]
LAT={61:806,291:806,48:799,278:799,234:935,454:935,127:905,356:905,132:930,361:930,58:905,288:905,172:878,397:878,136:862,365:862,150:848,379:848,149:832,378:832,50:832,280:832,205:812,425:812,70:812,300:812,105:796,334:796,21:850,251:850,54:825,284:825,103:808,332:808}
def oreille(p):
    # (haut, bas, avant, arrière) de l'oreille d'origine -> planche
    e=(np.abs(p[:,0])>128)&(p[:,1]>300)&(p[:,1]<460)
    R=[]
    for s in(1,-1):
        q=p[e&(p[:,0]*s>0)];h=q[q[:,1].argmin()];b=q[q[:,1].argmax()];a=q[q[:,2].argmin()];r=q[q[:,2].argmax()]
        R+=[(h,(s*131,323,1000)),(b,(s*122,419,972)),(r,(s*136,350,1027)),(a,(s*122,372,962))]
    w=np.argmax(np.abs(p[:,0])*(p[:,1]<470));
    for s in(1,-1):
        q=p[e&(p[:,0]*s>0)];o=q[(q[:,0]*s).argmax()];R.append((o,(s*138,342,1012)))
    # nuque, sommet, menton-cou
    for y,z in((470,1058),(300,1139)):
        k=np.argmin(np.abs(p[:,0])*3+np.abs(p[:,1]-y)*1.-p[:,2]*.6);R.append((p[k],(0,y,z)))
    for y in(560,600,640,680):
        zf,zb,x1=[float(cou.f[i](y)) for i in(2,3,1)];b=np.abs(p[:,1]-y)<9
        if b.sum()<4:continue
        q=p[b];k=np.argmin(q[:,2]+np.abs(q[:,0])*2);R.append((q[k],(0,y,zf)))
        for s in(1,-1):k=np.argmax(q[:,0]*s);R.append((q[k],(s*x1,y,(zf+zb)/2)))
    k=p[:,1].argmin();R.append((p[k],(0,101,970)));return R
crane=Loft([(100,-18,18,940,1005),(104,-45,45,905,1048),(112,-70,70,888,1078),(122,-88,88,872,1092),(145,-110,110,830,1098),(170,-127,127,808,1106),(195,-136.5,136.5,796,1121),(220,-143,143,788,1131),(245,-146.3,146.3,781,1138),(270,-146,146,777,1140),(300,-141.5,141.5,776,1139),(340,-133,133,780,1133),(370,-124,124,780,1127),(395,-113,113,780,1109),(420,-103,103,790,1089),(445,-96,96,800,1071),(470,-90,90,810,1059),(500,-84,84,830,1056)],n=2.15,cap=3)
cou=Loft([(430,-100,100,860,1082),(470,-90,90,875,1058),(500,-83,83,890,1057),(530,-80,80,898,1063),(560,-80,80,904,1072),(590,-82,82,908,1082),(622,-90,90,895,1090),(650,-112,112,876,1095),(690,-150,150,856,1100),(720,-175,175,846,1104)],n=2.2)
HL=PI([700,795,812,850,885,915,945,965,985,1012,1035,1050,1070,1200],[100,196,212,250,292,322,335,330,318,325,400,455,480,490])
def poids_crane(p,p0):
    y=HL(np.clip(p[:,2],700,1200))-p[:,1];w=ss(-14,62,y);ear=ss(120,131,np.abs(p[:,0]))*(p[:,1]>312)*(p[:,1]<430)*(p[:,2]>950)*(p[:,2]<1035);return w*(1-ear),np.c_[np.zeros(len(p)),np.clip(p[:,1],240,430),np.full(len(p),975.)]
def poids_cou(p):
    z=p[:,2];y=p[:,1];return np.clip(ss(520,560,y)+ss(960,1010,z)*ss(445,490,y),0,1)
OEIL_HAUT=[(30.7,358.4),(33.8,355.1),(38.3,350.6),(42.7,346.2),(47.1,342.9),(52.1,341.2),(58.2,340.8),(64.3,341.),(69.3,342.3),(74.3,344.5),(78.7,347.),(81.8,349.8)]
OEIL_BAS=[(30.7,358.4),(33.8,359.2),(38.8,359.3),(45.5,359.5),(52.1,359.8),(58.8,360),(64.9,359.6),(70.9,358),(75.9,355.6),(79.8,352.3),(81.8,349.8)]
LARG=1090;ETIRE=(([0,.27,.5,.73,1],[0,.13,.5,.87,1]),([0,.25,.40,.75,1],[0,.16,.30,.86,1]))
def gorge(a,b):
    th=np.pi*(-.72+1.44*a);y=546+b*178;x0,x1,zf,zb=[f(y) for f in cou.f];n=2.2;c,s=np.sin(th),np.cos(th);q=(np.abs(c)**n+np.abs(s)**n)**(-1/n);k=.985+.025*ss(.3,.45,b);return np.stack([(x0+x1)/2+(x1-x0)/2*c*q*k,y,(zf+zb)/2-(zb-zf)/2*s*q*k],1)
def cheveux(box):
    from tresse import tube,meches
    R=[]
    for m,(v,q,u) in(('Cheveux',tube()),('Meches',meches())):
        T=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);n=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]);N=np.zeros_like(v);[np.add.at(N,T[:,k],n) for k in range(3)]
        if m=='Cheveux':
            _,i=np.unique(v.round(2),axis=0,return_inverse=True);S=np.zeros((i.max()+1,3));np.add.at(S,i,N);N=S[i]
            from tresse import f,L
            s=u[:,1]*L[-1];c=np.stack([f[4](s),f[1](s),f[0](s)],1)
            if (N*(v-c)).sum()<0:N=-N;T=T[:,::-1]
        else:
            s=np.clip(u[:,1],0,1)*L[-1];c=np.stack([f[4](s),f[1](s),f[0](s)],1);k=((N*(v-c)).sum(1)<0);N[k]*=-1;N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)*.5+(v-c)/np.maximum(np.linalg.norm(v-c,axis=1,keepdims=True),1e-6)
        N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);U=u.copy();U[:,0]=np.clip(U[:,0],0,1);R.append((m,v,N,T,(U*[box[2],box[3]]+[box[0],box[1]])/2048))
    return R
AXF=335;AXB=1649
def vues():
    from plan import charge,lignes
    I,m=charge('gt');er=cv2.erode(m.astype(np.uint8),np.ones((3,3),np.uint8))>0;lum=I.max(-1);warm=I[...,2]-I[...,0]
    chaud=er&(warm>14)&(lum>38);F=lignes(I,chaud,0,661,40,720,.8);S=lignes(I,chaud,745,1262,40,720,.8);B=lignes(I,chaud,1322,1983,40,790,.8)
    # yeux ouverts -> teinte des paupières
    p=np.load('gf.npy');o=np.zeros(I.shape[:2],np.uint8)
    for ids in([33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246],[263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]):cv2.fillPoly(o,[cv2.convexHull(p[ids,:2].astype(np.int32))],255)
    o=cv2.erode(o,np.ones((3,3),np.uint8));G=cv2.inpaint(np.clip(F,0,255).astype(np.uint8),o,4,cv2.INPAINT_TELEA).astype('f')
    os_=np.zeros(I.shape[:2],np.uint8);cv2.fillPoly(os_,[np.array([[798,336],[806,333],[828,346],[826,354],[806,362],[799,358]])],255);S=cv2.inpaint(np.clip(S,0,255).astype(np.uint8),os_,4,cv2.INPAINT_TELEA).astype('f')
    # ombres peintes retirées de la peau : la lumière du jeu fait les siennes
    pk=er&(warm>42)&(lum>135)&(lum<250);pk[:,480:512]=False;pk=cv2.erode(pk.astype(np.uint8),np.ones((3,3),np.uint8)).astype('f');pk[525:]=0;L_=cv2.GaussianBlur(lum*pk,(0,0),17);W_=cv2.GaussianBlur(pk,(0,0),17);ref=np.percentile((L_/np.maximum(W_,1e-4))[pk>0],62);gn=np.where(W_>.02,ref/np.maximum(L_/np.maximum(W_,1e-4),1),1.)**.85;gn=cv2.GaussianBlur(np.clip(gn,.85,1.7).astype('f'),(0,0),6);ch_=cv2.GaussianBlur(((lum<115)&(warm<75)).astype('f'),(0,0),4);gn=1+(gn-1)*(1-np.clip(ch_*1.3,0,1))*np.clip(cv2.GaussianBlur(pk,(0,0),7)*2.2-.35,0,1);gn=gn[...,None];F=F*gn;S=S*gn
    # sourcil vu de profil : effacé (la vue de face le porte)
    ob=np.zeros(I.shape[:2],np.uint8);cv2.fillPoly(ob,[np.array([[783,296],[800,290],[840,298],[874,318],[874,334],[850,340],[846,364],[800,370],[784,350]])],255);ob=cv2.GaussianBlur(ob.astype('f')/255,(0,0),3)[...,None];ob=np.clip(ob*1.6,0,1);q_=((I[...,2]-I[...,0]>45)&(lum>172)&er&(ob[...,0]<.01)).astype('f');q_[:,:745]=0;S=S*(1-ob)+ob*cv2.GaussianBlur(I*q_[...,None],(0,0),15)/np.maximum(cv2.GaussianBlur(q_,(0,0),15),1e-4)[...,None]
    # cou : seulement de la peau, prolongée sous le col et le t-shirt
    from scipy.ndimage import distance_transform_edt as DT
    def cou_(J,x0,x1,y0,brute):
        R=I[...,2]-I[...,0];p=er&(R>38)&(I[...,2]>150)&(I[...,1]-I[...,0]>12);p[:y0]=False;p=cv2.erode(p.astype(np.uint8),np.ones((7,7),np.uint8))>0;q=np.zeros_like(p);q[:,x0:x1]=p[:,x0:x1];d,(a,b)=DT(~q,return_indices=True);K_=I[a,b];K_=cv2.GaussianBlur(K_,(0,0),9)*(d>0)[...,None]+K_*(d<=0)[...,None];w=ss(y0+4,y0+40,np.arange(J.shape[0]))[:,None,None] if False else 1.;O=J.copy();m_=(np.arange(J.shape[0])[:,None]>y0)&(np.arange(J.shape[1])[None]>=x0)&(np.arange(J.shape[1])[None]<x1);f_=cv2.GaussianBlur(m_.astype('f'),(0,0),6)[...,None];return (O*(1-f_)+K_*f_).astype('f')
    G=eclaire_yeux(G*gn)
    G=cou_(G,180,490,505,0);S=cou_(S,850,1062,495,0)
    # nuque : peau sous la racine des cheveux, sans la queue
    peau=er&(warm>40)&(lum>120);Bn=lignes(I,peau,1530,1770,470,560,2.);tp=np.array([np.argmax(m[:,c]) if m[:,c].any() else 400 for c in range(I.shape[1])],float);tp[:760]=400;return dict(**trois(G,S,er),tp=tp,Y0=I,F=G,S=S,B=B,N=Bn)
def eclaire_yeux(F):
    """contour des yeux : cernes, creux et cils peints ramenés à la teinte de la joue"""
    Y,X=np.mgrid[:F.shape[0],:F.shape[1]].astype('f');x=np.abs(X-AXF);T=np.median(F[395:412,AXF+58:AXF+82].reshape(-1,3),0)*1.0
    bas_sourcil=np.interp(x,[14,22,30,50,75,95,110],[338,341,337,331,327,325,325]);m=ss(0,5,Y-bas_sourcil)*(1-ss(388,404,Y))*(1-ss(94,110,x))*ss(13,22,x)
    B=cv2.GaussianBlur(F,(0,0),5.);n=T*(B/T)**.22*np.clip(F/np.maximum(B,1),.6,1.5)**.35;m=cv2.GaussianBlur(m.astype('f'),(0,0),1.5)[...,None];return (F*(1-m)+n*m).astype('f')
def couleur(m,p,n,V,s):
    x,y,z=p.T
    if m=='Coin':o=s(V['Y0'],AXF+x,y);return o*1.12,np.full(len(p),.35)
    f=s(V['F'],AXF+x,y);c=s(V['S'],z,y);b=s(V['B'],AXB-x,y)
    if m=='Peau':
        a=np.maximum(-n[:,2],0);sr=np.exp(-((y-312)/26)**2)*(z<885)*(1-ss(86,97,np.abs(x)));sr=np.maximum(sr,np.exp(-((y-470)/30)**4)*(1-ss(52,70,np.abs(x)))*(z<885));wf=ss(.30-.22*sr,.74-.36*sr,a)*(1-ss(905,960,z))+.02*(z<900);wb=ss(.45,.85,np.maximum(n[:,2],0))*ss(1024,1085,z);ws=np.maximum(1-wf-wb,0)*ss(.02,.35,np.abs(n[:,0])+.5*np.abs(n[:,1])*(z>900))+1e-3
        nb=s(V['N'],AXB-x,np.clip(y,475,555));k=ss(452,476,y)[:,None];b=b*(1-k)+nb*k
        o=(c*ws[:,None]+f*wf[:,None]+b*wb[:,None])/(ws+wf+wb)[:,None]
        # joue, tempe et mâchoire : vue de trois quarts
        if 'Q' in V:
            uq=PROJ(V['cam'],V['C0'],np.c_[np.abs(x),y,z]);q_=s(V['Q'],uq[:,0],uq[:,1])*V['gq'];sa=np.sin(V['cam'][0]);ca=np.cos(V['cam'][0]);dq=np.sign(x)*n[:,0]*sa-n[:,2]*ca;wq=ss(.62,.93,dq)*(1-ss(.70,.93,a))*(1-ss(935,962,z))*(1-sr)*ss(8,-12,HL(np.clip(z,700,1200))-y+10)*(1-ss(488,522,y));wq=wq[:,None];o=o*(1-wq)+q_*wq
        # bord des paupières : ligne sombre des cils en haut, chair claire en bas
        from scipy.interpolate import PchipInterpolator as PI_
        hx,hy=np.array(OEIL_HAUT).T;bx,by=np.array(OEIL_BAS).T;ax=np.clip(np.abs(x),hx[0],hx[-1]);du=PI_(hx,hy)(ax)-y;dl=y-PI_(bx,by)(ax);zo=(z<880)*(np.abs(x)>hx[0]-1.5)*(np.abs(x)<hx[-1]+3);ep=1.0+1.7*ss(42,76,ax);wl=zo*(dl<-1.)*ss(-9,-7,du)*(1-ss(ep*.55,ep*1.25,du))*(.6+.38*ss(34,44,ax));wl=wl[:,None];wb_=(zo*ss(-5,-3.5,dl)*(1-ss(.2,1.1,dl))*(du<-3))[:,None]*.6;o=o*(1-wb_)+lin1([112,132,188])*wb_;o=o*(1-wl)+lin1([20,24,36])*wl
        # dessus du crâne : mèches tirées vers l'élastique
        u_=ss(.45,.85,-n[:,1])*ss(-4,14,HL(np.clip(z,700,1200))-y+24);zt=np.interp(z,np.arange(len(V['tp'])),V['tp']);d_=s(V['S'],z,zt+15+np.abs(x+9*np.sin(z*.05))*.75);o=o*(1-u_[:,None])+d_*u_[:,None]
        # chevelure des côtés : mèches de la vue de trois quarts
        if 'Q0' in V:
            hq=s(V['Q0'],uq[:,0],uq[:,1]);wh=ss(.30,.62,dq)*ss(-16,2,HL(np.clip(z,700,1200))-y)*(1-ss(1030,1052,z))*(1-ss(950,962,z)*ss(300,316,y));wh=wh[:,None];o=o*(1-wh)+hq*wh
        # rugosité : cheveux satinés, lèvres, zone T
        l=o.mean(1);sat=(o[:,2]-o[:,0])/np.maximum(o[:,2],1e-4);h=np.clip(HL(np.clip(z,700,1200))-y,-30,60);t_=(ss(.16,.40,l)*ss(2,16,h))[:,None];o=o*(1-t_*np.array([.22,.18,.14]));r=.56+.06*ss(0,25,h)+.2*ss(0,25,h)*ss(.2,.7,-n[:,1])-.05*ss(.62,.9,-n[:,2])*(y<430);lev=((x/48)**2+((y-468)/17)**2<1);r=np.where(lev,.40,r);r=np.where(np.maximum(wl,wb_)[:,0]>.25,.9,r);oc=((z-990)/17)**2+((y-392)/20)**2<1;o=np.where((oc&(np.abs(n[:,0])<.55))[:,None],o*.55,o);return o,r
    a=n[:,2];top=ss(150,95,y) if False else 1-ss(95,150,y);wb=ss(-.1,.75,a);ws=ss(.35,.85,np.abs(n[:,0]))+.02+(a<0)*.9*(1-top);wf=ss(.1,.7,-a)*top
    q=np.abs(y-110)*0;el=(z<1062+ (y-118)*-.0)&(y>92)&(y<150);o=(c*ws[:,None]+b*wb[:,None]+f*wf[:,None])/(ws+wb+wf)[:,None];o=o*(1-.35*((a<-.2)&(y>150))[:,None])
    from tresse import f as ft
    k=(z*.81-y*.59);k0=1068*.81-122*.59;e=(np.abs(k-k0)<16)&(y<165);o=np.where(e[:,None],lin1(24+7*np.sin((k-k0)*1.1))[:,None]*np.ones(3),o);return o,np.where(e,.85,.62)
def lin1(x):return (np.asarray(x,float)/255)**2.2

def fond_oreille(D):
    from scipy.interpolate import RBFInterpolator
    x=D['Skin|x'];R=[]
    for s in(1,-1):
        m=(x[:,0]*s>90)&(x[:,2]>930)&(x[:,2]<1022)&(x[:,1]>335)&(x[:,1]<402);q=x[m];zy=np.c_[q[:,2],q[:,1]];b=np.round(zy/9).astype(int);k=[np.where((b==c).all(1))[0] for c in np.unique(b,axis=0)];i=np.array([j[np.argmin(q[j,0]*s)] for j in k]);f=RBFInterpolator(zy[i]+np.random.default_rng(1).normal(0,.01,(len(i),2)),q[i,0]*s,smoothing=60)
        a,c=np.meshgrid(np.linspace(948,1010,9),np.linspace(328,403,8),indexing='ij');g=np.c_[a.ravel(),c.ravel()];v=np.c_[np.clip(f(g)-1.2,0,126)*s,g[:,1],g[:,0]];j=(np.arange(8)[:,None]*8+np.arange(7)).ravel();T=np.concatenate([np.stack([j,j+8,j+9],1),np.stack([j,j+9,j+1],1)]);T=T if s<0 else T[:,::-1]
        n_=np.cross(v[T[0,1]]-v[T[0,0]],v[T[0,2]]-v[T[0,0]]);T=T[:,::-1] if n_[0]*s<0 else T;R.append((v,np.tile([s,0,0.],(len(v),1)),T,np.c_[(a.ravel()-948)/62,(c.ravel()-328)/75]))
    return R

def PROJ(p,C0,X):
    ya,pi,ro,s,tx,ty,pe=p;V=X-C0;cy,sy=np.cos(ya),np.sin(ya);x=V[:,0]*cy+V[:,2]*sy;z=-V[:,0]*sy+V[:,2]*cy;y=V[:,1]*np.cos(pi)-z*np.sin(pi);z=V[:,1]*np.sin(pi)+z*np.cos(pi);k=s/(1+pe*z*1e-3);x,y=x*k,y*k;c,d=np.cos(ro),np.sin(ro);return np.c_[x*c-y*d+tx,x*d+y*c+ty]
def trois(G,S,er):
    """vue de trois quarts : ombres adoucies, teinte ramenée à celle de la face"""
    T=np.load('ghju-3q.npz');I=cv2.imread('q.png').astype('f');lum=I.max(-1);w=I[...,2]-I[...,0];pk=((w>42)&(lum>130)&(lum<252)).astype('f');pk[748:]=0;pk=cv2.erode(pk,np.ones((5,5)));A=cv2.GaussianBlur(lum*pk,(0,0),26);B=cv2.GaussianBlur(pk,(0,0),26);r=np.percentile((A/np.maximum(B,1e-4))[pk>0],62);g=np.where(B>.02,r/np.maximum(A/np.maximum(B,1e-4),1),1.)**.85;g=cv2.GaussianBlur(np.clip(g,.85,1.75).astype('f'),(0,0),8);I=I*g[...,None]
    D=np.load('ghju-tete.npz');x=D['Skin|x'];m=(x[:,0]>38)&(x[:,0]<78)&(x[:,1]>385)&(x[:,1]<450)&(x[:,2]<880);p=x[m];u=PROJ(T['cam'],T['C0'],p);a=lin1(cv2.remap(I,u[:,:1].astype('f'),u[:,1:].astype('f'),1)[:,0]);b=lin1(cv2.remap(G,(AXF+p[:,:1]).astype('f'),p[:,1:2].astype('f'),1)[:,0]);gq=np.median(b,0)/np.median(a,0);print('gain 3/4',gq.round(2));return dict(Q=I,Q0=cv2.imread('q.png').astype('f'),cam=T['cam'],C0=T['C0'],gq=gq)

QUEUE=np.array([(800,160,705,95),(818,166,755,27),(848,195,858,42),(868,245,925,118),(880,310,982,250),(880,400,984,400),(870,490,1016,480),(858,540,1030,540),(834,600,1025,600),(816,645,1010,645),(813,685,1013,685),(827,725,1032,725),(843,765,1048,765),(857,830,1054,830),(896,868,1050,860),(925,905,1058,905),(985,950,1070,950),(1018,990,1074,990),(1040,1035,1071,1035)],float)
def queue(out,rug,M,box,L,Z):
    """texture de la queue : bande déroulée de la vue de trois quarts, deux tours, raccords fondus"""
    q=QUEUE;m=(q[:,:2]+q[:,2:])/2;a=np.r_[0,np.cumsum(np.hypot(*np.diff(m,axis=0).T))];a/=a[-1];F=[PI(a,q[:,k]) for k in range(4)];I=cv2.imread('q.png').astype('f')
    X,Y=np.meshgrid(np.arange(box[2]),np.arange(box[3]));u=X/box[2];v=Y/box[3];s=v*L
    def prise(t):
        t=.05+.90*t;x=F[0](v)*(1-t)+F[2](v)*t;y=F[1](v)*(1-t)+F[3](v)*t;return lin1(np.clip(cv2.remap(I,x.astype('f'),y.astype('f'),cv2.INTER_CUBIC),0,255))
    t=((u+.25)*2)%1;f=.22;c=prise(t*(1-f)+f*.5) ;w=np.clip((t-(1-f))/f,0,1);w=(w*w*(3-2*w))[...,None];c=prise(np.minimum(t*(1-f)+f,1))*(1-w)+prise(np.maximum((t-(1-f))*(1-f),0)+0*t)*w
    x0,y0=box[:2];R=out[y0:y0+box[3],x0:x0+box[2]];k=ss(34,46,s)[...,None];R[:]=R*(1-k)+c*k;rug[y0:y0+box[3],x0:x0+box[2]]=np.where(k[...,0]>.5,.58,.85);M[y0:y0+box[3],x0:x0+box[2]]=np.maximum(M[y0:y0+box[3],x0:x0+box[2]],0)
