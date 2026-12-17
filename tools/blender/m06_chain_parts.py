"""Assembly spare-parts racks: four warehouse modules aligned to real collider bounds."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'graphite':(.18,.20,.21),'rackLens':(.82,.86,.81)}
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
def route(cx,cz,side):
 def point(u,y,v):return cx+side*v,y,cz-side*u
 def B(n,m,u,y,v,w,h,d,b=.010):return box(n,m,*point(u,y,v),d,h,w,b)
 def R(n,m,a,b,r=.04,count=8,caps=True):return rod(n,m,point(*a),point(*b),r,count,caps)
 def thin(n,m,u1,u2,v1,v2,y):
  return make(n,m,[point(u1,y,v1),point(u1,y,v2),point(u2,y,v2),point(u2,y,v1)],[(0,1,2,3)])
 def ring(n,m,u,y,v1,v2,r1,r2,inner,N=12):
  verts=[point(u+r*cos(i*2*pi/N),y+r*sin(i*2*pi/N),v) for v,r in [(v1,r1),(v2,r2),(v1,inner),(v2,inner)] for i in range(N)]
  faces=[]
  for i in range(N):
   j=(i+1)%N
   faces.extend([(i,j,N+j,N+i),(2*N+i,3*N+i,3*N+j,2*N+j),(i,2*N+i,2*N+j,j),(N+i,N+j,3*N+j,3*N+i)])
  return make(n,m,verts,faces)
 return B,R,thin,ring

for i,(cx,cz,side) in enumerate([(48,34,1),(48,6,1),(88,42,-1),(88,14,-1)]):
 before=set(bpy.data.objects)
 B,R,F,C=route(cx,cz,side)
 # Chunky base plates, asymmetric punched posts and diagonal rear braces.
 for u in (-2.80,0,2.80):
  for v in (-.99,.99):
   B('Ancrage du rack','plate',u,.038,v,.233,.056,.278)
   B('Montant acier à semelle','oxidised',u,1.197,v,.101,2.314,.122,.009)
   for e in (-.076,.076):
    R('FIX_Boulon de pied','steel',(u+e,.059,v+.077),(u+e,.081,v+.077),.024,6)
   for y in (.22,.84,1.44,2.045):
    B('Bride de niveau','steel',u,y,v,.148,.098,.155)
 for u,v in [(-2.44,-.96),(.43,-.96)]:
  R('Diagonale arrière du châssis','oxidised',(u,.227,v),(u+1.93,2.10,v),.045,6)
 for u in (-2.57,-1.65,-.94,.76,1.63,2.56):
  B('Trousse de fixation du fond','dark',u,.70,-1.06,.139,.28,.044)
 # Shelved floor space rather than identical server drawers.
 for k,y in enumerate((.282,.943,1.628,2.261)):
  for u in (-1.401,1.401):
   B('Traverse de charge avant','plate',u,y-.036,.96,2.707,.128,.120)
   B('Traverse de charge arrière','plate',u,y-.036,-.96,2.707,.128,.120)
   B('Tablette antidérapante','grid',u,y-.008,0,2.682,.047,1.91,.006)
   if k<3:
    B('Butoir anti-chute','oxidised',u,y+.052,-1.02,2.685,.099,.063)
  for v in (-.78,.78):
   for u in (-2.24,2.24): B('Support de tablette','steel',u,y-.081,v,.167,.068,.333)
 # Color survives low quality; painted route tabs remain within original footprints.
 for u in (-2.75,2.75):
  B('Protection de pied dans la zone atelier','servicePaint',u,.147,1.119,.155,.235,.092)
  F('Repère local au sol', 'servicePaint',u-.112,u+.112,1.275,1.355,.019)
 # Sheltered work light attached beneath the top front crossbar.
 for u in (-1.38,1.38):
  B('Bâti du luminaire intégré','oxidised',u,2.185,1.034,1.476,.070,.145,.012)
  B('Diffuseur protégé sous tablette','rackLens',u,2.149,1.049,1.376,.019,.106,.007)
  for a in (-.545,.545):
   B('Bride du diffuseur','steel',u+a,2.136,1.049,.030,.025,.129,.004)
 # Bay code on a narrow steel-backed placard. Numeral bars are modeled, not a HUD label.
 B('Plaque de travée','dark',-.35,2.230,1.034,.39,.122,.015,.006)
 for j in range(i+1):
  B('Signe de l’allée','servicePaint',-.47+j*.074,2.229,1.046,.029,.064,.010,.003)
 for u in (-1.85,-.66,.68,1.88):
  # Cushioned sleds tie parts to shelves without floating volumes.
  for v in (-.42,.54):
   B('Patin de calage des équipements','dark',u,.321,v,.685,.055,.189)
 # Four genuinely different payloads using familiar industrial shapes.
 for k,u in enumerate((-2.08,-1.01,.70,1.86)):
  v=.16 if k%2 else .04
  if (k+i)%3==0:
   # Cast motor head: open flange and inset cap, housing and ribbed heat sink.
   C('Carter moteur à bride ouverte','steel',u,.628,v-.38,v+.39,.257,.244,.157)
   C('Manchon de portée','oxidised',u,.628,v+.30,v+.49,.269,.260,.170)
   B('Socle solidaire du carter','graphite',u,.426,v-.04,.46,.167,.722)
   for q in range(4):
    C('Ailette annulaire du carter','plate',u,.628,v-.31+q*.129,v-.263+q*.129,.284,.284,.205,10)
   R('Axe intérieur visible','dark',(u,.628,v-.34),(u,.628,v+.31),.076,10)
   for a in range(5):
    ang=a*2*pi/5
    R('FIX_Vis de flasque','steel',(u+.221*cos(ang),.628+.221*sin(ang),v+.45),(u+.221*cos(ang),.628+.221*sin(ang),v+.508),.020,6)
  elif (k+i)%3==1:
   # Traction inverter cartridges with a genuine protruding cooling comb.
   B('Module de puissance chanfreiné','graphite',u,.555,v,.774,.408,.772,.030)
   B('Couvercle rapporté du module','plate',u,.790,v,.781,.070,.733,.017)
   B('Cuvette du connecteur','dark',u,.581,v+.399,.482,.191,.051,.030)
   for j in range(6):
    B('Ailette du module','steel',u-.274+j*.107,.849,v,.055,.064,.59,.006)
   for q in (-.135,.121):
    R('Prise cerclée','steel',(u+q,.575,v+.409),(u+q,.575,v+.478),.053,10)
   B('Pince de retenue des modules','servicePaint',u+.318,.522,v+.422,.072,.296,.059)
  else:
   # Cable assemblies cradled between supports. Return on two visible cheeks.
   B('Berceau de bobine','oxidised',u,.381,v,.67,.133,.73)
   C('Joue ajourée','steel',u,.619,v-.392,v-.297,.269,.269,.084)
   C('Joue ajourée','steel',u,.619,v+.331,v+.424,.269,.269,.084)
   for q in range(5):
    C('Spire de câble bobiné','dark',u,.619,v-.246+q*.121,v-.137+q*.121,.213,.213,.124,12)
   R('Retenue de la bobine','servicePaint',(u-.26,.41,v+.42),(u+.26,.41,v+.42),.038,6)
 for k,u in enumerate((-2.12,-.88,.61,1.96)):
  y=.990
  if (i+k)%2:
   v=.335 if k%2 else -.13
   B('Fond de tiroir porte-connectiques','plate',u,y+.046,v,.855,.057,.96)
   for q in (-1,1):
    B('Rive de tiroir','oxidised',u+q*.413,y+.092,v,.049,.107,.98)
    B('Rive de tiroir','oxidised',u,y+.092,v+q*.46,.857,.107,.061)
   for q in (-.245,.23):
    R('Connecteur dans son logement','steel',(u+q,y+.108,v-.31),(u+q,y+.108,v+.31),.060,8)
   B('Poignée externe du tiroir','servicePaint',u,y+.10,v+.515,.24,.055,.063)
  else:
   v=.01 if i%2 else -.14
   B('Mallette de diagnostic','graphite',u,y+.166,v,1.105,.298,.88,.040)
   B('Joint de couvercle','dark',u,y+.282,v,1.114,.035,.89)
   B('Couvercle avec renfort','plate',u,y+.315,v,1.078,.054,.849,.023)
   for q in (-.361,.361):B('Loquet rapporté','steel',u+q,y+.283,v+.449,.087,.169,.054,.009)
   B('Poignée de transport','servicePaint',u,y+.201,v+.476,.35,.049,.074,.012)
 # Occupancy at top varies by bay; keep top trim under 2.4 m and leave sight lines open.
 for u in ((-1.42,.55) if i%2 else (-.72,1.54)):
  B('Cales de stockage haut','oxidised',u,1.702,0,1.260,.098,.824)
  for q in (-.2,.2):
   C('Capot d’articulation ouvert','plate',u+q,1.906,-.40,.41,.182,.210,.113,10)
   B('Entretoise de stockage','dark',u+q,1.759,0,.25,.085,.652)
 for j,(u,v) in enumerate(((-2.44,.68),(.48,.75))):
  pts=[(u,.962,v),(u+.08,.878,v+.145),(u+.14,.800,v+.239),(u+.24,.887,v+.303),(u+.32,.987,v+.268)]
  for a,b in zip(pts,pts[1:]):R('FIX_Boucle pendante rattachée','dark',a,b,.024,6)
 for obj in set(bpy.data.objects)-before: obj['rackIndex']=i
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.save_as_mainfile(filepath=args[0],compress=True)
# The .blend remains individually editable. Pack only the export by rack,
# shared material and removable micro-detail class so the engine can cull each
# rack independently, and phones can drop micro-fixings before batching.
def export_packed(path,compact=False):
 bins={}
 for obj in list(bpy.data.objects):
  if compact and obj.name.startswith('FIX_'):
   bpy.data.objects.remove(obj,do_unlink=True)
   continue
  mat=obj.data.materials[0].name
  if compact:
   # New bevel loops under 18 cm add little on tablet / phone. Keep the
   # silhouette of every major cast part and the shaped flare on all ports.
   if min(obj.dimensions)<.18:
    for m in list(obj.modifiers):
     if m.type in ('BEVEL','WEIGHTED_NORMAL'):obj.modifiers.remove(m)
   alias={'steel':'plate','grid':'plate','graphite':'dark'}
   if mat in alias:
    mat=alias[mat];obj.data.materials[0]=mats[mat]
  key=(obj['rackIndex'],'detail' if obj.name.startswith('FIX_') else 'solid',mat)
  bins.setdefault(key,[]).append(obj)
 for (rack,detail,mat), items in sorted(bins.items()):
  bpy.ops.object.select_all(action='DESELECT')
  for item in items:item.select_set(True)
  bpy.context.view_layer.objects.active=items[0]
  bpy.ops.object.convert(target='MESH')
  if len(items)>1:bpy.ops.object.join()
  bpy.context.object.name=f'Rack{rack}_{detail}_{mat}'
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
export_packed(args[1])
if len(args)>2:
 bpy.ops.wm.open_mainfile(filepath=args[0])
 mats={m.name:m for m in bpy.data.materials}
 export_packed(args[2],compact=True)
