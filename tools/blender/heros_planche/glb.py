import json,struct,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class Glb:
    def __init__(s,f):
        b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+n]);s.b=bytearray(b[20+n+8:])
    def lit(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);t=CT[a['componentType']];n=N[a['type']];st=v.get('byteStride',0);sz=np.dtype(t).itemsize*n
        if st and st!=sz:
            r=np.frombuffer(s.b,np.uint8,(a['count']-1)*st+sz,o);r=np.stack([r[k*st:k*st+sz] for k in range(a['count'])]);d=r.copy().view(t).reshape(-1,n)
        else:d=np.frombuffer(s.b,t,a['count']*n,o).reshape(-1,n).copy()
        if a.get('normalized'):d=d.astype(np.float32)/np.iinfo(t).max
        return d
    def ajoute(s,d,ty,comp,target=None,norm=False,mm=False):
        while len(s.b)%4:s.b.append(0)
        d=np.ascontiguousarray(d.astype(CT[comp]));v={'buffer':0,'byteOffset':len(s.b),'byteLength':d.nbytes}
        if target:v['target']=target
        s.b+=d.tobytes();s.j['bufferViews'].append(v);a={'bufferView':len(s.j['bufferViews'])-1,'componentType':comp,'count':len(d),'type':ty}
        if norm:a['normalized']=True
        if mm:a['min']=d.reshape(len(d),-1).min(0).tolist();a['max']=d.reshape(len(d),-1).max(0).tolist()
        s.j['accessors'].append(a);return len(s.j['accessors'])-1
    def ecrit(s,f):
        # compacte : ne garde que les vues utilisées
        j=s.j;used={}
        for a in j['accessors']:used.setdefault(a.get('bufferView'),0)
        for im in j.get('images',[]):used.setdefault(im.get('bufferView'),0)
        nb=bytearray();nv=[]
        for i,v in enumerate(j['bufferViews']):
            if i not in used:continue
            while len(nb)%4:nb.append(0)
            o=v.get('byteOffset',0);w=dict(v);w['byteOffset']=len(nb);nb+=s.b[o:o+v['byteLength']];used[i]=len(nv);nv.append(w)
        for a in j['accessors']:
            if 'bufferView' in a:a['bufferView']=used[a['bufferView']]
        for im in j.get('images',[]):
            if 'bufferView' in im:im['bufferView']=used[im['bufferView']]
        while len(nb)%4:nb.append(0)
        j['bufferViews']=nv;j['buffers']=[{'byteLength':len(nb)}];J=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode()
        while len(J)%4:J+=b' '
        open(f,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(J)+8+len(nb))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(nb),b'BIN\0')+nb)
