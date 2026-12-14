"""Two compact, articulated JANUS workshop assets. Forward is local -Z."""
import sys,math
from pathlib import Path
import bpy
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,color,rough,m,emit=0):
 a=bpy.data.materials.new(name);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*color,1)),('Roughness',rough),('Metallic',m),('Emission Color',(*color,1)),('Emission Strength',emit)]:p.inputs[k].default_value=v
 return a
steel=mat('Inox usiné',(.43,.52,.56),.34,.73)
shell=mat('Graphite époxy',(.053,.081,.099),.59,.43)
enamel=mat('Ocre désaturé · prévention',(.48,.305,.125),.53,.39)
rubber=mat('Gaine renforcée',(.016,.022,.028),.85,.04)
mag=mat('Voyant rose JANUS',(.66,.039,.18),.41,.16,.79)
blue=mat('Optique de mesure cyan',(.14,.46,.58),.37,.19,.85)
parts={}
def v(p): return Vector((p[0],-p[2],p[1]))
def register(m,b=0):
 o=bpy.context.object;o.data.materials.append(m)
 if b:
  mod=o.modifiers.new('Biseaux de fonderie','BEVEL');mod.width=b;mod.segments=1
  bpy.ops.object.modifier_apply(modifier=mod.name)
 parts.setdefault(m.name,[]).append(o);return o
def box(p,d,m,b=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=v(p))
 o=bpy.context.object;o.scale=(d[0],d[2],d[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return register(m,b)
def tube(a,b,r,m,n=10,r2=None):
 a,b=v(a),v(b);d=b-a
 bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2)
 bpy.context.object.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 return register(m)
def link(a,b,w,h,m):
 a,b=v(a),v(b);d=b-a
 bpy.ops.mesh.primitive_cube_add(size=1,location=(a+b)/2);o=bpy.context.object
 o.scale=(w,h,d.length);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 return register(m,.049)
def path(points,r,m,n=7):
 for a,b in zip(points,points[1:]):tube(a,b,r,m,n)
def pad(extended):
 box((0,.091,0),(1.60,.181,1.52),shell,.067)
 box((0,.205,0),(1.40,.065,1.34),steel,.021)
 for x in [-.60,.60]:
  for z in [-.57,.57]:
   tube((x,.23,z),(x,.275,z),.088,shell,8)
   tube((x,.263,z),(x,.30,z),.053,steel,6)
 tube((0,.243,0),(0,.449,0),.57,rubber,14)
 tube((0,.385,0),(0,.552,0),.551,enamel,14,.487)
 tube((0,.545,0),(0,.756,0),.459,shell,12,.37)
 box((-.478,.84,.254),(.41,.44,.49),shell,.039)
 box((-.478,.825,.50),(.28,.29,.036),steel,.018)
 box((-.478,.882,.523),(.15,.040,.021),mag)
 for x in [.32,.45,.58]:box((x,.205,.668),(.079,.045,.080),enamel)
def arm(extended):
 pad(extended)
 a=(0,1.10,-.04);b=(0,2.77,-.44 if extended else .28);c=(0,2.88,-1.62 if extended else -.31);d=(0,2.54,-2.36 if extended else -.56)
 box((0,.859,.088),(.71,.34,.62),enamel,.068)
 link(a,b,.36,.48,enamel);link(b,c,.33,.41,enamel);link(c,d,.244,.252,shell)
 for j,(p,r) in enumerate([(a,.321),(b,.314),(c,.224),(d,.127)]):
  x,y,z=p
  tube((x-r*1.12,y,z),(x+r*1.12,y,z),r,shell,12)
  for side in [-1,1]:
   tube((x+side*r*1.07,y,z),(x+side*r*1.19,y,z),r*.69,steel,10)
   tube((x+side*r*1.18,y,z),(x+side*r*1.26,y,z),r*.34,rubber,8)
  if j==1:
   for s in [-1,1]:
    A=(s*.273,1.45,.16);B=(s*.263,2.67,b[2]+.16)
    tube(A,((A[0]+B[0])/2,1.98,(A[2]+B[2])/2),.109,shell,10);tube(A,B,.069,steel,10)
 path([(-.35,.93,.35),(-.39,1.60,.36),(-.36,2.47,b[2]+.43),(-.26,2.90,b[2]+.23),(-.18,3.027,c[2]+.17),(-.13,2.64,d[2]+.073)],.054,rubber)
 z=d[2]
 if extended:
  tube((0,2.35,z),(0,2.59,z),.142,steel,10)
  box((0,2.301,z),(.39,.149,.27),shell,.042)
  for q in [-1,1]:
   path([(q*.155,2.26,z),(q*.208,2.05,z-.025),(q*.145,1.96,z-.092)],.047,steel,7)
 else:
  box((0,2.387,z),(.38,.206,.30),shell,.042)
  box((0,2.269,z-.033),(.26,.066,.206),steel,.013)
  box((0,2.232,z-.035),(.154,.021,.054),blue,.005)
  for x in [-.40,.40]:
   box((x,.414,-.61),(.18,.37,.254),shell,.021)
   box((x,.594,-.608),(.15,.035,.18),blue,.007)
for label,pose in [('convoyeur',True),('mesure',False)]:
 arm(pose)
 for name,group in parts.items():
  bpy.ops.object.select_all(action='DESELECT')
  for o in group:o.select_set(True)
  bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join()
  bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
  bpy.context.object.name=label+' / '+name
 bpy.ops.export_scene.gltf(filepath=str(out/(label+'.glb')),export_format='GLB',export_materials='EXPORT',export_yup=True,export_texcoords=False)
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False);parts.clear()
