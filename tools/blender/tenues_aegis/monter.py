from cuire import *
import json,struct,os,sys
OUT='sortie';os.makedirs(OUT,exist_ok=True)
MP=matrices(GN,J,{k:np.array(v) for k,v in POSE.items()})
def repos(p):
    B=melange(p.W/p.W.sum(1,keepdims=True),MP);q=p.copie();q.A[:,:3]=np.einsum('vij,vj->vi',np.linalg.inv(B)[:,:3,:3],p.P-B[:,:3,3]);return q
# ---------- correspondance homme -> femme ----------
def correspondance():
    if os.path.exists('hf.npz'):z=np.load('hf.npz');return z['P']
    Pf=np.load('poids-f.npz');Jf={str(a):b for a,b in zip(Pf['Jn'],Pf['J'])};D=np.load('dense-f.npz');Vd=D['V'];Fd=D['F'];Nd=normales(Vd,[list(f) for f in Fd]);M=np.tile(np.eye(4),(NB,1,1))
    ks=['Bip01 Pelvis','Bip01 Spine','Bip01 Spine1','Bip01 Spine2','Bip01 Neck'];zm=np.r_[0,.09,J['Bip01 L Calf'][2],J['Bip01 L Thigh'][2],[J[k][2] for k in ks if J[k][2]>.95],1.62];zf=np.r_[0,.08,Jf['Bip01 L Calf'][2],Jf['Bip01 L Thigh'][2],[Jf[k][2] for k in ks if J[k][2]>.95],1.62-(J['Bip01 Neck'][2]-Jf['Bip01 Neck'][2])]
    o=np.argsort(zm);zm=zm[o];zf=zf[o];V=V0;Z=np.interp(V[:,2],zm,zf);br=W0[:,BRAS].sum(1);jm,jf=J,Jf
    T_=np.c_[V[:,0]*np.interp(V[:,2],[0,.5,.9,1.1,1.3,1.5],[.80,.80,.95,.86,.84,.85]),V[:,1]*.9+np.interp(V[:,2],[0,.9,1.45],[Jf['Bip01 L Foot'][1]-.9*J['Bip01 L Foot'][1],Jf['Bip01 Pelvis'][1]-.9*J['Bip01 Pelvis'][1],Jf['Bip01 Neck'][1]-.9*J['Bip01 Neck'][1]]),Z]
    R=np.zeros_like(V);tw=np.zeros(len(V))
    for s in'LR':
        for a,b,ns in(('UpperArm','Forearm',('UpperArm','UpArm')),('Forearm','Hand',('Forearm','ForeTwist','Hand'))):
            p,q=J[f'Bip01 {s} {a}'],J[f'Bip01 {s} {b}'];P_,Q_=Jf[f'Bip01 {s} {a}'],Jf[f'Bip01 {s} {b}'];u=(q-p)/np.linalg.norm(q-p);k=np.linalg.norm(Q_-P_)/np.linalg.norm(q-p);A_=rot(q-p,Q_-P_)@(.82*np.eye(3)+(k-.82)*np.outer(u,u));w=W0[:,[i for i,n in enumerate(GN) if f' {s} ' in n and any(x in n for x in ns)]].sum(1);R+=w[:,None]*((V-p)@A_.T+P_);tw+=w
    X=R+(1-tw)[:,None]*T_;E=aretes(F0);n=len(V);L=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();L=sp.identity(n)-sp.diags(1/np.asarray(L.sum(1)).ravel())@L;Tr=cKDTree(Vd);X0=X.copy()
    for it in range(14):
        N=normales(X,F0);d,i=Tr.query(X,k=12);c=(Nd[i]*N[:,None]).sum(2);s=d+.06*(1-c);b=i[np.arange(n),s.argmin(1)];ok=(c[np.arange(n),s.argmin(1)]>.5)
        t=((Vd[b]-X)*Nd[b]).sum(1)[:,None]*Nd[b]*ok[:,None];lam=[8,8,6,6,4,4,3,2,2,1.5,1,1,.8,.8][it];K=(sp.diags(ok*1.+.02)+lam*(L.T@L)).tocsc();G=(ok*1.)[:,None]*(X+t-X0)+.02*(X-X0);DD=np.c_[[sl.spsolve(K,G[:,a]) for a in range(3)]].T;X=X0+DD
    d,_=Tr.query(X);print('femme : écart au corps mm',(d*1000).mean().round(1),np.percentile(d*1000,95).round(1));np.savez('hf.npz',P=X);return X
def femme(p,HF,k_=.8):
    """déplacement du vêtement : suit le corps, épaisseur réduite"""
    br=p.W[:,BRAS].sum(1)[:,None]*.35;b0=W0[:,BRAS].sum(1)[:,None]*.35;jx=(ss(-.06,.06,p.P[:,0])*.12*ss(.95,.8,p.P[:,2]))[:,None];jb=(ss(-.06,.06,V0[:,0])*.12*ss(.95,.8,V0[:,2]))[:,None]
    d,i=cKDTree(np.c_[V0,b0,jb]).query(np.c_[p.P,br,jx],k=10);w=1/(d+.008)**2;w/=w.sum(1,keepdims=True);c=(V0[i]*w[...,None]).sum(1);h=(HF[i]*w[...,None]).sum(1);q=p.copie();q.A[:,:3]=h+(p.P-c)*k_;return q
def bras_fin(p,Jx,f0,f1,t0=.9):
    """rayon de la manche resserré vers le poignet"""
    q=p.copie();X=q.P.copy()
    for s,sg in(('L',1),('R',-1)):
        a,b,c=[Jx[f'Bip01 {s} {k}'] for k in('UpperArm','Forearm','Hand')];k=(X[:,0]*sg>0)&(p.W[:,BRAS].sum(1)>.5);Y=X[k];u=((Y-a)@(b-a)/((b-a)@(b-a))).clip(0,1);v=(Y-b)@(c-b)/((c-b)@(c-b));L_=np.where((v>0)[:,None],b+v[:,None]*(c-b),a+u[:,None]*(b-a));t=np.where(v>0,1+v,u);f=f0+(f1-f0)*ss(t0,1.9,t)
        e=1-ss(.05,.45,t) if f0<1 else 0*t;f=f*(1-e)+e;Y=L_+(Y-L_)*f[:,None];X[k]=Y
    q.A[:,:3]=X;return q
JF=None
def jf():
    z=np.load('poids-f.npz');return {str(a):b for a,b in zip(z['Jn'],z['J'])}
def manchon(h,Jx,l=.03):
    """la main se prolonge dans la manche"""
    k=cle(h.P);A=[a for a in h.A];F=list(h.F);m={}
    for i,j in h.bords():
        o=[]
        for v in(j,i):
            if v not in m:
                s='L' if h.A[v][0]>0 else 'R';d=Jx[f'Bip01 {s} Forearm']-Jx[f'Bip01 {s} Hand'];d/=np.linalg.norm(d);a=h.A[v].copy();c=Jx[f'Bip01 {s} Hand'];e=a[:3]-c;ax=(e@d)*d;a[:3]=c+ax+(e-ax)*.86+d*l;a[9:]=0;a[9+GN.index(f'Bip01 {s} Forearm')]=1;m[v]=len(A);A.append(a)
            o.append(m[v])
        F.append([j,i,o[1],o[0]])
    return Piece(np.array(A),F)
# ---------- allègement ----------
import bpy
def allege(p,n):
    """réduction Blender (coutures et uv conservées), poids repris du modèle complet"""
    tri=[[f[0],f[a],f[a+1]] for f in p.F for a in range(1,len(f)-1)]
    if len(tri)<=n:return p
    bpy.ops.wm.read_factory_settings(use_empty=True);k=cle(p.P);u,ix=np.unique(k,return_index=True);mp=np.empty(k.max()+1,int);mp[u]=np.arange(len(u));t2=[(mp[k[a]],mp[k[b]],mp[k[c]],a,b,c) for a,b,c in tri if len({k[a],k[b],k[c]})==3]
    me=bpy.data.meshes.new('m');me.from_pydata(p.P[ix].tolist(),[],[t[:3] for t in t2]);l=me.uv_layers.new(name='u');l.data.foreach_set('uv',np.array([p.U[i] for t in t2 for i in t[3:]]).ravel())
    m=me.color_attributes.new('k','FLOAT_COLOR','CORNER');m.data.foreach_set('color',np.array([[p.M[i],0,0,1] for t in t2 for i in t[3:]]).ravel())
    o=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    d=o.modifiers.new('d','DECIMATE');d.ratio=n/len(t2);d.delimit={'UV'};d.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d');me=o.data
    V=np.array([v.co for v in me.vertices]);U=np.zeros(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',U);U=U.reshape(-1,2);C=np.zeros(len(me.loops)*4);me.color_attributes[0].data.foreach_get('color',C);C=C.reshape(-1,4)[:,0]
    A=[];F=[];c={}
    Wn=poids_proche(V,p,6)
    for q in me.polygons:
        f=[]
        for li in q.loop_indices:
            v=me.loops[li].vertex_index;key=(v,)+tuple(np.round(U[li],4))
            if key not in c:c[key]=len(A);A.append(np.r_[V[v],0,0,0,U[li],C[li],Wn[v]])
            f.append(c[key])
        F.append(f)
    return Piece(np.array(A),F)
def os4(p):
    W=p.W/p.W.sum(1,keepdims=True);o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);return o,w
def chausse(c,sx,pant):
    """paire de chaussures posée aux pieds du squelette"""
    Jx=J if sx=='m' else {str(a):b for a,b in zip(*[np.load('poids-f.npz')[k] for k in('Jn','J')])};D=np.load(f'dense-{sx}.npz')['V'];L=[]
    for s,sg in(('L',1),('R',-1)):
        k=(D[:,2]<.06)&(D[:,0]*sg>0.02);P=D[k];yb,ya=np.percentile(P[:,1],[99.5,.5]);f=Jx[f'Bip01 {s} Foot'];t=Jx[f'Bip01 {s} Toe0'];a=np.arctan2((t-f)[0],-(t-f)[1]);a=np.clip(a,-.3,.3)
        lo=(yb-ya)/np.cos(a);e=lo*1.01/c.L;ex=e*(1 if sx=='m' else .93);A=c.A.copy();X=A[:,:3]*[ex*sg,e,1];ca,sa=np.cos(a),np.sin(a);X=np.c_[X[:,0]*ca-X[:,1]*sa,X[:,0]*sa+X[:,1]*ca,X[:,2]];h=X[np.abs(X[:,2]-.10)<.03];hb=X[(X[:,2]<.04)]
        xc=f[0]-np.sin(a)*0;yo=yb-hb[:,1].max();X+=[xc+np.sin(a)*(-(f[1]-yb))*-1*0,yo,0];
        q=pant.P[(pant.P[:,0]*sg>0)&(pant.P[:,2]<.175)];cm=(q[:,:2].max(0)+q[:,:2].min(0))/2;tg=X[X[:,2]>.135][:,:2];dm=cm-(tg.max(0)+tg.min(0))/2;X[:,:2]+=dm;r_=ss(.10,.15,X[:,2])[:,None];lg=(q[:,:2].max(0)-q[:,:2].min(0))/2-.010;lt=(tg.max(0)-tg.min(0))/2;X[:,:2]=cm+(X[:,:2]-cm)*(1-r_+r_*np.minimum(1,lg/lt));A[:,:3]=X;W=np.zeros((len(A),NB));y=(f[1]-X[:,1])/max(f[1]-t[1],.05);tz=ss(.75,1.15,y)*ss(.10,.05,X[:,2]);ck=ss(.12,.20,X[:,2])*.6;iF,iC=GN.index(f'Bip01 {s} Foot'),GN.index(f'Bip01 {s} Calf');iT=GN.index(f'Bip01 {s} Toe0') if f'Bip01 {s} Toe0' in GN else iF
        W[:,iT]+=tz*(1-ck);W[:,iF]+=(1-tz)*(1-ck);W[:,iC]+=ck;A[:,9:]=W;L.append(Piece(A,[f_[::sg] for f_ in c.F]))
    return joint(L)
# ---------- peau ----------
def peau(sx,HF):
    b,z=base('tee','haut');br=bras(b);tb=t_bras(b.P);g=np.where(br>.3,np.minimum(tb-.24,1.965-tb)*.25,-1);a=b.coupe(g);k=400./620
    U=a.U*T;G=a.P[:,0]>0;U0=np.where(G[:,None],[6,6+470],[6+250,6+470]);a.A[:,6:8]=((U-U0)*k+np.where(G[:,None],[4,4],[162,4]))/512;a=repos(a)
    Jx=jf() if sx=='f' else J
    if sx=='f':a=femme(a,HF,.35)
    a=bras_fin(a,Jx,*((.80,.66) if sx=='f' else (.97,.84)))
    m=np.load(f'main-{sx}.npz');gn=[str(x) for x in m['gn']];F=m['F'];U=m['U'];c=(m['V'][F].mean(1)[:,0]>0);U=U.copy();U[c,:,0]=1-U[c,:,0]
    k=(U[:,:,1].mean(1)>.7) if sx=='f' else np.ones(len(F),bool);F=F[k];U=U[k]
    u0,v0,u1,v1=(.006,.006,.228,.168) if sx=='m' else (.004,.745,.172,.998);w,h=(u1-u0)*2048,(v1-v0)*2048;R=sx=='f'
    if R:U=np.stack([U[...,1],U[...,0]],-1);u0,v0,u1,v1=v0,u0,v1,u1;w,h=h,w
    e=min(500/w,280/h);A=[];FF=[];cc={};idx=[gn.index(x) for x in GN]
    for f,uv in zip(F,U):
        o=[]
        for i,q in zip(f,uv):
            key=(i,)+tuple(np.round(q,4))
            if key not in cc:cc[key]=len(A);A.append(np.r_[m['V'][i],m['N'][i],(6+(q[0]-u0)*2048*e)/512,(228+(v1-q[1])*2048*e)/512,0,m['W'][i][idx]])
            o.append(cc[key])
        FF.append(o)
    h_=manchon(Piece(np.array(A),FF),Jx);I=cv2.imread(f'corps-{sx}.png').astype('f4')
    if R:I=I[::-1].transpose(1,0,2)[::-1]       # u<->v
    y0,x0=int((1-v1)*2048),int(u0*2048);cr=I[y0:y0+int(h),x0:x0+int(w)];cr=cv2.resize(cr,(int(w*e),int(h*e)),interpolation=cv2.INTER_AREA)
    AT=cv2.imread('at-tee.png').astype('f4');X,N,cv=raster(b,b.F);TX=np.full((512,512,3),0,'f4');co=np.zeros((512,512),bool)
    for (ux,uy),(dx,dy),sg in(((6,476),(4,4),1),((256,476),(162,4),-1)):
        r=AT[uy:uy+350,ux:ux+244];tt=t_bras(X[uy:uy+350,ux:ux+244].reshape(-1,3)).reshape(350,244);ok=cv[uy:uy+350,ux:ux+244]&(tt>.36)&(r[:,:,2]-r[:,:,0]>22)&(r[:,:,2]>95);ok=cv2.erode(ok.astype('u1'),np.ones((5,5),'u1'))>0;al=cv[uy:uy+350,ux:ux+244]
        q=np.where(ok[...,None],r,0);r2=comble(q,ok,al);r2=np.where(al[...,None],r2,0);s=cv2.resize(r2,None,fx=k_s,fy=k_s,interpolation=cv2.INTER_AREA);a_=cv2.resize(al.astype('f4'),None,fx=k_s,fy=k_s,interpolation=cv2.INTER_AREA)>.99;TX[dy:dy+s.shape[0],dx:dx+s.shape[1]][a_]=s[a_];co[dy:dy+s.shape[0],dx:dx+s.shape[1]]|=a_
    ref=TX[co].mean(0)
    if sx=='f':      # peau sans pilosité : détail adouci
        bl=cv2.GaussianBlur(TX,(0,0),5)/np.maximum(cv2.GaussianBlur(co.astype('f4'),(0,0),5),.05)[...,None];TX[co]=(.8*bl+.2*TX)[co]
    mn=np.median(cr.reshape(-1,3),0);cr=cr*(ref/mn)[None,None];TX[228:228+cr.shape[0],6:6+cr.shape[1]]=cr;co[228:228+cr.shape[0],6:6+cr.shape[1]]=1
    cv2.imwrite(f'{OUT}/peau-{sx}.png',deborde(TX,co,8).clip(0,255));return h_,a,ref
k_s=400./620
def relief(C,f=1.,gr=1.):
    """carte de normales tirée du tissu : plis, coutures, trame"""
    L=cv2.cvtColor(C.clip(0,255).astype('u1'),cv2.COLOR_BGR2GRAY).astype('f4');L=L/(cv2.GaussianBlur(L,(0,0),20)+12);h=(L-cv2.GaussianBlur(L,(0,0),9))*.9+(L-cv2.GaussianBlur(L,(0,0),2))*.5*gr;h=cv2.GaussianBlur(h,(0,0),.7)
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)*2.2*f;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)*2.2*f;n=np.dstack([-gx,gy,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return ((n*.5+.5)*255)[:,:,::-1]
def glb(path,P_):
    J_=dict(asset=dict(version='2.0',generator='Pink Wars tenues AEGIS'),scene=0,scenes=[dict(nodes=list(range(len(P_))))],nodes=[],meshes=[],accessors=[],bufferViews=[],materials=[dict(name='tissu')]);B=b''
    def ac(a,t,ct,tg,mm=False,nz=False):
        nonlocal B
        while len(B)%4:B+=b'\0'
        J_['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,target=tg));B+=a.tobytes();d=dict(bufferView=len(J_['bufferViews'])-1,componentType=ct,count=len(a),type=t)
        if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        if nz:d['normalized']=True
        J_['accessors'].append(d);return len(J_['accessors'])-1
    for n,(p,ex) in P_.items():
        o,w=os4(p);X=np.c_[p.P[:,0],p.P[:,2],-p.P[:,1]].astype('<f4');N=np.c_[p.N[:,0],p.N[:,2],-p.N[:,1]];I=np.array([[f[0],f[a],f[a+1]] for f in p.F for a in range(1,len(f)-1)]).ravel()
        wi=np.round(w*255).astype(int);wi[:,0]+=255-wi.sum(1);Nq=np.c_[np.round(N*127),np.zeros(len(N))].astype('i1')
        at=dict(POSITION=ac(X,'VEC3',5126,34962,True),NORMAL=ac(Nq,'VEC3',5120,34962,nz=True) if 0 else ac(N.astype('<f4'),'VEC3',5126,34962),TEXCOORD_0=ac(np.round(p.U.clip(0,1)*65535).astype('<u2'),'VEC2',5123,34962,nz=True),JOINTS_0=ac(o.astype('u1'),'VEC4',5121,34962),WEIGHTS_0=ac(wi.astype('u1'),'VEC4',5121,34962,nz=True))
        at['_MASQUE']=ac(p.M.astype('<f4')[:,None],'SCALAR',5126,34962)
        J_['meshes'].append(dict(name=n,primitives=[dict(attributes=at,indices=ac(I.astype('<u2').reshape(-1,1),'SCALAR',5123,34963),material=0)],extras=ex));J_['nodes'].append(dict(name=n,mesh=len(J_['meshes'])-1))
    J_['asset']['extras']=dict(os=GN);J_['buffers']=[dict(byteLength=len(B))];j=json.dumps(J_,separators=(',',':')).encode();j+=b' '*((-len(j))%4);B+=b'\0'*((-len(B))%4)
    open(path,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+B);return len(B)
if __name__=='__main__':
    R={k:Piece(a,f) for k,(a,f,l) in pickle.load(open('pieces.pkl','rb')).items()};raw=pickle.load(open('pieces.pkl','rb'));HF=correspondance();N_={'uniforme':3000,'blouse':3600,'sweat':3400,'tee':1700,'bas-service':3600,'bas-blouse':1900,'bas-civil':2300}
    from multiprocessing import Pool
    for sx in sys.argv[1:] or 'mf':
        for lite in(0,1):
            O={}
            for n,c in N_.items():
                p=repos(R[n]);
                if sx=='f':p=femme(p,HF)
                if n in('uniforme','blouse','sweat'):p=bras_fin(p,jf() if sx=='f' else J,1,.74 if sx=='f' else .88,1.2)
                p=allege(p,int(c*(.55 if lite else 1)))
                if n.startswith('bas'):
                    v='civil' if n=='bas-civil' else 'service';s=R['chaussure-'+v];s=Piece(s.A,s.F);s.L=raw['chaussure-'+v][2];q=chausse(s,sx,p)
                    q=allege(q,560 if lite else 1000);q.A[:,8]=1.
                    p.A[:,8]=0.;p=joint([p,q])
                O[n]=(lisse_n(p,.45),{})
                if n=='tee':O[n][0].A[:,8]=0.
            h,a,ref=peau(sx,HF);h=allege(h,700 if lite else 1500);a=allege(a,360 if lite else 700);nh=sum(len(f)-2 for f in h.F);O['mains']=(lisse_n(h,-.5),{});O['bras']=(lisse_n(a,-.5),{});O['mains'][1]['peau']=[round(float(x)/255,4) for x in ref[::-1]]
            s=glb(f'{OUT}/tenues-{"h" if sx=="m" else "f"}{"-lite" if lite else ""}.glb',O);print(sx,lite,s//1024,'Ko',{k:sum(len(f)-2 for f in v[0].F) for k,v in O.items()})
