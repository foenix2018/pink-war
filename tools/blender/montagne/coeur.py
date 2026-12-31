"""Vallée d'origine ramenée à son cœur (44 m de part et d'autre, 50 m vers le sud) : au-delà, le massif prend le relais.
Les arbres et rochers à cheval gardent leur forme entière ; le sol est coupé net sur la limite.   python coeur.py"""
import gzip,json,struct,numpy as np
from pathlib import Path
D=Path(__file__).resolve().parents[3]/'dist/assets/vallee';X0,X1,Z0,Z1=-44.,44.,-15.5,50.
def composantes(V,I):
    _,u=np.unique(V.round(3),axis=0,return_inverse=True);u=u.reshape(-1);T=u[I];p=np.arange(u.max()+1)
    while True:
        m=p[T].min(1);q=p.copy();np.minimum.at(q,T.reshape(-1),np.repeat(m,3));q=q[q]
        if (q==p).all():return p[T[:,0]]
        p=q
def garde(V,I):
    """petites pièces : entières selon leur centre ; grandes nappes : triangle par triangle"""
    c=composantes(V,I);t=V[I].mean(1);dans=lambda p:(p[...,0]>X0)&(p[...,0]<X1)&(p[...,2]>Z0)&(p[...,2]<Z1);k,inv=np.unique(c,return_inverse=True);lo=np.full((len(k),3),1e9);hi=-lo
    for a in range(3):np.minimum.at(lo,inv,V[I[:,a]]);np.maximum.at(hi,inv,V[I[:,a]])
    grand=(np.maximum(hi[:,0]-lo[:,0],hi[:,2]-lo[:,2])>9);return np.where(grand[inv],dans(t),dans((lo+hi)/2)[inv])
# ---- décor cuit
raw=gzip.decompress((D/'t01-vallee-libre-base.bin.gz').read_bytes());n=struct.unpack('<I',raw[4:8])[0];J=json.loads(raw[8:8+n]);base=8+n;lo,ext=np.array(J['lo']),np.array(J['ext']);out=bytearray();G=[];TA={'p':('<u2',3),'n':('i1',3),'a':('u1',1),'c':('u1',3),'c2':('u1',3),'l':('<u2',2),'u':('<f4',2)};av=ap=0
def rendue(g,V,I,n,c,c2):
    """faces de la falaise écartées de la vallée parce que cachées depuis le sol : vues d'avion, elles manquent. Même roche, lumière reprise aux faces cuites voisines."""
    import bpy;from mathutils.bvhtree import BVHTree;from scipy.spatial import cKDTree
    F=np.load(Path(__file__).with_name('falaise.npz'));p,nn,al,T=F['p'].astype('f8'),F['n'].astype('f8'),F['c'].astype('f8'),F['i'].astype(int)
    B=BVHTree.FromPolygons(V.tolist(),I.tolist());quatre=lambda x:np.stack([np.stack(t,1) for t in (lambda a,b,c:((a,(a+b)/2,(a+c)/2),((a+b)/2,b,(b+c)/2),((a+c)/2,(b+c)/2,c),((a+b)/2,(b+c)/2,(a+c)/2)))(x[:,0],x[:,1],x[:,2])],1)
    P,N_,A_=p[T],nn[T],al[T];P4=quatre(P);d=np.array([B.find_nearest(x)[3] for x in P4.mean(2).reshape(-1,3).tolist()]).reshape(-1,4)>.008;tout=d.all(1);mi=d.any(1)&~tout;d=d[mi]      # face entière, ou seulement les quarts qui manquent
    P,N_,A_=[np.concatenate([x[tout],quatre(x[mi])[d]]) for x in(P,N_,A_)]
    for _ in range(2):                                                       # affiné près des percements, coupés ensuite
        q=P.mean(1);pres=(q[:,0]>2)&(q[:,1]<20)&(np.linalg.norm(P-np.roll(P,1,1),axis=2).max(1)>.35);f=lambda x:np.concatenate([x[~pres]]+[np.stack(t,1) for t in (lambda a,b,c:((a,(a+b)/2,(a+c)/2),((a+b)/2,b,(b+c)/2),((a+c)/2,(b+c)/2,c),((a+b)/2,(b+c)/2,(a+c)/2)))(x[pres,0],x[pres,1],x[pres,2])]);P,N_,A_=f(P),f(N_),f(A_)
    q=P.mean(1);k=np.ones(len(P),bool)
    for x0,x1,y0,y1,z0,z1 in((7.95,26.45,-2.,7.55,-14.,-.45),(7.6,47.3,-2.,7.42,-19.,-1.35),(3.6,47.3,-2.,7.7,-19.,-12.9)):k&=~((q>[x0,y0,z0])&(q<[x1,y1,z1])).all(1)      # entrée et grand hall
    P,N_,A_=P[k],N_[k],A_[k];lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4);enc=lambda v:np.where(v<=.0031308,v*12.92,1.055*np.maximum(v,1e-9)**(1/2.4)-.055)
    e,o=cKDTree(p).query(V);e=e<.003;V,n=V[e],n[e];L=lin(c[e]/255.)/np.maximum(al[o[e]],.02);M=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);X=P.reshape(-1,3);Y=N_.reshape(-1,3);Y=Y/np.maximum(np.linalg.norm(Y,axis=1,keepdims=True),1e-9);w,j=cKDTree(V).query(X,k=24);w=np.maximum((M[j]*Y[:,None]).sum(2),.03)**2/(w**2+.2);l=(L[j]*w[...,None]).sum(1)/w.sum(1)[:,None]*(1+.45*np.maximum(Y[:,1:2],0))
    a=A_.reshape(-1,3);r=np.concatenate([X,Y*127,enc(np.clip(a*l,0,1))*255,np.zeros_like(a)],1);u,inv=np.unique(np.round(r,3),axis=0,return_inverse=True);print('falaise : faces rendues',len(P));f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);ax=np.zeros(len(u),'u1');ax[inv.reshape(-1)]=np.abs(f).argmax(1).repeat(3)
    return u,ax,inv.reshape(-1,3)
def met(a):
    out.extend(b'\0'*(-len(out)%4));i=len(out);out.extend(np.ascontiguousarray(a).tobytes());return i
for g in J['groups']:
    L=lambda k:np.frombuffer(raw,TA[k][0],g['nv']*TA[k][1],base+g[k]).reshape(g['nv'],-1);V=L('p')/65535*ext+lo;I=np.frombuffer(raw,'<u4',g['ni'],base+g['i']).reshape(-1,3);av+=len(I)
    k=garde(V,I);I=I[k];ap+=len(I)
    if not len(I):continue
    u,inv=np.unique(I,return_inverse=True);h={**g,'nv':len(u),'ni':I.size}
    D_={c:L(c)[u] for c in TA if c in g and g[c] is not None}
    if g['t']=='detail' and g.get('role')=='roche':
        R,ax,T=rendue(g,V[u],inv.reshape(-1,3),*[D_[c].astype('f8') for c in('n','c','c2')]);ap+=len(T);inv=np.concatenate([inv.reshape(-1,3),T+len(u)]);h['nv']+=len(R);h['ni']=inv.size
        N_=dict(p=np.round((R[:,:3]-lo)/ext*65535).clip(0,65535).astype('<u2'),n=np.round(R[:,3:6]).astype('i1'),a=ax[:,None],c=np.round(R[:,6:9]).astype('u1'),c2=np.round(R[:,9:]).astype('u1'));assert set(N_)==set(D_);D_={c:np.concatenate([D_[c].reshape(len(u),-1),N_[c]]) for c in D_}
    for c in D_:h[c]=met(D_[c])
    h['i']=met(inv.astype('<u4'));G.append(h)
J['groups']=G;t=json.dumps(J,separators=(',',':')).encode();t+=b' '*(-(8+len(t))%4);(D/'vallee-coeur.bin.gz').write_bytes(gzip.compress(raw[:4]+struct.pack('<I',len(t))+t+bytes(out),9,mtime=0));print('décor',av,'→',ap,'triangles')
# ---- sol
r=gzip.decompress((D/'t01-vallee-libre.glb.gz').read_bytes());n=struct.unpack('<I',r[12:16])[0];J=json.loads(r[20:20+n]);B=r[28+n:];CT={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NB={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];k=NB[a['type']];d=np.dtype(CT[a['componentType']]);return np.ndarray((a['count'],k),d,B,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride') or d.itemsize*k,d.itemsize)).copy()
def couper(P,I,ax,val,sens):
    """coupe au plan : attributs interpolés (positions en premier)"""
    s=(P[0][:,ax]-val)*sens;out_=[];new=[p.astype('f8') for p in P];m={};k=(s[I]>0);tout=I[k.all(1)];part=I[k.any(1)&~k.all(1)];extra=[[] for _ in P];nb=len(P[0])
    def bord(a,b):
        nonlocal nb
        q=(min(a,b),max(a,b))
        if q not in m:
            t=s[a]/(s[a]-s[b]);[e.append(p[a]*(1-t)+p[b]*t) for e,p in zip(extra,new)];m[q]=nb;nb+=1
        return m[q]
    for tri in part:
        pol=[]
        for i in range(3):
            a,b=tri[i],tri[(i+1)%3]
            if s[a]>0:pol.append(a)
            if (s[a]>0)!=(s[b]>0):pol.append(bord(a,b))
        out_+=[(pol[0],pol[i],pol[i+1]) for i in range(1,len(pol)-1)]
    return [np.concatenate([p,np.array(e).reshape(-1,p.shape[1])]) for p,e in zip(new,extra)],np.concatenate([tout,np.array(out_,int).reshape(-1,3)])
vues=[(v,B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]) for v in J['bufferViews']];ima=[vues[i['bufferView']][1] for i in J['images']];corps=bytearray();BV=[];AC=[]
def vue(b,cible=None):
    corps.extend(b'\0'*(-len(corps)%4));BV.append({'buffer':0,'byteOffset':len(corps),'byteLength':len(b),**({'target':cible} if cible else {})});corps.extend(b);return len(BV)-1
for mi,me in enumerate(J['meshes']):
    for p in me['primitives']:
        nom=list(p['attributes']);src=[J['accessors'][p['attributes'][a]] for a in nom];P=[acc(p['attributes'][a]) for a in nom];I=acc(p['indices']).reshape(-1,3).astype(int);o=nom.index('POSITION');nom=[nom[o]]+nom[:o]+nom[o+1:];src=[src[o]]+src[:o]+src[o+1:];P=[P[o]]+P[:o]+P[o+1:];a0=len(I)
        if mi==0:
            for ax,v,s in((0,X0,1),(0,X1,-1),(2,Z1,-1),(2,-12.,1)):P,I=couper(P,I,ax,v,s)
        else:I=I[garde(P[0],I)]
        if mi==0:                                                               # talus raides : teinte de la roche voisine (texture comprise), et non terre orangée étirée
            C_=P[nom.index('COLOR_0')];t_=np.clip((.88-P[nom.index('NORMAL')][:,1])/.30,0,1);t_=(t_*t_*(3-2*t_))[:,None]*.92;l_=C_[:,:3].mean(1,keepdims=True)/(.21*65535);C_[:,:3]=C_[:,:3]*(1-t_)+t_*np.array([.222,.216,.262])*65535*np.clip(l_,.6,1.5)
        u,inv=np.unique(I,return_inverse=True);print('sol',mi,a0,'→',len(I))
        for a,s_,q in zip(nom,src,P):
            d=np.dtype(CT[s_['componentType']]);q=q[u];q=(np.round(q) if d.kind in'iu' else q).astype(d);b=q
            if q.dtype.itemsize*q.shape[1]%4:b=np.zeros((len(q),(q.dtype.itemsize*q.shape[1]+3)//4*4//q.dtype.itemsize),d);b[:,:q.shape[1]]=q
            v=vue(b.tobytes(),34962)
            if b.shape[1]!=q.shape[1]:BV[v]['byteStride']=b.shape[1]*d.itemsize
            AC.append({'bufferView':v,'componentType':s_['componentType'],'count':len(q),'type':s_['type'],**({'normalized':True} if s_.get('normalized') else {}),**({'min':q.min(0).tolist(),'max':q.max(0).tolist()} if a=='POSITION' else {})});p['attributes'][a]=len(AC)-1
        t='<u2' if len(u)<65536 else '<u4';AC.append({'bufferView':vue(inv.astype(t).tobytes(),34963),'componentType':5123 if t=='<u2' else 5125,'count':I.size,'type':'SCALAR'});p['indices']=len(AC)-1
for i,b in zip(J['images'],ima):i['bufferView']=vue(b)
J['bufferViews'],J['accessors']=BV,AC;corps.extend(b'\0'*(-len(corps)%4));J['buffers']=[{'byteLength':len(corps)}];t=json.dumps(J,separators=(',',':'),ensure_ascii=False).encode();t+=b' '*(-len(t)%4)
glb=b'glTF'+struct.pack('<II',2,28+len(t)+len(corps))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(corps),b'BIN\0')+bytes(corps);(D/'vallee-coeur.glb.gz').write_bytes(gzip.compress(glb,9,mtime=0));print('tailles',(D/'vallee-coeur.bin.gz').stat().st_size//1024,(D/'vallee-coeur.glb.gz').stat().st_size//1024,'Ko')
