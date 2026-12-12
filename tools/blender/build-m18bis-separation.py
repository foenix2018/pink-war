"""Original model for Pink Wars 18 bis / separation workbench optics. Blender 4.3."""
import bpy, math, sys, tempfile, gzip
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
palette={
 'acier':((.31,.38,.40),.61,.48),'graphite':((.055,.066,.073),.22,.71),
 'email':((.49,.53,.52),.06,.53),'optique':((.055,.17,.19),.25,.25),
 'laiton':((.46,.31,.16),.42,.51),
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
# Objective, stage and binocular head: components stay within the tabletop footprint.
box('graphite',(-.40,.035,.012),(.378,.070,.48),.032)
box('email',(-.40,.096,-.095),(.278,.09,.266),.026)
rod('acier',(-.40,.107,-.187),(-.40,.475,-.187),.061,10)
rod('email',(-.40,.454,-.19),(-.40,.551,-.035),.072,9)
box('acier',(-.4,.258,.009),(.275,.049,.223),.015)
box('optique',(-.40,.284,.008),(.15,.015,.086),.006)
rod('acier',(-.40,.354,.022),(-.40,.444,.022),.078,12)
for x,z,length in [(-.452,.033,.083),(-.385,.066,.106),(-.333,.020,.064)]:
 rod('acier',(x,.381,z),(x,.381-length,z),.023,9)
 rod('optique',(x,.382-length,z),(x,.370-length,z),.019,8)
for x in [-.468,-.332]:
 rod('email',(x,.463,-.040),(x,.605,.085),.042,10)
 rod('graphite',(x,.582,.062),(x,.631,.106),.048,10)
 rod('optique',(x,.628,.105),(x,.632,.109),.030,10)
for x in [-.53,-.27]:
 rod('graphite',(x,.272,-.124),(x+(-1 if x<-.4 else 1)*.056,.272,-.124),.043,10)
# Adjacent measuring station with a real rack, recessed display and keyed connector row.
box('email',(.40,.123,-.079),(.72,.246,.394),.033)
box('acier',(.399,.136,.125),(.692,.213,.042),.012)
box('graphite',(.271,.16,.152),(.346,.126,.017),.008)
box('optique',(.271,.162,.161),(.298,.086,.009),.004)
for x in [.54,.609,.678]:rod('graphite',(x,.154,.141),(x,.154,.17),.025,10)
for i in range(7):
 x=.133+i*.077
 box('graphite',(x,.058,.151),(.041,.02,.014),.003)
for i in range(6):box('graphite',(.51,.251,-.211+i*.044),(.282,.013,.017),.003)
for x in [.124,.684]:
 for z in [-.209,.067]:box('graphite',(x,.024,z),(.103,.047,.085),.009)
box('graphite',(.316,.023,.274),(.49,.046,.183),.011)
for x in [.156,.273,.39,.507]:
 rod('laiton',(x,.038,.273),(x,.132,.273),.026,9)
 rod('acier',(x,.104,.273),(x,.141,.273),.03,9)
items={}
for o in bpy.context.scene.objects:items.setdefault(o.data.materials[0].name,[]).append(o)
for k,group in items.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=k
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'separation-optique.glb'
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 (out/'separation-optique.glb.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
