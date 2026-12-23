# ./py coque.py <zone> : ce que contiennent les objets d'origine écartés, à l'intérieur de la pièce
import sys,importlib,numpy as np
sys.path.insert(0,'.')
from zones import commun
from zones.commun import META
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
Z=importlib.import_module('zones.'+sys.argv[1]);top={'soins':'S42','radio':'S44'}[sys.argv[1]];B={'soins':(12.16,27.84,80.16,89.84,2.62),'radio':(28.16,39.84,80.16,89.84,2.75)}[sys.argv[1]]
for q in META:
    if q['i'] not in Z.COQUE: continue
    z=np.load(f"src/{q['i']}.npz");P=z['p'][z['i']];n=len(P)
    _,v=np.unique(np.round(P.reshape(-1,3)/2e-4).astype(np.int64),axis=0,return_inverse=True);v=v.reshape(-1,3);m=v.max()+1
    _,c=connected_components(coo_matrix((np.ones(2*n),(np.r_[v[:,0],v[:,1]],np.r_[v[:,1],v[:,2]])),(m,m)),directed=False);c=c[v[:,0]]
    L=[]
    for e in np.unique(c):
        t=c==e;lo,hi=P[t].min((0,1)),P[t].max((0,1))
        if lo[0]>B[0]-.2 and hi[0]<B[1]+.2 and lo[2]>B[2]-.2 and hi[2]<B[3]+.2 and lo[1]>-.1 and hi[1]<B[4]+.2 and np.linalg.norm(hi-lo)<4.5: L.append((round(float(np.linalg.norm(hi-lo)),2),int(t.sum()),lo.round(2).tolist(),hi.round(2).tolist()))
    print(q['i'],q['top'],q['chemin'][-70:] if q.get('chemin') else '',[x['n'][:34] for x in q['ms']],n,'tri ;',len(L),'objets intérieurs')
    for l in sorted(L,key=lambda x:-x[0])[:26]: print('     ',*l)
