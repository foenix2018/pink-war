"""Vesper-Nord core: second span and industrial N-08 coordination shaft."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'slab':(.31,.31,.31),'walkSlab':(.24,.26,.27),'antiSkid':(.23,.27,.30),'kimDeck':(.25,.28,.31),'kimTread':(.28,.31,.34),'ledWhite':(.9,.91,.84),'ledMagenta':(.9,.12,.48),'concrete':(.2,.21,.23),'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'seal':(.105,.12,.12)}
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


# The old 17.6 m circulation strip terminates at the archive approach.
bounds=(-61.09,-57.93,-54.78,-51.56,-48.52,-45.48,-42.63)
for j,(lo,hi) in enumerate(zip(bounds,bounds[1:])):
 xs=(-8.8,-5.62,-2.16,1.57,5.25,8.8) if j%2 else (-8.8,-7.22,-3.85,-.37,3.54,8.8)
 for i,(l,r) in enumerate(zip(xs,xs[1:])):
  box('Dalle grise de service','slab' if (j*5+i)%8!=2 else 'walkSlab',(l+r)/2,.007,(lo+hi)/2,r-l-.026,.032,hi-lo-.024,.008)
for x in (-7.92,7.92):
 for z in (-59.58,-53.89,-47.64):
  box('Cadre de la trappe','dark',x,.014,z,.68,.026,1.05,.007)
  box('Trappe affleurante en métal','steel',x,.026,z,.615,.016,.983,.009)
  for dz in (-.26,0,.26):
   box('Rainure de prise antidérapante','dark',x,.035,z+dz,.42,.004,.046,.002)
 for z in (-60.21,-55.83,-50.21,-45.15):
  box('Repère de rive usé','servicePaint',x+(.51 if x>0 else -.51),.027,z,.091,.007,.70,.004)
box('Joint d’arrêt du béton','steel',0,.013,-61.088,17.55,.028,.065,.006)
for o in bpy.data.objects:o['section']=0
before=set(bpy.data.objects)

# Column is a shell with recessed service bays, not a reskinned solid rod.
cz=-70
def p(r,y,t):return (r*cos(t),y,cz+r*sin(t))
def annulus(n,m,ri,ro,bottom,top,a0=0,a1=2*pi,N=32):
 full=(a1-a0)>2*pi-.00001
 angles=[a0+(a1-a0)*j/N for j in range(N+(not full))]
 v=[p(r,y,t) for t in angles for r,y in ((ri,bottom),(ro,bottom),(ro,top),(ri,top))]
 fs=[]
 for i in range(N):
  a=i*4;b=(i+1)%len(angles)*4
  fs.extend([(a+h,b+h,b+(h+1)%4,a+(h+1)%4) for h in range(4)])
 if not full:fs.extend([(3,2,1,0),tuple(range(len(v)-4,len(v)))])
 return make(n,m,v,[tuple(reversed(f)) for f in fs])
def radial(n,m,r,y,t,w,h,depth,b=.015):
 c=Vector(p(r,y,t))
 u=Vector((cos(t),0,sin(t)));v=Vector((-sin(t),0,cos(t)));up=Vector((0,1,0))
 vs=[list(c+i*v*w/2+j*up*h/2+k*u*depth/2) for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 return make(n,m,vs,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],b)
annulus('Semelle d’ancrage octogonale','oxidised',.12,4.96,-.008,.20,N=16)
annulus('Socle de découplage','dark',2.93,4.54,.20,.71,N=24)
annulus('Joint souple et platine de tête','steel',3.08,4.65,.71,.83,N=24)
annulus('Barillet bas','oxidised',2.55,3.535,.82,2.95,N=32)
annulus('Couronne décalée de reprise','steel',2.72,3.69,2.91,3.12,N=32)
annulus('Premier collet','steel',2.62,3.45,3.62,3.77,N=32)
annulus('Collier intermédiaire','steel',2.46,3.33,7.41,7.57,N=32)
annulus('Collier au-dessus de l’émetteur','steel',2.38,3.22,10.43,10.61,N=32)
annulus('Capot acier supérieur','oxidised',1.45,3.04,12.41,13.43,N=32)
annulus('Couronne de service supérieure','steel',1.45,3.17,13.40,13.56,N=32)
annulus('Plaque de compression centrale','plate',.21,2.24,13.49,13.67,N=32)
# Independent shell panels leave the emitter visible in the correct bays.
for k in range(8):
 t=pi/8+k*pi/4
 a,b=t-.32,t+.32
 for lo,hi,r,label in [(3.12,3.61,3.40,'Traverse sous collier'),(3.77,7.39,3.22,'Cassette basse'),(7.58,8.28,3.17,'Allège baie émetteur'),(10.64,12.42,3.05,'Cassette haute')]:
  annulus(label,'plate' if k%4 else 'oxidised',r-.12,r,lo,hi,a,b,N=4)
 radial('Raidisseur vertical de travée','steel',3.35,7.58,t+.36,.17,9.20,.17,.020)
 radial('Capot extractible sur semelle','plate',3.60,1.60,t,.945,1.05,.235,.034)
 radial('Recul noir de la grille','dark',3.733,1.58,t,.72,.56,.091,.015)
 for j in range(5):radial('Aile de ventilation acier','steel',3.790,1.36+j*.099,t,.62,.042,.08,.008)
 radial('Témoin magenta encastré','ledMagenta',3.661,2.38,t,.66,.054,.071,.008)
 radial('Passe-câbles usiné','oxidised',4.31,.53,t,.48,.33,.31,.026)
 rod('Liaison gainée à la semelle','dark',p(4.32,.68,t),p(4.06,1.15,t),.105,8)
 rod('Liaison gainée retournée','dark',p(4.06,1.15,t),p(3.57,1.30,t),.105,8)
 for off in (-.065,.065):
  radial('Bride de la gaine','steel',4.13,.97,t+off,.114,.125,.11,.015)
  rod('FIX_Goujon circulaire','steel',p(4.76,.18,t+off),p(4.76,.235,t+off),.047,6)
 radial('Repère de maintenance','servicePaint',4.29,.841,t,.43,.018,.25,.006)
# Receivers physically intersect all eleven inherited cables' four known origins.
for x in (-1.4,1.4):
 for z in (-71.2,-68.8):
  box('Boîtier passe-faisceaux supérieur','steel',x,12.90,z,.78,1.01,.70,.07)
  box('Joint du boîtier','dark',x,13.339,z,.82,.077,.77,.012)
  for dx in (-.27,.27):rod('FIX_Boulon du passe-faisceaux','steel',(x+dx,13.376,z),(x+dx,13.408,z),.038,6)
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
  bpy.context.object.name=f'HeartCore{section}_{detail}_{mat}'
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
export_packed(args[1])
if len(args)>2:
 bpy.ops.wm.open_mainfile(filepath=args[0])
 mats={m.name:m for m in bpy.data.materials}
 export_packed(args[2],compact=True)
