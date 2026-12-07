"""Blender 4.x furniture for both AEGIS suites, local origins in metres."""
import bpy, math, gzip, json
from pathlib import Path
from mathutils import Vector
import bmesh
from math import sin,cos,pi

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
out=Path(__file__).resolve().parents[2]/'dist/assets/aegis-blender'
out.mkdir(parents=True,exist_ok=True)
items={}
def rgb(hex):
 return tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in [int(hex[i:i+2],16)/255 for i in (0,2,4)])
def material(name,color,r=.6,m=0):
 a=bpy.data.materials.new(name);a.diffuse_color=(*rgb(color),1);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=a.diffuse_color;p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m
 return a
wood=material('Walnut','8b5a40',.71);edge=material('DarkWalnut','58433a',.78)
soft=material('Mattress','b5aca2',.95);white=material('Linen','ded8ca',.92)
cloth=material('Blanket','89586b',.89);bind=material('Binding','d8b891',.87)
steel=material('Steel','8b969a',.39,.60);black=material('Graphite','353b42',.66,.22)
porcelain=material('Enamel','e5e3d8',.29);tile=material('Tile','527477',.73)
glass=material('BathGlass','a2c6c6',.4);mirror=material('Mirror','849896',.16,.83)
light=material('Accent','f397ac',.42);soap=material('Soap','b89472',.57)
def vec(p):return Vector((p[0],-p[2],p[1]))
def mod(o,name,kind,**props):
 q=o.modifiers.new(name,kind)
 for k,v in props.items():setattr(q,k,v)
 bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=q.name)
def save(o,m):
 o.data.materials.clear();o.data.materials.append(m);items.setdefault(m.name,[]).append(o);return o
def cube(pos,d,m,bevel=.014):
 bpy.ops.mesh.primitive_cube_add(size=1,location=vec(pos))
 o=bpy.context.object;o.dimensions=(d[0],d[2],d[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel>0 and min(d)>=.016:
  mod(o,'Rayon d’usinage','BEVEL',width=min(bevel,min(d)*.46),segments=1 if min(d)<.24 else 2)
  mod(o,'Normales pondérées','WEIGHTED_NORMAL',keep_sharp=True,weight=40)
 return save(o,m)
def mesh(v,f,m,smooth=False):
 data=bpy.data.meshes.new(m.name);data.from_pydata([vec(p) for p in v],[],f);data.update()
 o=bpy.data.objects.new(m.name,data);scene.collection.objects.link(o)
 for poly in data.polygons:poly.use_smooth=smooth
 return save(o,m)
def tube(points,r,m,res=1):
 c=bpy.data.curves.new('Profil balaye',type='CURVE');c.dimensions='3D';c.resolution_u=3;c.bevel_depth=r;c.bevel_resolution=0 if r<.012 else res;c.use_fill_caps=True
 s=c.splines.new('POLY');s.points.add(len(points)-1)
 for e,p in zip(s.points,points):e.co=(*vec(p),1)
 o=bpy.data.objects.new(c.name,c);scene.collection.objects.link(o);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH')
 return save(bpy.context.object,m)
def lathe(rings,m,pos=(0,0,0),n=20):
 # ring: height, x-radius, z-radius, optional z offset
 v=[]
 for row in rings:
  y,rx,rz,*shift=row
  for i in range(n):
   a=pi*2*i/n;v.append((pos[0]+rx*cos(a),pos[1]+y,pos[2]+rz*sin(a)+(shift[0] if shift else 0)))
 f=[]
 for j in range(len(rings)-1):
  for i in range(n):
   k=j*n+i;q=j*n+(i+1)%n;f.append((k,k+n,q+n,q))
 return mesh(v,f,m,True)
def upholstered(pos,w,d,h,m,fold=.0):
 # Tailored rounded bag: continuous web of cloth, padded crown and gathered corners.
 arr=[];rings=14
 def xy(a,sign):return cos(a)*abs(cos(a))**(-.54) if sign==0 and abs(cos(a))>1e-7 else sin(a)*abs(sin(a))**(-.54) if sign==1 and abs(sin(a))>1e-7 else 0
 for j,(scale,yy) in enumerate(((.86,-.46),(.99,-.29),(1,.16),(.92,.44),(.65,.53),(.31,.60),(.03,.62))):
  for k in range(rings):
   a=2*pi*k/rings;u=xy(a,0);v=xy(a,1)
   rip=fold*(sin(k*2.7+j*.55)*.5+cos(k*.55)*.5)
   arr.append((pos[0]+w*.5*u*scale,pos[1]+h*yy+rip,pos[2]+d*.5*v*scale))
 f=[tuple(range(rings))]+[(r*rings+k,(r+1)*rings+k,(r+1)*rings+(k+1)%rings,r*rings+(k+1)%rings) for r in range(6) for k in range(rings)]
 f.append(tuple(reversed(range(6*rings,7*rings))))
 return mesh(arr,f,m,True)
def handle(x,y,z,w):
 tube([(x-w/2,y,z),(x-w*.49,y,z+.026),(x-w*.37,y,z+.041),(x+w*.37,y,z+.041),(x+w*.49,y,z+.026),(x+w/2,y,z)],.011,steel)
def night(w,d):
 for i in [-1,1]:
  for j in [-1,1]:cube((i*w*.38,.065,j*d*.36),(.055,.122,.070),black,.015)
 cube((0,.111,0),(w-.041,.051,d-.046),edge)
 for s in [-1,1]:cube((s*(w*.5-.028),.330,0),(.046,.403,d-.032),wood)
 cube((0,.33,-d*.5+.022),(w-.072,.414,.034),edge)
 for j,y in enumerate([.225,.394]):
  cube((0,y,.003),(w-.11,.143,d-.080),edge,.013)
  cube((0,y,d*.5-.028),(w-.073,.149,.044),wood,.016)
  handle(0,y+.021,d*.5-.026,.143)
 cube((0,.552,0),(w,.054,d),wood,.018)
 cube((0,.580,-.017),(.142,.010,.135),black,.015)
 tube([(0,.585,0),(0,.683,0),(.012,.791,0),(.044,.841,0)],.015,steel)
 lathe([(0,.0,.0),(.003,.101,.085),(.022,.106,.088),(.094,.069,.061),(.098,.0,.0)],light,(.044,.802,0),16)
def bed(w,d):
 for s in [-1,1]:
  for q in [-1,1]:cube((s*w*.399,.09,q*d*.405),(.125,.17,.138),black,.022)
 cube((0,.187,0),(w-.14,.13,d-.115),edge,.035)
 for s in [-1,1]:
  cube((s*(w*.5-.054),.265,0),(.105,.18,d-.012),wood,.038)
  for q in [-1,1]:cube((s*(w*.5-.04),.173,q*(d*.5-.12)),(.091,.11,.083),steel,.012)
 for q in [-1,1]:cube((0,.265,q*(d*.5-.055)),(w-.11,.18,.11),wood,.035)
 upholstered((0,.406,0),w-.119,d-.134,.185,soft,.005)
 for s in [-1,1]:
  tube([(s*.67,.373,z) for z in [-.88,-.60,.07,.63,.88]],.007,white,0)
 cube((0,.696,-d*.5+.063),(w-.027,.98,.109),wood,.033)
 for s in [-1,1]:
  cube((s*.387,.775,-d*.5+.127),(.746,.472,.062),edge,.028)
  upholstered((s*.352,.521,-.639),.588,.445,.103,white,.0044)
 cube((0,1.093,-d*.5+.125),(w-.151,.018,.009),light,.004)
 # Draped cover: independently turned foot hem and topstitching.
 upholstered((0,.530,.305),w-.126,1.326,.105,cloth,.010)
 for s in [-1,1]:
  tube([(s*.704,.538,-.308),(s*.738,.542,-.17),(s*.756,.535,.114),(s*.751,.531,.42),(s*.719,.538,.81),(s*.663,.551,.919)],.012,cloth,1)
 for i in range(4):
  y=.594
  z=.54+i*.085
  tube([(x,y+.009*cos(x*3),z+.009*sin(2*x)) for x in [-.62,-.43,-.20,0,.2,.43,.62]],.0033,bind,0)
def shower(w,d):
 cube((0,.066,0),(w-.016,.129,d-.014),tile,.045)
 for x in [-.441,.441]:
  cube((x,.124,0),(.044,.028,d-.081),porcelain,.010)
 for z in [-.593,.593]:cube((0,.124,z),(w-.109,.028,.047),porcelain,.011)
 lathe([(0,0,0),(0,.086,.086),(.012,.086,.086),(.014,0,0)],steel,(.14,.129,.19),16)
 for i in range(5):cube((.14,.144,.139+i*.018),(.097,.005,.006),black,.001)
 z=-d*.5+.029
 cube((0,1.015,z),(w-.11,1.774,.025),glass,.007)
 for s in [-1,1]:
  cube((s*(w/2-.043),1.017,z),(.046,1.92,.057),steel,.009)
  cube((s*(w/2-.043),.152,z),(.065,.057,.073),black,.008)
 for y in [.161,1.971]:cube((0,y,z),(w-.04,.042,.055),steel,.008)
 tube([(.315,1.115,z+.015),(.315,1.103,z+.061),(.315,.825,z+.061),(.315,.805,z+.015)],.011,steel)
 tube([(-.35,.603,.37),(-.35,1.80,.37),(-.35,1.868,.357),(-.35,1.916,.329),(-.34,1.93,.273),(-.28,1.93,.212),(-.15,1.93,.177)],.018,steel)
 lathe([(0,0,0),(.0,.109,.10),(.019,.121,.113),(.040,.101,.095),(.048,0,0)],steel,(-.15,1.883,.177),20)
 for side in (-1,1):cube((-.35,.945+side*.139,.397),(.111,.062,.047),black,.014)
 tube([(-.351,.896,.390),(-.328,.716,.376),(-.31,.586,.32),(-.279,.546,.269),(-.243,.57,.239),(-.228,.71,.216),(-.225,1.12,.166)],.010,black)
 tube([(-.225,1.108,.166),(-.222,1.236,.161),(-.213,1.266,.137)],.017,steel,0)
 cube((-.213,1.275,.137),(.057,.048,.045),steel,.008)
def vanity(w,d):
 for x in [-.38,.38]:cube((x,.093,.027),(.057,.172,.074),black,.014)
 cube((0,.456,0),(w-.02,.62,d-.045),edge,.022)
 for x in [-.25,.25]:
  cube((x,.490,d*.5-.026),(.471,.490,.039),wood,.022)
  handle(x,.635,d*.5-.024,.149)
 cube((0,.846,0),(w,.066,d),porcelain,.024)
 lathe([(0,0,0),(0,.16,.122),(.023,.247,.184),(.076,.269,.192),(.088,.261,.182),(.077,.229,.157),(.047,.151,.117),(.026,.091,.073),(.023,0,0)],porcelain,(0,.883,.017),28)
 lathe([(0,0,0),(0,.026,.026),(.007,.026,.026),(.008,0,0)],black,(0,.909,.017),16)
 tube([(0,.876,-.145),(0,.992,-.145),(0,1.035,-.137),(0,1.067,-.107),(0,1.073,-.047),(0,1.056,-.010)],.018,steel)
 cube((0,1.438,-.218),(.723,.554,.044),edge,.025)
 cube((0,1.438,-.190),(.674,.504,.011),mirror,.016)
 cube((0,1.737,-.205),(.714,.025,.039),steel,.008)
 cube((0,1.723,-.203),(.664,.011,.036),light,.004)
 cube((.335,.902,.074),(.105,.014,.078),black,.009)
 cube((.335,.925,.074),(.081,.036,.059),soap,.011)
def wc(w,d):
 # Bowl open to the front of the room, cistern against authored wall.
 lathe([(0,0,0),(.005,.151,.131),(.032,.169,.145),(.149,.160,.130),(.220,.164,.135),(.272,.216,.233),(.348,.249,.280),(.395,.252,.272),(.411,.247,.268),(.407,.213,.232),(.380,.202,.225),(.322,.183,.194),(.284,.119,.122),(.277,.067,.088),(.263,0,0)],porcelain,(0,.0,.076),28)
 lathe([(0,.209,.222),(.003,.252,.267),(.020,.255,.267),(.030,.244,.254),(.033,.206,.223),(.018,.194,.211),(0,.209,.222)],black,(0,.410,.081),24)
 cube((0,.614,-.251),(.498,.421,.248),porcelain,.047)
 cube((0,.827,-.257),(.502,.036,.244),porcelain,.017)
 cube((.11,.848,-.267),(.116,.016,.047),steel,.008)
 cube((.09,.850,-.263),(.004,.012,.036),black,.001)
 for s in [-1,1]:cube((s*.144,.419,-.144),(.067,.041,.046),steel,.013)
def wardrobe(w,d):
 # Full-length floor-to-wall frame, alternating work and civilian clothes.
 swap=d>w
 W=d if swap else w;D=w if swap else d
 def c(x,y,z,w,h,d,m,r=.012):
  if swap:return cube((z,y,-x),(d,h,w),m,r)
  return cube((x,y,z),(w,h,d),m,r)
 def orient(points,r,m):
  return tube([(z,y,-x) if swap else (x,y,z) for x,y,z in points],r,m)
 c(0,1.182,-D/2+.033,W-.016,2.117,.067,edge)
 for side in [-1,1]:
  c(side*(W/2-.031),1.173,0,.050,2.12,D-.028,wood)
  c(side*(W/2-.036),.105,D*.30,.055,.168,.061,black)
 for y in [.191,.737,1.801,2.197]:
  c(0,y,0,W-.081,.057,D-.052,wood,.016)
  c(0,y+.014,D*.481,W-.12,.022,.018,steel,.005)
 orient([(-W*.451,1.658,-.004),(W*.451,1.658,-.004)],.017,steel)
 for i in range(5 if swap else 2):
  x=(i-(2 if swap else .5))*W*(.151 if swap else .34)
  orient([(x,1.665,-.003),(x,1.610,.017),(x-.104,1.566,.013),(x+.104,1.566,.013),(x,1.61,.017)],.008,steel)
  # Folded hanging jacket with a tapered waist and turned sleeves.
  Z=.029;M=cloth if i%2 else soft
  points=[(x-.106,1.545,Z-.053),(x+.106,1.545,Z-.053),(x+.085,1.229,Z-.063),(x-.087,1.229,Z-.063),
          (x-.101,1.557,Z+.050),(x+.103,1.554,Z+.054),(x+.095,1.227,Z+.076),(x-.100,1.229,Z+.066)]
  if swap:points=[(z,y,-x) for x,y,z in points]
  mesh(points,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)],M)
  for s in [-1,1]:orient([(x+s*.094,1.534,.039),(x+s*.111,1.451,.045),(x+s*.102,1.269,.051)],.020,M)
  # Turned collar, zipper pull and textile seams make each piece read as clothing.
  for s in [-1,1]:
   orient([(x+s*.053,1.554,.086),(x+s*.063,1.528,.093),(x+s*.031,1.498,.091),(x,1.501,.088)],.0046,white if i%2 else edge)
  orient([(x,1.498,.087),(x+.003,1.376,.093),(x,1.250,.107)],.0032,bind)
 for i in range(3 if swap else 2):
  x=(i-(1 if swap else .5))*.235
  c(x,.240,.008,.184,.078,.252,black,.026)
  c(x,.781,.013,.201,.027,.257,white,.010)
  c(x,.806,.006,.178,.031,.236,cloth,.011)
 c(0,2.171,D*.423,W-.148,.014,.026,light,.004)

def uv(o,m):
 data=o.data
 tex=data.uv_layers.new(name='Metres AEGIS');data.uv_layers.active=tex
 period={'Walnut':1.26,'DarkWalnut':1.26,'Blanket':.48,'Mattress':.55,'Linen':.57,'Steel':.43,'Graphite':.55}.get(m,.78)
 for p in data.polygons:
  axis=max(range(3),key=lambda d:abs(p.normal[d]))
  for k in p.loop_indices:
   x,y,z=data.vertices[data.loops[k].vertex_index].co
   a,b=(-y,z) if axis==0 else (x,z) if axis==1 else (x,-y)
   s=.64 if m in ('Walnut','DarkWalnut') else period
   tex.data[k].uv=(a/period,b/s)
def finish(name,fn,w,d):
 items.clear()
 fn(w,d)
 root=bpy.data.objects.new(name,None);scene.collection.objects.link(root)
 for key,parts in items.items():
  bpy.ops.object.select_all(action='DESELECT')
  for o in parts:o.select_set(True)
  bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join()
  o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
  # Weld radial pole duplicates; dissolve coplanar caps before authoring UVs.
  me=o.data;bm=bmesh.new();bm.from_mesh(me)
  bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00008)
  bm.to_mesh(me);bm.free();me.update()
  mod(o,'Plans mécaniques fusionnés','DECIMATE',decimate_type='DISSOLVE',angle_limit=.045)
  o.name=name+'_'+key;o.parent=root
  uv(o,key)
 return root

if __name__=='__main__':
 kinds=[('bed',bed,1.65,2.14),('night',night,.44,.49),('shower',shower,.98,1.28),('vanity',vanity,1.03,.47),('wc',wc,.64,.84),
        ('wardrobe-long',wardrobe,.59,1.88),('wardrobe-short',wardrobe,.80,.42)]
 for params in kinds:finish(*params)
 file=out/'suites.glb'
 bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 raw=file.read_bytes()
 file.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
 file.unlink()
 print('SUITES_BYTES',len(raw))
