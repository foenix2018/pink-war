# essai.py zone : géométrie seule → nombre de triangles, matières absentes, étendue
import sys,importlib,time;sys.path.insert(0,'.')
import numpy as np
t=time.time();C=importlib.import_module('zones.'+sys.argv[1]);P,N,U,m,mt=C.geometrie()
print('triangles',len(P),'matières',len(mt),'étendue',P.reshape(-1,3).min(0).round(2),P.reshape(-1,3).max(0).round(2),round(time.time()-t,1),'s',np.isnan(P).sum(),np.isnan(N).sum())
q=np.bincount(m,minlength=len(mt));print(', '.join(f"{mt[i]['n']} {q[i]}" for i in np.argsort(-q)[:14]))
