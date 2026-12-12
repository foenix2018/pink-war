"""Original model for Pink Wars 18 bis / JANUS clinic of optics. Blender 4.3."""
import bpy, math, sys, tempfile, gzip
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
palette={
 'châssis':((.073,.089,.092),.57,.60),'graphite':((.12,.13,.14),.22,.73),
 'ivoire':((.64,.63,.54),.31,.45),'usinage':((.32,.37,.38),.66,.44),
 'joint':((.028,.034,.035),.25,.7),'cuivre':((.38,.23,.14),.65,.53),
 'veille':((.30,.50,.50),.06,.27),
}
def xyz(p):return (p[0],-p[2],p[1])
def bind(k,o):
 m=bpy.data.materials.get(k)
 if m is None:
  rgb,metal,rough=palette[k]
  m=bpy.data.materials.new(k);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF')
  s.inputs['Base Color'].default_value=(*rgb,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=rough
  if k=='veille':
   s.inputs['Emission Color'].default_value=(1,.72,.36,1);s.inputs['Emission Strength'].default_value=2.1
 o.data.materials.append(m)
def box(k,p,d,r=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(p));o=bpy.context.object;o.scale=(d[0],d[2],d[1])
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  mod=o.modifiers.new('arêtes de tôle','BEVEL');mod.width=min(r,min(d)*.30);mod.segments=1
  bpy.ops.object.modifier_apply(modifier=mod.name)
 bind(k,o)
def rod(k,a,b,r=.04,n=7):
 v=Vector(xyz(b))-Vector(xyz(a))
 bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=v.length,location=Vector(xyz(a))+v/2)
 o=bpy.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();bind(k,o)
# Metrology frame: a tapered, machined C with contrasting machined plate,
# sliding spindle heads and a dark granite isolation table.
for x in [-1.57,1.57]:
 for z in [-.71,.71]:
  box('joint',(x,.174,z),(.46,.345,.46),.065)
  box('usinage',(x,.385,z),(.365,.121,.365),.025)
box('châssis',(0,.615,0),(3.72,.39,1.80),.062)
box('graphite',(0,.898,0),(3.96,.28,2.067),.049)
for z in [-.54,.54]:
 box('usinage',(0,1.069,z),(3.63,.081,.151),.021)
 for i in range(10):
  x=(i-4.5)*.352
  rod('joint',(x,1.107,z),(x,1.112,z),.029,8)
# The outer arc opens right, onto the second spindle. Thickness and relief
# vary along the profile; end heads are distinct mechanical assemblies.
import bmesh
def arch(name,k,dx,zc,yc,ro,ri,depth):
 points=[];faces=[];n=24;da=math.radians(272/n)
 for i in range(n+1):
  a=math.radians(44)+i*da
  r=ro*(.987+.013*math.sin(math.pi*i/n))
  for rad in [r,ri]:
   for dz in [-depth*.5,depth*.5]:
    points.append(xyz((dx+math.cos(a)*rad,yc+math.sin(a)*rad,zc+dz)))
 for i in range(n):
  l=i*4;p=l+4
  faces.extend([(l,l+1,p+1,p),(l+2,p+2,p+3,l+3),(l,p,p+2,l+2),(l+1,l+3,p+3,p+1)])
 faces.extend([(0,2,3,1),(n*4,n*4+1,n*4+3,n*4+2)])
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(points,[],faces);mesh.update()
 bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
 o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
 mod=o.modifiers.new('chanfrein de fonderie','BEVEL');mod.width=.035;mod.segments=2
 bpy.ops.object.modifier_apply(modifier=mod.name);bind(k,o)
arch('arc principal','ivoire',-.49,-.05,2.18,1.20,.86,.54)
arch('flasque arrière','usinage',-.49,-.329,2.18,1.10,.91,.095)
for i in range(7):
 a=math.radians(57+i*40);x=-.49+1.045*math.cos(a);y=2.18+1.045*math.sin(a)
 rod('joint',(x,y,.235),(x,y,.276),.028,6)
box('châssis',(-.57,1.19,-.02),(1.17,.23,.81),.046)
box('usinage',(.99,1.23,-.025),(.96,.30,.71),.038)
box('châssis',(1.29,1.99,-.045),(.54,1.40,.63),.049)
box('ivoire',(1.29,2.6,-.030),(.50,.45,.56),.031)
for x0,x1,y,r in [(-1.54,-1.05,2.14,.28),(-1.12,-.66,2.14,.185),(-.74,-.45,2.14,.128),(1.00,1.35,2.14,.26),(.69,1.06,2.14,.207),(.42,.75,2.14,.131)]:
 rod('usinage',(x0,y,-.035),(x1,y,-.035),r,16)
 ring=x0+.055
 rod('joint',(ring,y,-.035),(ring+.05,y,-.035),r+.021,12)
rod('cuivre',(-.49,2.14,-.035),(-.337,2.14,-.035),.088,16)
rod('cuivre',(.327,2.14,-.035),(.44,2.14,-.035),.078,16)
# Bench status display and bundled conduit to the black terminal box.
box('joint',(1.34,2.48,.318),(.396,.248,.076),.026)
box('veille',(1.34,2.485,.363),(.276,.106,.017),.008)
for i in range(3):
 x=1.09+i*.07
 rod('joint',(x,1.62,-.37),(x,1.28,-.48),.028)
 rod('joint',(x,1.28,-.48),(x,.93,-.62),.027)
items={}
for o in bpy.context.scene.objects:items.setdefault(o.data.materials[0].name,[]).append(o)
for k,group in items.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=k
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'janus-optique.glb'
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 (out/'janus-optique.glb.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
