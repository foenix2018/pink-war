"""Losslessly encode the 30 original M15 canvas maps, deduplicating identical profiles."""
from pathlib import Path
from PIL import Image
import json,sys,hashlib
work=Path(sys.argv[1] if len(sys.argv)>1 else 'm15-surface-work')
out=Path(sys.argv[2] if len(sys.argv)>2 else 'dist/assets/m15-surfaces')
out.mkdir(parents=True,exist_ok=True)
m=json.loads((work/'source.json').read_text());known={}
for prof,p in m['profiles'].items():
 for name,rec in p['maps'].items():
  name2=prof+'-'+name; data=(work/'raw'/f'{name2}.rgba').read_bytes()
  key=rec['sha256']
  if key in known:
   rec['file'],rec['bytes']=known[key];continue
  im=Image.frombytes('RGBA',(rec['size'],rec['size']),data).convert('RGB');f=out/f'{name2}.webp'
  im.save(f,format='WEBP',lossless=True,quality=100,method=6,exact=True)
  result=Image.open(f).convert('RGBA').tobytes()
  assert result==data,(name2,hashlib.sha256(result).hexdigest(),key)
  rec['file']=f.name;rec['bytes']=f.stat().st_size;known[key]=(rec['file'],rec['bytes'])
m['unique_bytes']=sum(x[1] for x in known.values())
(work/'manifest.json').write_text(json.dumps(m,indent=2))
print('Files',len(known),'bytes',m['unique_bytes'])
