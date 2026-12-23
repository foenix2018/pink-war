"""Ce que l'on peut voir depuis chaque endroit d'un décor, portes ouvertes.
visibilite.py <export> <volumes.json> <sortie.bin.gz> [rayons] [points]
L'espace est découpé en cases. De chaque case où l'œil peut se trouver partent des rayons dans toutes les directions ; toute case traversée avant le
premier mur est notée visible. Le jeu ne dessine un objet que si l'une de ses cases est notée. Besoin : pip install embreex trimesh numpy."""
import sys,json,gzip,struct,time,os
import numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
exp,vol,out=sys.argv[1:4];NR=int(sys.argv[4]) if len(sys.argv)>4 else 9000;NP=int(sys.argv[5]) if len(sys.argv)>5 else 8
P=np.fromfile(exp+'.pos',np.float32).reshape(-1,3);I=np.fromfile(exp+'.idx',np.uint32).reshape(-1,3);V=json.load(open(vol));t0=time.time()
OEIL=(2.,2.3,2.);CIBLE=(3.,2.3,3.);   # deux cases par étage de 4,60 m
O=np.array([-42.,-27.6,-27.]);FIN=np.array([42.,32.2,66.])
no=np.ceil((FIN-O)/OEIL).astype(int);nc=np.ceil((FIN-O)/CIBLE).astype(int);NC=int(nc.prod())
sc=rs.EmbreeScene();TriangleMesh(sc,P[I].astype(np.float32));rng=np.random.default_rng(3)
nrm=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
def zone(p):
    z=np.full(len(p),-1);ordre=sorted(V,key=lambda q:q['dehors'])
    for q in ordre[::-1]:
        for b in q['boites'][::-1]: z[np.all((p>=np.array([b[0],b[1]-.3,b[2]]))&(p<=np.array(b[3:])),1)]=q['i']
    return z
FOND={q['i'] for q in V if q['fond']}
# cases habitées, une par une ; tout le reste (roche, voûte, puits) tient en une seule case, la première
dedans=np.zeros(nc,bool)
for q in V:
    if q['fond']: continue
    for b in q['boites']:
        a=np.maximum(np.floor((np.array(b[:3])-.3-O)/CIBLE).astype(int),0);e=np.minimum(np.floor((np.array(b[3:])+.3-O)/CIBLE).astype(int)+1,nc);dedans[a[0]:e[0],a[1]:e[1],a[2]:e[2]]=True
utile=np.flatnonzero(dedans.ravel());rang=np.zeros(NC,int);rang[utile]=np.arange(1,len(utile)+1);NU=len(utile)+1
# points d'œil : dans les volumes habitables, à hauteur d'œil variée
cand=[]
for ix in range(no[0]):
    for iz in range(no[2]):
        for iy in range(no[1]):
            c=O+np.array([ix,iy,iz])*OEIL
            zs={int(zone((c+np.array(OEIL)*u)[None])[0]) for u in(.05,.5,.95)}-FOND-{-1}
            if not zs: continue
            cand.append((ix,iy,iz))
cand=np.array(cand);print(len(cand),'cases à examiner',round(time.time()-t0,1),flush=True)
def sphere(n):
    i=np.arange(n)+.5;f=np.arccos(1-2*i/n);t=np.pi*(1+5**.5)*i;return np.stack([np.cos(t)*np.sin(f),np.cos(f),np.sin(t)*np.sin(f)],1)
def tir(o,d):
    r=sc.run(o.astype(np.float32),d.astype(np.float32),output=1);k=r['primID'];t=np.where(k>=0,r['tfar'],1e3);return k,t
D0=sphere(NR);sonde=sphere(64);res={};PROC=int(os.environ.get('PROC','3'));fils=[]
for me in range(PROC):
    if me==PROC-1 or not (pid:=os.fork()): break
    fils.append(pid)
for q in range(me*64,len(cand),64*PROC):
    rng=np.random.default_rng(q+3)
    C=cand[q:q+64];p=O+(C[:,None]+rng.random((len(C),NP*3,3)))*OEIL;p=p.reshape(-1,3);case=np.repeat(np.arange(len(C)),NP*3);z=zone(p)
    # dans un mur, sous un sol ou hors de la caverne : pas un endroit où se tenir
    k,t=tir(np.repeat(p,64,0),np.tile(sonde,(len(p),1)));dos=(np.einsum('ij,ij->i',nrm[np.maximum(k,0)],np.tile(sonde,(len(p),1)))>0)&(k>=0)
    bon=(z>=0)&(dos.reshape(-1,64).mean(1)<.12)&(t.reshape(-1,64).min(1)>.10)&np.array([v not in FOND for v in z]);prises={}
    for i in np.flatnonzero(bon):
        L=prises.setdefault((case[i],z[i]),[])
        if len(L)<NP: L.append(i)
    for (c,zi),L in prises.items():
        a=rng.random()*6.28;R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);d=D0@R;o=np.repeat(p[L],NR,0);dd=np.tile(d,(len(L),1));k,t=tir(o,dd)
        # sortie de la grille
        with np.errstate(divide='ignore',invalid='ignore'):
            lim=np.nanmin(np.where(dd>0,(FIN-1e-3-o)/dd,np.where(dd<0,(O+1e-3-o)/dd,np.inf)),1)
        t=np.minimum(t+.06,lim);m=np.zeros(NU,bool);s=np.zeros(len(t))
        while len(t):
            g=((o+dd*s[:,None]-O)/CIBLE).astype(int);m[rang[(g[:,0]*nc[1]+g[:,1])*nc[2]+g[:,2]]]=True
            fini=s>=t;s=np.minimum(s+.75,t);garde=~fini
            if not garde.all(): o,dd,s,t=o[garde],dd[garde],s[garde],t[garde]
        res[(*C[c],int(zi))]=m
    if q%(640*PROC)==0: print(q,len(res),round(time.time()-t0,1),flush=True)
import pickle
pickle.dump({k:np.packbits(v) for k,v in res.items()},open(f'{out}.{me}','wb'))
if me<PROC-1: os._exit(0)
for f in fils: os.waitpid(f,0)
res={}
for i in range(PROC):
    res.update({k:np.unpackbits(v)[:NU].astype(bool) for k,v in pickle.load(open(f'{out}.{i}','rb')).items()});os.remove(f'{out}.{i}')
K=sorted(res);M=np.array([res[k] for k in K]);
# une case d'œil voit aussi ce que voient ses voisines de la même pièce : aucun objet n'apparaît en retard
place={k:i for i,k in enumerate(K)};N=M.copy()
for k,i in place.items():
    for d in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
        j=place.get((k[0]+d[0],k[1]+d[1],k[2]+d[2],k[3]))
        if j is not None: N[i]|=M[j]
B=np.packbits(N,1,bitorder='little')
tete=json.dumps(dict(origine=O.tolist(),oeil=OEIL,no=no.tolist(),cible=CIBLE,nc=nc.tolist(),vues=len(K),utiles=len(utile),octets=B.shape[1])).encode();tete+=b' '*(-(len(tete)+8)%4)
cles=np.array([((k[0]*no[1]+k[1])*no[2]+k[2])*32+k[3] for k in K],np.uint32)
brut=struct.pack('<4sI',b'PWV1',len(tete))+tete+cles.tobytes()+utile.astype(np.uint32).tobytes()+B.tobytes();open(out,'wb').write(gzip.compress(brut,9,mtime=0))
print(len(K),'endroits',len(utile),'cases, part visible moyenne',round(float(N.mean()),3),'Ko',len(gzip.compress(brut,9))//1024,round(time.time()-t0,1),'s')
