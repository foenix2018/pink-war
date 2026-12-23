import sys;sys.path.insert(0,'.')
from zones.commun import *
import importlib
for n in sys.argv[1:]:
    C=importlib.import_module('zones.'+n);P,N,U,m,mt=C.geometrie();c=np.array(C.CENTRE)
    f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);g=P.mean(1)
    for i,q in enumerate(mt):
        if q['n'] in('roche','rochef'):
            s=m==i;v=((c-g[s])*f[s]).sum(1)>0;a=np.linalg.norm(f[s],axis=1)
            for nom,z in(('z<215',g[s][:,2]<215),('z>251',g[s][:,2]>251),('voûte y>16',g[s][:,1]>16),('côtés',np.abs(g[s][:,0])>29)):
                if z.any(): print(n,q['n'],nom,'vers l’intérieur',round(float((a*v)[z].sum()/a[z].sum()),2),'surface',round(float(a[z].sum()/2)))
