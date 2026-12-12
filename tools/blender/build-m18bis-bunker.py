"""Original model for Pink Wars 18 bis / technical bunker bench. Blender 4.3."""
import bpy, math, sys, tempfile, gzip
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
palette={
 'acier':((.19,.24,.25),.57,.60),'graphite':((.064,.07,.07),.19,.74),
 'zinc':((.48,.5,.5),.64,.42),'bois':((.28,.197,.128),.05,.8),
 'joint':((.034,.035,.038),.22,.71),'ambre':((.64,.35,.08),.18,.53),
 'veille':((.99,.70,.38),.06,.31),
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
# Original maintenance bench, panel and tools. Local front +Z.
for x in [-1.25,1.25]:
 for z in [-.29,.29]:
  box('acier',(x,.46,z),(.124,.92,.123),.021)
  box('joint',(x,.067,z),(.176,.13,.171),.014)
for z in [-.31,.31]:box('acier',(0,.75,z),(2.54,.114,.091),.017)
box('bois',(0,.939,0),(2.81,.123,.817),.036)
box('graphite',(0,.903,.414),(2.79,.069,.032),.008)
box('acier',(-.924,.467,-.045),(.525,.688,.630),.039)
for y in [.258,.415,.586,.743]:
 box('graphite',(-.924,y,.276),(.489,.142,.037),.013)
 box('zinc',(-.924,y+.012,.313),(.258,.027,.039),.006)
# Work surface and unconnected instruments.
box('graphite',(-.70,1.067,-.117),(.64,.154,.39),.035)
box('ambre',(-.70,1.158,-.117),(.622,.03,.379),.012)
box('joint',(-.70,1.139,.083),(.222,.043,.039),.009)
box('zinc',(.852,1.066,.062),(.34,.134,.300),.035)
for x in [.738,.958]:box('graphite',(x,1.197,.062),(.108,.131,.253),.018)
rod('zinc',(.839,1.117,.18),(.839,1.117,.353),.023)
rod('zinc',(.729,1.117,.352),(.95,1.117,.352),.016)
box('graphite',(0,1.024,.103),(.60,.044,.362),.008)
box('zinc',(-.123,1.061,.12),(.193,.026,.097),.008)
for x in [-1.27,1.27]:
 box('acier',(x,1.68,-.351),(.124,1.38,.127),.024)
box('acier',(0,1.629,-.368),(2.53,1.09,.076),.023)
for n in range(13):
 for j in range(6):
  x=(n-6)*.181;y=1.28+j*.142
  box('joint',(x,y,-.326),(.021,.021,.009),.003)
for i,x in enumerate([-1.01,-.735,-.458,-.16,.124,.411,.68,.957]):
 yy=1.83-(i%3)*.10
 rod('zinc',(x,yy,-.256),(x,yy+.218,-.251),.035,9)
 rod('graphite' if i%2 else 'ambre',(x,yy-.097,-.249),(x,yy+.048,-.249),.054,9)
 if i%3==0:
  for s in [-1,1]:rod('zinc',(x,yy+.198,-.25),(x+s*.070,yy+.268,-.249),.024,7)
 else:
  rod('zinc',(x-.046,yy+.218,-.252),(x+.046,yy+.218,-.252),.030,9)
box('acier',(0,2.218,-.283),(2.54,.096,.264),.021)
box('veille',(0,2.158,-.247),(2.33,.034,.103),.012)
items={}
for o in bpy.context.scene.objects:items.setdefault(o.data.materials[0].name,[]).append(o)
for k,group in items.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=k
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'bunker-etabli.glb'
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 (out/'bunker-etabli.glb.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
