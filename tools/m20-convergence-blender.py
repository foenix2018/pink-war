"""Reproducible, original sci-fi CONVERGENCE chassis. Blender background export."""
import math,sys
from pathlib import Path
import bpy
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,rgb,metal,rough):
 m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1)
 p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;return m
dark=mat('Aegis graphite',(.056,.076,.087),.54,.38)
ceram=mat('Alumina isolation',(.37,.40,.39),.16,.52)
bronze=mat('Copper buses',(.31,.144,.072),.68,.37)
steel=mat('Silver alloy',(.225,.285,.32),.58,.40)
objs={m:[] for m in [dark,ceram,bronze,steel]}
def P(x,y,z):return Vector((x,-z,y))
def store(o,m,name,bevel):
 o.name=name;o.data.materials.append(m)
 if bevel:
  mod=o.modifiers.new('machined chamfer','BEVEL');mod.width=bevel;mod.segments=2
  normal=o.modifiers.new('planar metal normals','WEIGHTED_NORMAL');normal.keep_sharp=True
  for n in [mod,normal]:bpy.ops.object.modifier_apply(modifier=n.name)
 objs[m].append(o);return o
def box(m,p,s,n,b=.035):
 bpy.ops.mesh.primitive_cube_add(size=1,location=P(*p));o=bpy.context.object;o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return store(o,m,n,b)
def pipe(m,a,b,r,n,tip=None,verts=12):
 a=P(*a);b=P(*b);d=b-a
 bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r,radius2=r if tip is None else tip,depth=d.length,location=(a+b)*.5)
 o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return store(o,m,n,0)
def lathe(m,rows,segs,n):
 vs=[];fs=[]
 for z,r in rows:
  for i in range(segs):
   a=math.tau*i/segs;vs.append(P(math.cos(a)*r,5.63+math.sin(a)*r,z))
 for row in range(len(rows)-1):
  for j in range(segs):
   a=row*segs+j;b=row*segs+(j+1)%segs
   fs.append((a,b,b+segs,a+segs))
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(vs,[],fs);mesh.update()
 o=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(m);objs[m].append(o)
 for poly in mesh.polygons:poly.use_smooth=True
 return o
lathe(dark,[(-.74,.81),(-.59,1.08),(-.23,1.24),(.08,1.24),(.32,1.13),(.67,1.07),(.72,.93),(.43,.72),(.13,.65),(-.35,.61)],40,'Vacuum housing')
lathe(steel,[(.18,1.16),(.23,1.28),(.35,1.25),(.44,1.09),(.40,.98),(.32,1.08),(.20,1.08),(.18,1.16)],32,'Front joint')
lathe(bronze,[(.52,1.04),(.58,1.11),(.65,1.11),(.72,1.02),(.72,.97),(.55,.97),(.52,1.04)],32,'Copper manifold')
lathe(ceram,[(-.72,.84),(-.68,.99),(-.60,1.09),(-.41,1.21),(-.32,1.17),(-.46,1.02),(-.63,.88),(-.72,.84)],32,'Dielectric back ring')
for side in [-1,1]:
 x=side*1.50
 pipe(steel,(x,5.75,-.10),(side*2.85,7.63,-.50),.15,'Load brace',.105,16)
 pipe(steel,(x,5.75,.13),(side*2.63,7.67,.61),.129,'Lower load brace',.090,16)
 pipe(bronze,(side*1.23,5.18,-.34),(side*2.36,5.18,-.31),.103,'Data supply',.080)
 pipe(bronze,(side*2.36,5.18,-.31),(side*3.23,6.42,-.49),.080,'Data return')
 box(dark,(side*2.89,7.67,.06),(.62,.27,1.51),'Roof shoe')
 box(ceram,(side*1.28,5.74,.20),(.31,.73,.60),'Insulated hinge',.042)
 pipe(bronze,(side*1.26,5.74,.49),(side*1.26,5.74,.57),.158,'Knurled shoulder',.139)
 for i in range(7):
  box(steel,(side*(1.18+i*.068),5.24+i*.071,-.41),(.088,.037,.39),'Cooling vanes',.008)
 for i in range(5):
  x=side*(.17+i*.143)
  pipe(steel,(x,6.52,.40),(x,6.52,.50),.033,'Flange fastener',.033,8)
for m,group in objs.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join()
 bpy.context.object.name='CONVERGENCE / '+m.name
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
out=Path(sys.argv[sys.argv.index('--')+1]);out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_apply=True,export_yup=True)
