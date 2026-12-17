"""Vesper-Nord core entrance. Fixed cladding and flush pavement only."""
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


# Both prismatic pockets stop outside the original six-metre aperture.
for x in (6.70,13.30):
 sign=1 if x>10 else -1
 box('Jambage porteur acier','oxidised',x,2.52,-20,.59,5.04,.93,.025)
 box('Doublure de guidage','steel',x-sign*.19,2.53,-20,.14,5.01,.35,.017)
 for z in (-20.47,-19.53):
  box('Contreplaque vissée','plate',x,2.48,z,.43,4.52,.092,.012)
  for y in (.31,1.30,2.53,3.75,4.65):
   for xx in (x-.14,x+.14):rod('FIX_Vis de contreplaque','steel',(xx,y,z),(xx,y,z+(.062 if z>-20 else -.062)),.024,6)
 for z in (-20.62,-19.38):
  box('Sabot ancré dans la maçonnerie','steel',x, .10,z,.52,.20,.27,.018)
  for y in (1.19,3.36,4.38):
   box('Étrier du conduit','steel',x+sign*.23,y,z,.135,.12,.17,.011)
  rod('Gaine verticale bridée','dark',(x+sign*.23,.20,z),(x+sign*.23,4.81,z),.045)
 for z in (-20.62,-19.38):
  box('Boîtier électrique au jambage','oxidised',x+sign*.17,1.68,z,.26,.38,.15,.022)
  box('Presse-étoupe du coffret','steel',x+sign*.22,1.47,z,.11,.08,.08,.010)
box('Linteau caisson','oxidised',10,5.28,-20,7.17,.54,1.05,.034)
for z in (-20.49,-19.51):
 box('Bandeau arêtes biseautées','plate',10,5.31,z,6.52,.32,.115,.023)
 box('Nervure du capot','steel',10,5.49,z,6.67,.045,.15,.010)
 for x in (7.02,13.02):box('Appui du linteau','steel',x,5.095,z,.38,.16,.25,.013)
 for x in (7.82,12.18):
  zz=z+(.095 if z>-20 else -.095)
  box('Carcasse du diffuseur','dark',x,5.154,zz,1.34,.14,.21,.023)
  box('Tube blanc protégé','ledWhite',x,5.071,zz,1.17,.032,.12,.010)
  rod('Raccord de câble au luminaire','dark',(x,5.30,zz),(x,5.20,zz),.027,6)
 for x in (7.32,8.52,11.48,12.68):
  box('Raidisseur de capot','steel',x,5.31,z+(.078 if z>-20 else -.078),.05,.26,.06,.008)
for z in (-20.49,-19.51):
 box('Capot de visite du moteur','dark',10,5.30,z+(.086 if z>-20 else -.086),1.72,.24,.055,.014)
# Only thin pavement skins above the underlying world surface.
for j,(lo,hi) in enumerate(((-23.58,-22.75),(-22.75,-21.89),(-21.89,-21.08),(-18.91,-18.04),(-18.04,-17.10),(-17.10,-16.24))):
 xs=(6.75,8.18,10.48,13.25) if j%2 else (6.75,9.12,11.86,13.25)
 for i,(l,r) in enumerate(zip(xs,xs[1:])):
  box('Dalle grise à joint décalé','plate' if (i+j)%3 else 'concrete',(l+r)/2,.003,(lo+hi)/2,r-l-.023,.032,hi-lo-.024,.008)
for j in range(6):
 x=7+(j+.5)
 for z in (-20.79,-19.21):
  box('Cassette antidérapante de seuil','antiSkid',x,.006,z,.981,.037,.545,.008)
  for dx in (-.43,.43):box('FIX_Tête fraisée','steel',x+dx,.024,z,.031,.009,.031,.003)
for z in (-20.56,-19.44):
 box('Raccord affleurant de chaussée','steel',10,.005,z,6.14,.026,.13,.006)
for z in (-21.03,-18.97):
 box('Fond du caniveau','dark',10,.001,z,6.30,.025,.17,.004)
 for j in range(24):
  box('Barreau affleurant du drainage','steel',6.98+j*.263,.014,z,.18,.022,.132,.003)
for x in (6.83,13.17):
 for z in (-21.52,-18.55):
  box('Bande latérale usée','servicePaint',x,.020,z,.09,.007,.66,.003)
for o in bpy.data.objects:o['section']=0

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
  bpy.context.object.name=f'HeartEntry{section}_{detail}_{mat}'
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
export_packed(args[1])
if len(args)>2:
 bpy.ops.wm.open_mainfile(filepath=args[0])
 mats={m.name:m for m in bpy.data.materials}
 export_packed(args[2],compact=True)
