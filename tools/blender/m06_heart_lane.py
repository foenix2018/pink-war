"""Vesper-Nord core: first span, floor and grounded industrial casings."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'slab':(.31,.31,.31),'walkSlab':(.24,.26,.27),'antiSkid':(.23,.27,.30),'kimDeck':(.25,.28,.31),'kimTread':(.28,.31,.34),'ledWhite':(.9,.91,.84),'concrete':(.2,.21,.23),'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'seal':(.105,.12,.12)}
mats={}
for k,c in colors.items():
 m=bpy.data.materials.new(k);m.diffuse_color=(*c,.30 if k=='kimGlass' else 1);mats[k]=m
def W(x,y,z):return (x,-z,y)
def make(n,m,vs,fs,b=0):
 data=bpy.data.meshes.new(n);data.from_pydata([W(*v) for v in vs],[],fs);data.update()
 ob=bpy.data.objects.new(n,data);bpy.context.collection.objects.link(ob);ob.data.materials.append(mats[m])
 if b:
  mod=ob.modifiers.new('Chanfrein','BEVEL');mod.width=b;mod.segments=1
  mod=ob.modifiers.new('Normals','WEIGHTED_NORMAL');mod.keep_sharp=True
 return ob
def box(n,m,x,y,z,w,h,d,b=.012):
 a=w/2;e=h/2;c=d/2
 vs=[(x+i*a,y+j*e,z+k*c) for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 return make(n,m,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],b)
def rod(n,m,a,b,r=.04,count=8,caps=True):
 A,B=Vector(a),Vector(b); axis=(B-A).normalized()
 u=axis.cross(Vector((0,1,0)))
 if u.length<.05:u=axis.cross(Vector((1,0,0)))
 u.normalize();v=axis.cross(u)
 vs=[list(C+r*(u*cos(2*pi*k/count)+v*sin(2*pi*k/count))) for C in (A,B) for k in range(count)]
 fs=[(k,(k+1)%count,(k+1)%count+count,k+count) for k in range(count)]
 if caps:fs.extend([tuple(range(count-1,-1,-1)),tuple(range(count,count*2))])
 return make(n,m,vs,fs)


# Thin modular repairs on the existing concrete circulation spine.
for j,(lo,hi) in enumerate(zip((-42.60,-40.36,-37.72,-35.28,-32.84,-29.65,-27.14),(-40.36,-37.72,-35.28,-32.84,-29.65,-27.14,-23.59))):
 xs=(-8.8,-5.15,-1.47,2.60,6.17,8.8) if j%2 else (-8.8,-6.8,-3.04,.8,4.2,8.8)
 for i,(l,r) in enumerate(zip(xs,xs[1:])):
  box('Dalle de circulation à joint croisé','slab' if (j*7+i)%8 != 3 else 'walkSlab',(l+r)/2,.006,(lo+hi)/2,r-l-.022,.033,hi-lo-.024,.008)
for x in (-7.92,7.92):
 for z in (-41.36,-36.49,-31.25,-25.72):
  box('Couvercle de visite encastré','dark',x,.014,z,.59,.026,.87,.008)
  box('Plaque de visite acier','steel',x,.026,z,.544,.015,.813,.008)
  for off in (-.22,.22):
   box('Prise de levage fraisée','dark',x,.034,z+off,.277,.005,.038,.002)
   for xx in (-.20,.20):box('FIX_Vis fraisée','steel',x+xx,.035,z+off,.033,.004,.033,.002)
 for z in (-40.82,-34.09,-28.43,-24.29):
  box('Repère discret de rive','servicePaint',x+(.51 if x>0 else -.51),.027,z,.092,.008,.78,.004)
for z in (-42.573,-23.617):
 box('Joint de transition scellé','steel',0,.012,z,17.586,.023,.065,.007)
for o in bpy.data.objects:o['section']=0
# Three former casting moulds form equipment stops, not decorative cubes.
for i,(x,z) in enumerate(((0,-36),(-22,-40),(22,-44)),1):
 old=set(bpy.data.objects)
 box('Palette boulonnée','steel',x,.112,z,3.98,.224,2.37,.05)
 box('Châssis porteur','oxidised',x,.711,z,3.84,1.12,2.15,.082)
 box('Bandeau supérieur replié','steel',x,1.381,z,3.94,.18,2.31,.037)
 box('Dessus acier patiné','plate',x,1.488,z,3.76,.054,2.13,.027)
 for s in (-1,1):
  xx=x+s*1.79
  box('Montant du châssis','steel',xx,.708,z,.19,1.22,2.23,.032)
  for zp in (-.80,.80):
   box('Sabot ancré','steel',xx,.138,z+zp,.305,.123,.36,.018)
   rod('FIX_Goujon du sabot','dark',(xx,.198,z+zp),(xx,.224,z+zp),.039,6)
  zz=z+s*1.05
  box('Contreplaque nervurée','plate',x,.735,zz,3.47,.949,.108,.028)
  for xp in (-1.52,1.52):
   box('Bride de verrouillage','steel',x+xp,.74,zz+s*.06,.135,.65,.103,.015)
   for yp in (.48,1.01):
    rod('FIX_Vis de bride','dark',(x+xp,yp,zz+s*.10),(x+xp,yp,zz+s*.139),.027,6)
  if i==1:
   # Central collector: removable grilles, no additional collision cutout.
   for xp in (-.8,.8):
    box('Évidement apparent de grille','dark',x+xp,.760,zz+s*.060,1.29,.575,.051,.035)
    for k in range(6):
     box('Lame de grille horizontale','steel',x+xp,.568+k*.076,zz+s*.090,1.20,.034,.045,.009)
   box('Montant séparateur ventilé','oxidised',x,.760,zz+s*.067,.14,.56,.11,.015)
  elif i==2:
   # Left bank: removable folded panel and a short captive conduit.
   box('Trappe sertie','oxidised',x,.753,zz+s*.060,2.47,.66,.07,.045)
   for xp in (-.86,.86):
    rod('Poignée de maintenance','steel',(x+xp-.18,.83,zz+s*.080),(x+xp+.18,.83,zz+s*.080),.041,6)
   rod('Tubulure captive','steel',(x-.43,.49,zz+s*.063),(x+.43,.49,zz+s*.063),.041,7)
   for xp in (-.44,.44):box('Bloc de raccord','steel',x+xp,.49,zz+s*.063,.154,.125,.103,.013)
  else:
   # Right bank: recessed inspection ports and distinct rib pattern.
   for xp in (-.97,0,.97):
    box('Logement de cartouche','oxidised',x+xp,.76,zz+s*.059,.713,.70,.065,.029)
    box('Trappe à tirette','steel',x+xp,.76,zz+s*.084,.584,.57,.047,.021)
    box('Tirette encastrée','dark',x+xp,.86,zz+s*.107,.315,.065,.029,.010)
    for n in range(3):box('Ouïe basse','dark',x+xp,.68-n*.052,zz+s*.109,.354,.019,.016,.004)
 for xp in (-1.46,0,1.46):
  box('Raidisseur de couvercle','steel',x+xp,1.524,z,.095,.073,1.85,.013)
 for zz in (-.73,.73):
  box('Repère d’inspection','servicePaint',x,1.524,z+zz,1.14,.017,.106,.007)
 for o in set(bpy.data.objects)-old:o['section']=i

args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.save_as_mainfile(filepath=args[0],compress=True)
def export_packed(path,compact=False):
 bins={}
 for obj in list(bpy.data.objects):
  if compact and obj.name.startswith('FIX_'):
   bpy.data.objects.remove(obj,do_unlink=True)
   continue
  mat=obj.data.materials[0].name
  if compact:
   if min(obj.dimensions)<.16:
    for m in list(obj.modifiers):
     if m.type in ('BEVEL','WEIGHTED_NORMAL'):obj.modifiers.remove(m)
   alias={'seal':'dark','grid':'steel'}
   if mat in alias:
    mat=alias[mat];obj.data.materials[0]=mats[mat]
  key=(obj['section'],'detail' if obj.name.startswith('FIX_') else 'solid',mat)
  bins.setdefault(key,[]).append(obj)
 for (section,detail,mat), items in sorted(bins.items()):
  bpy.ops.object.select_all(action='DESELECT')
  for item in items:item.select_set(True)
  bpy.context.view_layer.objects.active=items[0]
  bpy.ops.object.convert(target='MESH')
  if len(items)>1:bpy.ops.object.join()
  bpy.context.object.name=f'HeartLane{section}_{detail}_{mat}'
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
export_packed(args[1])
if len(args)>2:
 bpy.ops.wm.open_mainfile(filepath=args[0])
 mats={m.name:m for m in bpy.data.materials}
 export_packed(args[2],compact=True)
