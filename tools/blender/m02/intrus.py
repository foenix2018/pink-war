# intrus.py : depuis l'intérieur de chaque salle, une face d'une zone voisine passe-t-elle devant le mur de la salle ?
import sys,json,importlib,numpy as np,time
sys.path.insert(0,'.')
from emballe import sans_doubles,retouches,VOISINES
import bpy
from mathutils.bvhtree import BVHTree
from mathutils import Vector
t0=time.time();seul=sys.argv[1:] or list(VOISINES);A={}
def charge(n):
    if n in A: return A[n]
    C=importlib.import_module('zones.'+n);a=np.load(f'cuit/{n}.npz');mt=json.load(open(f'cuit/{n}-mt.json'));z=sans_doubles(n,retouches(C,{k:a[k] for k in a.files},mt),mt)
    P=np.concatenate([z['Pp'],z['Pd'],z['Pa']]).reshape(-1,3).astype('f8');m=np.concatenate([z['mp'],z['md'],z['ma']]).astype(int);A[n]=(BVHTree.FromPolygons(P.tolist(),np.arange(len(P)).reshape(-1,3).tolist()),m,mt,C);return A[n]
rg=np.random.default_rng(1);D=rg.normal(size=(700,3));D/=np.linalg.norm(D,axis=1,keepdims=True)
for n in seul:
    b,m,mt,C=charge(n);V=[(v,)+charge(v) for v in VOISINES[n]];R={}
    O=[o for o in C.observateurs()];O=[O[i] for i in rg.permutation(len(O))[:16]]
    for o in O:
        for d in D:
            h=b.ray_cast(Vector(o),Vector(d),60)
            if h[0] is None: continue
            for v,bv,mv,mtv,_ in V:
                q=bv.ray_cast(Vector(o),Vector(d),h[3])
                if q[0] is None or h[3]-q[3]>.35 or q[1].dot(Vector(d))>0 and mtv[mv[q[2]]].get('s')!=2 or mtv[mv[q[2]]]['n'].startswith('verre'): continue
                k=(v,mtv[mv[q[2]]]['n'],mt[m[h[2]]]['n'],int(np.argmax(np.abs(q[1]))));e=R.setdefault(k,[0,[],[]]);e[0]+=1;e[1].append(tuple(q[0]));e[2].append(h[3]-q[3])
    for k,e in sorted(R.items(),key=lambda i:-i[1][0])[:9]:
        if e[0]<6: continue
        p=np.array(e[1]);print(n,'←',*k,e[0],'rayons',np.round(p.min(0),2).tolist(),np.round(p.max(0),2).tolist(),'devance de',round(float(np.median(e[2])),3))
    print(n,'fini',round(time.time()-t0),'s',flush=True)
