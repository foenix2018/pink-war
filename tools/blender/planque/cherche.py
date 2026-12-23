# python3 cherche.py zone x0 y0 z0 x1 y1 z1 : objets (composantes connexes) touchant une boîte
import sys,json,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
nom=sys.argv[1];B=np.array(list(map(float,sys.argv[2:8])));z=np.load(f'cuit/{nom}.npz');mt=json.load(open(f'cuit/{nom}-mt.json'))
P=np.concatenate([z['Pp'],z['Pd'],z['Pa']]);m=np.concatenate([z['mp'],z['md'],z['ma']]);j=np.r_[np.zeros(len(z['Pp']),int),np.ones(len(z['Pd']),int),np.full(len(z['Pa']),2)]
_,v=np.unique(np.round(P.reshape(-1,3)/2e-4).astype(np.int64),axis=0,return_inverse=True);v=v.reshape(-1,3);n=v.max()+1
g=coo_matrix((np.ones(len(v)*2),(np.r_[v[:,0],v[:,1]],np.r_[v[:,1],v[:,2]])),shape=(n,n));_,c=connected_components(g,directed=False);c=c[v[:,0]]
s=((P.max(1)>=B[:3])&(P.min(1)<=B[3:])).all(1);L=[]
for q in np.unique(c[s]):
    t=c==q;lo,hi=P[t].min((0,1)),P[t].max((0,1));k=np.unique(m[t]);L.append((float(np.prod(hi-lo+.001)),q,t.sum(),sorted({mt[i]['role'] for i in k}),'pdl'[int(np.median(j[t]))],lo.round(3).tolist(),hi.round(3).tolist(),[np.round(mt[i]['c'],2).tolist() for i in k][:2]))
for l in sorted(L,key=lambda x:-x[0])[:int(sys.argv[8]) if len(sys.argv)>8 else 14]: print(*l[1:])
