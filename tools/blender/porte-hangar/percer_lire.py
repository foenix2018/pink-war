"""Triangles de la falaise percée (repère Blender), pour l'occlusion de l'entrée."""
import gzip,json,struct,numpy as np
from pathlib import Path
def falaise():
    b=gzip.decompress((Path(__file__).resolve().parents[3]/'dist/assets/vallee/t01-vallee-libre-base.bin.gz').read_bytes());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n;S=[]
    for g in h['groups']:
        if g.get('role')!='roche':continue
        V=np.frombuffer(b[o+g['p']:o+g['p']+g['nv']*6],np.uint16).reshape(-1,3)/65535*np.array(h['ext'])+np.array(h['lo']);t=V[np.frombuffer(b[o+g['i']:o+g['i']+g['ni']*4],np.uint32).reshape(-1,3)];c=t.mean(1);S.append(t[(c[:,0]>2)&(c[:,0]<34)&(c[:,2]>-20)&(c[:,2]<12)&(c[:,1]<20)])
    t=np.concatenate(S).reshape(-1,3);return np.stack([t[:,0],-t[:,2],t[:,1]],1)
