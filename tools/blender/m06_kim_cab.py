"""Vesper-Nord crane cabin, two grouped assemblies, original escape route free."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'kimGlass':(.26,.39,.45),'antiSkid':(.23,.27,.30),'kimDeck':(.25,.28,.31),'kimTread':(.28,.31,.34),'ledWhite':(.9,.91,.84),'concrete':(.2,.21,.23),'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'seal':(.105,.12,.12)}
mats={}
for k,c in colors.items():
 m=bpy.data.materials.new(k);m.diffuse_color=(*c,.30 if k=='varenneGlass' else 1);mats[k]=m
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


before=set(bpy.data.objects)
# Below the old roof envelope, mechanically attached to the upright frame.
for x in (56.13,63.87):
 for z in (-17.88,-15.31):
  box('Semelle du portique','steel',x,6.035,z,.26,.07,.23,.012)
  box('Tube de structure','oxidised',x,7.263,z,.15,2.44,.15,.020)
  box('Plat de renfort','plate',x,6.29,z,.20,.43,.19,.012)
  for dx in (-.08,.08):
   rod('FIX_Goujon du sabot','steel',(x+dx,6.06,z),(x+dx,6.087,z),.020,6)
 for z in (-17.57,-15.62):
  rod('Gousset de portique','steel',(x,8.48,z),(x,8.12,z+(.30 if z< -16 else -.30)),.055,4)
for z in (-17.91,-15.30):
 box('Longeron intégré au bandeau','steel',60,8.533,z,7.90,.145,.17,.022)
 box('Joint du bord de toit','seal',60,8.640,z,7.88,.023,.16,.004)
for x in (56.11,63.89):
 box('Capot acier replié','oxidised',x,8.558,-16.605,.16,.20,2.70,.022)
for i in range(9):
 x=56.19+(i+.5)*7.62/9
 box('Cassette métallique de plafond','plate' if i%4 else 'steel',x,8.595,-16.61,.829,.124,2.48,.016)
 box('Nervure du faux plafond','steel',x-.39,8.516,-16.61,.040,.048,2.48,.009)
for z in (-16.35,-17.29):
 box('Socle vissé du tube de service','oxidised',60,8.475,z,2.38,.070,.195,.012)
 box('Diffuseur en retrait','ledWhite',60,8.430,z,1.93,.035,.126,.012)
for x in (56.14,58.06,60.0,61.94,63.86):
 box('Montant du vitrage fixe','steel',x,7.49,-17.91,.068,1.90,.116,.012)
for x in (57.10,59.03,60.97,62.90):
 box('Allège acier et doublage','oxidised',x,6.254,-17.901,1.84,.438,.141,.029)
 box('Glace feuilletée véritable','kimGlass',x,7.488,-17.913,1.840,1.885,.022,0)
 box('Joint d’appui de baie','seal',x,6.524,-17.87,1.85,.055,.052,.006)
 box('Tablette basse d’encadrement','steel',x,6.484,-17.865,1.86,.078,.115,.012)
for x in (56.25,63.75):
 rod('Conduit vertical fixé','seal',(x,6.10,-17.76),(x,8.46,-17.76),.032,8)
 rod('Passage vers goulotte plafond','seal',(x,8.46,-17.76),(x,8.46,-17.30),.032,8)
 for y in (6.56,7.46,8.26):
  box('Bride plaquée sur montant','steel',x,y,-17.76,.085,.064,.091,.006)
rod('Goulotte haute fixée aux poutres','oxidised',(56.29,8.47,-17.30),(63.71,8.47,-17.30),.072,4)
for o in set(bpy.data.objects)-before:o['section']=0
before=set(bpy.data.objects)
# Rear desk uses the original footprint; existing mission trigger stays off the furniture.
for x in (58.59,61.41):
 box('Pied large à patin','steel',x,6.065,-17.48,.30,.13,.50,.021)
 box('Montant du pupitre','oxidised',x,6.483,-17.57,.20,.85,.25,.031)
 box('Renfort de fixation','plate',x,6.874,-17.49,.28,.13,.41,.018)
box('Traverse de la console','dark',60,6.63,-17.64,2.66,.19,.15,.024)
box('Tablette antireflet des commandes','plate',60,6.966,-17.47,3.35,.124,.57,.036)
box('Coffret de l’afficheur','dark',60,7.204,-17.66,1.37,.464,.161,.040)
box('Cadre encastré','steel',60,7.206,-17.572,1.31,.426,.035,.016)
box('Baie noire de l’afficheur','seal',60,7.208,-17.547,1.20,.353,.030,.010)
for x in (58.95,61.05):
 box('Bloc de commandes manuelles','oxidised',x,7.061,-17.46,.60,.075,.29,.020)
 for i in range(4):
  for j in range(2):
   box('Touche en relief','steel' if j==0 else 'dark',x-.178+i*.118,7.104,-17.515+j*.09,.088,.024,.059,.006)
 box('Poignée de pupitre','steel',x,7.094,-17.235,.32,.052,.074,.013)
 rod('Faisceau sous pupitre','seal',(x,6.82,-17.74),(x,6.37,-17.81),.038,6)
 rod('Retour de câble bridé','seal',(x,6.37,-17.81),(x,6.37,-17.885),.038,6)
for x in (59.62,59.87,60.12,60.37):
 box('Indication intégrée','ledWhite',x,7.022,-17.25,.092,.016,.024,.005)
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
  bpy.context.object.name=f'KimCab{section}_{detail}_{mat}'
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
export_packed(args[1])
if len(args)>2:
 bpy.ops.wm.open_mainfile(filepath=args[0])
 mats={m.name:m for m in bpy.data.materials}
 export_packed(args[2],compact=True)
