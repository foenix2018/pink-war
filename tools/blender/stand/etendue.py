import sys,importlib;sys.path.insert(0,'.');import numpy as np
C=importlib.import_module('zones.'+sys.argv[1]);P,N,U,m,mt=C.geometrie();a=13.75
for i in np.unique(m):
    q=P[m==i];b=(np.abs(q[...,0])>a).any(1)
    if b.any(): print(mt[i]['n'],b.sum(),q[b].reshape(-1,3).min(0).round(2),q[b].reshape(-1,3).max(0).round(2))
