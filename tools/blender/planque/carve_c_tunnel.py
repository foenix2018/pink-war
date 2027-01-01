"""Blender background authoring: blender -b -P carve_c_tunnel.py -- source.pw.gz result.pw.gz editable.blend
Source: baked refuge cave with the Zone B opening. Preserve every untouched triangle, material, UV and baked light.
All coordinates here are Three.js world (X,Y-up,Z). The saved .blend is converted to Blender axes.
"""
import bpy,bmesh,numpy as np,sys,json,struct,gzip
from pathlib import Path
BOUNDS=[-36.72,-4.625,37.26,-26.50,-.60,42.64]
A={'p':('<u2',3),'n':('i1',3),'a':('u1',1),'c':('u1',3),'c2':('u1',3),'l':('<u2',2),'u':('<f4',2),'i':('<u4',1)}
def unpack(file):
 raw=gzip.decompress(Path(file).read_bytes()); assert raw[:4]==b'PW18'
 k=struct.unpack_from('<I',raw,4)[0]; h=json.loads(raw[8:8+k]); data=raw[8+k:]
 gdata=[{k:np.frombuffer(data,dtype=d,count=(g['ni'] if k=='i' else g['nv'])*n,offset=g[k]).reshape(-1,n) for k,(d,n) in A.items() if k in g} for g in h['groups']]
 return h,gdata
def world(h,a):return np.array(h['lo'])+a*np.array(h['ext'])/65535.
def bl(v):return (v[0],-v[2],v[1])
def mesh_ob(name,v,tr):
 m=bpy.data.meshes.new(name);m.from_pydata([bl(x) for x in v],[],tr.tolist());m.update();o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o);return o
def run():
 source,dest,blend=sys.argv[sys.argv.index('--')+1:];h,groups=unpack(source);lo=np.array(BOUNDS[:3]);hi=np.array(BOUNDS[3:])
 bpy.ops.wm.read_factory_settings(use_empty=True);block=bytearray();summary=[]
 for g,data in zip(h['groups'],groups):
  v=world(h,data['p']);tr=data['i'].reshape(-1,3);tt=v[tr]
  cand=np.all((tt.max(1)>lo+1e-5)&(tt.min(1)<hi-1e-5),axis=1);keep=[tuple(x) for x in tr[~cand]]
  added={k:[] for k in data if k!='i'};start=len(v); cache={}
  for ij in tr[cand]:
   p=v[ij];bm=bmesh.new();face=bm.faces.new([bm.verts.new(tuple(x)) for x in p])
   # Split all six planes; only delete cells whose interiors are inside the aperture.
   for axis in range(3):
    for bound in (lo[axis],hi[axis]):
     if p[:,axis].min()>=bound or p[:,axis].max()<=bound:continue
     norm=[0.,0.,0.];norm[axis]=1.;pos=[0.,0.,0.];pos[axis]=bound
     bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=1e-7,plane_co=pos,plane_no=norm)
   bmesh.ops.triangulate(bm,faces=list(bm.faces))
   A0=np.stack([p[1]-p[0],p[2]-p[0]],axis=1);pinv=np.linalg.pinv(A0)
   for f in bm.faces:
    q=np.array(f.calc_center_median())
    if np.all(q>lo-1e-5) and np.all(q<hi+1e-5):continue
    ids=[]
    for vv in f.verts:
     pos=np.array(vv.co);w12=pinv@(pos-p[0]);w=np.r_[1.-w12.sum(),w12];j=int(np.argmax(w))
     if w[j]>1-1e-5:i=int(ij[j])
     else:
      out={}
      for k in added:
       src=data[k][ij];r=src[j] if k=='a' else w@src
       if k=='p':r=(pos-np.array(h['lo']))*65535/np.array(h['ext'])
       if src.dtype.kind!='f':r=np.clip(np.rint(r),np.iinfo(src.dtype).min,np.iinfo(src.dtype).max)
       out[k]=np.asarray(r,dtype=src.dtype)
      key=tuple(r.tobytes() for r in out.values());i=cache.get(key)
      if i is None:
       i=start+len(added['p']);cache[key]=i
       for k,r in out.items():added[k].append(r)
     ids.append(i)
    if len(set(ids))==3:keep.append(tuple(ids))
   bm.free()
  for k,extra in added.items():
   if extra:data[k]=np.vstack([data[k],extra])
  data['i']=np.asarray(keep,dtype='<u4').reshape(-1,1);g['nv']=len(data['p']);g['ni']=len(data['i']);summary.append((g.get('role',g['t']),int(cand.sum()),len(tr),len(keep)))
  for k,b in data.items():
   while len(block)%4:block.append(0)
   g[k]=len(block);block.extend(b.tobytes())
  m=mesh_ob(g.get('role',g['t']),world(h,data['p']),data['i'].reshape(-1,3))
  m['zone']='refuge / sas C';m['phase']='ouverture définitive';m['gameMaterial']=str(g.get('role',g['t']))
 head=json.dumps(h,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
 Path(dest).write_bytes(gzip.compress(b'PW18'+struct.pack('<I',len(head))+head+block,compresslevel=9,mtime=0))
 bpy.ops.object.empty_add(type='CUBE',location=bl((lo+hi)/2));o=bpy.context.object;o.name='REFERENCE / Emprise exacte SAS C / ne pas exporter';o.scale=((hi[0]-lo[0])/2,(hi[2]-lo[2])/2,(hi[1]-lo[1])/2);o.show_in_front=True
 bpy.ops.wm.save_as_mainfile(filepath=str(Path(blend).resolve()),compress=True)
 print('CUT',summary)
if __name__=='__main__':run()
