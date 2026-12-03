"""Original fictional Transcendance capsule chassis; dimensions fit the N15 authored footprint."""
import math,sys
from pathlib import Path
import bpy
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def xyz(x,y,z):return Vector((x,-z,y))
def material(name,rgb,m,r):
 q=bpy.data.materials.new(name);q.diffuse_color=(*rgb,1);q.use_nodes=True
 p=q.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Metallic'].default_value=m;p.inputs['Roughness'].default_value=r;return q
dark=material('Coque reconditionnée',(.074,.10,.114),.50,.46)
ceram=material('Céramique ivoire',(.55,.53,.47),.13,.40)
strip=material('Métal patiné',(.264,.297,.326),.64,.42)
copper=material('Fonderie et contacteurs',(.344,.167,.097),.62,.45)
parts={m:[] for m in [dark,ceram,strip,copper]}
def add(o,m,n,b):
 o.name=n;o.data.materials.append(m)
 if b:
  mod=o.modifiers.new('Chanfrein','BEVEL');mod.width=b;mod.segments=2
  nor=o.modifiers.new('Normales de surface','WEIGHTED_NORMAL');nor.keep_sharp=True
  for x in [mod,nor]:bpy.ops.object.modifier_apply(modifier=x.name)
 parts[m].append(o);return o
def cube(m,p,s,n,b=.035):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(*p));o=bpy.context.object;o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return add(o,m,n,b)
def curve(m,a,b,r,n,end=None):
 a=xyz(*a);b=xyz(*b);d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=12,radius1=r,radius2=r if end is None else end,depth=d.length,location=(a+b)*.5)
 o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return add(o,m,n,0)
def ring(m,factors,n):
 # Nested real openings in the inclined frame, with an outward lip and a recessed glazing seat.
 outline=[(-.54,.61),(.54,.61),(.80,.89),(.94,1.52),(.97,2.65),(.92,3.54),(.71,4.14),(.48,4.38),(-.48,4.38),(-.71,4.14),(-.92,3.54),(-.97,2.65),(-.94,1.52),(-.80,.89)]
 v=[];faces=[]
 for sx,sy,offset in factors:
  for x,y in outline:
   y=2.5+(y-2.5)*sy
   z=1.36-y*.40+offset
   v.append(xyz(x*sx,y,z))
 N=len(outline)
 for j in range(len(factors)):
  k=(j+1)%len(factors)
  for i in range(N):faces.append((j*N+i,j*N+(i+1)%N,k*N+(i+1)%N,k*N+i))
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(v,[],faces);mesh.update()
 ob=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob;ob.select_set(True)
 return add(ob,m,n,0)
ring(dark,[(1.27,1.04,-.35),(1.19,1.03,.12),(.92,.97,.16),(.88,.96,-.24)],'Cadre extérieur')
ring(ceram,[(1.15,1.02,.105),(1.14,1.016,.26),(.98,.948,.26),(.92,.933,.163)],'Bezel céramique')
ring(copper,[(.965,.948,.239),(.97,.949,.286),(.913,.928,.283),(.902,.925,.241)],'Joint cuivre')
cube(dark,(0,.24,.0),(3.72,.43,3.52),'Socle ancré',.15)
cube(strip,(0,.58,.0),(3.41,.28,3.25),'Bride service',.10)
cube(ceram,(0,.76,1.26),(2.65,.32,.54),'Capot frontal',.09)
cube(dark,(0,2.15,-1.03),(1.66,2.91,.56),'Châssis incliné de repos',.13)
cube(ceram,(0,1.40,-.73),(1.68,1.04,.17),'Appui interne',.06)
for q in [-1,1]:
 x=q*1.35
 curve(strip,(x,.48,-.77),(x,3.68,-1.15),.13,'Support arrière',.095)
 curve(copper,(x,.59,1.29),(x,1.93,.92),.072,'Conduite visible',.061)
 curve(copper,(x,1.93,.92),(x,4.08,.14),.061,'Conduite de service',.048)
 curve(copper,(x,4.08,.14),(x,4.40,-.65),.048,'Retour arrière',.044)
 for j in range(5):cube(strip,(x,.72+j*.42,-.364-j*.08),(.30,.119,.44),'Bride de service',.009)
 for j in range(5):cube(dark,(x*1.063,.76,.98-.17*j),(.19,.035,.063),'Évent',.008)
 for z in [-1.34,1.34]:
  curve(strip,(x,.07,z),(x,.46,z),.14,'Ancre',.117)
  curve(copper,(x,.46,z),(x,.508,z),.11,'Capuchon',.092)
cube(strip,(0,4.39,-.54),(1.48,.24,.76),'Arceau haut',.06)
for m,l in parts.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in l:o.select_set(True)
 bpy.context.view_layer.objects.active=l[0];bpy.ops.object.join();bpy.context.object.name='Phase Enfants / '+m.name
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
out=Path(sys.argv[sys.argv.index('--')+1]);out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_apply=True,export_yup=True)
