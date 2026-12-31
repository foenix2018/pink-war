"""Banc du T-01 (aegis-t01.glb.gz) : le panneau de cibles, juste derrière l'engin, devient le nœud « Cibles », enfant de « Banc ».
Le jeu l'escamote dans le sol hors des tirs d'essai : l'arrière du 4×4 reste libre pour monter à la tourelle.
python escamoter_cibles.py   (sans effet si le nœud existe déjà)"""
import gzip,json,struct,numpy as np
from pathlib import Path
F=Path(__file__).resolve().parents[3]/'dist/assets/aegis-rd/aegis-t01.glb.gz'
T={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}
b=gzip.open(F).read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=bytearray(b[28+n:])
if any(x.get('name')=='Cibles' for x in J['nodes']):raise SystemExit('déjà escamotable')
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];d=np.dtype(T[a['componentType']]);k={'SCALAR':1,'VEC3':3}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
    return np.ndarray((a['count'],k),d,bytes(B),o,(v.get('byteStride') or d.itemsize*k,d.itemsize)).copy()
def morceaux(t):
    _,u=np.unique(t.reshape(-1,3).round(3),axis=0,return_inverse=True);u=u.reshape(-1,3);p=np.arange(u.max()+1)
    while True:
        m=p[u].min(1);q=p.copy();np.minimum.at(q,u.reshape(-1),np.repeat(m,3));q=q[q]
        if (q==p).all():return p[u[:,0]]
        p=q
def ajoute(I,t):
    while len(B)%4:B.append(0)
    J['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=I.size*T[t]().itemsize,target=34963));B.extend(I.astype(T[t]).tobytes())
    J['accessors'].append(dict(bufferView=len(J['bufferViews'])-1,componentType=t,count=int(I.size),type='SCALAR'));return len(J['accessors'])-1
banc=next(x for x in J['nodes'] if x.get('name')=='Banc');P=[];total=0
for p in J['meshes'][banc['mesh']]['primitives']:
    X=acc(p['attributes']['POSITION']);I=acc(p['indices']).astype(np.int64).reshape(-1,3);t=X[I];l=morceaux(t);k=np.zeros(len(I),bool)
    for i in np.unique(l):
        q=t[l==i].reshape(-1,3);a,c=q.min(0),q.max(0)
        # Plaque de fond (elle passe derrière les montants), puis tout ce qui est entre les deux montants du portique, au-dessus du plateau : panneau, cibles, cadre et afficheur.
        if a[0]>3.2 and a[1]>.02 and c[1]<2.75 and (max(abs(a[2]),abs(c[2]))<1.42 or c[2]-a[2]>2.6 and c[1]-a[1]>1):k|=l==i;print(J['materials'][p['material']]['name'],a.round(2),c.round(2)) if '-v' in __import__('sys').argv else None
    if not k.any():continue
    ty=J['accessors'][p['indices']]['componentType'];P.append({**p,'indices':ajoute(I[k],ty)});p['indices']=ajoute(I[~k],ty);total+=int(k.sum())
J['meshes'].append(dict(name='Cibles',primitives=P));J['nodes'].append(dict(name='Cibles',mesh=len(J['meshes'])-1));banc.setdefault('children',[]).append(len(J['nodes'])-1)
while len(B)%4:B.append(0)
J['buffers'][0]['byteLength']=len(B);t=json.dumps(J,ensure_ascii=False,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
if '-n' not in __import__('sys').argv:F.write_bytes(gzip.compress(b'glTF'+struct.pack('<II',2,28+len(t)+len(B))+struct.pack('<I',len(t))+b'JSON'+t+struct.pack('<I',len(B))+b'BIN\0'+bytes(B),9,mtime=0))
print('triangles mis à part',total,'octets',F.stat().st_size)
