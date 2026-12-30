# géométrie brute d'une zone, avant cuisson, pour contrôler les emplacements sans attendre la lumière
import sys,importlib,json;sys.path.insert(0,'.')
import numpy as np
for z in sys.argv[1:]:
    P,N,U,m,mt=importlib.import_module('zones.'+z).geometrie();o=np.argsort(m,kind='stable');P=P[o].astype('<f4');c=np.bincount(m,minlength=len(mt));P.tofile(f'brut/{z}.f32')
    json.dump([dict(role=t['role'],t='image' if t.get('img') is not None else 'verre' if t.get('verre') else 'detail',part=t.get('part'),n=int(n)) for t,n in zip(mt,c)],open(f'brut/{z}.json','w'))
