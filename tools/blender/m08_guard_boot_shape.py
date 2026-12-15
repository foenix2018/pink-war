"""Reshape the six service boots of the real JANUS GLB without changing topology or skin weights.
python m08_guard_boot_shape.py before.glb.gz after.glb.gz
"""
import gzip, json, math, sys, struct
from pathlib import Path
src,dst=map(Path,sys.argv[1:])
raw=gzip.decompress(src.read_bytes()); n=struct.unpack_from('<I',raw,12)[0]
j=json.loads(raw[20:20+n]); data=bytearray(raw[28+n:])
assert raw[:4]==b'glTF' and raw[24+n:28+n]==b'BIN\0'
def coords(a):
    spec=j['accessors'][a]; view=j['bufferViews'][spec['bufferView']]
    assert spec['componentType']==5126 and spec['type']=='VEC3'
    off=view.get('byteOffset',0)+spec.get('byteOffset',0); stride=view.get('byteStride',12)
    return spec,[off+i*stride for i in range(spec['count'])]
def deform(v,variant):
    x,y,z=v
    top=[.162,.172,.143][variant]
    # The lowest and highest rings stay at the original floor and cuff heights.
    ys=[.003,.016,.027,.044,.074,.101,.141,top,top+.018]
    heights=[.003,.009,.017,.031,.064,.097,.141,top,top+.018]
    widths=[.87,.88,.90,.92,.95,.93,.91,.94,.96]
    back=[.72,.74,.76,.78,.80,.81,.82,.84,.86] if variant==0 else [.84,.85,.86,.88,.90,.91,.91,.92,.93]
    front=[.96,.97,.99,.99,1.,1.,1.,1.,1.]
    center=[.133]*5+[.122,.116,.115,.114]
    idx=min(range(len(ys)),key=lambda i:abs(y-ys[i]))
    if abs(y-ys[idx])>.00012:return None
    s=1 if x>0 else -1
    # Shorten the pronounced rear heel around the ankle, keeping a broad toe box.
    c=-.029; sz=(back if z<c else front)[idx]
    return (s*center[idx]+(x-s*center[idx])*widths[idx],heights[idx],c+(z-c)*sz),(widths[idx],sz,idx)
edited=[]
for variant,m in enumerate(j['meshes'][::2]):
    assert m['name'].startswith('Cylinder')
    for p in m['primitives']:
        material=j['materials'][p['material']]['name']
        if material not in ('Treillis · élastomère souple','Bottes · semelle moulée','Bottes · cuir graphite'):continue
        pos,items=coords(p['attributes']['POSITION']); _,norm=coords(p['attributes']['NORMAL'])
        count=0
        for a,b in zip(items,norm):
            v=struct.unpack_from('<3f',data,a)
            result=deform(v,variant)
            if result is None:continue
            u,(sx,sz,idx)=result
            assert abs(v[0])<.20 and -.14<v[2]<.20
            struct.pack_into('<3f',data,a,*u)
            # Approximate the local inverse-transpose of the two lateral scales.
            nx,ny,nz=struct.unpack_from('<3f',data,b)
            normal=(nx/sx,ny,nz/sz); mag=math.hypot(*normal)
            struct.pack_into('<3f',data,b,*(k/mag for k in normal))
            count+=1
        assert count=={'Treillis · élastomère souple':120,'Bottes · semelle moulée':216,'Bottes · cuir graphite':120}[material],(variant,material,count)
        pts=[struct.unpack_from('<3f',data,k) for k in items]
        pos['min']=[min(v) for v in zip(*pts)];pos['max']=[max(v) for v in zip(*pts)]
        edited.append(count)
# Valid glTF aligned output; no alterations to bind matrices, indices, materials or UVs.
payload=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode()
payload+=b' '*((-len(payload))%4)
out=struct.pack('<4sII',b'glTF',2,28+len(payload)+len(data))+struct.pack('<I4s',len(payload),b'JSON')+payload+struct.pack('<I4s',len(data),b'BIN\0')+data
dst.write_bytes(gzip.compress(out,mtime=0))
assert len(edited)==9
print('Three unchanged skeletons; six boots,',sum(edited),'vertices (including material splits).')
