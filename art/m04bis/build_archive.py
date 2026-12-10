"""Original model for the independently built JANUS archive. Blender Y-up GLB at the workbench."""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def mat(n,color,metal=0,rough=.52,em=0):
 m=bpy.data.materials.new(n);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1)
 p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if em:p.inputs['Emission Color'].default_value=(*color,1);p.inputs['Emission Strength'].default_value=em
 return m
steel=mat('Acier patiné',(.17,.18,.18),.56)
iron=mat('Boîtier graphité',(.045,.054,.06),.5)
dark=mat('Isolant noir',(.019,.017,.017))
key=mat('Touches en résine',(.28,.266,.21))
copper=mat('Plaque laiton',(.30,.19,.09),.65,.42)
pink=mat('Phosphore rose atténué',(.78,.16,.34),0,.42,.55)
amber=mat('Lampe ambre secteur secours',(.9,.40,.10),0,.42,1.4)
def block(n,at,dim,m,r=.012,tilt=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=at);o=bpy.context.object;o.name=n;o.dimensions=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.rotation_euler.x=tilt;o.data.materials.append(m)
 if r:
  mod=o.modifiers.new('Bords usinés','BEVEL');mod.width=r;mod.segments=2
  mod=o.modifiers.new('Plans lisibles','WEIGHTED_NORMAL')
 return o
def rod(n,a,b,r,m):
 delta=Vector(b)-Vector(a);c=(Vector(a)+Vector(b))*.5
 bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=r,depth=delta.length,location=c)
 o=bpy.context.object;o.name=n;o.rotation_euler=delta.to_track_quat('Z','Y').to_euler();o.data.materials.append(m)
# Terminal case: visible rear air slots, bezel, phosphor, milled joints and hinges.
block('Semelle du terminal',(0,0,.065),(.82,.48,.13),iron,.035)
block('Clavier incliné',(0,-.045,.174),(.78,.37,.11),steel,.026,math.radians(8))
block('Carter cathodique',(0,.112,.475),(.743,.258,.536),iron,.055,math.radians(-9))
block('Cadre avant',(0,-.032,.501),(.667,.054,.431),steel,.024,math.radians(-9))
block('Verre fumé',(0,-.072,.499),(.579,.035,.337),dark,.024,math.radians(-9))
for row,n in enumerate([11,10,9,7]):
 for col in range(n):
  block('Touche',( (col-(n-1)/2)*.048,-.174+row*.055,.224+row*.007),(.039,.039,.022),key,.006)
block('Barre espace',(0,-.206,.222),(.295,.028,.021),key,.007)
for k in range(7):
 block('Ailette arrière',((k-3)*.080,.247,.484),(.025,.027,.29),steel,.001)
for i,w in enumerate([.188,.264,.217,.132]):
 block('Trace discrète PINK',(-.136+w*.5,-.096-.005*i,.555-i*.031),(w,.004,.0045),pink,.001)
for x in [-.311,.311]:
 for z in [.323,.660]:rod('Vis de cadre',(x,-.062,z),(x,-.074,z),.014,copper)
rod('Pied de lampe',(.53,.03,.021),(.53,.03,.493),.023,iron)
rod('Bras de lampe',(.53,.03,.493),(.315,-.19,.552),.024,steel)
block('Capot lampe',(.315,-.194,.539),(.236,.167,.094),iron,.023,math.radians(12))
block('Diffuseur ambre',(.315,-.194,.484),(.176,.120,.026),amber,.009,math.radians(12))
for i,(a,b) in enumerate(zip([(.35,.235,.13),(.40,.27,.11),(.46,.29,.068),(.56,.30,.027)],[(.40,.27,.11),(.46,.29,.068),(.56,.30,.027),(.69,.31,.019)])):
 rod('Câble gainé section '+str(i),a,b,.015,dark)
out=Path(sys.argv[sys.argv.index('--')+1]);out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_apply=True,export_yup=True)
