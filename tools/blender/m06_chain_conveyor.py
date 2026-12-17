"""The fixed 60 m conveyor body of the Vesper-Nord foundry; original moving rail is separate."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'seal':(.105,.12,.12)}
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
def bezeldisc(n,m,x,y,z,length,r,N=8):
 # Stepped shoulders keep a visible bearing land without adding tiny bolts.
 ends=[(-1.0,.76),(-.91,1),(.91,1),(1.0,.76)]
 vs=[(x+u*length/2,y+r*t*cos(i*2*pi/N),z+r*t*sin(i*2*pi/N)) for u,t in ends for i in range(N)]
 fs=[]
 for k in range(3):
  for i in range(N):
   j=(i+1)%N;fs.append((k*N+i,k*N+j,(k+1)*N+j,(k+1)*N+i))
 fs.extend([(i for i in reversed(range(N))),(3*N+i for i in range(N))])
 return make(n,m,vs,[tuple(f) for f in fs])
def flat(n,m,x1,x2,z1,z2,y):
 return make(n,m,[(x1,y,z1),(x1,y,z2),(x2,y,z2),(x2,y,z1)],[(0,1,2,3)])
def label(n,m,x,y,z,sign):
 vs=[(x+sign*.002,y+i,z+j) for i,j in [(-.036,-.104),(.036,-.132),(.036,.104),(-.036,.138)]]
 return make(n,m,vs,[(0,1,2,3) if sign>0 else (3,2,1,0)])
for section,(a,b) in enumerate([(-7.96,12),(12,32),(32,51.96)]):
 before=set(bpy.data.objects)
 l=b-a;mid=(a+b)/2
 # Shadowed web on the original protective envelope; inspection hatches have
 # narrow seams but no false passage through a collider.
 box('Plateau inférieur de retour','seal',68,.194,mid,2.77,.120,l-.035,.008)
 box('Écran continu sous rouleaux','dark',68,.944,mid,2.83,.061,l-.048,.004)
 for s in (-1,1):
  x=68+s*1.445
  box('Poutre de rive en acier','oxidised',x,.907,mid,.101,.312,l-.034,.015)
  for y in (.774,1.046):
   box('Semelle du profil de rive','plate',x,y,mid,.225,.058,l-.038,.008)
  box('Bande de bas de châssis','oxidised',x,.230,mid,.136,.244,l-.046,.014)
  m=5 if section!=1 else 6
  for i in range(m):
   z=a+(i+.5)*l/m
   # Cassette front with separate flange, captive latches, seam and local panel ID.
   box('Dos de carter de retour','dark',x,.513,z,.086,.491,l/m-.044,.008)
   box('Panneau d’entretien chanfreiné','plate' if (i+section)%3 else 'oxidised',x+s*.050,.518,z,.058,.452,l/m-.132,.014)
   for e in (-1,1):
    zz=z+e*(l/m*.5-.230)
    box('Éclisse verticale de carter','steel',x+s*.092,.515,zz,.049,.368,.104,.007)
    for y in (.397,.625):
     rod('FIX_Goupille d’éclisse','steel',(x+s*.093,y,zz),(x+s*.127,y,zz),.024,6)
   if (i+section)%2==0:
    box('Poignée centrale d’inspection','steel',x+s*.101,.641,z,.063,.042,.298,.010)
    label('Repère discret de carter','servicePaint',x+s*.091,.401,z,s)
   else:
    # A recessed pick-up cover with protected transverse vent slots.
    box('Loge sombre d’aération','seal',x+s*.083,.521,z,.015,.202,1.24,.006)
    for j in range(6):
     box('Ailette de ventilation','oxidised',x+s*.096,.459+j*.024,z,.036,.012,1.118,.002)
  for k in range(5):
   z=a+.69+k*(l-1.38)/4
   box('Patin de descente','plate',x,.039,z,.383,.060,.415,.012)
   box('Pied portant du convoyeur','oxidised',x,.210,z,.170,.392,.218,.019)
   box('Renfort de pied','steel',x,.308,z,.268,.086,.226,.007)
   for q in (-.121,.121):
    rod('FIX_Ancre du pied','steel',(x+s*.108,.063,z+q),(x+s*.108,.089,z+q),.028,6)
  # Loom stays tucked against face; selection within the hull.
  cx=x+s*.112
  rod('Conduit solidaire hors passage','seal',(cx,.147,a+.31),(cx,.147,b-.31),.027,8)
  for j in range(7):
   z=a+(j+.50)*l/7
   box('Bride de gaine sous convoyeur','steel',cx,.155,z,.079,.084,.085,.007)

 # Change rollers rather than moving the existing chassis carriers or guide rails.
 za=max(a+.31,-6.83);zb=min(b-.32,50.83)
 for i in range(17):
  z=za+(zb-za)*i/16
  top=1.198
  r=.093 if i not in (0,16) else .111
  y=top-r
  bezeldisc('Rouleau à portée rectifiée','steel' if i%4!=3 else 'plate',68,y,z,2.54,r,10)
  for sign in (-1,1):
   box('Palier de rouleau sur lit','plate',68+sign*1.334,y-.025,z,.18,.157,.210,.018)
   rod('Bout d’axe du rouleau','oxidised',(68+sign*1.241,y,z),(68+sign*1.450,y,z),.045,8)
   rod('FIX_Graisseur du palier','steel',(68+sign*1.347,y+.044,z),(68+sign*1.347,y+.076,z),.022,6)
 # Two non-protruding cover cassettes on each segment joint, still under the
 # active carriage plane (the carriages continue to originate at y 1.20).
 for z in (a+.115,b-.115):
  box('Traverse de raccord de structure','plate',68,.829,z,3.28,.232,.180,.014)
  box('Lame supérieure de raccord','grid',68,1.161,z,2.70,.052,.163,.008)
  for x in (66.75,69.25):
   flat('Balisage aux raccords','servicePaint',x-.15,x+.15,z-.059,z+.059,1.191)
 for obj in set(bpy.data.objects)-before: obj['section']=section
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
   alias={'grid':'plate','seal':'dark'}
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
  bpy.context.object.name=f'Conveyor{section}_{detail}_{mat}'
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
export_packed(args[1])
if len(args)>2:
 bpy.ops.wm.open_mainfile(filepath=args[0])
 mats={m.name:m for m in bpy.data.materials}
 export_packed(args[2],compact=True)
