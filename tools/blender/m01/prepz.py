import sys,time;sys.path.insert(0,'.');import importlib,numpy as np
t=time.time();C=importlib.import_module('zones.'+sys.argv[1]);P,N,U,m,mt=C.geometrie();print(sys.argv[1],len(P),'tri',round(time.time()-t,1),'s')
c=np.bincount(m,minlength=len(mt));print(' '.join(f"{mt[i]['n']}:{c[i]}" for i in np.argsort(-c)[:26] if c[i]))
