import numpy as np
from collections import defaultdict
def islands(uv,TL):
    k={};ids=np.array([k.setdefault(tuple(np.round(q,5)),len(k)) for q in uv]);par=list(range(len(k)))
    def f(x):
        while par[x]!=x: par[x]=par[par[x]];x=par[x]
        return x
    for t in TL:
        a,b,c=(f(ids[i]) for i in t);par[b]=a;par[f(c)]=a
    return np.array([f(i) for i in ids])
if __name__=='__main__':
    B=np.load('bake.npz')
    for n,uv,TL in (('tete',B['uv0'],B['TL']),('bras',B['ua0'],B['TA'])):
        g=islands(uv,TL)
        for i in np.unique(g):
            q=uv[g==i];pos=''
            if n=='tete':
                vv=B['TV'][np.isin(B['TL'],np.where(g==i)[0])];pos=B['V'][vv].min(0).round(3).tolist()+B['V'][vv].max(0).round(3).tolist()
            print(n,i,len(q),q.min(0).round(3),q.max(0).round(3),pos)
