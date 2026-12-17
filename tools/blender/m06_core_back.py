"""Vesper-Nord core: readable rear facade outside the movement clamp."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'coreGlass':(.26,.39,.45),'slab':(.31,.31,.31),'walkSlab':(.24,.26,.27),'antiSkid':(.23,.27,.30),'kimDeck':(.25,.28,.31),'kimTread':(.28,.31,.34),'ledWhite':(.9,.91,.84),'ledMagenta':(.9,.12,.48),'concrete':(.2,.21,.23),'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'seal':(.105,.12,.12)}
mats={}
for k,c in colors.items():
 m=bpy.data.materials.new(k);m.diffuse_color=(*c,.30 if k=='coreGlass' else 1);mats[k]=m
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


# North-facing internal surfaces touch the existing hall boundaries but the
# vertical solids stay beyond the actual map movement clamp at z=-99.
inside=-99.48
depth=.29
for side in (-1,1):
 x=side*59.78
 box('Poteau de rive','oxidised',x,8,-99.70,.47,16.0,.62,.034)
 box('Sabot du poteau de rive','steel',x,.13,-99.71,.69,.26,.61,.038)
for j in range(12):
 l=-60+j*10
 x=l+5
 box('Soubassement de béton gris','concrete',x,1.43,-99.93,9.98,2.88,.89,.032)
 box('Arase métallique de soubassement','steel',x,2.89,-99.91,9.98,.12,.87,.024)
 box('Parement supérieur par travée','oxidised',x,13.90,-99.94,9.99,4.2,.72,.036)
 box('Lisse inférieure sur ancrages','plate',x,3.04,-99.63,9.99,.23,.27,.030)
 box('Panneau doublé de façade','plate' if j%5 in (0,3) else 'oxidised',x,7.35,-99.94,9.94,8.48,.78,.043)
 for h in (5.0,9.25,11.59,15.38):
  box('Joint de dilatation avec couvre-joint','steel',x,h,-99.515,9.86,.073,.06,.008)
 for xx in (l+2.8,l+6.6):
  box('Pièce verticale rapportée','dark',xx,7.44,-99.505,.040,8.06,.051,.003)
 if j in (1,4,7,10):
  box('Coffrage du renouvellement d’air','dark',x,8.5,-99.495,5.75,2.21,.19,.044)
  box('Cadre vissé de grille','steel',x,8.53,-99.398,5.65,2.14,.095,.026)
  box('Fond optiquement en retrait','dark',x,8.53,-99.339,5.40,1.92,.025,.014)
  for k in range(8):
   box('Lame acier du volet','oxidised',x,7.72+k*.231,-99.32,5.23,.118,.10,.011)
  for xx in (x-2.67,x+2.67):
   box('Montant de grille','steel',xx,8.53,-99.31,.084,1.94,.131,.011)
 elif j in (0,2,5,8,11):
  for xx in (x-1.6,x+1.6):
   box('Coffret de distribution','oxidised',xx,3.91,-99.402,1.72,1.34,.32,.035)
   box('Trappe à joints','plate',xx,3.91,-99.219,1.57,1.17,.071,.025)
   box('Loquet serti','steel',xx+.51,3.94,-99.168,.16,.135,.091,.012)
   rod('Descente de gaine solidaire','dark',(xx,4.55,-99.396),(xx,7.38,-99.396),.054,6)
   rod('Raccord de conduit au rail','dark',(xx,7.38,-99.396),(xx+.56,7.87,-99.396),.054,6)
   box('Collier sur la descente','steel',xx,6.17,-99.393,.169,.103,.119,.012)
 for off in (-.11,.11):
  xx=l+.21+off if j in (0,11) else l+off
  for yy in (1.01,2.13,11.46,14.93):
   if j>0 or xx>-59.98:
    rod('FIX_Goujon du poteau','steel',(xx,yy,-99.38),(xx,yy,-99.297),.031,6)
 if j>0:
  box('Potelet de jonction riveté','steel',l,8.04,-99.60,.27,15.96,.47,.031)
  box('Contreplaque du potelet','oxidised',l,.17,-99.55,.49,.35,.39,.027)
 # Return structure spans the real daylight separation. No new roof over the fighting area.
 for zz in (-98.97,-97.98,-97.00,-96.11):
  box('Traverse du raccord haut','steel',x,15.67,zz,9.97,.168,.104,.018)
 for xx in (l+.31,x,l+9.69):
  box('Chemin de roulement du retour','oxidised',xx,15.72,-98.0,.154,.205,3.58,.018)
 for xx in (x-1.1,x+1.1):
  box('Gousset aligné au tablier','steel',xx,15.40,-99.30,.26,.34,.41,.026)
 if j in (2,3,6,9,10):
  box('Vitrage feuilleté du retour haut','coreGlass',x,15.94,-98.23,9.26,.024,2.30,0)
  for xx in (x-4.68,x+4.68):
   box('Cadre du vitrage haut','steel',xx,15.956,-98.23,.125,.095,2.34,.008)
 else:
  box('Casquette acier extérieure','plate',x,16.05,-99.70,9.95,.145,.69,.022)
# Four distinct cable-anchor and lighting runs keep the exit-facing side readable.
for x in (-30,0,30):
 box('Étrier du câble suspendu','steel',x,15.70,-94.5,.375,.235,1.23,.031)
 box('Sabot sous charpente existante','oxidised',x,15.93,-94.34,.64,.19,1.52,.019)
 for dx in (-.20,.20):
  rod('FIX_Goujon de charpente','steel',(x+dx,15.84,-94.42),(x+dx,16.01,-94.42),.037,6)
for x in (-49.5,-26.6,-7.2,12.4,32.8,53.35):
 box('Traverse de support du diffuseur','oxidised',x,4.65,-99.318,1.24,.15,.25,.019)
 box('Diffuseur abrité du mur','ledWhite',x,4.597,-99.210,1.03,.033,.125,.012)
 box('Gaine de sortie de diffuseur','dark',x,4.795,-99.47,.112,.24,.14,.012)
for o in bpy.data.objects:o['section']=0

before=set(bpy.data.objects)
# Directional guidance is in the treatment of the material, not a new sign or gate.
spans=(-59.62,-56.8,-53.70,-50.82,-47.18,-43.63,-40.38,-37.4)
for j,(lo,hi) in enumerate(zip(spans,spans[1:])):
 zs=(-70.42,-68.93,-66.83,-65.59) if j%2 else (-70.42,-69.15,-67.12,-65.59)
 for i,(l,r) in enumerate(zip(zs,zs[1:])):
  box('Dalle de passage vers le quai','walkSlab' if (i+j)%5==2 else 'slab',(lo+hi)/2,.008,(l+r)/2,hi-lo-.024,.031,r-l-.020,.008)
for z in (-70.36,-65.64):
 for x in (-57.3,-52.1,-46.4,-40.1):
  box('Repère discret de rive','servicePaint',x,.027,z,.58,.007,.067,.004)
for x in (-58.68,-38.57):
 box('Caniveau latéral bordant le passage','dark',x,.019,-70.67,1.15,.027,.29,.008)
 for j in range(7):
  box('Barreau affleurant du caniveau','steel',x-.466+j*.154,.035,-70.67,.094,.014,.252,.006)
for o in set(bpy.data.objects)-before:o['section']=1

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
  bpy.context.object.name=f'CoreBack{section}_{detail}_{mat}'
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
export_packed(args[1])
if len(args)>2:
 bpy.ops.wm.open_mainfile(filepath=args[0])
 mats={m.name:m for m in bpy.data.materials}
 export_packed(args[2],compact=True)
