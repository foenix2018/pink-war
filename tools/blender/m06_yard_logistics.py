"""Static M06 siding truck, sleeper stack and pallet cargo. Game coordinates in metres."""
import bpy, math, sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'cabPaint':(.09,.17,.22),'bodyPaint':(.19,.28,.31),'graphite':(.08,.09,.10),'steel':(.34,.36,.38),'black':(.03,.03,.03),'truckGlass':(.26,.44,.49),'aegisStripe':(.38,.12,.20),'ledWhite':(.85,.76,.56),'ledRed':(.45,.065,.037),'oxidised':(.19,.14,.10),'walkSlab':(.31,.31,.29),'truckTimber':(.25,.22,.17)}
mats={}
for k,c in colors.items():
 m=bpy.data.materials.new(k);m.diffuse_color=(*c, .35 if k=='truckGlass' else 1);mats[k]=m
origin=(-18,0,84)
def world(x,y,z):
 return (origin[0]+x,-origin[2]-z,origin[1]+y)
def finish(o,n,m,b=0):
 o.name=n;o.data.materials.append(mats[m])
 if b:
  v=o.modifiers.new('Arêtes rayonnées','BEVEL');v.width=b;v.segments=1
  v=o.modifiers.new('Normales pondérées','WEIGHTED_NORMAL');v.keep_sharp=True
 return o
def box(n,m,x,y,z,w,h,d,b=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=world(x,y,z))
 o=bpy.context.object;o.scale=(w,d,h)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(o,n,m,b)
def mesh(n,m,vs,fs,b=0):
 data=bpy.data.meshes.new(n);data.from_pydata([world(*v) for v in vs],[],fs);data.update()
 ob=bpy.data.objects.new(n,data);bpy.context.collection.objects.link(ob)
 bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 return finish(ob,n,m,b)
def extrude(n,m,x0,x1,outline,b):
 vs=[(x,y,z) for x in (x0,x1) for y,z in outline];l=len(outline)
 return mesh(n,m,vs,[tuple(range(l-1,-1,-1)),tuple(range(l,2*l)),*[(i,(i+1)%l,(i+1)%l+l,i+l) for i in range(l)]],b)
def cylinder(n,m,x,y,z,r,d):
 bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=d,location=world(x,y,z),rotation=(0,pi/2,0))
 return finish(bpy.context.object,n,m,.008)
def radial(n,m,s,z,profile):
 N=24;vs=[(s*x,.532+r*cos(2*pi*k/N),z+r*sin(2*pi*k/N)) for x,r in profile for k in range(N)]
 fs=[(j*N+k,j*N+(k+1)%N,((j+1)%len(profile))*N+(k+1)%N,((j+1)%len(profile))*N+k) for j in range(len(profile)) for k in range(N)]
 o=mesh(n,m,vs,fs)
 for p in o.data.polygons:p.use_smooth=True
 return o
# Cabine profilée : avant −Z, vitres réellement ouvertes, ailes autour des roues.
frame=[(.83,-3.46),(1.57,-3.46),(1.79,-3.31),(1.79,-1.34),(.83,-1.34),(.82,-1.63)]
extrude('Cabine / soubassement profilé','cabPaint',-1.23,1.23,frame,.055)
roof=[(2.56,-3.17),(2.80,-2.87),(2.85,-1.52),(2.72,-1.33),(2.54,-1.39)]
extrude('Cabine / pavillon','cabPaint',-1.23,1.23,roof,.055)
box('Cabine / cloison arrière','graphite',0,2.1,-1.44,2.39,1.12,.14)
mesh('Cabine / pare-brise en retrait','truckGlass',[(-1.10,1.81,-3.34),(1.10,1.81,-3.34),(1.10,2.63,-3.13),(-1.10,2.63,-3.13)],[(0,1,2,3)])
box('Cabine / tableau de bord','graphite',0,1.83,-3.08,2.10,.19,.32)
box('Calandre en retrait','graphite',0,1.31,-3.474,1.32,.42,.045)
for j in range(5):box('Ailette de calandre','steel',0,1.156+j*.073,-3.505,1.2,.018,.019,.003)
box('Pare-chocs avant profilé','graphite',0,.68,-3.43,2.65,.27,.25,.045)
box('Pare-chocs arrière','steel',0,.58,3.41,2.55,.18,.28,.035)
for s in (-1,1):
 x=1.228*s
 g=[(x,1.83,-3.24),(x,2.58,-3.05),(x,2.58,-1.64),(x,1.83,-1.64)]
 mesh('Vitre latérale basculée','truckGlass',g,[(0,1,2,3)])
 extrude('Montant A','cabPaint',x-.065,x+.065,[(1.76,-3.40),(2.65,-3.22),(2.68,-3.09),(1.76,-3.23)],.017)
 box('Montant B','cabPaint',x,2.20,-1.60,.14,.91,.16)
 box('Siège dans cabine','graphite',s*.62,1.99,-1.88,.53,.74,.24,.055)
 box('Poignée de cabine','steel',s*1.25,1.59,-1.83,.043,.049,.26,.009)
 box('Rétroviseur / support','steel',s*1.26,2.27,-2.88,.18,.05,.06)
 box('Rétroviseur / coque','graphite',s*1.34,2.29,-2.86,.11,.34,.115)
 box('Marchepied antidérapant','steel',s*1.24,.63,-1.58,.22,.085,.55)
 box('Phare dans son bloc','ledWhite',s*1.01,1.14,-3.49,.28,.105,.04)
 box('Feu position arrière','ledRed',s*1.09,.79,3.51,.19,.11,.034)
 box('Longeron porteur','graphite',s*.53,.69,.01,.17,.27,6.35)
 box('Cuve latérale arrimée','steel',s*.87,.64,-.77,.51,.49,.8,.07)
 for zz in [-2.26,1.42,2.56]:
  radial('Pneu / épaules et bande de roulement','black',s,zz,[(.86,.33),(.86,.43),(.91,.495),(.99,.52),(1.25,.52),(1.32,.48),(1.35,.405),(1.35,.30)])
  cylinder('Jante emboutie','steel',s*1.303,.532,zz,.29,.082)
  cylinder('Moyeu rentrant','graphite',s*1.364,.532,zz,.132,.061)
  for a in range(5):
   cylinder('Boulon de roue','steel',s*1.374,.532+.201*cos(a*2*pi/5),zz+.201*sin(a*2*pi/5),.022,.03)
  shell=[]
  for r in (.591,.635):
   shell.extend((s*xx,.532+r*sin(a*pi/12),zz+r*cos(a*pi/12)) for a in range(13) for xx in (1.01,1.335))
  fs=[]
  for j in range(12):
   k=2*j;fs.extend([(k,k+1,k+3,k+2),(26+k,26+k+2,26+k+3,26+k+1),(k,k+2,28+k,26+k),(k+1,27+k,29+k,k+3)])
  fs.extend([(0,26,27,1),(24,25,51,50)])
  mesh('Aile métallique dégagée du pneu','graphite',shell,fs)
# Caisse indépendante en panneaux, portes et ferrures non émissives.
box('Caisse / enveloppe','bodyPaint',0,1.897,1.04,2.49,2.09,4.52,.045)
box('Caisse / panneau supérieur','steel',0,2.966,1.05,2.53,.047,4.53,.013)
for s in (-1,1):
 box('Bande AEGIS peinte et patinée','aegisStripe',s*1.254,2.02,1.04,.022,.126,4.39,.003)
 for yy in (1.04,2.84):box('Rail de caisse','steel',s*1.259,yy,1.04,.063,.078,4.49,.012)
 for zz in [-.88,.015,.9,1.78,2.66,3.22]:
  box('Joint rapporté de panneau','graphite',s*1.263,1.96,zz,.024,1.74,.015,.001)
 box('Porte arrière emboutie','bodyPaint',s*.614,1.935,3.329,1.185,1.96,.123,.032)
 box('Tringle de verrouillage','steel',s*.49,1.94,3.418,.038,1.74,.036,.007)
 for yy in (1.15,2.11,2.72):box('Charnière arrière','steel',s*1.15,yy,3.405,.14,.066,.059,.009)
 box('Poignée de verrou','graphite',s*.4,1.61,3.44,.22,.064,.08,.008)
 box('Paire de cales sur roues motrices','oxidised',s*1.105,.097,2.98,.31,.174,.26,.045)
# Platelage et arrimage des charges, dans les emprises d’origine uniquement.
origin=(8,0,76)
for y in (.075,.385,.695):
 for zz in (-.51,.05,.6):
  box('Traverse béton chanfreinée','walkSlab',0,y,zz,3.72,.145,.31,.026)
  for xx in (-.76,.76):box('Assise de rail sur traverse','steel',xx,y+.081,zz,.235,.032,.24,.007)
 for xx in (-1.38,1.39): box('Tasseau du stock de traverses','truckTimber',xx,y+.15,.04,.14,.095,1.57,.013)
for xx in (-1.26,1.29):box('Sangle du paquet de traverses','oxidised',xx,.829,.047,.063,.025,1.59,.008)
origin=(-8,0,74)
for xx in (-.84,0,.84):box('Patin de palette','truckTimber',xx,.061,0,.19,.12,1.84,.016)
for zz in (-.74,-.37,0,.37,.74):box('Planche de palette','truckTimber',0,.143,zz,2.13,.061,.25,.008)
for xx,zz,w,d,h in [(-.56,-.1,.94,1.28,.72),(.57,.16,.98,1.32,.80),(-.49,-.13,.77,1.08,.43)]:
 y=.18+h/2+(.71 if h<.5 else 0)
 box('Caisse métallique empilée','bodyPaint',xx,y,zz,w,h,d,.031)
 box('Joint de couvercle','graphite',xx,y+h/2-.012,zz,w+.018,.025,d+.015,.006)
 for ss in [-1,1]:
  box('Contreventement de caisse','steel',xx+ss*w*.39,y,zz+d/2+.011,.074,h*.92,.038,.007)
 box('Poignée de caisse fixée','steel',xx,y+.052,zz+d/2+.03,.17,.052,.04,.011)
for o in bpy.context.scene.objects:
 if o.type=='MESH' and o.name.startswith('Vitre'):
  o.data.materials[0].diffuse_color=(.26,.44,.49,.35)
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.save_as_mainfile(filepath=args[0],compress=True)
bpy.ops.export_scene.gltf(filepath=args[1],export_format='GLB',export_apply=True)
