"""Sépare de l'aile R&D (aile-rd.glb.gz) la cloison de z = 55 et la roche du fond : elles deviennent le nœud « RD_Fermeture ».
Le jeu retire ce nœud quand le grand hall (grand-hall.glb.gz) est chargé ; sans lui, l'aile reste close comme avant.
python ouvrir_hall.py   (sans effet si le nœud existe déjà)"""
import gzip,json,struct,numpy as np
from pathlib import Path
F=Path(__file__).resolve().parents[3]/'dist/assets/aegis-rd/aile-rd.glb.gz'
T={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32,5122:np.int16}
b=gzip.open(F).read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=bytearray(b[28+n:])
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];d=np.dtype(T[a['componentType']]);k={'SCALAR':1,'VEC3':3}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);x=np.ndarray((a['count'],k),d,bytes(B),o,(v.get('byteStride') or d.itemsize*k,d.itemsize)).copy()
    return x/np.iinfo(d).max if a.get('normalized') else x
def morceaux(t):
    _,u=np.unique(t.reshape(-1,3).round(3),axis=0,return_inverse=True);u=u.reshape(-1,3);p=np.arange(u.max()+1)
    while True:
        m=p[u].min(1);q=p.copy();np.minimum.at(q,u.reshape(-1),np.repeat(m,3));q=q[q]
        if (q==p).all():return p[u[:,0]]
        p=q
def cloison(a,c):
    d=c-a
    if 54.4<=a[2]<=54.95 and d[2]<1:return not (d[1]<.06 and abs(a[0])<3.4 and d[0]<.7)          # ni les barreaux de sol ni ceux des chemins de câbles
    return 53.65<=a[2]<=56.3 and 3.0<=a[0]<=3.28 and d[0]<=.42 and d[1]<=1.3 and a[1]<1.6          # pupitres de l'ancienne porte
if any(x.get('name')=='RD_Fermeture' for x in J['nodes']):raise SystemExit('déjà ouvert')
def ajoute(I,t):
    while len(B)%4:B.append(0)
    J['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=I.size*T[t]().itemsize,target=34963));B.extend(I.astype(T[t]).tobytes());J['accessors'].append(dict(bufferView=len(J['bufferViews'])-1,componentType=t,count=int(I.size),type='SCALAR'));return len(J['accessors'])-1
prims=[];total=0
for nd in J['nodes']:
    if 'mesh' not in nd or nd.get('rotation') or nd.get('children'):continue
    nom=nd.get('name','')
    if not nom.startswith(('10 |','02 | Schiste')):continue
    s=np.array(nd.get('scale',[1,1,1]));o=np.array(nd.get('translation',[0,0,0]))
    for p in J['meshes'][nd['mesh']]['primitives']:
        X=acc(p['attributes']['POSITION'])*s+o;I=acc(p['indices']).astype(np.int64).reshape(-1,3);t=X[I]
        if nom.startswith('02'):
            c=t.mean(1);k=(c[:,2]>57)&(c[:,1]<7.05)&(abs(c[:,0])<14.6)|(c[:,2]>60.3)&(t[:,:,1].min(1)<7.4)
        else:
            l=morceaux(t);k=np.zeros(len(I),bool)
            for i in np.unique(l):
                q=t[l==i].reshape(-1,3)
                if cloison(q.min(0),q.max(0)):k|=l==i
        if not k.any():continue
        ty=J['accessors'][p['indices']]['componentType'];prims.append((s.tolist(),o.tolist(),{**p,'indices':ajoute(I[k],ty)}));p['indices']=ajoute(I[~k],ty);total+=int(k.sum())
enfants=[]
for s,o,p in prims:
    J['meshes'].append(dict(name='RD_Fermeture',primitives=[p]));J['nodes'].append(dict(name='RD_Fermeture / %d'%len(enfants),mesh=len(J['meshes'])-1,scale=s,translation=o));enfants.append(len(J['nodes'])-1)
J['nodes'].append(dict(name='RD_Fermeture',children=enfants,extras=dict(name='RD_Fermeture')));J['scenes'][J.get('scene',0)]['nodes'].append(len(J['nodes'])-1)
while len(B)%4:B.append(0)
J['buffers'][0]['byteLength']=len(B);t=json.dumps(J,ensure_ascii=False,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
F.write_bytes(gzip.compress(b'glTF'+struct.pack('<II',2,28+len(t)+len(B))+struct.pack('<I',len(t))+b'JSON'+t+struct.pack('<I',len(B))+b'BIN\0'+bytes(B),9,mtime=0));print('triangles mis à part',total,'octets',F.stat().st_size)
