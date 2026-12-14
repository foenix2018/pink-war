"""Blender 4.3: author two tapering windthrow chunks with separate bark and split grain."""
import math,random,bpy
from mathutils import Vector
from pathlib import Path
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
root=Path(__file__).resolve().parents[2]/'dist/assets/m07-deadwood'
bark=bpy.data.materials.new('Écorce brune');bark.diffuse_color=(.151,.105,.068,1)
bone=bpy.data.materials.new('Fibres déchirées');bone.diffuse_color=(.36,.235,.127,1)
moss=bpy.data.materials.new('Mousse');moss.diffuse_color=(.105,.157,.073,1)
def windthrow(seed,name):
 rng=random.Random(seed)
 p=[];f=[];mi=[];co=[]
 def face(idx,mat):f.append(idx);mi.append(mat)
 def vert(v,c):p.append(v);co.append(c);return len(p)-1
 def limb(start,end,r0,r1,steps,sides,phase,main=False):
  P,Q=Vector(start),Vector(end);a=(Q-P).normalized();b=a.cross(Vector((0,0,1))).normalized();d=a.cross(b).normalized()
  rings=[]
  for j in range(steps+1):
   t=j/steps;R=(1-t)*r0+t*r1
   center=P.lerp(Q,t)+d*(math.sin(t*math.pi)*r0*.19)+b*(math.sin(t*2.7)*r0*.18)
   ring=[]
   for i in range(sides):
    a0=2*math.pi*i/sides
    radius=R*(.93+.09*math.sin(5*a0+phase)+rng.uniform(-.115,.115))
    bulge=(.10+.56*(rng.random()**2))*r0 if j==steps else 0
    v=center+(b*math.cos(a0)+d*math.sin(a0))*radius+a*bulge
    tone=.67+rng.random()*.32
    ring.append(vert(v,(tone,tone*.94,tone*.88,1)))
   rings.append(ring)
  for j in range(steps):
   for i in range(sides):
    k=(i+1)%sides
    face([rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i]],2 if main and j>0 and (i+3*j)%13 in [0,1] and i in range(4,sides-3) else 0)
  mid=[]
  for i,V in enumerate(rings[-1]):
   q=Vector(p[V]).lerp(Q,.24+rng.random()*.25)-a*(r0*.17+rng.random()*r0*.31)
   w=.55+.40*rng.random();mid.append(vert(q,(w,w*.91,w*.77,1)))
  apex=vert(Q-a*r0*.27,(.70,.57,.44,1))
  for i in range(sides):
   k=(i+1)%sides
   face([rings[-1][i],rings[-1][k],mid[k],mid[i]],1)
   face([mid[i],mid[k],apex],1)
  back=vert(P,(.65,.58,.47,1))
  for i in range(sides):face([rings[0][(i+1)%sides],rings[0][i],back],0)
 limb((0,0,.26),(4.5,.04,.16),.325,.157,8,15,.9,True)
 for j,(x,turn,lift,size) in enumerate([(1.42,.84,.83,.11),(2.58,-.58,.59,.092),(3.10,.17,.51,.077),(3.83,-.47,.36,.076),(1.83,-.45,.42,.067)]):
  limb((x,0,.31),(x+.36,turn,lift),size,size*.44,3,7,j*.52)
 for j,(y,z,x) in enumerate([(-.52,.38,-.16),(.38,.47,-.37),(-.32,.08,-.41),(.56,.19,-.17),(.11,.69,-.27)]):
  limb((.43,.04,.28),(x,y,z),.097,.037,3,7,j*.54)
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(p,[],f);mesh.update()
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
 for m in [bark,bone,moss]:mesh.materials.append(m)
 ca=mesh.color_attributes.new(name='grain',type='FLOAT_COLOR',domain='POINT')
 for k,v in enumerate(co):ca.data[k].color=v
 for poly,m in zip(mesh.polygons,mi):poly.material_index=m;poly.use_smooth=m!=1
 uv=mesh.uv_layers.new(name='UVMap')
 for poly in mesh.polygons:
  for li in poly.loop_indices:
   v=mesh.vertices[mesh.loops[li].vertex_index].co;uv.data[li].uv=(v.x*.66+v.y*.13,v.z*.73+v.y*.44)
 bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
 bpy.ops.export_scene.gltf(filepath=str(root/(name+'.glb')),export_format='GLB',use_selection=True,export_vertex_color='ACTIVE')
windthrow(891,'soubois-sapin-fendu')
windthrow(772,'sousbois-chablis')
