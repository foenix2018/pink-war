# coupe.py x0 x1 z0 z1 : pièces d'une salle (indice, matière, boîte) pour repérer l'existant
import sys,json,numpy as np
x0,x1,z0,z1=map(float,sys.argv[1:5]);M=json.load(open('src/meta.json'));mn=float(sys.argv[5]) if len(sys.argv)>5 else 0
for q in M:
    if not q['box'] or not q['vis'] and 0: continue
    z=np.load(f"src/{q['i']}.npz");P=z['p'][z['i']];c=P.mean(1);k=(c[:,0]>x0)&(c[:,0]<x1)&(c[:,2]>z0)&(c[:,2]<z1)
    if k.sum()<1: continue
    b=P[k].reshape(-1,3);lo,hi=b.min(0),b.max(0)
    if max(hi-lo)<mn: continue
    print(q['i'],q['ms'][0]['n'][:32],'|',q['chemin'][:46],'|',int(k.sum()),' '.join('%.2f'%v for v in (lo[0],hi[0],lo[1],hi[1],lo[2],hi[2])))
