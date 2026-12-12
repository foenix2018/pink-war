"""Original model for Pink Wars 18 bis / energy shaft plinth. Blender 4.3."""
import bpy, math, sys, tempfile, gzip
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
palette={
 'acier':((.24,.30,.34),.62,.49),'anthracite':((.085,.106,.129),.28,.72),
 'email':((.37,.43,.45),.10,.54),'joint':((.031,.039,.045),.02,.86),
 'laiton':((.37,.26,.15),.62,.51),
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
def loft(k, name, rings, r=.012):
 # Rings are explicit industrial sheet-metal profiles, not scaled primitives.
 vertices=[xyz((x,y,z)) for y,outline in rings for x,z in outline];n=len(rings[0][1])
 faces=[tuple(range(n-1,-1,-1))]
 for j in range(len(rings)-1):
  for i in range(n):
   ii=(i+1)%n;faces.append((j*n+i,j*n+ii,(j+1)*n+ii,(j+1)*n+i))
 faces.append(tuple((len(rings)-1)*n+i for i in range(n)))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(vertices,[],faces);mesh.update()
 o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 mod=o.modifiers.new('arête emboutie','BEVEL');mod.width=r;mod.segments=1
 bpy.ops.object.modifier_apply(modifier=mod.name);bind(k,o)
def outline(dx,dz,c,x=0,z=0):
 return [(x-dx+c,z-dz),(x+dx-c,z-dz),(x+dx,z-dz+c),(x+dx,z+dz-c),(x+dx-c,z+dz),(x-dx+c,z+dz),(x-dx,z+dz-c),(x-dx,z-dz+c)]

def contour(radius,n=12):
 return [(math.sin((i+.5)*math.tau/n)*radius,math.cos((i+.5)*math.tau/n)*radius) for i in range(n)]
# Segmented conical skirt with a separate ring flange and planar maintenance flats.
for k,name,levels in [
 ('acier','Semelle de la pile',[(.004,3.26),(.143,3.29),(.233,3.18)]),
 ('anthracite','Jupe basse polygonale',[(.205,3.18),(.39,3.14),(.71,2.95)]),
 ('acier','Carter de puissance',[(.65,2.94),(1.24,2.80),(1.86,2.48),(2.17,2.32)]),
 ('joint','Joint périphérique',[(2.105,2.34),(2.158,2.38),(2.205,2.27)]),
 ('acier','Plaque de reprise',[(2.18,2.31),(2.345,2.32),(2.413,2.24)]),
]:
 loft(k,name,[(y,contour(r)) for y,r in levels],.018)
# Flanged structural ribs and removable, grooved sector covers.
for i in range(12):
 a=i*math.tau/12
 def pt(r,y,t=0):
  return (r*math.sin(a)+t*math.cos(a),y,r*math.cos(a)-t*math.sin(a))
 def rect(rad,t,w,d):
  return [(pt(rad+dr,0,t+dt)[0],pt(rad+dr,0,t+dt)[2]) for dr,dt in [(-d,-w),(-d,w),(d,w),(d,-w)]]
 for side in [-1,1]:
  c=side*.29
  loft('anthracite','Nervure',[(.20,rect(3.12,c,.11,.095)),(.70,rect(2.94,c,.107,.099)),
   (1.38,rect(2.71,c,.092,.116)),(2.08,rect(2.37,c,.105,.109))],.012)
 # Leave the forward quadrant free for the cabinet; other bays show their fins.
 if i not in (0,1,11):
  for j in range(3):
   y=.88+j*.123
   rod('joint',pt(3.00-y*.24,y,-.177),pt(3.00-y*.24,y,.177),.021,5)
 # Raised column feet meet the crown and pin the dark gasket.
 for x in [-.13,.13]:
  rod('acier',pt(2.31,2.24,x),pt(2.31,2.45,x),.047,6)
 for x in [-.16,.16]:
  rod('acier',pt(3.11,.22,x),pt(3.11,.48,x),.048,6)
# Forward maintenance module reads as the recessed rectangular insert in the
# reference, with a reinforced lower grate and two pull handles.
box('joint',(0,1.05,2.92),(1.60,1.55,.18),.034)
box('anthracite',(0,1.061,3.022),(1.36,1.35,.17),.047)
for j in range(3):
 x=(j-1)*.36
 box('acier',(x,.214,3.156),(.333,.222,.098),.013)
 box('joint',(x,.236,3.218),(.232,.111,.023),.007)
 for sx in [-1,1]:box('acier',(x+sx*.074,.235,3.234),(.025,.099,.022),.004)
for sx in [-1,1]:
 box('acier',(sx*.483,1.134,3.112),(.28,.51,.035),.012)
 for j in range(5):box('joint',(sx*.485,.97+j*.084,3.139),(.179,.033,.016),.002)
for s in [-1,1]:
 box('acier',(s*.701,1.065,3.084),(.080,1.348,.092),.012)
 box('email',(s*.24,1.325,3.111),(.174,.132,.026),.009)
 rod('acier',(s*.26,.779,3.162),(s*.26,1.046,3.162),.024,8)
 for y in [.789,1.038]:rod('acier',(s*.26,y,3.098),(s*.26,y,3.166),.021,8)
box('joint',(0,.516,3.118),(1.19,.235,.098),.020)
for i in range(8):
 box('acier',((i-3.5)*.136,.518,3.173),(.036,.202,.032),.004)
box('laiton',(.553,1.519,3.113),(.066,.065,.028),.008)
items={}
for o in bpy.context.scene.objects:items.setdefault(o.data.materials[0].name,[]).append(o)
for k,group in items.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=k
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'puits-socle.glb'
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 (out/'puits-socle.glb.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
