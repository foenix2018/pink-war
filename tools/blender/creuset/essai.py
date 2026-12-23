import sys,importlib,time;sys.path.insert(0,'.');from zones.commun import *
for n in sys.argv[1:]:
    t=time.time();C=importlib.import_module('zones.'+n);P,N,U,m,mt=C.geometrie();c=np.bincount(m,minlength=len(mt));print('==',n,len(P),round(time.time()-t,1),'s',' '.join(f"{mt[i]['n']}:{c[i]}" for i in np.argsort(-c)[:16] if c[i]),'nan',np.isnan(P).sum(),'bornes',P.reshape(-1,3).min(0).round(1),P.reshape(-1,3).max(0).round(1),'solides',len(json.load(open(f'cuit/{n}-col.json'))))
