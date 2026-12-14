import bpy, bmesh, math, sys, random
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def xyz(v): x,y,z=v;return Vector((x,-z,y))
def mat(name,c,r,m=0):
 a=bpy.data.materials.new(name);a.diffuse_color=(*c,1);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m
 return a
wood=[mat('Chêne humide %d'%i,c,.90) for i,c in enumerate([(.095,.060,.038),(.138,.092,.057),(.117,.077,.050),(.081,.050,.034)])]
iron=mat('Fer noir oxydé',(.20,.17,.13),.71,.65)
rust=mat('Oxydation brune',(.194,.093,.055),.83,.24)
zinc=mat('Acier galvanisé',(.37,.40,.41),.53,.61)
steel=mat('Acier émaillé gris kaki',(.27,.33,.31),.69,.34)
gasket=mat('Joints noirs',(.035,.045,.045),.85)
glass=mat('Verre diffusant hors tension',(.34,.44,.47),.31,.10)
refl=mat('Optiques froides',(.56,.60,.59),.28,.45)
amber=mat('Émail nom de service',(.56,.27,.078),.53,.15)
def finish(o,m,b=0):
 o.data.materials.append(m)
 if b:
  be=o.modifiers.new('Arêtes de fabrication','BEVEL');be.width=b;be.segments=2
  bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=be.name)
 return o
def cube(pos,size,m,b=0,rx=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(pos))
 o=bpy.context.object;o.scale=(size[0],size[2],size[1])
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.x=rx
 return finish(o,m,b)
def tube(a,b,r,m,n=10,r2=None):
 A=xyz(a);B=xyz(b);d=B-A
 bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(A+B)*.5)
 o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 for f in o.data.polygons:
  if len(f.vertices)==4:f.use_smooth=True
 return finish(o,m)
def bar(a,b,w,d,m,bevel=.015):
 A,B=xyz(a),xyz(b);v=B-A;c=(A+B)/2
 o=cube((c.x,c.z,-c.y),(w,v.length,d),m,bevel);o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def cap(x,y,z,r,h,m,n=16,r2=None):return tube((x,y-h*.5,z),(x,y+h*.5,z),r,m,n,r2)
def part_mesh(name,points,faces,m):
 me=bpy.data.meshes.new(name);me.from_pydata([xyz(v) for v in points],[],faces);me.update();bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return finish(o,m)
def sector(x,span,r0,r1,a0,a1,m):
 points=[(x+q*span/2,r*math.cos(a),r*math.sin(a)) for q in (-1,1) for (a,r) in [(a0,r0),(a0,r1),(a1,r1),(a1,r0)]]
 return part_mesh('Douelle',points,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
def wheel():
 rng=random.Random(44)
 for i in range(18):
  a=i*math.tau/18;lo=a-.171;hi=a+.171;w=wood[i%4]
  for x in (-.39,.39):
   sector(x,.187,2.18,2.53,lo,hi,w)
   sector(x*1.08,.07,2.50,2.55,lo-.003,hi+.003,iron)
   y=2.36*math.cos(a);z=2.36*math.sin(a)
   tube((x-.10,y,z),(x+.10,y,z),.041,rust,8)
  # Buckets with back board and a separate return lip; two are visibly broken.
  if i not in (4,13):
   sector(0,.70+rng.uniform(-.05,.05),2.20,2.32,a-.092,a+.092,w)
   sector(0,.69,2.32,2.46,a+.018,a+.068,wood[(i+2)%4])
 for q in (-1,1):
  x=q*.39
  for i in range(9):
   t=i*math.tau/9;yc,zc=math.cos(t),math.sin(t)
   bar((x,.27*yc,.27*zc),(x,2.33*yc,2.33*zc),.14,.18,wood[(i+1)%4])
   tube((x-.105,1.98*yc,1.98*zc),(x+.106,1.98*yc,1.98*zc),.045,iron,8)
  tube((x-.11,0,0),(x+.11,0,0),.40,wood[1],16)
  tube((x*1.34-.028,0,0),(x*1.34+.028,0,0),.32,iron,16)
  for i in range(6):
   t=i*math.tau/6;y,z=.242*math.cos(t),.242*math.sin(t)
   tube((x*1.36-.04,y,z),(x*1.36+.04,y,z),.039,zinc,6)
 tube((-.68,0,0),(1.17,0,0),.137,iron,14)
 tube((.91,0,0),(1.15,0,0),.24,rust,14)
 cube((1.08,-.28,0),(.38,.31,.64),wood[0],.025)
 tube((1.08,-.03,-.21),(1.08,-.27,-.21),.044,iron,8)
 tube((1.08,-.03,.21),(1.08,-.27,.21),.044,iron,8)
def mast():
 cube((0,.086,0),(.44,.16,.44),zinc,.024)
 for x in (-.155,.155):
  for z in (-.155,.155):cap(x,.185,z,.031,.048,iron,6)
 tube((0,.12,0),(0,6.53,0),.139,zinc,14,.077)
 for y in (.31,5.55,6.30):cap(0,y,0,.142 if y<1 else .104,.11,iron,10)
 cube((.105,.68,.028),(.18,.39,.25),steel,.026);cube((.20,.69,.028),(.029,.31,.20),gasket,.012)
 cube((0,6.48,0),(1.58,.11,.14),zinc,.018)
 for x in (-.49,.49):
  cube((x,6.61,-.025),(.52,.09,.13),iron,.012)
  for dx in (-.27,.27):cube((x+dx,6.72,-.03),(.083,.24,.14),zinc,.014)
  cube((x,6.80,0),(.61,.35,.29),gasket,.041,.14)
  cube((x,6.635,.045),(.59,.055,.29),iron,.012,.14)
  cube((x,6.806,.147),(.552,.30,.043),zinc,.022,.14)
  cube((x,6.81,.171),(.486,.226,.018),glass,.012,.14)
  cube((x,6.976,.095),(.64,.056,.44),zinc,.014,.14)
  for u in (-.243,.243):
   for y in (6.704,6.923):tube((x+u,y,.155),(x+u,y,.181),.016,iron,8)
  for i in range(-2,3):
   cube((x+i*.105,6.811,-.161),(.032,.246,.049),steel,.008,.14)
  for i in range(-1,2):cube((x,6.807+i*.061,.183),(.45,.008,.012),refl,.002,.14)
  tube((x,6.65,-.137),(x*.91,6.41,-.09),.023,gasket,8)
def tank():
 for x in (-1.04,1.04):
  for z in (-1.04,1.04):
   cube((x,.071,z),(.39,.14,.39),zinc,.021)
   cube((x,.74,z),(.147,1.30,.147),steel,.014)
   for q in (-.108,.108):cap(x+q,.157,z+.107,.027,.039,iron,6)
 for z in (-1.04,1.04):
  cube((0,1.30,z),(2.28,.19,.16),zinc,.016)
  bar((-1.04,.21,z),(1.04,1.25,z),.09,.075,steel,.01)
 for x in (-1.04,1.04):
  bar((x,.21,-1.04),(x,1.26,1.04),.09,.075,steel,.01)
 radii=[(1.40,1.18),(1.48,1.48),(1.61,1.60),(3.54,1.60),(3.67,1.52),(3.81,1.31)]
 for (y,r),(yy,rr) in zip(radii,radii[1:]): tube((0,y,0),(0,yy,0),r,steel,28,rr)
 for y in (1.72,2.76,3.54):cap(0,y,0,1.625,.063,zinc,28)
 cap(.13,3.83,-.27,.38,.16,iron,18);cap(.13,3.945,-.27,.34,.115,zinc,18)
 bar((-.04,4.024,-.27),(.29,4.024,-.27),.035,.035,iron,.008)
 for x in (-.29,.29):
  tube((x,.24,1.61),(x,3.78,1.61),.043,zinc,8)
  for y in (.43,1.09,2.38,3.50):tube((x,y,1.41),(x,y,1.61),.035,iron,8)
 for i in range(12):tube((-.29,.38+i*.286,1.61),(.29,.38+i*.286,1.61),.034,zinc,9)
 tube((1.28,1.83,-.49),(1.80,1.83,-.49),.083,iron,12)
 tube((1.80,.24,-.49),(1.80,1.83,-.49),.082,zinc,12)
 for y in (.65,1.42):cap(1.80,y,-.49,.129,.072,iron,10)
 tube((1.80,.35,-.49),(1.50,.35,-.49),.069,zinc,10)
 cube((.75,2.88,1.379),(.37,.145,.042),amber,.014)
def relay():
 status=mat('Affichage cyan, relais VEILLE',(.035,.252,.29),.43)
 p=status.node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color'].default_value=(.024,.56,.67,1);p.inputs['Emission Strength'].default_value=.35
 cube((0,.062,0),(.86,.114,.48),iron,.024)
 for x in (-.35,.35):
  for z in (-.16,.16):cap(x,.129,z,.032,.043,zinc,6)
 cube((0,.76,0),(.83,1.30,.43),steel,.05)
 for x in (-.393,.393):
  cube((x,.751,.12),(.06,1.17,.19),zinc,.016)
 for y in (.22,.63):
  cube((0,y,.225),(.62,.27,.030),gasket,.012)
  for t in range(5):cube((0,y-.095+t*.045,.243),(.55,.018,.016),zinc,.003)
 cube((0,1.225,-.021),(.81,.36,.407),iron,.045,-.32)
 cube((0,1.328,.115),(.69,.304,.036),gasket,.021,-.32)
 cube((0,1.337,.137),(.58,.226,.016),status,.015,-.32)
 for k in range(4):cube((-.125+k*.088,1.359,.156),(.058,.018,.011),zinc,.002,-.32)
 cube((.25,.78,.226),(.115,.062,.025),amber,.008)
 for x in (-.42,.42):
  cube((x,.62,-.09),(.026,.38,.16),zinc,.009)
  tube((x,.76,-.105),(x,.23,-.177),.021,gasket,8)
def save(name,fn):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False);fn()
 groups={}
 for o in list(bpy.context.scene.objects):
  if o.type=='MESH':groups.setdefault(o.data.materials[0].name,[]).append(o)
 for k,objs in groups.items():
  bpy.ops.object.select_all(action='DESELECT')
  for o in objs:o.select_set(True)
  bpy.context.view_layer.objects.active=objs[0]
  bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
  bpy.ops.object.join();bpy.context.object.name=k
 bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False)
for n,f in [('moulin-roue',wheel),('cour-projecteur',mast),('centre-cuve',tank),('grotte-relais',relay)]:save(n,f)
