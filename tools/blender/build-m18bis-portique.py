"""Original model for Pink Wars 18 bis / HELIX arrival. Blender 4.3."""
import bpy, math, sys, tempfile, gzip
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
palette={
 'acier':((.067,.080,.097),.31,.76),'sombre':((.021,.028,.034),.21,.86),
 'boulons':((.15,.17,.19),.30,.72),'retouches':((.198,.099,.037),.28,.82),
 'béton':((.24,.24,.225),0,.89),'jaune':((.32,.184,.040),.04,.82),
 'veille':((.48,.152,.025),0,.58),
}
def xyz(p):return (p[0],-p[2],p[1]*1.106)
def bind(k,o):
 m=bpy.data.materials.get(k)
 if m is None:
  rgb,metal,rough=palette[k]
  m=bpy.data.materials.new(k);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF')
  s.inputs['Base Color'].default_value=(*rgb,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=rough
  if k=='veille':
   s.inputs['Emission Color'].default_value=(1,.423,.084,1);s.inputs['Emission Strength'].default_value=.86
 o.data.materials.append(m)
def box(k,p,d,r=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(p));o=bpy.context.object;o.scale=(d[0],d[2],d[1]*1.106)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  mod=o.modifiers.new('arêtes de tôle','BEVEL');mod.width=min(r,min(d)*.30);mod.segments=1
  bpy.ops.object.modifier_apply(modifier=mod.name)
 bind(k,o)
def rod(k,a,b,r=.04,n=7):
 v=Vector(xyz(b))-Vector(xyz(a))
 bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=v.length,location=Vector(xyz(a))+v/2)
 o=bpy.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();bind(k,o)
# Industrial road access, nominal passage 8.28 m between base faces.
for s in [-1,1]:
 x=s*4.68
 box('béton',(x,.18,0),(1.08,.36,1.30),.075)
 box('sombre',(x,.418,0),(.83,.116,1.03),.045)
 for q in [-1,1]:
  for z in [-.37,.37]:rod('boulons',(x+q*.315,.46,z),(x+q*.315,.525,z),.066,6)
 box('acier',(x,2.77,0),(.48,4.62,.65),.058)
 for q in [-1,1]:
  box('sombre',(x+q*.24,2.78,0),(.063,4.56,.42),.012)
  box('acier',(x+q*.17,2.8,.368),(.105,4.51,.091),.017)
  for y in [1.01,2.38,4.26]:box('boulons',(x+q*.17,y,.431),(.079,.067,.046),.010)
 box('retouches',(x,4.79,.357),(.42,.36,.065),.031)
 box('acier',(x,5.47,0),(.429,1.34,.40),.043)
 box('sombre',(x,6.17,0),(.53,.13,.51),.031)
 for z in [-.28,.28]:
  rod('sombre',(x+s*.21,4.22,z),(x+s*.25,5.60,z),.059)
  rod('sombre',(x+s*.25,5.60,z),(x+s*.48,5.76,z),.059)
  rod('sombre',(x+s*.48,5.76,z),(x+s*.94,5.76,z),.059)
 box('acier',(x+s*.88,5.70,.215),(.32,.23,.414),.045)
 box('veille',(x+s*.89,5.674,.44),(.233,.117,.021),.008)
 box('acier',(x+s*.58,1.16,.22),(.27,.53,.42),.032)
 box('retouches',(x+s*.58,1.14,.455),(.231,.366,.075),.027)
 box('veille',(x+s*.58,1.29,.499),(.072,.048,.019),.007)
for z in [-.28,.28]:
 box('acier',(0,4.967,z),(9.132,.42,.29),.032)
 box('sombre',(0,5.792,z),(9.13,.098,.138),.019)
 for i in range(8):
  x=(i-3.5)*1.24
  box('acier',(x,5.453,z),(.050,.65,.073),.009)
 # Real open diamond mesh on the street face; one material, no alpha overdraw.
 if z>0:
  for i in range(81):
   x=-4.53+i*.113
   for direction in [-1,1]:
    end=max(-4.56,min(4.56,x+direction*.60))
    if abs(end-x)<.012:continue
    rod('sombre',(x,5.18,z),(end,5.18+abs(end-x)*.96,z),.008,4)
 for x in [-2.43,2.75]:
  # Deep powder-coated pocket and an inset warm split lens, not an exposed tube.
  box('sombre',(x,4.73,z),(.91,.219,.43),.031)
  box('sombre',(x,4.708,z+math.copysign(.213,z)),(.80,.165,.029),.014)
  for j in [-1,1]:
   box('veille',(x+j*.171,4.697,z+math.copysign(.231,z)),(.313,.080,.014),.008)
  box('veille',(x,4.622,z),(.575,.014,.196),.006)
  for sx in [-1,1]:
   box('boulons',(x+sx*.374,4.698,z+math.copysign(.235,z)),(.031,.035,.017),.004)
# Protected crossbeam conduit and inspection boxes, attached behind the front trim.
rod('sombre',(-4.33,4.887,.422),(4.33,4.887,.422),.021,6)
for x in [-3.68,-1.30,1.31,3.69]:
 box('boulons',(x,4.895,.424),(.091,.088,.061),.009)
for x in [-3.88,-1.94,0,1.94,3.88]:
 box('boulons',(x,4.77,.443),(.247,.185,.049),.016)
for x in [-4.3,-4.06,4.06,4.3]:
 box('jaune',(x,4.905,.464),(.104,.245,.023),.006)
items={}
for o in bpy.context.scene.objects:items.setdefault(o.data.materials[0].name,[]).append(o)
for k,group in items.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=k
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'portique.glb'
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 (out/'portique.glb.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
