"""Original model for Pink Wars 18 bis / separation calibration console chassis. Blender 4.3."""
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
 mod=o.modifiers.new('arête emboutie','BEVEL');mod.width=r;mod.segments=2
 bpy.ops.object.modifier_apply(modifier=mod.name);bind(k,o)
def outline(dx,dz,c,x=0,z=0):
 return [(x-dx+c,z-dz),(x+dx-c,z-dz),(x+dx,z-dz+c),(x+dx,z+dz-c),(x+dx-c,z+dz),(x-dx+c,z+dz),(x-dx,z+dz-c),(x-dx,z-dz+c)]

# Folded asymmetric operator deck. The front edge has two angled returns and a
# continuous rolled lip, all within the game collision shape.
loft('email','Plateau embouti',[(.835,outline(1.69,.477,.16)),(.881,outline(1.84,.531,.177)),(.942,outline(1.853,.532,.201))],.012)
loft('acier','Sous-face renforcée',[(.748,outline(1.41,.295,.13,z=-.117)),(.846,outline(1.65,.466,.145,z=-.035))],.012)
loft('joint','Membrane antidérapante',[(.943,outline(1.60,.28,.153,z=.125)),(.953,outline(1.60,.28,.153,z=.125))],.004)
for x,dx in [(-1.28,.315),(1.24,.292)]:
 loft('acier','Caisson profilé',[(.104,outline(dx,.40,.116,x,.014)),(.299,outline(dx-.022,.389,.072,x,0)),(.63,outline(dx-.047,.327,.088,x,-.084)),(.84,outline(dx-.013,.284,.071,x,-.139))],.014)
 loft('joint','Sabot au sol',[(.015,outline(dx+.031,.441,.067,x,.014)),(.061,outline(dx+.031,.441,.067,x,.014)),(.108,outline(dx-.006,.409,.061,x,.014))],.009)
 box('email',(x,.414,.350),(dx*1.72,.476,.055),.016)
 box('anthracite',(x,.377,.383),(dx*1.42,.23,.012),.005)
 for j in range(5):box('acier',(x,.298+j*.038,.396),(dx*1.24,.016,.026),.004)
 for sg in [-1,1]:
  rod('laiton',(x+sg*.21,.585,.385),(x+sg*.21,.585,.402),.014,8)
 box('acier',(x,.523,.391),(.25,.032,.037),.006)
# Central cable tray and round knockouts, located just below the tabletop.
box('anthracite',(0,.759,-.36),(2.47,.137,.262),.021)
for x in [-1.12,-.75,-.38,0,.38,.75,1.12]:
 rod('acier',(x,.694,-.372),(x,.676,-.372),.028,10)
for x in [-1.51,-.82,.82,1.51]:
 rod('laiton',(x,.944,.446),(x,.973,.446),.019,8)
items={}
for o in bpy.context.scene.objects:items.setdefault(o.data.materials[0].name,[]).append(o)
for k,group in items.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=k
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'separation-pupitre.glb'
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 (out/'separation-pupitre.glb.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
