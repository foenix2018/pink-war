# assemble tenue + tête + mains sur le squelette civil : python monter.py ghju sortie.glb
import sys,os,json,io,numpy as np,cv2,importlib
sys.path.insert(0,'.');sys.path.insert(0,'.');from glb import Glb;from vol import ss
nom,sortie=sys.argv[1:3];H=importlib.import_module(nom+'_os');S,SOL,Z0=H.S,H.SOL,H.Z0
g=Glb(H.SOURCE);j=g.j;N=j['nodes'];pa={c:i for i,n in enumerate(N) for c in n.get('children',[])};sk=j['skins'][0];JO=sk['joints'];NJ=len(JO);nom_=[N[i]['name'] for i in JO];I={n:k for k,n in enumerate(nom_)};pj=[JO.index(pa[i]) if pa.get(i) in JO else -1 for i in JO]
def Rq(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
ordre=[];
def visite(k):
    ordre.append(k);[visite(c) for c in range(NJ) if pj[c]==k]
visite(pj.index(-1))
R0=np.zeros((NJ,3,3));P0=np.zeros((NJ,3));L0=np.zeros((NJ,3))
for k in ordre:
    n=N[JO[k]];r=Rq(n.get('rotation',[0,0,0,1]));t=np.array(n.get('translation',[0,0,0.]));L0[k]=t;R0[k],P0[k]=(r,t) if pj[k]<0 else (R0[pj[k]]@r,P0[pj[k]]+R0[pj[k]]@t)
M_=lambda p:np.stack([np.asarray(p)[...,0]*S,(SOL-np.asarray(p)[...,1])*S,-(np.asarray(p)[...,2]-Z0)*S],-1)
def swing(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
JS=np.full((NJ,3),np.nan)
for n,p in H.OS.items():
    if n in I:JS[I[n]]=M_(p)
    else:JS[I['Left'+n]]=M_(p);JS[I['Right'+n]]=M_(np.array(p)*[-1,1,1])
SUITE={'UpLeg':'Leg','Leg':'Foot','Foot':'ToeBase','ToeBase':'Toe_End','Arm':'ForeArm','ForeArm':'Hand'}
Rs=R0.copy();Js=np.zeros((NJ,3));P1=np.zeros((NJ,3));L1=L0.copy()
for k in ordre:
    n=nom_[k];b=n.replace('Left','').replace('Right','');c=n.replace(b,'');q=pj[k]
    if b in SUITE and c:
        f=I[c+SUITE[b]];Rs[k]=swing(P0[f]-P0[k],JS[f]-JS[k])@R0[k]
    elif q>=0 and not(b in('Shoulder','UpLeg') ):Rs[k]=(Rs[q]@R0[q].T@R0[k]) if ('Hand' in n or n=='WeaponR') else R0[k]
    Js[k]=JS[k] if not np.isnan(JS[k,0]) else Js[q]+Rs[q]@L0[k]
    if q>=0:L1[k]=Rs[q].T@(Js[k]-Js[q]);P1[k]=P1[q]+R0[q]@L1[k]
    else:L1[k]=P1[k]=Js[k]
# matrices pose planche <- repos
A=np.einsum('nij,nkj->nik',Rs,R0);B=Js-np.einsum('nij,nj->ni',A,P1)
def depose(v,n,w,m=None):
    Q=np.einsum('vn,nij->vij',w,A);t=w@B;Qi=np.linalg.inv(Q);r=np.einsum('vij,vj->vi',Qi,v-t);nn=np.einsum('vji,vj->vi',Q,n);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9);return r,nn,(None if m is None else np.einsum('vij,mvj->mvi',Qi,m))
def nul(n):return np.zeros((n,NJ))
def lisser(v,t,w,n,masque=None):
    _,i=np.unique(v.round(3),axis=0,return_inverse=True);i=i.ravel();K=i.max()+1;U=np.zeros((K,NJ));U[i]=w;T=i[t];e=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0);from scipy.sparse import coo_matrix
    G=coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(K,K)).tocsr();d=np.maximum(np.asarray(G.sum(1)),1);mk=np.ones(K) if masque is None else np.bincount(i,masque,K)/np.bincount(i,minlength=K);mk=mk[:,None]
    for _ in range(n):U+=.6*mk*(G@U/d-U)
    return U[i]
solP=((SOL-H.SEMELLE)*S)
F=[]  # pièces : materiau, v monde repos, n, uv, t, w, morphs
def soude(v,n,t,uvc,w):
    c=np.c_[t.reshape(-1),(uvc.reshape(-1,2)*8192).round()];u,k,inv=np.unique(c,axis=0,return_index=True,return_inverse=True);o=t.reshape(-1)[k];return v[o],n[o],w[o],uvc.reshape(-1,2)[k],inv.reshape(-1,3)
D=np.load(nom+'-red.npz');U=np.load(nom+'-uv.npz')
for p,mat in H.PIECES.items():
    v,t,n=D[p+'_v'].astype(float),D[p+'_t'],D[p+'_n'].astype(float);uv=U[p+'_uv'].astype(float)
    for sg in((1,-1) if p in H.MIROIR else (1,)):
        vv=v*[sg,1,1];nn=n*[sg,1,1];tt=t if sg>0 else t[:,::-1];uu=uv if sg>0 else uv[:,::-1];w=nul(len(v));H.poids(p,vv,tt,w,I);w=lisser(vv,tt,w,H.LISSE.get(p,12));w/=w.sum(1,keepdims=True)
        a,b,c,q,T=soude(vv,nn,tt,uu,w);r,rn,_=depose(M_(a),b*[1,-1,-1],c);F.append([mat,r,rn,q,T,c,None])
# tête
BA=np.load(getattr(H,'BASE','base-%s.npz'%nom),allow_pickle=True);T_=np.load(nom+'-tete.npz',allow_pickle=True);G_=np.load(nom+'-tetefin.npz');DEF=getattr(H,'DEF',lambda x:x);h2b=lambda x:(lambda x:np.c_[x[:,0]*H.KT,H.YT+H.KT*x[:,1],H.ZT+H.KT*x[:,2]])(DEF(x));LM=np.array([1,-1,-1])*H.KT*S
osv5=[str(o) for o in BA['os']];assert osv5==nom_
def dense(jj,ww):
    w=nul(len(jj));[np.add.at(w,(np.arange(len(jj)),jj[:,k]),ww[:,k]) for k in range(4)];return w/w.sum(1,keepdims=True)
def ajoute(mat,x,n,uv,t,w,m=None):
    r,rn,mm=depose(M_(h2b(x)),n*[1,-1,-1],w,None if m is None else m*LM);F.append([mat,r,rn,uv,t,w,mm])
wS=dense(BA['Skin|j'],BA['Skin|w'])[T_['src']];x=T_['Skin|x'];b=h2b(x);cou=ss(*getattr(H,'COU',(133,147)),b[:,1]);wc=nul(len(x));H.poids_cou(b,wc,I);wS=wS*(1-cou[:,None])+wc*cou[:,None];wS=lisser(x,G_['0|Peau|t'],wS,10);wS/=wS.sum(1,keepdims=True)
ajoute('Skin',x,G_['0|Peau|n'],G_['0|Peau|uv'],G_['0|Peau|t'],wS,T_['Skin|m'])
for k in sorted({k.rsplit('|',1)[0] for k in G_.files},key=lambda s:int(s.split('|')[0]))[1:]:
    mt=k.split('|')[1];x=G_[k+'|v'];w=nul(len(x))
    if mt in('Cheveux','Meches'):H.poids_cheveux(h2b(x),w,I)
    elif mt=='Peau' and x[:,1].max()>520:
        H.poids_cou(h2b(x),w,I)
        if nom=='lylu':   # le dessous du menton suit la tête et la bouche comme la peau voisine
            from scipy.spatial import cKDTree
            iu=np.unique(G_['0|Peau|t']);d_,k_=cKDTree(T_['Skin|x'][iu]).query(x);q_=(1-ss(0,30,d_))[:,None];w=w*(1-q_)+wS[iu[k_]]*q_;ajoute('Skin',x,G_[k+'|n'],G_[k+'|uv'],G_[k+'|t'],w,T_['Skin|m'][:,iu[k_]]*(1-ss(0,46,d_))[None,:,None]);continue
    else:w[:,I['Head']]=1
    ajoute('Hair' if mt in('Cheveux','Meches') else 'Skin',x,G_[k+'|n'],G_[k+'|uv'],G_[k+'|t'],w)
def nrm(x,t):
    n=np.zeros_like(x);f=np.cross(x[t[:,1]]-x[t[:,0]],x[t[:,2]]-x[t[:,0]]);[np.add.at(n,t[:,k],f) for k in range(3)];return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
for n in('Eyes','Eyelashes','Teeth','Tongue','Mouth'):
    x,t=T_[n+'|x'],T_[n+'|t'];w=nul(len(x))
    if n=='Eyelashes':w[:,I['Head']]=1;nn=np.tile([0,-.5,-.86],(len(x),1))
    else:
        w=dense(BA[n+'|j'],BA[n+'|w']);nn=nrm(x*[1,-1,-1],t)*[1,-1,-1]
        if n=='Eyes':
            s=((x-np.where(x[:,:1]>0,1,-1)*[1,0,0]*H.GLOBE[0]-[0,H.GLOBE[1],H.GLOBE[2]]));nn=s/np.linalg.norm(s,axis=1,keepdims=True)
    ajoute(n,x,nn,T_[n+'|uv'],t,w,T_[n+'|m'])
# mains d'origine, recolorées
BB=np.load(H.BRAS,allow_pickle=True) if hasattr(H,'BRAS') else BA;v,t,n,uv=BB['Skin|v'],BB['Skin|t'],BB['Skin|n'],BB['Skin|uv'];w=dense(BB['Skin|j'],BB['Skin|w']);main=(v[:,1]<(1.4 if hasattr(H,'BRAS') else 1.2))&(np.abs(v[:,0])>.25)
IM={i:v_ for i,v_ in ((i['name'],g.b[j['bufferViews'][i['bufferView']].get('byteOffset',0):][:j['bufferViews'][i['bufferView']]['byteLength']]) for i in j['images'])}
dec=lambda n:cv2.imdecode(np.frombuffer(bytes(IM[n]),np.uint8),-1)
peau=cv2.imread(nom+'-peau.png');relp=cv2.imread(nom+'-peaurel.png');rugp=cv2.imread(nom+'-peaurug.png');sk0=dec([i for i in IM if (i.startswith('skin_') or i=='skin2') and 'rough' not in i][0])[...,:3]
bx,by,bw,bh=H.BOITE_MAINS;hs,ws=sk0.shape[:2]
ref=np.median(peau[560:690,1160:2000].reshape(-1,3),0) if H.TEINT_MAIN is None else H.TEINT_MAIN;print('teinte mains',ref)
m=main&(v[:,0]>0);kt=m[t].all(1);u,inv=np.unique(t[kt],return_inverse=True);tt=inv.reshape(-1,3);q=uv[u]%1.;a,b_=q.min(0)-.004,q.max(0)+.004;X0,Y0=np.maximum((a*[ws,hs]).astype(int),0);X1,Y1=(b_*[ws,hs]).astype(int)+1;c=sk0[Y0:Y1,X0:X1].astype('f')
im=cv2.resize(c,(bh,bw),interpolation=cv2.INTER_AREA).transpose(1,0,2).transpose(1,0,2)[:0] if False else cv2.resize(cv2.rotate(c,cv2.ROTATE_90_COUNTERCLOCKWISE),(bw,bh),interpolation=cv2.INTER_AREA)
vus_=np.zeros((bh,bw),np.uint8);q=(q*[ws,hs]-[X0,Y0])/[X1-X0,Y1-Y0];q=np.c_[q[:,1],1-q[:,0]]*[bw,bh];cv2.fillPoly(vus_,[x_ for x_ in q[tt].astype(np.int32)],1);md=np.median(im[vus_>0],0);im=(im/md)**.85*ref
i_=cv2.distanceTransformWithLabels((vus_==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1];yy,xx=np.where(vus_>0);l_=np.zeros(i_.max()+1,int);l_[i_[yy,xx]]=np.arange(len(yy));im=im[yy[l_[i_]],xx[l_[i_]]]
peau[by:by+bh,bx:bx+bw]=np.clip(im,0,255);relp[by:by+bh,bx:bx+bw]=[255,128,128];rugp[by:by+bh,bx:bx+bw]=[0,148,255];h=I['LeftHand'];wh=w[u].copy();fa=[I['LeftForeArm'],I['LeftArm']];
if hasattr(H,'AVB'):
    # bras nus : posés comme sur la planche, section par section, puis remis au repos
    K_=[I['LeftArm'],I['LeftForeArm'],h];mk=np.zeros(NJ,bool);mk[[k for k in range(NJ) if nom_[k].startswith('LeftHand') or k in K_]]=1;wh[:,I['LeftArm']]+=wh[:,~mk].sum(1);wh[:,~mk]=0
    r0=v[u]+wh@(P1-P0);X=np.einsum('vn,nij,vj->vi',wh,A,r0)+wh@B;px=np.c_[X[:,0]/S,SOL-X[:,1]/S,Z0-X[:,2]/S];AV=H.AVB;yy=np.arange(250,392,2.);mes=[]
    for y0 in yy:
        k=np.abs(px[:,1]-y0)<3.5;k&=wh[:,fa+[h]].sum(1)>.7;mes.append([px[k,0].min(),px[k,0].max(),px[k,2].min(),px[k,2].max()] if k.sum()>5 else [np.nan]*4)
    mes=np.array(mes);ok=~np.isnan(mes[:,0]);mes=np.stack([np.interp(yy,yy[ok],mes[ok,i]) for i in range(4)],1);print('bras mesuré',{int(a):b.round().tolist() for a,b in list(zip(yy,mes))[6::10]})
    # avant-bras modelé d'un seul tenant sur les sections de la planche ; la main d'origine est raccordée au poignet
    from scipy.interpolate import PchipInterpolator as PC
    Y0_,Y1_,YM=246.,388.,374.;av=np.vstack([[Y0_,*(AV[0,1:]+[3,-3,3,-3])],AV,[392,*(AV[-1,1:]+[2,1.5,-1.5,-1.5])]]);mm=np.stack([np.interp(yy,yy,mes[:,i]) for i in range(4)],1)
    av[1:-1,1:]=.25*av[:-2,1:]+.5*av[1:-1,1:]+.25*av[2:,1:];av[1:-1,1:]=.25*av[:-2,1:]+.5*av[1:-1,1:]+.25*av[2:,1:];sec=[PC(av[:,0],av[:,1+i]) for i in range(4)]
    def loft(a_,y_):
        x0,x1,z0,z1=[g_(y_) for g_ in sec];ce,sa=np.cos(a_),np.sin(a_);p_=2/2.15
        X_=(x0+x1)/2+(x1-x0)/2*np.sign(ce)*np.abs(ce)**p_;Z_=(z0+z1)/2+(z1-z0)/2*np.sign(sa)*np.abs(sa)**p_
        co=np.exp(-((y_-306)/9)**2);Z_=Z_+1.6*co*np.exp(-((a_-np.pi/2)/.5)**2);X_=X_+1.2*co*np.exp(-((a_)/.45)**2)   # olécrane, épicondyle
        return np.stack([X_,y_,Z_],-1)
    # main : anneau du poignet amené sur la section du bras
    y=px[:,1];cx=np.interp(y,yy,mes[:,:2].mean(1));cz=np.interp(y,yy,mes[:,2:].mean(1));hx=np.interp(y,yy,mes[:,1]-mes[:,0])/2;hz=np.interp(y,yy,mes[:,3]-mes[:,2])/2
    an_=np.arctan2((px[:,2]-cz)/hz,(px[:,0]-cx)/hx);cible=loft(an_,np.clip(y,Y0_,391));f=(1-ss(376,396,y))[:,None];bras_=wh[:,fa+[h]].sum(1)>.5
    px=np.where(bras_[:,None],px*(1-f)+cible*f,px);T3=tt[px[tt][:,:,1].min(1)>YM];
    NA,NY=40,46;aa=np.linspace(-np.pi,np.pi,NA+1);ya=np.linspace(Y0_,YM+13,NY);G=loft(*np.meshgrid(aa,ya,indexing='ij'));G=np.where(((np.meshgrid(aa,ya,indexing='ij')[1])>YM+5)[...,None],G+(G.mean(0,keepdims=True)-G)*[.035,0,.035],G)
    dn=np.cross(np.gradient(G,axis=1),np.gradient(np.concatenate([G[-3:-1],G,G[1:3]]),axis=0)[2:-2]);dn/=np.linalg.norm(dn,axis=-1,keepdims=True);cg=G.mean(0,keepdims=True);dn*=np.sign(((G-cg)*dn).sum(-1).mean())
    G_,Gn=G.reshape(-1,3),dn.reshape(-1,3)
    # poids du bras : pli lisse au coude, main au poignet
    ps_=lambda k:(lambda X_:np.array([X_[0]/S,SOL-X_[1]/S,Z0-X_[2]/S]))(A[k]@P1[k]+B[k]);yc,yp=ps_(I['LeftForeArm'])[1],ps_(h)[1];print('coude, poignet',yc.round(1),yp.round(1))
    gy=G_[:,1];wg=np.zeros((len(G_),NJ));c1=ss(yc-17,yc+17,gy);c2=ss(yp-12,yp+10,gy);wg[:,I['LeftArm']]=1-c1;wg[:,I['LeftForeArm']]=c1*(1-c2);wg[:,h]=c1*c2
    fw=(1-ss(yp+4,yp+22,y))*bras_;c1=ss(yc-17,yc+17,y);c2=ss(yp-12,yp+10,y);wt=np.zeros_like(wh);wt[:,I['LeftArm']]=1-c1;wt[:,I['LeftForeArm']]=c1*(1-c2);wt[:,h]=c1*c2;wh=wh*(1-fw[:,None])+wt*fw[:,None]
    # teinte : bande lisse de l'avant-bras de l'atlas, en aller-retour (sans couture)
    kb=(y>300)&(y<365)&bras_;uq=q[kb];lo,hi=np.percentile(uq,25,0),np.percentile(uq,75,0);tq=np.abs(np.repeat(aa,NY))/np.pi;sq=np.tile((ya-Y0_)/(YM+13-Y0_),NA+1);qg=np.stack([lo[0]+(hi[0]-lo[0])*(sq if hi[0]-lo[0]>hi[1]-lo[1] else tq),lo[1]+(hi[1]-lo[1])*(tq if hi[0]-lo[0]>hi[1]-lo[1] else sq)],1)
    ix=np.arange((NA+1)*NY).reshape(NA+1,NY);TG=np.concatenate([np.stack([ix[:-1,:-1],ix[1:,:-1],ix[1:,1:]],-1).reshape(-1,3),np.stack([ix[:-1,:-1],ix[1:,1:],ix[:-1,1:]],-1).reshape(-1,3)])
    if (np.cross(G_[TG[:,1]]-G_[TG[:,0]],G_[TG[:,2]]-G_[TG[:,0]])*Gn[TG[:,0]]).sum(1).mean()<0:TG=TG[:,::-1]
    vh,_,_=depose(M_(px),n[u].astype(float),wh);q3=np.cross(vh[T3[:,1]]-vh[T3[:,0]],vh[T3[:,2]]-vh[T3[:,0]]);nh=np.zeros_like(vh);[np.add.at(nh,T3[:,k],q3) for k in range(3)]
    _,i3=np.unique(vh.round(5),axis=0,return_inverse=True);i3=i3.ravel();s3=np.zeros((i3.max()+1,3));np.add.at(s3,i3,nh);nh=s3[i3];nh/=np.maximum(np.linalg.norm(nh,axis=1,keepdims=True),1e-9);nh=np.where((nh*n[u]).sum(1).mean()<0,-nh,nh)
    vg,ng,_=depose(M_(G_),Gn*[1,-1,-1],wg)
    from scipy.spatial import cKDTree
    di,ii_=cKDTree(G_).query(px);k_=(1-ss(YM+2,YM+14,y))[:,None]*(di<6)[:,None];nh=nh*(1-k_)+ng[ii_]*k_;nh/=np.maximum(np.linalg.norm(nh,axis=1,keepdims=True),1e-9)
    # même sens de triangles que la main
    sm=np.sign((np.cross(vh[T3[:,1]]-vh[T3[:,0]],vh[T3[:,2]]-vh[T3[:,0]])*nh[T3[:,0]]).sum(1).mean());sg=np.sign((np.cross(vg[TG[:,1]]-vg[TG[:,0]],vg[TG[:,2]]-vg[TG[:,0]])*ng[TG[:,0]]).sum(1).mean());print('sens',sm,sg)
    if sm!=sg:TG=TG[:,::-1]
    nv=len(vh);vh=np.vstack([vh,vg]);nh=np.vstack([nh,ng]);wh=np.vstack([wh,wg]);q=np.vstack([q,qg]);tt=np.vstack([T3,TG+nv]);n=nh;u=np.arange(len(nh))
else:wh[:,h]+=wh[:,fa].sum(1);wh[:,fa]=0;vh=(v[u]-P0[h])*H.MAIN+P1[h]
uvh=(q+[bx,by])/2048
F.append(['Skin',vh,n[u].astype(float),uvh,tt,wh,None]);wr=np.zeros_like(wh)
for k in range(NJ):
    if nom_[k].startswith('Left') and nom_[k].replace('Left','Right') in I:wr[:,I[nom_[k].replace('Left','Right')]]=wh[:,k]
F.append(['Skin',vh*[-1,1,1],n[u]*[-1.,1,1],uvh,tt[:,::-1],wr,None])
# sol
solY=min(f[1][:,1].min() for f in F);print('semelle au repos',round(solY,4),'hanches',P1[ordre[0]].round(3));racine=ordre[0]
for f in F:f[1][:,1]-=solY
P1[:,1]-=solY;L1[racine]=P1[racine];ratio=P1[racine][1]/P0[racine][1];print('rapport hanches',round(ratio,4))
for k in range(NJ):N[JO[k]]['translation']=L1[k].tolist();N[JO[k]].pop('scale',None)
# écriture
j['images']=[];j['textures']=[];j['materials']=[];j['meshes']=[]
IMGS={}
def tex(nm,im,q=88,taille=None):
    if nm in IMGS:return {'index':IMGS[nm]}
    if taille:im=cv2.resize(im,(taille,taille),interpolation=cv2.INTER_AREA)
    d=cv2.imencode('.jpg',im,[1,q,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,0x111111 if q>90 else 0x221111])[1].tobytes()
    while len(g.b)%4:g.b.append(0)
    j['bufferViews'].append({'buffer':0,'byteOffset':len(g.b),'byteLength':len(d)});g.b+=d;j['images'].append({'name':nm,'mimeType':'image/jpeg','bufferView':len(j['bufferViews'])-1});j['textures'].append({'sampler':0,'source':len(j['images'])-1});IMGS[nm]=len(j['textures'])-1;return {'index':IMGS[nm]}
te=[cv2.imread(nom+s) for s in('-tenue.png','-relief.png','-rug.png')]
if nom=='lylu':   # pantalon anthracite : même valeur à l'écran que sur la planche
    l_=cv2.GaussianBlur(te[0].astype('f').mean(2),(0,0),3);g_=1+.62*ss(20,30,l_)*(1-ss(80,105,l_));g_[int(te[0].shape[0]*.535):]=1;te[0]=np.clip(te[0]*g_[...,None],0,255).astype(np.uint8)
def pbr(c,r=None,n=None,rf=1.,**k):
    m={'pbrMetallicRoughness':{'metallicFactor':0 if not r else k.pop('metal',0),'roughnessFactor':rf}};
    if isinstance(c,dict):m['pbrMetallicRoughness']['baseColorTexture']=c
    else:m['pbrMetallicRoughness']['baseColorFactor']=c
    if r:m['pbrMetallicRoughness']['metallicRoughnessTexture']=r
    if n:m['normalTexture']=n
    m.update(k);return m
def matiere(n):
    if n=='Skin':return pbr(tex(nom+'-peau',peau,90),tex(nom+'-peau-rugosite',rugp,80,1024),tex(nom+'-peau-relief',relp,91),emissiveTexture=tex(nom+'-peau',peau,90),emissiveFactor=[.075,.05,.042])
    if n=='Hair':return pbr(tex(nom+'-peau',peau,90),tex(nom+'-peau-rugosite',rugp,80,1024),None if nom=='lylu' else tex(nom+'-peau-relief',relp,91),doubleSided=nom!='lylu')
    if n=='Eyes':return pbr(tex(nom+'-yeux',cv2.imread(nom+'-yeux.png'),92),rf=.12)
    if n=='Eyelashes':return pbr([.012,.008,.006,1],rf=.9,doubleSided=True)
    if n=='Teeth':return pbr(tex('dents',dec([i for i in IM if i.startswith('teeth')][0])[...,:3],85,512),rf=.3)
    if n=='Tongue':return pbr(tex('langue',dec([i for i in IM if i.startswith('tongue')][0])[...,:3],85,256),rf=.4)
    if n=='Mouth':return pbr([.067,.034,.025,1],rf=.8)
    return pbr(tex(nom+'-tenue',te[0],90),tex(nom+'-tenue-rugosite',te[2],82),tex(nom+'-tenue-relief',te[1],91),metal=1,doubleSided=n in H.DOUBLE)
noms=[str(x) for x in BA['noms']]
def creuse(d):
    d=d.astype('f');k=np.where(np.abs(d).max(1)>2e-5)[0];a={'componentType':5126,'count':len(d),'type':'VEC3','min':np.minimum(d.min(0),0).tolist(),'max':np.maximum(d.max(0),0).tolist()}
    if not len(k):k=np.array([0])
    i1=g.ajoute(k[:,None],'SCALAR',5123);i2=g.ajoute(d[k],'VEC3',5126);v1=j['accessors'].pop()['bufferView'];v0=j['accessors'].pop()['bufferView'];a['sparse']={'count':len(k),'indices':{'bufferView':v0,'componentType':5123},'values':{'bufferView':v1}};j['accessors'].append(a);return len(j['accessors'])-1
def joint(L):
    o=0;R=[[],[],[],[],[]];tt=[];M=[]
    for f in L:
        R[0].append(f[1]);R[1].append(f[2]);R[2].append(f[3]);R[3].append(f[5]);tt.append(f[4]+o);o+=len(f[1]);M.append(f[6] if f[6] is not None else np.zeros((len(noms),len(f[1]),3)))
    return [np.concatenate(r) for r in R[:4]]+[np.concatenate(tt),np.concatenate(M,1)]
VIS=('Skin','Eyes','Eyelashes','Teeth','Tongue','Mouth');bilan={}
for titre,mats,mo in((nom+'-visage',VIS,True),(nom+'-tenue',[m for m in dict.fromkeys(f[0] for f in F) if m not in VIS],False)):
    ps=[]
    for m in mats:
        v,n,uv,w,t,M=joint([f for f in F if f[0]==m]);n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True);qw=(ww*65535).round();qw[:,0]+=65535-qw.sum(1);o[ww==0]=0
        p={'attributes':{'POSITION':g.ajoute(v,'VEC3',5126,34962,mm=True),'NORMAL':g.ajoute((n*32767).round().clip(-32767,32767),'VEC3',5122,34962,norm=True) if False else g.ajoute(n,'VEC3',5126,34962),'TEXCOORD_0':g.ajoute(uv,'VEC2',5126,34962),'JOINTS_0':g.ajoute(o,'VEC4',5121,34962),'WEIGHTS_0':g.ajoute(qw,'VEC4',5123,34962,norm=True)},'indices':g.ajoute(t.reshape(-1,1),'SCALAR',5123 if len(v)<65535 else 5125,34963),'material':len(j['materials'])}
        if mo:p['targets']=[{'POSITION':creuse(M[i])} for i in range(len(noms))]
        j['materials'].append({'name':m,**matiere(m)});ps.append(p);bilan[m]=(len(v),len(t))
    me={'name':titre,'primitives':ps}
    if mo:me['extras']={'targetNames':noms};me['weights']=[0]*len(noms)
    j['meshes'].append(me)
im=[i for i,n in enumerate(N) if 'mesh' in n][0];N[im].update(mesh=0,skin=0,name=nom+'-visage');N.append({'mesh':1,'skin':0,'name':nom+'-tenue'});N[pa[im]]['children'].append(len(N)-1)
ibm=np.zeros((NJ,4,4));
for k in range(NJ):ibm[k]=np.eye(4);ibm[k,:3,:3]=R0[k].T;ibm[k,:3,3]=-R0[k].T@P1[k]
sk['inverseBindMatrices']=g.ajoute(ibm.transpose(0,2,1).reshape(NJ,16),'MAT4',5126)
# repos : pose exacte de la planche, respiration Mixamo par-dessus
def Qr(R):
    w=np.sqrt(max(0,1+R[0,0]+R[1,1]+R[2,2]))/2
    if w>1e-3:return np.array([(R[2,1]-R[1,2])/(4*w),(R[0,2]-R[2,0])/(4*w),(R[1,0]-R[0,1])/(4*w),w])
    from scipy.spatial.transform import Rotation;return Rotation.from_matrix(R).as_quat()
def qm(a,b):
    x1,y1,z1,w1=np.moveaxis(a,-1,0);x2,y2,z2,w2=np.moveaxis(b,-1,0);return np.stack([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2],-1)
Rl=np.stack([Rs[k] if pj[k]<0 else Rs[pj[k]].T@Rs[k] for k in range(NJ)]);hy=Js[racine]-[0,solP,0]
for a in j['animations']:
    if a['name']!='civil_idle':continue
    for c in a['channels']:
        k=JO.index(c['target']['node']);sm=a['samplers'][c['sampler']];d=g.lit(sm['output']).astype(float)
        if c['target']['path']=='translation':d=(d-d.mean(0))*ratio+hy;sm['output']=g.ajoute(d,'VEC3',5126);IDLE=sm['output'];continue
        if 'Hand' in nom_[k] and not nom_[k].endswith('Hand'):continue
        d*=np.sign((d*d[:1]).sum(1,keepdims=True));m_=d.mean(0);m_/=np.linalg.norm(m_);dq=qm(np.broadcast_to(m_*[-1,-1,-1,1],d.shape),d);q=qm(np.broadcast_to(Qr(Rl[k]),d.shape),dq);sm['output']=g.ajoute(q/np.linalg.norm(q,axis=1,keepdims=True),'VEC4',5126)
vus={IDLE:IDLE}
for a in j['animations']:
    for c in a['channels']:
        if c['target']['path']=='translation' and N[c['target']['node']]['name']=='Hips':
            s=a['samplers'][c['sampler']];o=s['output'];vus[o]=vus.get(o) or g.ajoute(g.lit(o)*ratio,'VEC3',5126);s['output']=vus[o]
        elif c['target']['path']!='rotation':print('piste',c['target']['path'],N[c['target']['node']]['name'])
# accesseurs orphelins retirés
use=set();
for m in j['meshes']:
    for p in m['primitives']:use|=set(p['attributes'].values())|{p['indices']}|{x for t in p.get('targets',[]) for x in t.values()}
for a in j['animations']:
    for s in a['samplers']:use|={s['input'],s['output']}
use.add(sk['inverseBindMatrices']);use=sorted(use);re={o:k for k,o in enumerate(use)};j['accessors']=[j['accessors'][o] for o in use]
for m in j['meshes']:
    for p in m['primitives']:p['attributes']={k:re[v] for k,v in p['attributes'].items()};p['indices']=re[p['indices']];p['targets']=[{k:re[v] for k,v in t.items()} for t in p.get('targets',[])] or p.pop('targets',None);p.get('targets') or p.pop('targets',None)
for a in j['animations']:
    for s in a['samplers']:s['input']=re[s['input']];s['output']=re[s['output']]
sk['inverseBindMatrices']=re[sk['inverseBindMatrices']];j['extensionsUsed']=[];j.pop('extensionsUsed');sk['name']=nom
# vues des accesseurs creux : conservées par le compactage
g.creux=True
k0=[];
for a in j['accessors']:
    if 'sparse' in a:k0+=[a['sparse']['indices'],a['sparse']['values']]
j['accessors']+=k0;g_e=len(k0);
g.ecrit_=g.ecrit
def fin():
    j['accessors']=j['accessors'][:len(j['accessors'])-g_e]
_d=json.dumps
def dumps(o,**k):
    fin();return _d(o,**k)
json.dumps=dumps;g.ecrit(sortie);json.dumps=_d
print(bilan,'triangles',sum(t for _,t in bilan.values()),round(os.path.getsize(sortie)/1e6,2),'Mo')
