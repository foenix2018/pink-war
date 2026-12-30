# étape 3 : dépliage en plans de projection (face, dos, côtés), regroupés par pièce et membre ; atlas commun
import sys,numpy as np,importlib
nom=sys.argv[1];H=importlib.import_module(nom);R=np.load(nom+'-red.npz');Z=2048
def ilots(t,lab):
    par=np.arange(len(t));e={}
    def f(a):
        while par[a]!=a:par[a]=par[par[a]];a=par[a]
        return a
    for i,q in enumerate(t):
        for a,b in((0,1),(1,2),(2,0)):
            k=(min(q[a],q[b]),max(q[a],q[b]))
            for j in e.get(k,()):
                if lab[i]==lab[j]:par[f(i)]=f(j)
            e.setdefault(k,[]).append(i)
    return np.array([f(i) for i in range(len(t))]),e
C=[];P={}
for p in H.FIN:
    v,t=R[p+'_v'],R[p+'_t'];n=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);ar=np.linalg.norm(n,axis=1);n/=np.maximum(ar[:,None],1e-9);c=v[t].mean(1)
    mb=H.membre(p,c);bias=H.BIAIS.get(p,1.)
    s=np.stack([-n[:,2]*bias,n[:,2]*bias,n[:,0]+np.abs(n[:,1])*.75*(c[:,0]>0),-n[:,0]+np.abs(n[:,1])*.75*(c[:,0]<=0)],1)   # avant, dos, gauche(+x), droite
    if p=='chaussure':s=np.c_[s[:,:4],n[:,1]*1.05]   # semelle
    lab=s.argmax(1);
    # adjacence pour lisser les étiquettes
    _,e=ilots(t,lab);adj=[[] for _ in t]
    for l in e.values():
        for i in l:adj[i]+=[j for j in l if j!=i]
    for _ in range(6):
        nl=lab.copy()
        for i,a in enumerate(adj):
            if len(a)>1:
                b=lab[a];m=np.bincount(b,minlength=5);k=m.argmax()
                if m[k]>=2 and k!=lab[i] and s[i,k]>.12:nl[i]=k
        lab=nl
    code=mb*8+lab
    for _ in range(3):   # petits îlots absorbés par le voisin
        g,_=ilots(t,code);
        ids,inv=np.unique(g,return_inverse=True);A=np.bincount(inv,ar)
        for k in np.where(A<H.MINI)[0]:
            f=np.where(inv==k)[0];w={}
            for i in f:
                for j in adj[i]:
                    if inv[j]!=k and mb[j]==mb[i]:w[code[j]]=w.get(code[j],0)+1
            if w:code[f]=max(w,key=w.get)
    g,_=ilots(t,code);lab=code%8;uv=np.zeros((len(t),3,2))
    for l in range(5):
        k=lab==l;q=v[t[k]]
        uv[k]=np.stack([q[...,0],-q[...,1]],-1) if l==0 else np.stack([-q[...,0],-q[...,1]],-1) if l==1 else np.stack([-q[...,2],-q[...,1]],-1) if l==2 else np.stack([q[...,2],-q[...,1]],-1) if l==3 else np.stack([q[...,0],q[...,2]],-1)
    P[p]=(lab,g,uv)
    for i in np.unique(g):
        k=g==i;l=uv[k].reshape(-1,2);C.append([p,i,l.min(0),l.max(0)])
dens={p:H.DENS.get(p,1.) for p in P}
def range_(k,poser=False):
    M=3.;L=sorted(C,key=lambda c:-(c[3][1]-c[2][1])*dens[c[0]]);x=y=M;hl=0;pos={}
    sky=np.zeros(Z)   # silhouette supérieure, pose au plus bas
    for c in L:
        w=int(np.ceil((c[3][0]-c[2][0])*k*dens[c[0]]+2*M));h=(c[3][1]-c[2][1])*k*dens[c[0]]+2*M
        if w>=Z:return None
        # position minimale (pas de 4 px)
        best=None
        for x in range(0,Z-w,6):
            b=sky[x:x+w].max()
            if best is None or b<best[0]-.5:best=(b,x)
        b,x=best
        if b+h>Z:return None
        sky[x:x+w]=b+h;pos[(c[0],c[1])]=(x+M,b+M)
    return pos
lo,hi=.5,6.
for _ in range(9):
    m=(lo+hi)/2
    if range_(m):lo=m
    else:hi=m
pos=range_(lo);print('îlots',len(C),'densité texel/px planche',round(lo,2),{p:sum(c[0]==p for c in C) for p in P})
O={}
for p,(lab,g,uv) in P.items():
    w=np.empty_like(uv);k=lo*dens[p]
    for c in C:
        if c[0]==p:
            m=g==c[1];w[m]=(uv[m]-c[2])*k+pos[(p,c[1])]
    O[p+'_uv']=w/Z;O[p+'_lab']=lab
np.savez(nom+'-uv.npz',**O)
