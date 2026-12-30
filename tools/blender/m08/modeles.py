# modèles CC0 (tevy.dev, Poly Haven) lus par conv.html : triangles en mètres, couleurs et métal regroupés en quelques matières du kit
import json,base64,os,math,numpy as np
D=os.path.dirname(os.path.abspath(__file__))+'/';_c={}
def brut(nom):
    P=[];N=[];R=[];M=[]
    for i,o in enumerate(json.load(open(f'{D}src-mod/{nom}.json'))):
        f=lambda a,s:np.frombuffer(base64.b64decode(a),'f4').reshape(s);P.append(f(o['pos'],(-1,3,3)));N.append(f(o['nor'],(-1,3,3)));r=f(o['R'],(-1,8)).copy();P[-1]=P[-1][:len(r)];N[-1]=N[-1][:len(r)]
        e=o['em'];r[:,7]=int(e,16) if e else 0;R.append(r);M+=[(o['m'] or '').lower()]*len(r)
    return np.concatenate(P),np.concatenate(N),np.concatenate(R),np.array(M)
def allege(P,cible):
    """réduction Blender (bords conservés) : triangles, normales lissées à 40°"""
    import bpy,bmesh
    q=np.round(P.reshape(-1,3)/1e-4).astype(np.int64);_,fi,iv=np.unique(q,axis=0,return_index=True,return_inverse=True);V=P.reshape(-1,3)[fi];F=iv.reshape(-1,3);F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    me=bpy.data.meshes.new('a');me.from_pydata(V.tolist(),[],F.tolist());ob=bpy.data.objects.new('a',me);bpy.context.collection.objects.link(ob);m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1.,cible/len(F));m.use_collapse_triangulate=True
    e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();n=len(e.vertices);v=np.empty(n*3,'f4');e.vertices.foreach_get('co',v);v=v.reshape(-1,3);f=np.array([p.vertices[:] for p in e.polygons if len(p.vertices)==3]);Q=v[f];bpy.data.objects.remove(ob);return Q,lisse(Q)
def lisse(Q,ang=40):
    f=np.cross(Q[:,1]-Q[:,0],Q[:,2]-Q[:,0]);u=f/np.maximum(np.linalg.norm(f,axis=1,keepdims=True),1e-12);q=np.round(Q.reshape(-1,3)/1e-4).astype(np.int64);_,iv=np.unique(q,axis=0,return_inverse=True);iv=iv.reshape(-1);o=np.argsort(iv,kind='stable');s=np.searchsorted(iv[o],np.arange(iv.max()+2));N=np.zeros((len(iv),3));c=math.cos(math.radians(ang))
    for a,b in zip(s[:-1],s[1:]):
        k=o[a:b];t=k//3;G=(u[t]@u[t].T)>c;N[k]=G@f[t]
    return (N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)).reshape(-1,3,3)
def modele(nom,K=8,cible=None):
    """(P centré en x,z et posé à y=0, N, étiquette de matière, [(rgb,rugosité,métal,lueur,verre)])"""
    cle=(nom,K,cible);fc=f'{D}cache-mod/{nom}-{K}-{cible}.npz'
    if cle in _c: return _c[cle]
    if os.path.exists(fc): z=np.load(fc);_c[cle]=(z['P'],z['N'],z['e'],z['C']);return _c[cle]
    P,N,R,M=brut(nom)
    if cible and len(P)>cible*1.1:
        from scipy.spatial import cKDTree
        Q,NQ=allege(P,cible);i=cKDTree(P.mean(1)).query(Q.mean(1))[1];P,N,R=Q,NQ,R[i]
    lo,hi=P.reshape(-1,3).min(0),P.reshape(-1,3).max(0);P=P-np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])
    A=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1);X=np.concatenate([R[:,:3]*1.,R[:,4:5]*.35,R[:,3:4]*.15,np.minimum(R[:,5:6],1)*2,R[:,6:7]*2],1);rg=np.random.default_rng(1);C=X[[np.argmax(A)]]
    while len(C)<K:
        d=((X[:,None]-C[None])**2).sum(2).min(1)
        if d.max()<1e-4: break
        C=np.concatenate([C,X[[rg.choice(len(X),p=d*A/(d*A).sum())]]])
    for _ in range(14): e=((X[:,None]-C[None])**2).sum(2).argmin(1);C=np.stack([np.average(X[e==j],axis=0,weights=A[e==j]+1e-9) if (e==j).any() else C[j] for j in range(len(C))])
    # grain de texture : une face isolée prend la matière de ses voisines
    q=np.round(P.reshape(-1,3)/1e-3).astype(np.int64);_,iv=np.unique(q,axis=0,return_inverse=True);iv=iv.reshape(-1,3)
    for _ in range(2):
        H=np.zeros((iv.max()+1,len(C)));[np.add.at(H,iv[:,j],np.eye(len(C))[e]*A[:,None]) for j in range(3)];S=H[iv].sum(1);b=S.argmax(1);g=np.sort(S,1)[:,-1]>S[np.arange(len(e)),e]*3.2;e=np.where(g,b,e)
    C=np.stack([np.concatenate([np.average(R[e==j],axis=0,weights=A[e==j]+1e-9)]) if (e==j).any() else np.zeros(8) for j in range(len(C))]);os.makedirs(D+'cache-mod',exist_ok=True);np.savez(fc,P=P.astype('f4'),N=N.astype('f4'),e=e,C=C);_c[cle]=(P,N,e,C);return _c[cle]
def pose(k,nom,x,y,z,ry=0.,ech=1.,K=8,cible=None,teinte=None,lueur=None,sauf=(),dims=None,part=None,rx=0.,rz=0.,garde=None):
    """teinte : {indice: matière du kit} ou fonction rgb→rgb ; dims : emprise imposée (w,h,d) avant rotation"""
    P,N,e,C=modele(nom,K,cible);s=np.array([ech]*3,'f8')
    if garde: q=garde(P.mean(1));P,N,e=P[q],N[q],e[q]
    if dims is not None: s=np.array([d/max(1e-6,float(np.ptp(P[...,i]))) if d else ech for i,d in enumerate(dims)])
    c,s_=math.cos(ry),math.sin(ry);M=np.array([[c,0,s_],[0,1,0],[-s_,0,c]])
    if rx: a,b=math.cos(rx),math.sin(rx);M=M@np.array([[1,0,0],[0,a,-b],[0,b,a]])
    if rz: a,b=math.cos(rz),math.sin(rz);M=M@np.array([[a,-b,0],[b,a,0],[0,0,1]])
    Q=(P*s)@M.T+np.array([x,y,z]);n=(N/s)@M.T;n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-9)
    for j,cj in enumerate(C):
        if j in sauf or not (e==j).any(): continue
        if isinstance(teinte,dict) and j in teinte: m=teinte[j]
        else:
            rgb=cj[:3]
            if callable(teinte): rgb=np.array(teinte(*rgb))
            m=f"mod_{nom.split('@')[0]}_{j}"+(f'_{part}' if part else '')
            if m not in k.T or callable(teinte):
                if callable(teinte): m+=f'_{id(teinte)%9973}'
                if m not in k.T:
                    h='%02x%02x%02x'%tuple(int(np.clip(v,0,1)*255+.5) for v in rgb);r=float(np.clip(cj[3],.18,.95));w={'part':part} if part else {}
                    if cj[5]>.35: k.mat(m,h if cj[:3].sum()>.6 else '%06x'%int(cj[7]),'lueur',em=(lueur or 6.),**w)
                    elif cj[6]>.5: k.mat(m,'9fb4ba','verre',.1,verre=1,o=.3,**w)
                    else: k.mat(m,h,'metal' if cj[4]>.45 else 'peint',r,float(np.round(cj[4],2)) if cj[4]>.2 else 0.,**w)
        q=e==j;k.tri(m,Q[q],n[q])
