"""Model the ornamental fallen lattice in Blender and export its authored beam axes."""
import bpy, math, random, json
from pathlib import Path
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
root=Path(__file__).resolve().parents[2]/'dist'
parts=[]
rng=random.Random(741)
mat={}
colors={'zinc':(.24,.28,.30,.71,.67),'rust':(.185,.080,.038,.29,.88),'glass':(.24,.34,.30,.11,.44),'cable':(.052,.060,.064,.35,.87),'foot':(.23,.22,.19,.04,.96)}
for n,(r,g,b,m,q) in colors.items():
 v=bpy.data.materials.new(n);v.use_nodes=True;v.diffuse_color=(r,g,b,1)
 p=v.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(r,g,b,1);p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=q
 mat[n]=v
def mesh(name,verts,faces,m):
 d=bpy.data.meshes.new(name);d.from_pydata(verts,[],faces);d.update()
 o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.data.materials.append(mat[m]);return o
def beam(a,b,w,m='zinc',depth=None,shot=True):
 A,B=Vector(a),Vector(b);axis=(B-A).normalized()
 z=axis.cross(Vector((0,0,1)))
 if z.length<.05:z=axis.cross(Vector((0,1,0)))
 n=z.normalized();v=axis.cross(n).normalized()
 depth=w if depth is None else depth
 q=[tuple(p+n*w*s*.5+v*depth*t*.5) for p in [A,B] for s,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 mesh('Rail',q,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
 if shot:parts.append([list(a),list(b),round(max(w,depth)*.5,4)])
def cylinder(a,b,r,m,vertices=8):
 A,B=Vector(a),Vector(b);d=B-A
 bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=d.length,location=(A+B)*.5)
 o=bpy.context.object;o.rotation_euler=Vector((0,0,1)).rotation_difference(d.normalized()).to_euler();o.data.materials.append(mat[m])
 return o
def cable(points,r=.032):
 for i in range(len(points)-1):cylinder(points[i],points[i+1],r,'cable',6)
xs=[-11.82,-8.92,-6.02,-3.04,-.03,3.04,5.83,8.52,10.74]
rings=[]
for i,x in enumerate(xs):
 p=i/(len(xs)-1);width=1.38-.94*p+.13*math.sin(i*1.07);h=1.66-1.11*p+.13*math.sin(i*.68)
 shift=.16*math.sin(i*.80)
 low=.13+.067*math.sin(i*1.8);high=low+h
 rings.append([(x,-width+shift,low),(x,width+shift,low+.09),(x,width+shift,high),(x,-width+shift,high-.09)])
for i,ring in enumerate(rings):
 for j in range(4):
  k=(j+1)%4;beam(ring[j],ring[k],.096,'zinc',.063)
  if i==len(rings)-1:continue
  ahead=rings[i+1]
  beam(ring[j],ahead[j],.16-i*.007,'zinc',.11)
  beam(ring[j],ahead[k],.094,'rust' if i in (0,5) and j in (1,3) else 'zinc',.070)
  if i!=6 or j!=2:beam(ring[k],ahead[j],.066,'zinc',.045)
  for n,s in enumerate([.17,.82]):
   x,y,z=Vector(ring[j]).lerp(Vector(ahead[j]),s)
   beam((x-.11,y,z),(x+.10,y,z),.181,'rust',.043,False)
   if (j+i)%2==0:cylinder((x,y,z-.095),(x,y,z+.092),.038,'rust',6)
for s in [-1,1]:
 beam((-12.20,s*1.30,.003),(-10.82,s*1.39,.003),.64,'foot',.27)
 beam((-11.91,s*1.35,.17),(-11.43,s*1.35,.19),.31,'rust',.088)
 beam((7.73,s*.39,.69),(7.94,s*2.03,.44),.131,'zinc',.088)
 beam((7.61,s*.33,.19),(7.94,s*2.03,.44),.090,'zinc',.067)
 # Dark glass fins remain physically mounted to a twisted cross arm.
 for i in range(6):
  y=s*(1.71+i*.110);x=7.94+i*.104;z=.443-i*.035
  cylinder((x,y-.025,z),(x,y+.025,z),.117-i*.004,'glass',12)
 cylinder((7.82,s*1.53,.47),(8.64,s*2.37,.19),.046,'rust',8)
 points=[]
 for j in range(15):
  t=j/14;points.append((8.57+t*2.7+.9*math.sin(t*4.4),s*(2.18+t*.53+.78*math.sin(t*3.1)),.039+.15*(1-t)**3))
 cable(points)
beam((10.74,.34,.71),(12.47,-.37,.045),.092,'rust',.075)
beam((10.74,-.41,.63),(11.58,-.97,.071),.080,'zinc',.067)
# Join by material, not by component, to keep mobile draw calls low.
for n,m in mat.items():
 bpy.ops.object.select_all(action='DESELECT')
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==m]
 if not objs:continue
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0]
 if len(objs)>1:bpy.ops.object.join()
 o=bpy.context.object;o.name='Pylône · '+n
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(root/'assets/m07-pylon/pylone-tombe.glb'),export_format='GLB',use_selection=True)
(root/'m07-pylon-axes.js').write_text('// Exported by art/m07/sculpt-fallen-pylon.py (Blender).\nexport const PYLON_AXES='+json.dumps(parts,separators=(',',':'))+';\n')
