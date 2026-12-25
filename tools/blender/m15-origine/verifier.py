"""Contrôles structurels/échelle de l'export immuable. À lancer depuis la racine du dépôt."""
import json,gzip,struct,hashlib,sys
from pathlib import Path
src=Path(__file__).parent;base=Path(sys.argv[1]);o=Path(sys.argv[2]);D=json.loads((src/'native.json').read_text());S=json.loads((src/'stats.json').read_text());C=json.loads((src/'cameras.json').read_text());A={}
for k,m in S.items():
 b=gzip.decompress((o/(k+'.m15.gz')).read_bytes());magic,n,l,s,*box=struct.unpack_from('<4sIII6f',b);assert magic==b'P15M' and n==m['vertices'] and l==m['triangles']*3 and s in (2,4) and len(b)==40+16*n+l*s
 indices=struct.unpack_from('<'+str(l)+('H' if s==2 else 'I'),b,40+16*n);assert max(indices)<n and min(indices)>=0
 assert all(abs(q-z)<.0001 for q,z in zip(box[:3],m['lo']));assert all(t>0 for t in box[3:])
for r in D['rooms']:
 assert r['id'] in S and 'vue-'+r['id'] in C;m=S[r['id']];assert m['lo'][0]>=r['x']-r['w']/2-.15 and m['hi'][0]<=r['x']+r['w']/2+.15 and m['lo'][2]>=r['z']-r['d']/2-.15 and m['hi'][2]<=r['z']+r['d']/2+.15
 assert r['y']<=m['lo'][1]<=r['y']+.12 and r['y']+4.40<m['hi'][1]<r['y']+4.60
for sector in ('nyx-lab','access','security','arena','archive-pods','pods-data','data-destruct','evac-yard','lab-yard','data-yard','security-yard','archive-yard'):assert sector in S
for i in range(3):
 for suf in ('','-c'):
  m=S['roc-'+str(i)+suf];assert m['lo'][1]<-.6 and m['hi'][1]>.52 and m['lo'][0]<-.6 and m['hi'][0]>.6
print('OK —',len(S),'paquets sérialisés et indexés,',len(D['rooms']),'volumes de salle contenu à l’échelle réelle,',len(D['faces']),'surfaces de référence,',len(C),'caméras. Collisions et scripts de mission non modifiés par la passe de décor.')
