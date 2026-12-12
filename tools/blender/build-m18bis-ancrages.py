"""Original model for Pink Wars 18 bis / anchor control desk. Blender 4.3."""
import bpy, math, sys, tempfile, gzip
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
palette={
 'acier':((.24,.30,.34),.62,.49),'anthracite':((.085,.106,.129),.28,.72),
 'email':((.37,.43,.45),.10,.54),'joint':((.031,.039,.045),.02,.86),
 'laiton':((.37,.26,.15),.62,.51),
 'veille':((.08,.22,.31),.31,.38),
}
def xyz(p):return (p[0],-p[2],p[1])
def bind(k,o):
 m=bpy.data.materials.get(k)
 if m is None:
  rgb,metal,rough=palette[k]
  m=bpy.data.materials.new(k);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF')
  s.inputs['Base Color'].default_value=(*rgb,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=rough
  if k=='veille':
   s.inputs['Emission Color'].default_value=(.13,.53,.73,1);s.inputs['Emission Strength'].default_value=.59
 o.data.materials.append(m)
def box(k,p,d,r=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(p));o=bpy.context.object;o.scale=(d[0],d[2],d[1])
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  mod=o.modifiers.new('arêtes de tôle','BEVEL');mod.width=min(r,min(d)*.30);mod.segments=1
  bpy.ops.object.modifier_apply(modifier=mod.name)
 bind(k,o)
# console floor carcase, three functional bays, sloped workstation and meters
def tilted(k,p,d,degrees):
 box(k,p,d,.020)
 bpy.context.object.rotation_euler.x=math.radians(degrees)
box('joint',(0,.10,0),(6.60,.20,1.56),.04)
for i in [-1,0,1]:
 x=i*2.18
 box('anthracite',(x,.60,-.04),(2.07,1.02,1.34),.043)
 for side in [-1,1]:
  box('acier',(x+side*.96,.61,.654),(.12,.95,.08),.018)
 box('joint',(x,.59,.65),(1.72,.47,.075),.024)
 for j in range(7):
  box('acier',(x,.443+j*.048,.695),(1.48,.026,.034),.003)
 box('email',(x,.875,.683),(.31,.075,.026),.008)
 for side in [-1,1]:
  box('joint',(x+side*.811,.80,.695),(.051,.132,.029),.008)
  box('acier',(x+side*.809,.80,.725),(.026,.096,.030),.005)
 for side in [-1,1]:box('acier',(x+side*.83,.192,.700),(.25,.13,.062),.016)
box('acier',(0,1.12,-.08),(6.86,.145,1.73),.035)
tilted('anthracite',(0,1.30,-.015),(6.78,.125,1.49),17)
for j in range(5):
 x=-2.72+j*1.35
 tilted('joint',(x,1.36,-.09),(1.17,.064,.59),17)
 for k in range(5):
  box('email' if (j+k)%4==0 else 'acier',(x+(k-2)*.13,1.38,.107),(.082,.047,.061),.006)
 for k in range(3):
  box('laiton',(x+(k-1)*.20,1.43,-.23),(.047,.031,.04),.004)
for x in [-2.46,2.50]:
 tilted('acier',(x,1.473,-.210),(.68,.119,.46),17)
 tilted('veille',(x,1.548,-.216),(.56,.027,.350),17)
 for j in range(3):box('joint',(x+(.129*(j-1)),1.492,.063),(.073,.037,.083),.006)
for x in [-1.72,-.93,-.12,.66,1.46]:
 for side in [-1,1]:
  box('laiton',(x+side*.077,1.457,-.309),(.092,.044,.086),.007)
  box('joint',(x+side*.077,1.478,-.309),(.057,.044,.056),.009)
box('joint',(-.82,1.55,-.58),(2.92,.17,.45),.039)
box('joint',(2.42,1.56,-.58),(1.26,.17,.45),.035)
items={}
for o in bpy.context.scene.objects:items.setdefault(o.data.materials[0].name,[]).append(o)
for k,group in items.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=k
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'ancrages-pupitre.glb'
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 (out/'ancrages-pupitre.glb.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
