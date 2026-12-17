"""Pink Wars / Niveau 06: immutable scenery, (x,z)=(28,4), half-extents (4,3), h=1.4.
Build: blender -b -t 2 -P m06_slag_basin.py -- source.blend standard.glb compact.glb
The alpha-facing hard-surface geometry is grouped by the game's existing material keys.
"""
import bpy
import math
import random
import sys
from pathlib import Path
from mathutils import Vector

CX,CZ = 28.0,4.0
LIMITS=(24.0,0.0,1.0,32.0,1.4,7.0)
rng=random.Random(606014)
MATERIALS={
 'steel':((.31,.33,.36),.76,.41),
 'plate':((.19,.20,.215),.68,.52),
 'oxidised':((.155,.10,.079),.58,.72),
 'dark':((.055,.052,.050),.39,.73),
 'refractory':((.32,.236,.195),.05,.87),
 'soot':((.076,.060,.053),.20,.76),
 'concrete':((.225,.222,.217),.05,.93),
 'molten':((1.0,.22,.025),.02,.37),
 'moltenHot':((1.0,.52,.1),.01,.36),
}

def scene_reset():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 for name,(color,metal,rough) in MATERIALS.items():
  mat=bpy.data.materials.new(name)
  mat.diffuse_color=(*color,1)
  mat.use_nodes=True
  bsdf=mat.node_tree.nodes.get('Principled BSDF')
  bsdf.inputs['Base Color'].default_value=(*color,1)
  bsdf.inputs['Metallic'].default_value=metal
  bsdf.inputs['Roughness'].default_value=rough
  if name.startswith('molten'):
   bsdf.inputs['Emission Color'].default_value=(*color,1)
   bsdf.inputs['Emission Strength'].default_value=2.3 if name=='moltenHot' else 1.12
 for name in ('01 · Socle et châssis','02 · Cuve et brique réfractaire','03 · Benne à laitier et points chauds','04 · Paliers et verrouillage'):
  coll=bpy.data.collections.new(name)
  bpy.context.scene.collection.children.link(coll)

def W(x,y,z):
 return (CX+x,-CZ-z,y)

def mesh(name,mat,formula,faces,section=1,bevel=0,detail=False,compact_mat=None):
 data=bpy.data.meshes.new(name)
 data.from_pydata([W(*v) for v in formula],[],faces);data.update()
 ob=bpy.data.objects.new(name,data)
 bpy.context.scene.collection.children[section].objects.link(ob)
 ob.data.materials.append(bpy.data.materials[mat])
 ob['detail']=detail
 if compact_mat: ob['compact_mat']=compact_mat
 if bevel:
  mod=ob.modifiers.new('Bords mécaniques adoucis','BEVEL')
  mod.width=bevel;mod.segments=1;mod.affect='EDGES'
  if min(ob.dimensions)<.16:mod.angle_limit=.4
  normals=ob.modifiers.new('Normales de surface pondérées','WEIGHTED_NORMAL')
  normals.keep_sharp=True
 return ob

def box(name,mat,x,y,z,sx,sy,sz,section=1,bevel=.014,detail=False):
 vv=[(x+i*sx/2,y+j*sy/2,z+k*sz/2) for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 return mesh(name,mat,vv,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],section,bevel,detail)

def pin(name,mat,a,b,width=0.07,n=12,section=3,detail=False):
 A,B=Vector(a),Vector(b)
 axis=(B-A).normalized();u=axis.cross(Vector((0,1,0)))
 if u.length<.05:u=axis.cross(Vector((1,0,0)))
 u.normalize(); v=axis.cross(u)
 verts=[list(C+width*(u*math.cos(2*math.pi*i/n)+v*math.sin(2*math.pi*i/n))) for C in (A,B) for i in range(n)]
 faces=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 return mesh(name,mat,verts,faces+[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))],section,0,detail)

def rect(x,z,chamfer,y):
 c=chamfer
 return [(-x+c,y,-z),(x-c,y,-z),(x,y,-z+c),(x,y,z-c),(x-c,y,z),(-x+c,y,z),(-x,y,z-c),(-x,y,-z+c)]

def band(name,mat,profiles,reverse=False,section=1):
 verts=[v for p in profiles for v in rect(*p)]
 faces=[]
 for row in range(len(profiles)-1):
  a=row*8;b=(row+1)*8
  for i in range(8):
   j=(i+1)%8
   f=(a+i,b+i,b+j,a+j)
   faces.append(f[::-1] if reverse else f)
 return mesh(name,mat,verts,faces,section)

def flat(name,mat,coords,y,section=2):
 # In XZ clockwise order as seen from below.
 v=[(x,y,z) for x,z in coords]
 normal=sum(x*w-u*z for (x,z),(u,w) in zip(coords,coords[1:]+coords[:1]))
 return mesh(name,mat,v,[tuple(range(len(v)-1,-1,-1)) if normal>0 else tuple(range(len(v)))],section)

def assembly():
 # Concrete pads, skids and cross-members make the high end bearings readable.
 for side in (-1,1):
  for xx in (-2.72,2.72):
   box('Dalle d’appui fissurée, côté %s'%side,'concrete',xx,.045,side*1.57,.96,.09,.86,0,.033)
  box('Ski en profilé ancré','steel',0,.161,side*1.57,6.36,.213,.46,0,.041)
  box('Aile intérieure du châssis','plate',0,.280,side*1.53,6.10,.072,.63,0,.017)
  for xx in (-2.72,2.72):
   box('Platine vissée au socle','oxidised',xx,.252,side*1.57,.83,.08,.56,0,.028)
   for zz in (-.222,.222):
    pin('Goujon de fondation','steel',(xx,.247,side*1.57+zz),(xx,.322,side*1.57+zz),.068,6,0)
    pin('Rondelle du goujon','dark',(xx,.303,side*1.57+zz),(xx,.327,side*1.57+zz),.08,8,0,True)
 for xx in (-2.85,0,2.85):
  box('Entretoise tubulaire de fosse','oxidised',xx,.207,0,.347,.236,3.54,0,.036)
 # Tapered hull, wear shoulder and refractory bed; the mouth stays open.
 band('Robe extérieure à facettes','oxidised',[(2.845,1.640,.30,.275),(2.905,1.750,.32,.38),(3.232,2.141,.38,1.13),(3.276,2.193,.39,1.247)])
 band('Frette inférieure soudée','plate',[(2.864,1.699,.30,.349),(2.938,1.789,.33,.436),(2.966,1.828,.33,.467)])
 band('Ceinture laminée supérieure','steel',[(3.216,2.131,.38,1.086),(3.315,2.228,.42,1.118),(3.345,2.250,.43,1.246),(3.325,2.235,.41,1.317),(3.080,1.974,.35,1.317),(3.047,1.943,.34,1.247)])
 band('Revêtement intérieur réfractaire','refractory',[(2.540,1.437,.31,.491),(2.800,1.725,.36,.929),(3.050,1.944,.35,1.274)],True)
 floor=rect(2.58,1.49,.33,.531)
 flat('Fond de cuve pris dans le réfractaire','soot',[(x,z) for x,_,z in floor],.547,1)
 # Offset courses around actual tapered lining. Each brick makes a real reveal.
 for row,yy in enumerate((.765,1.040,1.206)):
  width=2.61+(yy-.49)*.63
  depth=1.49+(yy-.49)*.556
  for side in (-1,1):
   for j in range(10):
    xx=(j-4.5)*.49+(row%2-.5)*.12
    box('Brique réfractaire longue','refractory',xx,yy,side*(depth-.081),.464,.161 if row<2 else .104,.164,1,.018,row==1 and j%2==1)
   for j in range(5):
    zz=(j-2)*.49+(row%2-.5)*.13
    box('Brique réfractaire courte','refractory',side*(width-.054),yy,zz,.161,.161 if row<2 else .104,.454,1,.018,row==1 and j%2==1)
 # Stiffening straps stay attached at both slopes of the bucket.
 for side in (-1,1):
  for i,xx in enumerate((-2.52,-1.69,-.85,0,.85,1.69,2.52)):
   box('Plat de reprise en tête','plate',xx,1.092,side*2.151,.248,.22,.138,1,.024)
   pin('Raidisseur triangulé de robe','plate',(xx,.377,side*1.791),(xx,1.120,side*2.128),.101,4,1)
   if i in (0,3,6):
    pin('Goujon supérieur de robe','steel',(xx,1.072,side*2.186),(xx,1.072,side*2.242),.060,6,1,True)
  box('Plaque de protection au pied','steel',0,.497,side*1.905,5.25,.134,.12,1,.021)
 # Axles, positive lock engagement and bolted gussets at the two ends.
 for side in (-1,1):
  xx=side*3.48
  box('Patin du palier d’axe','steel',xx,.103,0,.742,.206,1.294,3,.046)
  box('Montant du berceau de bascule','oxidised',xx,.469,0,.499,.680,.944,3,.076)
  for zz in (-.466,.466):
   pin('Tirant de palier','plate',(xx,.171,zz),(xx,.677,zz*.55),.090,4,3)
   box('Sabot du palier','plate',xx,.171,zz,.558,.134,.246,3,.019)
   for x2 in (-.185,.185):
    pin('Fixation de sabot','steel',(xx+x2,.216,zz),(xx+x2,.282,zz),.052,6,3,True)
  pin('Axe de bascule fretté','steel',(side*3.102,.865,0),(side*3.904,.865,0),.226,16)
  pin('Carter circulaire du palier','oxidised',(side*3.435,.865,0),(side*3.775,.865,0),.351,16)
  pin('Couvercle de maintien','plate',(side*3.769,.865,0),(side*3.867,.865,0),.277,12)
  pin('Palier fendu et bague d’axe','dark',(side*3.866,.865,0),(side*3.900,.865,0),.156,14)
  pin('Rondelle de retenue axiale','steel',(side*3.889,.865,0),(side*3.941,.865,0),.101,10)
  for j in range(6):
   t=2*math.pi*j/6
   yy=.865+.217*math.sin(t);zz=.217*math.cos(t)
   pin('Boulon du couvercle de palier','steel',(side*3.852,yy,zz),(side*3.902,yy,zz),.029,6,3,True)
  for zz in (-.86,.86):
   box('Crochet de maintien au repos','dark',side*2.998,.816,zz,.377,.277,.314,3,.038)
   pin('Goupille d’arrêt captive','steel',(side*2.741,.847,zz),(side*3.270,.847,zz),.065,8)
   pin('Anse du doigt d’arrêt','plate',(side*3.176,.817,zz),(side*3.315,.979,zz+.12),.046,8)
 # Service floor apron: a six-tooth grip panel with a bolted return, below rim height.
 for side in (-1,1):
  z=side*2.537
  for xx in (-.90,.90):
   pin('Console de plate-forme de service','plate',(xx,.087,side*1.841),(xx,.295,side*2.783),.086,4,0)
  box('Caillebotis monté sur consoles','steel',0,.319,z,2.134,.129,.791,0,.043)
  box('Bandeau replié du marchepied','oxidised',0,.263,side*2.866,2.135,.143,.098,0,.013)
  for j in range(10):
   box('Interstice antidérapant du marchepied','dark',-.884+j*.197,.389,z,.079,.014,.488,0,.004,j%2==1)
 # Clinker mesh is deliberately dark and interrupted. Only a few narrow seams are luminous.
 ground_x=(-2.50,-1.53,-.51,.44,1.49,2.50)
 ground_z=(-1.43,-.72,.05,.79,1.43)
 points=[]
 for j,z in enumerate(ground_z):
  points.append([(x+(rng.uniform(-.17,.17) if 0<i<len(ground_x)-1 else 0),z+(rng.uniform(-.13,.13) if 0<j<len(ground_z)-1 else 0)) for i,x in enumerate(ground_x)])
 for j in range(len(ground_z)-1):
  for i in range(len(ground_x)-1):
   corners=[points[j][i],points[j][i+1],points[j+1][i+1],points[j+1][i]]
   ox=sum(v[0] for v in corners)/4;oz=sum(v[1] for v in corners)/4
   size=rng.uniform(.901,.940)
   vv=[(ox+(x-ox)*size,.600+rng.uniform(-.022,.028),oz+(z-oz)*size) for x,z in corners]
   rim=[(x,.548,z) for x,y,z in vv]
   cap=[(ox,.626+rng.uniform(-.027,.049),oz)]
   faces=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(1,0,8),(2,1,8),(3,2,8),(0,3,8)]
   mesh('Îlot de laitier refroidi','soot' if (i+j)%3 else 'dark',vv+rim+cap,faces,2,0)
   if (i,j) in ((0,1),(1,2),(2,1),(3,2),(4,1),(3,0)):
    # Fissures under the crust. Scale and break the brighter insert so it does not outline the pile.
    x,z=points[j][i+1];x2,z2=points[j+1][i+1]
    aa,bb=.15,.8;t=rng.uniform(.32,.68)
    patch=[(x-.047+(x2-x)*aa,z+(z2-z)*aa),(x+.052+(x2-x)*aa,z+(z2-z)*aa),(x+.055+(x2-x)*t,z+(z2-z)*t),(x+.038+(x2-x)*bb,z+(z2-z)*bb),(x-.058+(x2-x)*bb,z+(z2-z)*bb),(x-.04+(x2-x)*t,z+(z2-z)*t)]
    flat('Cicatrice chaude visible sous le laitier','molten',patch,.551)
    if (i,j) in ((1,2),(3,2)):
     flat('Éclat chaud sous la croûte','moltenHot',[(x-.012+(x2-x)*.44,z+(z2-z)*.44),(x+.025+(x2-x)*.47,z+(z2-z)*.47),(x+.009+(x2-x)*.59,z+(z2-z)*.59),(x-.008+(x2-x)*.56,z+(z2-z)*.56)],.552)
 for j in range(26):
  x=rng.uniform(-2.51,2.51);z=rng.uniform(-1.39,1.39)
  s=rng.uniform(.065,.189);d=s*rng.uniform(.57,1.14);y=rng.uniform(.625,.664)
  v=[(x-s,y,z-d*.57),(x+s*.74,y,z-d),(x+s,y,z+d*.68),(x-s*.64,y,z+d),(x+s*.27,y+s*.64,z-d*.28)]
  mesh('Scorie granuleuse détachée','refractory' if j%7==0 else 'soot',v,[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(2,1,0,3)],2,0,j>13)

def pack(path,compact):
 bins={}
 for ob in list(bpy.data.objects):
  if ob.type!='MESH': continue
  if compact and ob.get('detail'):
   bpy.data.objects.remove(ob,do_unlink=True);continue
  mat=ob.data.materials[0].name
  if compact:
   # Farther detail profile retains anchors, critical faceting and both warm/cool materials.
   for mod in list(ob.modifiers):
    if min(ob.dimensions)<.28 and mod.type in ('BEVEL','WEIGHTED_NORMAL'): ob.modifiers.remove(mod)
  bins.setdefault((mat,'detail' if ob.get('detail') else 'solid'),[]).append(ob)
 for (mat,variant),items in sorted(bins.items()):
  bpy.ops.object.select_all(action='DESELECT')
  for o in items:o.select_set(True)
  bpy.context.view_layer.objects.active=items[0]
  bpy.ops.object.convert(target='MESH')
  if len(items)>1:bpy.ops.object.join()
  bpy.context.object.name=f'SlagBasin0_{variant}_{mat}'
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_apply=True,export_yup=True)

if __name__=='__main__':
 args=sys.argv[sys.argv.index('--')+1:]
 scene_reset()
 assembly()
 bpy.ops.wm.save_as_mainfile(filepath=str(Path(args[0]).resolve()),compress=True)
 pack(Path(args[1]).resolve(),False)
 if len(args)>2:
  bpy.ops.wm.open_mainfile(filepath=str(Path(args[0]).resolve()))
  pack(Path(args[2]).resolve(),True)
