from formes import *
import struct,gzip,json
from mathutils.bvhtree import BVHTree
def export(objects,dest):
 from patine import ambient
 occl=ambient(objects,dest)
 pool=defaultdict(list)
 for ob,keys in objects:
  mesh=ob.data
  for poly in mesh.polygons:
   m=keys[poly.material_index]
   if len(poly.vertices)!=3 or poly.area<1.e-11:continue
   n=poly.normal;axis=max(range(3),key=lambda j:abs(n[j]))
   for l in poly.loop_indices:
    p=mesh.vertices[mesh.loops[l].vertex_index].co;nm=mesh.corner_normals[l].vector
    u,v=[p[k]for k in range(3) if k!=axis]
    pool[ob['os'],m].append(struct.pack('<3h3bB2h',*(round(x*10000)for x in (p.x,p.z,p.y)),*(round(127*x)for x in (nm.x,nm.z,nm.y)),occl[ob.name][mesh.loops[l].vertex_index],round(u*10000),round(v*10000)))
 header=[];buf=bytearray()
 for (b,m),pts in pool.items():
  arr=list(dict.fromkeys(pts));ind={q:i for i,q in enumerate(arr)}
  header.append([b,m,len(arr),len(pts)])
  buf+=b''.join(arr)+struct.pack('<%dH'%len(pts),*(ind[x]for x in pts))
 info=json.dumps(dict(meshes=header,colors=colors),separators=(',',':')).encode()
 bb=struct.pack('<4sI',b'AST7',len(info))+info+buf
 with open(dest+'/astra.bin.gz','wb')as f:f.write(gzip.compress(bb,6,mtime=0))
 print('Export',len(bb))

 bpy.context.scene.unit_settings.system='METRIC'
 bpy.context.scene.world=bpy.data.worlds.new('Studio • Astra')
 bpy.context.scene.world.color=(.2,.19,.18)
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(dest+'/Astra.blend'),compress=True)
