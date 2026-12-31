# cartes de hauteur : sol naturel du GLB, décor (point le plus haut), par mètre
import gzip,json,struct,numpy as np,cv2
V='/home/user/pink-war/dist/assets/vallee/'
r=gzip.decompress(open(V+'t01-vallee-libre.glb.gz','rb').read());n=struct.unpack('<I',r[12:16])[0];J=json.loads(r[20:20+n]);B=r[28+n:]
T={5123:'<u2',5125:'<u4',5126:'<f4',5121:'u1',5120:'i1',5122:'<i2'}
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];d=np.dtype(T[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride') or d.itemsize*k
    return np.ndarray((a['count'],k),d,B,o,(s,d.itemsize)).copy()
print('images',[(i.get('name'),i.get('mimeType'),J['bufferViews'][i['bufferView']]['byteLength']) for i in J.get('images',[])])
print(json.dumps(J['materials'])[:1500]);print([ (k,a) for k,a in J['meshes'][0]['primitives'][0]['attributes'].items()],J.get('nodes'))
for k,i in enumerate(J.get('images',[])):
    v=J['bufferViews'][i['bufferView']];open(f'mt/img{k}.'+i['mimeType'].split('/')[1],'wb').write(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
X0,Z0,W,H=-90,-95,180,205
def raster(P,I,h):
    t=P[I.reshape(-1,3)]
    for a in np.linspace(0,1,9):
        for b in np.linspace(0,1-a,max(2,int(9*(1-a))+1)):
            q=t[:,0]*(1-a-b)+t[:,1]*a+t[:,2]*b;i=np.floor(q[:,0]-X0).astype(int);j=np.floor(q[:,2]-Z0).astype(int);ok=(i>=0)&(j>=0)&(i<W)&(j<H);np.maximum.at(h,(j[ok],i[ok]),q[ok,1])
g=np.full((H,W),-99.);p=J['meshes'][0]['primitives'][0];P=acc(p['attributes']['POSITION']);raster(P,acc(p['indices']).ravel().astype(int),g)
d=np.full((H,W),-99.);b=gzip.decompress(open(V+'t01-vallee-libre-base.bin.gz','rb').read());n=struct.unpack('<I',b[4:8])[0];D=json.loads(b[8:8+n]);base=8+n
for G in D['groups']:
    if G.get('role') not in('roche',):continue
    P=np.array(D['lo'])+np.frombuffer(b,'<u2',G['nv']*3,base+G['p']).reshape(-1,3)/65535*np.array(D['ext']);I=np.frombuffer(b,'<u4',G['ni'],base+G['i']).astype(int);raster(P,I,d)
np.savez('mt/rel.npz',g=g,d=d,X0=X0,Z0=Z0)
def ligne(h,t):
    print(t);print('z\\x  '+' '.join(f'{x:4d}' for x in range(X0,X0+W,10)))
    for j in range(0,H,8):print(f'{Z0+j:4d} '+' '.join('   .' if v<-90 else f'{v:4.0f}' for v in h[j,::10]))
ligne(g,'sol');ligne(d,'roche')
