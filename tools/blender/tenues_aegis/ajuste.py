import numpy as np,cv2,sys,scipy.sparse as sp,scipy.sparse.linalg as sl
from scipy.spatial import cKDTree
S_=531.;CX={'face':327.,'dos':1207.};SOL=975.
def charge(sx):
    q=np.load(f'quad-{sx}.npz');V=q['V'];F=[[i for i in f if i>=0] for f in q['F']]
    P=np.load(f'poids-{sx}.npz');gn=[str(x) for x in P['gn']];W=P['W'].copy()
    def vers(a,b):
        ib=gn.index(b)
        for i,n in enumerate(gn):
            if i!=ib and a(n):W[:,ib]+=W[:,i];W[:,i]=0
    for s in'LR':
        vers(lambda n:f' {s} Finger' in n,f'Bip01 {s} Hand');vers(lambda n:f' {s} Toe' in n,f'Bip01 {s} Foot')
    face=lambda n:('Head' in n or 'Jaw' in n or 'Eye' in n or 'Lip' in n or 'Brow' in n or 'Cheek' in n or 'Tongue' in n or 'Mouth' in n)
    vers(face,'Bip01 Neck')
    used=np.unique(P['F'][P['mi']<2]);T=cKDTree(P['V'][used])
    arm=lambda n:('UpperArm' in n or 'UpArm' in n or 'Forearm' in n or 'ForeTwist' in n or 'Hand' in n)
    d,i=T.query(V,k=6);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True);X=(W[used][i]*w[...,None]).sum(1)
    E=aretes(F);n=len(V);A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();A=sp.diags(1/np.asarray(A.sum(1)).ravel())@A
    for _ in range(6):X=.5*X+.5*(A@X)
    X/=X.sum(1,keepdims=True);J={str(a):b for a,b in zip(P['Jn'],P['J'])}
    return V,F,X,gn,J
def aretes(F):
    E=np.array([(min(a,b),max(a,b)) for f in F for a,b in zip(f,f[1:]+f[:1])]);return np.unique(E,axis=0)
def rot(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def matrices(gn,J,C):
    """C : cibles {os: position} pour bras (UpperArm,Forearm,Hand) et jambes (Thigh,Calf,Foot), côté L ; R en miroir"""
    M=np.tile(np.eye(4),(len(gn),1,1))
    for s,k in(('L',1),('R',-1)):
        m=np.array([k,1,1])
        for ch,noms in((('UpperArm','Forearm','Hand'),(('UpperArm','UpArm'),('Forearm','ForeTwist','Hand'))),(('Thigh','Calf','Foot'),(('Thigh',),('Calf','Foot')))):
            a,b,c=[J[f'Bip01 {s} {x}'] for x in ch];A,B,D=[C[x]*m for x in ch]
            for (p,q,Pp,Qq),ns in zip(((a,b,A,B),(b,c,B,D)),noms):
                R=rot(q-p,Qq-Pp);k_=np.linalg.norm(Qq-Pp)/np.linalg.norm(q-p);u=(Qq-Pp)/np.linalg.norm(Qq-Pp);R=(np.eye(3)+(k_-1)*np.outer(u,u))@R
                X=np.eye(4);X[:3,:3]=R;X[:3,3]=Pp-R@p
                for i,n in enumerate(gn):
                    if f' {s} ' in n and any(x in n for x in ns):M[i]=X
    return M
def melange(W,M):return np.einsum('vb,bij->vij',W,M)
def applique(B,V):return np.einsum('vij,vj->vi',B[:,:3,:3],V)+B[:,:3,3]
def normales(V,F):
    N=np.zeros_like(V)
    for f in F:
        p=V[f];n=np.cross(p[2]-p[0],p[3%len(f)]-p[1]) if len(f)>3 else np.cross(p[1]-p[0],p[2]-p[0]);N[f]+=n
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def proj(V,vue,cyp):
    if vue=='profil':return np.c_[cyp+V[:,1]*S_,SOL-V[:,2]*S_]
    return np.c_[CX[vue]+(V[:,0] if vue=='face' else -V[:,0])*S_,SOL-V[:,2]*S_]
def cibles(V,N,mask,vue,cyp,ok,R=30,ray=.35):
    p=proj(V,vue,cyp);n=np.c_[(N[:,1] if vue=='profil' else N[:,0]*(1 if vue=='face' else -1)),-N[:,2]];l=np.linalg.norm(n,axis=1);prof=N[:,0] if vue=='profil' else N[:,1]
    sil=(np.abs(prof)<ray)&ok;ii=np.where(sil)[0];out=[]
    st=np.arange(-R,R+.1,.5)
    for i in ii:
        d=n[i]/l[i];q=p[i]+st[:,None]*d;x=np.clip(q.round().astype(int),0,[mask.shape[1]-1,mask.shape[0]-1]);m=mask[x[:,1],x[:,0]]
        tr=np.where(m[:-1]&~m[1:])[0]
        if len(tr)==0:continue
        t=st[tr[np.argmin(np.abs(st[tr]))]];out.append((i,d[0],d[1],t/S_))
    return out
def ajuste(V,F,mask,cyp,okf,okp,it=8,lam=6.,mu=.02):
    E=aretes(F);n=len(V);L=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();L=sp.identity(n)-sp.diags(1/np.asarray(L.sum(1)).ravel())@L
    V=V.copy();D=np.zeros_like(V);V0=V.copy();r=[]
    for k in range(it):
        N=normales(V,F);lm=lam*(1 if k<it//2 else .35)
        Cf=cibles(V,N,mask,'face',cyp,okf)+[(i,-a,b,t) for i,a,b,t in cibles(V,N,mask,'dos',cyp,okf)];Cp=cibles(V,N,mask,'profil',cyp,okp)
        r.append((np.mean([abs(c[3]) for c in Cf])*1000,np.mean([abs(c[3]) for c in Cp])*1000))
        # inconnues : correction totale (dx,dy,dz), lissée
        rows,cols,val,b=[],[],[],[];m=0
        for C,ax in((Cf,0),(Cp,1)):
            for i,a,bz,t in C:
                # cible : (D+e).n = D.n + t
                rows+=[m,m];cols+=[i+ax*n,i+2*n];val+=[a,-bz];b.append(D[i,ax]*a-D[i,2]*bz+t);m+=1
        A=sp.coo_matrix((val,(rows,cols)),(m,3*n));Z=sp.block_diag([L*lm**.5]*3);R_=sp.identity(3*n)*mu**.5
        K=(A.T@A+Z.T@Z+R_.T@R_).tocsc();D=sl.spsolve(K,A.T@np.array(b)).reshape(3,n).T;V=V0+D
    return V,r
POSE=dict(UpperArm=(.205,.025,1.428),Forearm=(.288,.038,1.19),Hand=(.342,-.045,.945),Thigh=(.098,.01,.9),Calf=(.13,.0,.50),Foot=(.158,.02,.10))
if __name__=='__main__':
    V,F,W,gn,J=charge('m');np.savez('skin-m.npz',W=W,gn=gn)
    print({k:J['Bip01 L '+k].round(3).tolist() for k in POSE})
    C={k:np.array(v) for k,v in POSE.items()};M=matrices(gn,J,C);B=melange(W,M);P=applique(B,V)
    bras=W[:,[i for i,n in enumerate(gn) if any(x in n for x in('Arm','Forearm','ForeTwist','Hand'))]].sum(1)
    for t in sys.argv[1:] or('uni','blo','tee','swe'):
        mk=cv2.imread(t+'-m.png',0)>0;z=P[:,2]
        # calage de profil : centre du bassin
        r=mk[430,640:880];g=np.where(r)[0]+640;k=np.abs(z-(SOL-430)/S_)<.02;k&=bras<.1;cyp=(g[0]+g[-1])/2-(P[k,1].min()+P[k,1].max())/2*S_
        for v,(a_,b_) in dict(face=(100,560),dos=(980,1430)).items():
            c=[]
            for y in range(150,930,6):
                g=np.where(mk[y,a_:b_])[0]
                if len(g):c.append((g[0]+g[-1])/2+a_)
            CX[v]=float(np.median(c))
        col=(np.abs(P[:,0])<.115)&(z>1.42) if t!='tee' else z>1.6
        okf=~col&((z>.97)|(z<.60)|(t!='blo'));okp=(bras<.25)&okf
        X,r=ajuste(P,F,mk,cyp,okf,okp);print(t,'cyp',cyp,CX,'écart mm',[tuple(np.round(a,1)) for a in(r[0],r[3],r[-1])])
        np.savez(f'fit-{t}.npz',P=X,cyp=cyp,cx=[CX['face'],CX['dos']],B=B,bras=bras)
        I=cv2.imread(t+'.png')
        for v in('face','profil','dos'):
            p=proj(X,v,cyp)
            for a,b in aretes(F):cv2.line(I,tuple((p[a]*4).astype(int)),tuple((p[b]*4).astype(int)),(0,200,255) if v!='dos' else (255,200,0),1,cv2.LINE_AA,2)
        cv2.imwrite(f'fit-{t}.jpg',I)
