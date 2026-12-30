# tête : maillage d'origine (expressions conservées) déformé sur les 468 repères de face + le profil de la planche. Repère : pixels de la planche de tête (x depuis l'axe, y, z = colonne de profil)
import sys,subprocess,importlib,numpy as np,bpy,math
sys.path.insert(0,'.');from vol import *
from scipy.interpolate import RBFInterpolator
nom=sys.argv[1];H=importlib.import_module(nom+'_tete');B=np.load(f'base-{nom}.npz',allow_pickle=True);K=H.K
ref=np.load(H.REF)[:,:2]*H.RS;MI=[10,151,9,8,168,6,197,195,5,4,1,19,94,2,164,0,17,18,200,199,175,152];AX=float(np.median(ref[MI,0]));print('axe',round(AX,1));REF=np.c_[ref[:,0]-AX,ref[:,1]]
P={n:B[n+'|v'].astype(float) for n in H.PARTS};V=B['Skin|v'].astype(float);T=B['Skin|t'];u,inv=np.unique(V.round(5),axis=0,return_inverse=True)
g=np.arange(len(u))
def f(a):
    while g[a]!=a:g[a]=g[g[a]];a=g[a]
    return a
for q in inv[T]:
    a=f(q[0]);g[f(q[1])]=a;g[f(q[2])]=a
r=np.array([f(i) for i in range(len(u))]);head=f(np.argmax(u[:,1]));hv=(r==head)[inv];tt=T[hv[T[:,0]]];idx=np.where(hv)[0];ren=-np.ones(len(V),int);ren[idx]=np.arange(len(idx));HT=ren[tt]
s0=1./K*H.S0
def to(p):return np.c_[p[:,0]*s0,H.EY-(p[:,1]-H.BEY)*s0,H.EZ-(p[:,2]-H.BEZ)*s0]
X={n:to(p) for n,p in P.items()};X['Skin']=to(V[idx]);UV={n:B[n+'|uv'] for n in H.PARTS};UV['Skin']=B['Skin|uv'][idx]
# rendu orthographique avec la peau d'origine pour lire les repères
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='../../../dist/assets/heroes/'+H.GLB+'.glb');sc=bpy.context.scene;MAT={m.name:m for m in bpy.data.materials}
for o in list(sc.objects):bpy.data.objects.remove(o)
W=700;L=H.CADRE
w=bpy.data.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.6,.62,1);sc.world=w
l=bpy.data.lights.new('s','SUN');l.energy=2;o=bpy.data.objects.new('s',l);o.rotation_euler=(.9,0,.4);sc.collection.objects.link(o)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=L;c.clip_end=9999;cam=bpy.data.objects.new('c',c);sc.collection.objects.link(cam);sc.camera=cam
sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=True;sc.render.resolution_x=sc.render.resolution_y=W;sc.view_settings.view_transform='Standard'
OBJ={}
for n in H.PARTS+['Skin']:
    t=HT if n=='Skin' else B[n+'|t'];me=bpy.data.meshes.new(n);p=X[n];me.from_pydata(np.c_[p[:,0],p[:,2],-p[:,1]].tolist(),[],t.tolist());ul=me.uv_layers.new();q=UV[n][t].reshape(-1,2).copy();q[:,1]=1-q[:,1];ul.data.foreach_set('uv',q.astype('f').ravel());me.shade_smooth();me.materials.append(MAT[n]);o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);OBJ[n]=me
CY=H.EY+40
def rend(k,out):
    for n,me in OBJ.items():
        p=X[n];me.vertices.foreach_set('co',np.c_[p[:,0],p[:,2],-p[:,1]].astype('f').ravel());me.update()
    if k=='f':cam.location=(0,-2000,-CY);cam.rotation_euler=(math.pi/2,0,0)
    else:cam.location=(3000,H.ZC,-CY);cam.rotation_euler=(math.pi/2,0,math.pi/2)
    sc.render.filepath=out;bpy.ops.render.render(write_still=True)
def lms(name):
    subprocess.run(['../mpenv/bin/python','detl.py',name],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);p=np.load(name[:-4]+'.npy')[:,:2];return np.c_[(p[:,0]-W/2)*L/W,(p[:,1]-W/2)*L/W+CY]
def leve(q):   # z le plus en avant du maillage sous chaque repère
    p=X['Skin'];tr=p[HT];o=np.full(len(q),np.nan);a,b,c_=tr[:,0],tr[:,1],tr[:,2];d=(b[:,0]-a[:,0])*(c_[:,1]-a[:,1])-(c_[:,0]-a[:,0])*(b[:,1]-a[:,1])
    ctr=q.mean(0)
    for i,(x,y) in enumerate(q):
        for s in(0,.02,.05,.1):
            xx,yy=np.array([x,y])*(1-s)+ctr*s
            with np.errstate(all='ignore'):
                w1=((xx-a[:,0])*(c_[:,1]-a[:,1])-(c_[:,0]-a[:,0])*(yy-a[:,1]))/d;w2=((b[:,0]-a[:,0])*(yy-a[:,1])-(xx-a[:,0])*(b[:,1]-a[:,1]))/d
            k=(w1>=0)&(w2>=0)&(w1+w2<=1)
            if k.any():o[i]=((1-w1-w2)*a[:,2]+w1*b[:,2]+w2*c_[:,2])[k].min();break
    return o
MID=[10,151,9,8,168,6,197,195,5,4,1,19,94,2,164,0,11,12,13,14,15,16,17,18,200,199,175,152]
for it in range(3):
    rend('f',f'it-{nom}.png');M0=lms(f'it-{nom}.png');M=M0[:468];z=leve(M);ok=~np.isnan(z)
    e=np.linalg.norm(M-REF[:468],axis=1);print('passe',it,'écart px',e.mean().round(2),e.max().round(1),flush=True)
    S3=np.c_[M,np.where(ok,z,0)]
    # profondeur : profil au milieu + points latéraux donnés
    anc=[];dz=[]
    for i in MID:
        if i in(13,14,12,15):continue
        if ok[i]:anc.append([M[i,0],M[i,1],z[i]]);dz.append(H.profil(REF[i,1])-z[i])
    TQ=np.load(nom+'-3q.npz');bon=TQ['ok'];paup=set(H.PAUP)
    for i in range(468):
        if ok[i] and bon[i] and i not in MID and i not in paup and abs(REF[i,0])>10:anc.append([M[i,0],M[i,1],z[i]]);dz.append(TQ['z'][i]-z[i])
    fz=RBFInterpolator(np.array(anc),np.array(dz),kernel='linear',smoothing=12.,neighbors=60);DZ=fz(S3)
    D=np.c_[REF[:468]-M,DZ];sym=np.argmin(((S3[:,None]*[-1,1,1]-S3[None])**2).sum(-1),1);D=(D+D[sym]*[-1,1,1])/2
    if it==0:
        base0={n:p.copy() for n,p in X.items()};PAU=[[362,263,386,374],[33,133,159,145]];oe=[]
        for k,(lm,pa) in enumerate(((473,PAU[0]),(468,PAU[1]))):
            s_=X['Eyes'][:,0]>0 if M0[lm,0]>0 else X['Eyes'][:,0]<=0;oe.append((s_,lm,pa,X['Eyes'][s_].copy(),M0[lm].copy(),z[pa].mean(),np.hypot(*(M[pa[0]]-M[pa[1]]))))
    A=[np.c_[S3[ok],D[ok]]]
    if it==0:A.append(np.array([[*a,*(np.array(b)-a)] for a,b in H.oreille(X['Skin'])],float))
    else:
        q=X['Skin'];far=(q[:,2]>H.ZFIXE)|(q[:,1]>H.REF_BAS);A.append(np.c_[q[far][::9],np.zeros((len(q[far][::9]),3))])
    A=np.concatenate(A);_,k=np.unique(A[:,:3].round(1),axis=0,return_index=True);A=A[k]
    rb=RBFInterpolator(A[:,:3],A[:,3:],kernel='thin_plate_spline' if it==0 else 'linear',smoothing=8 if it==0 else 3,degree=1 if it==0 else 0)
    for n in X:
        d=rb(X[n])
        if n=='Eyes':continue
        if n in('Teeth','Tongue','Mouth'):d[:]=d.mean(0)
        X[n]=X[n]+d
# globes : sphère d'origine -> sphère de la planche ; les paupières gardent leur écart à la sphère
z=None
for s_,lm,pa,e0,iris,zp,lar in oe:
    A_=np.c_[2*e0,np.ones(len(e0))];so=np.linalg.lstsq(A_,(e0**2).sum(1),rcond=None)[0];cb=so[:3];Rb=np.sqrt(so[3]+cb@cb);Rb=np.median(np.linalg.norm(e0-cb,axis=1))
    x0=np.sign(cb[0])*np.abs(REF[[468,473],0]).mean();y0=REF[[468,473],1].mean();R_=H.OR;c=np.array([x0,y0,H.OZ+R_]);k_=R_/Rb
    di=np.array([(iris[0]-cb[0]),(iris[1]-cb[1])])*k_   # l'iris d'origine n'est pas au centre : on le recentre
    X['Eyes'][s_]=(e0-cb)*k_*(1-1.5/R_)+c
    for n in('Skin','Eyelashes'):
        q=base0[n]-cb;l=np.linalg.norm(q,axis=1);db=l-Rb;near=(np.sign(base0[n][:,0])==np.sign(cb[0]))&(q[:,2]<Rb*.75);w_=np.where(near,1-ss(3,20 if n=='Skin' else 60,np.abs(db)),0)
        p=X[n]-c;r_=np.linalg.norm(p,axis=1,keepdims=True);rv=R_+np.where(n=='Eyelashes',.8+.24*np.maximum(db,0),np.maximum(db,.6))*k_;ro=np.hypot(p[:,0],p[:,1]);t_=c+p/np.maximum(r_,1e-6)*rv[:,None];dedans=ro<rv*.96;t_[dedans]=np.c_[X[n][dedans,:2],c[2]-np.sqrt(np.maximum(rv**2-ro**2,0))[dedans]];X[n]=X[n]*(1-w_[:,None])+t_*w_[:,None]
    print('oeil',cb.round(1),Rb.round(1),'iris',di.round(1))
if 'Mouth' in X:m_=X['Mouth'].mean(0);X['Mouth']=m_+(X['Mouth']-m_)*[.86,.8,.9]
# bouche : intérieur gardé derrière la peau
B_=np.concatenate([X[n] for n in('Mouth','Teeth','Tongue') if n in X]);zs=leve(B_[:,:2]);k_=~np.isnan(zs);rec_=max(0,np.percentile((zs+3-B_[:,2])[k_],98));print('bouche recul',round(rec_,1))
for n in('Mouth','Teeth','Tongue'):
    if n in X:X[n][:,2]+=rec_
# crâne = volume de la coiffure ; cou = coupes de la planche
p=X['Skin'];wc,ct=H.poids_crane(p,base0['Skin']);d=p-ct;lo=np.full(len(p),.3);hi=np.full(len(p),2.2)
for _ in range(24):
    m=(lo+hi)/2;ins=H.crane(*(ct+d*m[:,None]).T)<0;lo=np.where(ins,m,lo);hi=np.where(ins,hi,m)
p=p*(1-wc[:,None])+(ct+d*lo[:,None])*wc[:,None]
wn=H.poids_cou(p);r,dx,dz_,hx,hz=H.cou.rho(*p.T);q=p.copy();q[:,0]+=dx*(1/np.maximum(r,.2)-1);q[:,2]+=dz_*(1/np.maximum(r,.2)-1);p=p*(1-wn[:,None])+q*wn[:,None]
# lissage léger des zones projetées (sommets soudés)
u,inv=np.unique(V[idx].round(5),axis=0,return_inverse=True);F=inv[HT];E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]]);cn=np.bincount(E[:,0],minlength=len(u))[:,None];c_=np.bincount(inv)[:,None];pu=np.zeros_like(u);np.add.at(pu,inv,p);pu/=c_;wu=np.zeros(len(u));np.add.at(wu,inv,np.clip(np.sqrt(np.clip(wc,0,1))+wn,0,1));wu=(wu/c_[:,0])[:,None]
for _ in range(14):
    s=np.zeros_like(pu);np.add.at(s,E[:,0],pu[E[:,1]]);pu+=(s/cn-pu)*.5*wu
wk=np.zeros(len(u));np.add.at(wk,inv,wc);wk/=c_[:,0];ct_=H.poids_crane(pu,None)[1];d=pu-ct_;lo=np.full(len(pu),.3);hi=np.full(len(pu),2.2)
for _ in range(22):
    m=(lo+hi)/2;ins=H.crane(*(ct_+d*m[:,None]).T)<0;lo=np.where(ins,m,lo);hi=np.where(ins,hi,m)
pu=pu*(1-wk[:,None])+(ct_+d*lo[:,None])*wk[:,None]
# pli tempe-oreille : détendu
q=pu;wt=ss(88,104,np.abs(q[:,0]))*ss(868,900,q[:,2])*(1-ss(962,976,q[:,2]))*ss(262,290,q[:,1])*(1-ss(425,455,q[:,1]));wt=wt[:,None]
for _ in range(45):
    s=np.zeros_like(pu);np.add.at(s,E[:,0],pu[E[:,1]]);pu=pu+(s/cn-pu)*.55*wt
# ovale du visage : rayon relevé sur la planche, direction par direction
if hasattr(H,'OVALE') :
    CO=np.array([0,400.]);ov=np.array(H.OVALE,float);ta=np.arctan2(ov[:,1]-CO[1],ov[:,0]);tr=np.hypot(ov[:,0],ov[:,1]-CO[1]);o_=np.argsort(ta);ta,tr=ta[o_],tr[o_]
    for tour in range(4):
        d=np.c_[np.abs(pu[:,0]),pu[:,1]-CO[1]];an=np.arctan2(d[:,1],d[:,0]);ra=np.hypot(*d.T);zl=np.interp(pu[:,1],[400,425,440,468,480,528],[956,962,966,940,915,885]);av=pu[:,2]<zl
        bins=np.linspace(ta[0],np.pi/2,26);rm=np.array([ra[av&(np.abs(an-t_)<.07)].max(initial=1) for t_ in bins]);rm=np.minimum(rm,np.interp(bins,ta,tr)*1.12);T_=np.interp(an,ta,tr);Rm=np.interp(an,bins,rm)
        w_=ss(.45,.97,ra/Rm)*(1-ss(zl-4,zl+34,pu[:,2]))*ss(ta[0]-.10,ta[0]+.03,an)*(1-ss(1.08,1.3,ra/Rm))*(1-ss(470,492,pu[:,1]));f_=1+(T_/Rm-1)*w_;pu[:,0]*=f_;pu[:,1]=CO[1]+(pu[:,1]-CO[1])*f_
    print('ovale',(np.interp(bins,ta,tr)-rm).round(1))
    wj=(ss(405,425,pu[:,1])*(1-ss(470,492,pu[:,1]))*ss(75,100,np.abs(pu[:,0]))*ss(850,880,pu[:,2]))[:,None]
    for _ in range(24):
        s=np.zeros_like(pu);np.add.at(s,E[:,0],pu[E[:,1]]);pu=pu+(s/cn-pu)*.45*wj
# oreille : contour de face de la planche
ey,ex=getattr(H,'OREILLE',(np.array([326,336,348,366,385,398,408,418,430.]),np.array([133,139,141,140,134,127,120,115,111.])));m_=(pu[:,2]>952)&(pu[:,2]<1034)&(np.abs(pu[:,0])>108)&(pu[:,1]>322)&(pu[:,1]<432)
if hasattr(H,'OVALE'):
    ax=np.abs(pu[:,0]);xm=np.array([ax[m_&(np.abs(pu[:,1]-y)<6)].max(initial=112) for y in ey]);E_=np.interp(pu[:,1],ey,ex);Xm=np.interp(pu[:,1],ey,xm);na=108+(ax-108)*np.minimum(1.15,(E_-108)/np.maximum(Xm-108,2));pu[:,0]=np.where(m_,np.sign(pu[:,0])*na,pu[:,0]);print('oreille',xm.round())
# lèvres jointes : l'ouverture mesurée colonne par colonne est refermée
XS=X['Skin'];X['Skin']=pu[inv];cx=np.linspace(-37,37,25);ry=np.arange(452,482,.5);haut=[];bas=[]
for x_ in cx:
    z_=leve(np.c_[np.full(len(ry),x_),ry]);env=np.interp(ry,[ry[0],ry[-1]],[np.nanmedian(z_[:4]),np.nanmedian(z_[-4:])]);tr=(np.isnan(z_)|(z_>env+5));haut.append(ry[tr].min() if tr.any() else np.nan);bas.append(ry[tr].max() if tr.any() else np.nan)
haut,bas=np.array(haut),np.array(bas);print('fente',np.round(bas-haut,1)[::3],np.round(haut,0)[::3])
k_=~np.isnan(haut)
if k_.sum()>3:
    h_=np.interp(pu[:,0],cx[k_],haut[k_],left=0,right=0);b_=np.interp(pu[:,0],cx[k_],bas[k_],left=0,right=0);dv=np.zeros(len(pu));mi_=H.BOUCHE;dansx=(pu[:,0]>=cx[k_][0]-2)&(pu[:,0]<=cx[k_][-1]+2)&(pu[:,2]<835)
    up=dansx&(pu[:,1]<=(h_+b_)/2);dn=dansx&~up;dv[up]=((mi_+.4-h_)*(1-ss(4,20,np.abs(h_-pu[:,1]))))[up];dv[dn]=((mi_-.4-b_)*(1-ss(4,20,np.abs(pu[:,1]-b_))))[dn];pu[:,1]+=dv
# profil exact : lèvres et menton
for tour in range(2):
    X['Skin']=pu[inv];ry=np.arange(436,530,2.);zz=np.nanmedian([leve(np.c_[np.full(len(ry),a),ry]) for a in(-2.5,0,2.5)],0);dz_=np.array([H.profil(y) for y in ry])-zz;dz_=np.where(np.isnan(dz_)|(np.abs(dz_)>16),0,dz_);dz_=np.convolve(np.pad(dz_,2,'edge'),np.ones(5)/5,'valid');print('profil',dz_.round(1)[::4])
    d=np.interp(pu[:,1],ry,dz_)*ss(434,446,pu[:,1])*(1-ss(520,532,pu[:,1]))*np.exp(-(pu[:,0]/36)**2)*(1-ss(18,40,pu[:,2]-np.interp(pu[:,1],ry,zz)));pu[:,2]+=d
# adoucissement : on lisse la DÉFORMATION (pas la forme) — les traits du modèle restent, les cassures partent
bu=np.zeros((len(u),3));bu[inv]=base0['Skin']
fin_=np.zeros(len(u))   # zones fines à préserver : paupières, lèvres, oreilles
for s_,lm,pa,e0,iris,zp,lar in oe:
    c_e=np.array([np.sign(iris[0])*np.abs(REF[[468,473],0]).mean(),REF[[468,473],1].mean()]);fin_=np.maximum(fin_,1-ss(26,40,np.hypot(pu[:,0]-c_e[0],(pu[:,1]-c_e[1])*1.25))*1.)
fin_=np.where(pu[:,2]>905,0,fin_);fin_=np.maximum(fin_,(1-ss(30,46,np.hypot(pu[:,0]*.75,(pu[:,1]-467)*1.6)))*(pu[:,2]<850)*.85)
ore_=(np.abs(pu[:,0])>106)&(pu[:,2]>945)&(pu[:,1]>315)&(pu[:,1]<435);fin_=np.maximum(fin_,ore_*.9);cn_=cn if cn.ndim==2 else cn[:,None]
def lisse_(v,n,w):
    for _ in range(n):
        s=np.zeros_like(v);np.add.at(s,E[:,0],v[E[:,1]]);v=v+(s/cn_-v)*.5*w[:,None]
    return v
pu=bu+lisse_(pu-bu,28,(1-fin_)*(1-wk*.0))
# légère détente de la forme elle-même sur joues, mâchoire et menton
wj=(1-fin_)*ss(395,430,pu[:,1])*(pu[:,2]<1010);pu=pu+0;pv=lisse_(pu,5,wj*.8);pu=lisse_(pv,5,-wj*.42)   # Taubin : sans rétrécir
# subdivision de Loop (tête entière) : silhouette ronde, expressions portées par le même opérateur
from scipy.sparse import coo_matrix,identity
def boucle(T,nv):
    e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);op=np.concatenate([T[:,2],T[:,0],T[:,1]]);ue,ie,ce=np.unique(e,axis=0,return_inverse=True,return_counts=True);ie=ie.ravel();ne=len(ue);R=[];C=[];W=[]
    bord=ce!=2;r=np.arange(ne)+nv
    for k in(0,1):R.append(r);C.append(ue[:,k]);W.append(np.where(bord,.5,.375))
    m=~bord[ie];R.append(r[ie[m]]);C.append(op[m]);W.append(np.full(m.sum(),.125))
    vb=np.zeros(nv,bool);vb[ue[bord].ravel()]=1;val=np.bincount(ue.ravel(),minlength=nv);be=np.where(val==3,3/16,3/(8*np.maximum(val,1)));
    R.append(np.arange(nv));C.append(np.arange(nv));W.append(np.where(vb,.75,1-val*be))
    for i,j in((0,1),(1,0)):
        k=~vb[ue[:,i]];R.append(ue[k,i]);C.append(ue[k,j]);W.append(be[ue[k,i]]);k=vb[ue[:,i]]&bord;R.append(ue[k,i]);C.append(ue[k,j]);W.append(np.full(k.sum(),.125))
    vals=np.bincount(ue[bord].ravel(),minlength=nv);R=np.concatenate(R);C=np.concatenate(C);W=np.concatenate(W);M=coo_matrix((W,(R,C)),shape=(nv+ne,nv)).tocsr()
    drole=np.where(vb&(vals!=2))[0]
    if len(drole):M=M.tolil();M[drole]=0;M[drole,drole]=1;M=M.tocsr()
    return M,{(a,b):i+nv for i,(a,b) in enumerate(ue.tolist())}
Tw=inv[HT];bon=(Tw[:,0]!=Tw[:,1])&(Tw[:,1]!=Tw[:,2])&(Tw[:,2]!=Tw[:,0]);Tw=Tw[bon];Ta=HT[bon];LM,ed=boucle(Tw,len(pu));na=len(inv);mi={};nuv=[];nwe=[];src=[];nt=[]
def mil(a,b):
    k=(a,b) if a<b else (b,a)
    if k not in mi:
        mi[k]=na+len(nuv);nuv.append((UV['Skin'][a]+UV['Skin'][b])/2);i,j=inv[a],inv[b];nwe.append(ed[(i,j) if i<j else (j,i)]);src.append(a)
    return mi[k]
for a_,b_,c0 in Ta.tolist():
    x1,x2,x3=mil(a_,b_),mil(b_,c0),mil(c0,a_);nt+=[(a_,x1,x3),(x1,b_,x2),(x3,x2,c0),(x1,x2,x3)]
W_=np.concatenate([inv,np.array(nwe)]);pn=LM@pu;mo=B['Skin|m'][:,idx];mu=np.zeros((len(mo),len(pu),3),'f');mu[:,inv]=mo;mn=np.stack([LM@m for m in mu]);wn_=LM@wk
ct_=H.poids_crane(pn,None)[1];d=pn-ct_;lo=np.full(len(pn),.3);hi=np.full(len(pn),2.2)
for _ in range(22):
    m=(lo+hi)/2;ins=H.crane(*(ct_+d*m[:,None]).T)<0;lo=np.where(ins,m,lo);hi=np.where(ins,hi,m)
pn=pn*(1-wn_[:,None])+(ct_+d*lo[:,None])*wn_[:,None]
wn=H.poids_cou(pn);r,dx,dz_,hx,hz=H.cou.rho(*pn.T);q=pn.copy();q[:,0]+=dx*(1/np.maximum(r,.2)-1);q[:,2]+=dz_*(1/np.maximum(r,.2)-1);pn=pn*(1-wn[:,None])+q*wn[:,None]
SK=dict(x=pn[W_],uv=np.concatenate([UV['Skin'],np.array(nuv)]),m=mn[:,W_],t=np.array(nt),wc=wn_[W_],src=np.concatenate([idx,idx[np.array(src)]]));print('peau',len(SK['x']),len(SK['t']))
# recalage final sur les repères de la planche, maillage lisse
def pose_peau():
    global HT
    X['Skin']=SK['x'];HT=SK['t'];UV['Skin']=SK['uv'];n='Skin';me=bpy.data.meshes.new(n);p=X[n];me.from_pydata(np.c_[p[:,0],p[:,2],-p[:,1]].tolist(),[],HT.tolist());ul=me.uv_layers.new();q=UV[n][HT].reshape(-1,2).copy();q[:,1]=1-q[:,1];ul.data.foreach_set('uv',q.astype('f').ravel());me.shade_smooth();me.materials.append(MAT[n]);bpy.data.objects[n].data=me;OBJ[n]=me
pose_peau()
OV=[234,93,132,58,172,136,150,149,176,148,152,377,400,378,379,365,397,288,361,323,454]
for it in range(3):
    f_=f'iu-{nom}.png';rend('f',f_);M=lms(f'iu-{nom}.png')[:468];z=leve(M);ok=~np.isnan(z);D2=REF[:468]-M;print('final',it,'écart',np.linalg.norm(D2,axis=1).mean().round(2),'ovale',np.linalg.norm(D2[OV],axis=1).mean().round(1),D2[OV[:11],0].round(0).tolist())
    S3=np.c_[M,np.where(ok,z,900)];sy=np.argmin(((S3[:,None]*[-1,1,1]-S3[None])**2).sum(-1),1);D2=(D2+D2[sy]*[-1,1])/2;fx=np.array([[x_,y_,z_] for x_ in(-120,-60,0,60,120) for y_ in(560,620) for z_ in(900,960,1060)]+[[sx*a,b,c] for sx in(1,-1) for a,b,c in((137,350,1000),(125,400,990),(140,250,1000),(90,480,1040),(95,520,1000),(60,140,980))],float)
    k=ok&(np.abs(D2).max(1)<16);rb=RBFInterpolator(np.r_[S3[k],fx],np.r_[D2[k],np.zeros((len(fx),2))],kernel='linear',smoothing=25,neighbors=70);d=rb(SK['x']);w_=(1-ss(955,1015,SK['x'][:,2]))[:,None];SK['x'][:,:2]+=d*w_*.9
    # profondeur : repères de la vue de trois quarts (hors paupières)
    kz=k&TQ['ok']&~np.isin(np.arange(468),list(paup)+[13,14,12,15]);dz3=TQ['z']-z;dz3=(dz3+dz3[sy])/2;kz&=np.abs(np.nan_to_num(dz3,nan=99))<30;print('   profondeur',np.abs(dz3[kz]).mean().round(1),'yeux ext',{i:(round(float(TQ['z'][i])),round(float(z[i]))) for i in(263,359,446,340,372,280,352,411)})
    rz=RBFInterpolator(np.r_[S3[kz],fx],np.r_[dz3[kz],np.zeros(len(fx))][:,None],kernel='linear',smoothing=40,neighbors=70);oeil_=np.zeros(len(SK['x']))
    for sg in(1,-1):oeil_=np.maximum(oeil_,1-ss(26,40,np.hypot(SK['x'][:,0]-sg*57.5,(SK['x'][:,1]-350)*1.4)))
    SK['x'][:,2]+=rz(SK['x'])[:,0]*w_[:,0]*.8*(1-oeil_)
    # contour réel des joues et de la mâchoire
    ov=np.array(H.OVALE,float)[:9][:, ::-1];yy_=np.arange(404,503,4.);T_=np.interp(yy_,ov[:,0],ov[:,1]);p_=SK['x']
    for _ in range(3):
        zj=np.interp(p_[:,1],[400,440,460,480,500],[962,962,952,930,905]);hm=np.array([np.abs(p_[(np.abs(p_[:,1]-y)<3.5)&(p_[:,2]<zj),0]).max(initial=1) for y in yy_]);ra_=np.convolve(np.pad(T_/hm,2,'edge'),np.ones(5)/5,'valid');Hy=np.interp(p_[:,1],yy_,hm);q_=np.abs(p_[:,0])/Hy;w3=ss(.30,1.,q_)*(1-ss(zj,zj+55,p_[:,2]))*ss(378,408,p_[:,1])*(1-ss(490,520,p_[:,1]));p_[:,0]*=1+(np.interp(p_[:,1],yy_,ra_)-1)*w3
    print('   largeur',(T_-hm).round(1)[::4])
    for n in('Eyelashes',):X[n][:,:2]+=rb(X[n])*.9
    X['Skin']=SK['x']
rend('f',f't-{nom}-f.png');rend('s',f't-{nom}-s.png')
# bas du cou : remplacé par la gorge
q_=SK['x'][SK['t']];k_=~((q_[:,:,2].max(1)>H.COUPE[0])&(q_[:,:,1].max(1)>H.COUPE[1]));
nt_=np.cross(q_[:,1]-q_[:,0],q_[:,2]-q_[:,0]);g_=q_.mean(1);so_=np.sign((nt_*(g_-[0,350,960])).sum(1).mean());nt_*=so_/np.maximum(np.linalg.norm(nt_,axis=1,keepdims=True),1e-9)
ore=(np.abs(g_[:,0])>9999)&(g_[:,2]>945)&(g_[:,2]<1003)&(g_[:,1]>322)&(g_[:,1]<398)&(nt_[:,0]*np.sign(g_[:,0])<-.05);print('plis oreille',ore.sum());k_&=~ore
SK['t']=SK['t'][k_];X['Skin']=SK['x'];HT=SK['t'];UV['Skin']=SK['uv']
# arête de la mâchoire : le dessous rentre vers le cou ; nez un peu plus fin
p_=X['Skin'];yj=np.interp(p_[:,2],[812,850,890,930,967],[527,521,509,474,424]);d_=p_[:,1]-yj;av=(1-ss(955,985,p_[:,2]))
cr=getattr(H,'ARETE',1.)*ss(1,13,d_)*(1-ss(34,75,d_))*av;p_[:,0]-=np.sign(p_[:,0])*8*cr*ss(18,60,np.abs(p_[:,0]));p_[:,1]-=3.5*cr*ss(1,10,d_);p_[:,2]+=7*cr*(1-ss(880,930,p_[:,2]))
nz=(1-ss(24,50,np.abs(p_[:,0])))*ss(372,398,p_[:,1])*(1-ss(424,438,p_[:,1]))*(1-ss(835,855,p_[:,2]));p_[:,0]*=1-.07*nz
O={n+'|x':X[n] for n in X};O.update({n+'|t':(HT if n=='Skin' else B[n+'|t']) for n in X});O.update({n+'|uv':UV[n] for n in X})
O.update({n+'|m':(SK['m'] if n=='Skin' else B[n+'|m'])*np.array([s0,-s0,-s0]) for n in X});O['wc']=SK['wc'];O['src']=SK['src'];O['noms']=B['noms'];np.savez(f'{nom}-tete.npz',**O);print('fini')
