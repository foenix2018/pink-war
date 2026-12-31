# relief du jeu : mêmes sommets et mêmes diagonales que la nappe cuite → dist/assets/m21/relief.bin.gz ; obstacles isolés → JSON
import sys;sys.path.insert(0,'.')
import numpy as np,gzip,json,struct
from zones.dunes import hauteur,PUITS
O='/home/user/pink-war/dist/assets/m21/'
g=np.linspace(-276,276,277);X,Z=np.meshgrid(g,g,indexing='ij');H=hauteur(X,Z);f=np.linspace(-11,11,89);XF,ZF=np.meshgrid(PUITS[0]+f,PUITS[1]+f,indexing='ij');F=hauteur(XF,ZF)
lo,hi=float(min(H.min(),F.min())),float(max(H.max(),F.max()));q=lambda a:np.round((a-lo)/(hi-lo)*65535).astype('<u2').tobytes()
open(O+'relief.bin.gz','wb').write(gzip.compress(struct.pack('<4sHHff',b'PWR1',277,89,lo,hi)+q(H)+q(F),9,mtime=0));print(lo,hi)
import zones.desert as D;D.geometrie();json.dump([[round(float(v),3) for v in s] for s in D.SOL],open('src/desert-sol.json','w'));json.dump(D.AUTOCAR,open('src/autocar.json','w'),default=float);print(len(D.SOL),D.AUTOCAR)
