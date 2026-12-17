"""Blender source for the static freight siding, aligned with the two live rails."""
import bpy, math, sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
pal={'freightGrey':(.27,.34,.36),'freightBlue':(.11,.20,.27),'freightOxide':(.32,.23,.18),'freightGreen':(.24,.32,.28),'steel':(.34,.36,.38),'dark':(.074,.076,.079),'oxidised':(.18,.15,.13),'servicePaint':(.58,.42,.18),'walkSlab':(.31,.31,.29),'seal':(.09,.10,.10),'ledYellow':(.65,.39,.11)}
mats={}
for k,c in pal.items():
 m=bpy.data.materials.new(k);m.diffuse_color=(*c,1);mats[k]=m
def W(x,y,z):return (x,-z,y)
def obj(n,m,vs,fs,b=0):
 data=bpy.data.meshes.new(n);data.from_pydata([W(*v) for v in vs],[],fs);data.update()
 ob=bpy.data.objects.new(n,data);bpy.context.collection.objects.link(ob);ob.data.materials.append(mats[m])
 if b:
  mod=ob.modifiers.new('Chanfrein','BEVEL');mod.width=b;mod.segments=1
  mod=ob.modifiers.new('Normales pondérées','WEIGHTED_NORMAL');mod.keep_sharp=True
 return ob
def reverse(fs):return [tuple(reversed(f)) for f in fs]
def box(n,m,x,y,z,w,h,d,b=.010):
 a=w/2;e=h/2;c=d/2
 vs=[(x+i*a,y+j*e,z+k*c) for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 return obj(n,m,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],b)
def profile(n,m,x0,x1,yz,b=.015):
 n0=len(yz);vs=[(x,y,z) for x in (x0,x1) for y,z in yz]
 return obj(n,m,vs,[tuple(range(n0-1,-1,-1)),tuple(range(n0,2*n0)),*[(i,(i+1)%n0,(i+1)%n0+n0,i+n0) for i in range(n0)]],b)
def rod(n,m,a,b,r=.04,count=10,caps=True):
 A,B=Vector(a),Vector(b); axis=(B-A).normalized()
 u=axis.cross(Vector((0,1,0)))
 if u.length<.05:u=axis.cross(Vector((1,0,0)))
 u.normalize();v=axis.cross(u)
 vs=[list(C+r*(u*cos(2*pi*k/count)+v*sin(2*pi*k/count))) for C in (A,B) for k in range(count)]
 fs=[(k,(k+1)%count,(k+1)%count+count,k+count) for k in range(count)]
 if caps:fs.extend([tuple(range(count-1,-1,-1)),tuple(range(count,count*2))])
 return obj(n,m,vs,fs)
def wheel(x,z,s):
 p=[(-.069,.23),(-.069,.338),(-.058,.362),(-.038,.370),(-.027,.350),(.066,.350),(.083,.322),(.083,.22)]
 N=16;vs=[(x+r*cos(k*2*pi/N),.509+r*sin(k*2*pi/N),z+s*zz) for zz,r in p for k in range(N)]
 fs=[(j*N+k,j*N+(k+1)%N,((j+1)%len(p))*N+(k+1)%N,((j+1)%len(p))*N+k) for j in range(len(p)) for k in range(N)]
 o=obj('Roue à boudin','steel',vs,reverse(fs) if s<0 else fs)
 for f in o.data.polygons:f.use_smooth=True
 rod('Moyeu rentré','dark',(x,.509,z),(x,.509,z+s*.105),.185,count=14)
for i,(x,body) in enumerate(zip((-20,-4,12,28),('freightGrey','freightBlue','freightOxide','freightGreen'))):
 z=97.7
 for s in (-1,1):
  box('Longeron porteur de wagon','dark',x,.942,z+s*.69,13.50,.26,.23)
  box('Lisse d’appui de caisse','oxidised',x,1.214,z+s*1.155,13.15,.110,.134)
 for dx in (-5.85,-2.5,0,2.5,5.85):box('Traverse de châssis','dark',x+dx,.963,z,.262,.245,2.18)
 for bog in (-4.65,4.65):
  for s in (-1,1):
   box('Joue de bogie','dark',x+bog,.68,z+s*.855,2.38,.22,.115)
   box('Suspension à lames','oxidised',x+bog,.832,z+s*.868,.89,.16,.12)
  for a in (-.77,.77):
   xx=x+bog+a;rod('Essieu de wagon','dark',(xx,.509,97.0),(xx,.509,98.4),.075)
   for s in (-1,1):wheel(xx,z+s*.7,s)
 for s in (-1,1):
  end=x+s*6.79
  box('Traverse tampon','oxidised',end,.946,z,.238,.32,2.54)
  for j in (-1,1):
   zz=z+j*.801;rod('Tige de tampon','dark',(end,.997,zz),(end+s*.195,.997,zz),.083)
   box('Tête de tampon','steel',end+s*.20,.998,zz,.059,.220,.292,.022)
  box('Attelage court','steel',end+s*.223,.884,z,.44,.144,.186,.018)
  for j in (-1,1):box('Marche de bout','steel',end+s*.035,.685,z+j*1.096,.295,.06,.298)
 # Four visibly different freight bodies over the same base: closed cargo, screened
 # equipment, covered bulk hopper and sliding-door logistics van.
 if i==2:
  pts=[(1.20,z-.58),(2.03,z-1.22),(3.04,z-1.22),(3.15,z-1.08),(3.15,z+1.08),(3.04,z+1.22),(2.03,z+1.22),(1.20,z+.58)]
  profile('Trémie à flanc incliné',body,x-6.1,x+6.1,pts,.025)
  for k in (-4.2,0,4.2):
   box('Trappe longue de trémie','steel',x+k,3.184,z,2.40,.065,.69)
   box('Articulation sur goulotte','dark',x+k,1.174,z,1.07,.19,.85)
 else:
  ytop=3.38 if i==0 else (3.24 if i==1 else 3.22)
  pts=[(1.21,z-1.16),(ytop-.16,z-1.16),(ytop-.05,z-.87),(ytop+.015,z),(ytop-.05,z+.87),(ytop-.16,z+1.16),(1.21,z+1.16)]
  profile('Caisse et toit profilés de wagon',body,x-6.43,x+6.43,pts,.028)
  for s in (-1,1):
   if i!=1:
    box('Porte coulissante en acier',body,x+(0 if i==0 else -.82),2.235,z+s*1.181,3.16,1.89,.084,.013)
    box('Guide haut coulissant','steel',x-.09,3.142,z+s*1.206,5.68,.072,.118)
    box('Rail inférieur de porte','steel',x-.09,1.357,z+s*1.214,5.69,.060,.16)
    box('Poignée arrêtoir','dark',x+1.12-(.82 if i==3 else 0),2.171,z+s*1.249,.070,.26,.062)
   if i==1:
    for k in (-3.82,0,3.82):
     box('Capot de ventilation','dark',x+k,2.58,z+s*1.19,1.14,.67,.085)
     for y in (2.34,2.46,2.58,2.70,2.82):box('Jalousie protégée','steel',x+k,y,z+s*1.247,1.02,.047,.060)
 for s in (-1,1):
  for k in (-6.22,-4.78,-3.15,-1.79,1.79,3.15,4.78,6.22):
   yy=2.49 if i==2 else 2.26;h=1.30 if i==2 else 1.96
   box('Renfort vertical riveté','oxidised',x+k,yy,z+s*(1.205 if i==2 else 1.176),.104,h,.085,.011)
  for dx in (-4.91,4.9):box('Porte-étiquette de wagon','steel',x+dx,1.844,z+s*1.237,.36,.22,.045)
  for k in (-.135,.135):box('Montant d’échelle riveté','steel',x+s*5.976+k,2.000,z-1.263,.043,1.47,.049)
  for yy in (1.36,1.62,1.88,2.14,2.40,2.66):
   box('Échelon de visite','steel',x+s*5.976,yy,z-1.28,.288,.042,.044)
# Fixed buffers: entirely inside the original impassable rail strip.
x=37.12
for z in [97,98.4]:
 box('Semelle du heurtoir','oxidised',x,.192,z,.69,.077,.29)
 rod('Jambe oblique du heurtoir','steel',(x+.44,.23,z),(x-.34,1.03,z),.084)
 box('Montant du heurtoir','steel',x-.25,.605,z,.17,.81,.17)
box('Poutre du heurtoir','steel',x-.337,1.045,97.70,.20,.231,2.05,.023)
for z in (97.2,97.53,97.87,98.2):box('Panneau réflecteur discret','servicePaint',x-.448,1.043,z,.020,.135,.18,.005)
# The nearby east container keeps its authored dimensions and door plane.
x,z=24,80
box('Conteneur / panneaux acier plié','freightBlue',x,1.353,z,5.61,2.51,2.22,.025)
box('Conteneur / toiture et larmier','steel',x,2.621,z,5.67,.065,2.35)
for s in (-1,1):
 for y in (.16,2.565):box('Longeron de conteneur','steel',x,y,z+s*1.152,5.84,.132,.155)
 for k in range(25):box('Pli de tôle nervurée','freightBlue',x-2.56+k*.214,1.292,z+s*1.145,.093,2.16,.104,.016)
 for q in (-1,1):
  for y in (.076,2.569):box('Coin d’arrimage ISO','dark',x+s*2.82,y,z+q*1.151,.23,.14,.23,.019)
  box('Poteau de coin du conteneur','steel',x+s*2.792,1.35,z+q*1.127,.18,2.44,.162)
for s in (-1,1):
 zz=z+s*.545
 box('Vantail de conteneur','freightBlue',x+2.854,1.354,zz,.105,2.23,1.05,.015)
 rod('Tige de verrouillage de conteneur','steel',(x+2.924,.324,zz),(x+2.924,2.37,zz),.025)
 for y in (.42,1.265,2.17):box('Charnière du conteneur','oxidised',x+2.925,y,zz+s*.44,.114,.08,.134)
 box('Poignée de verrouillage','steel',x+2.933,1.144,zz-s*.12,.079,.062,.243,.007)
for x in (21.25,26.75):
 for z in (78.86,81.14):box('Cale au dallage','walkSlab',x,.028,z,.34,.044,.33,.011)
# Surface work on the east lane: flush former repairs and loading rectangles, with worn gaps.
for j,(x,z) in enumerate([(19.95,84.82),(23.43,87.36),(27.87,84.82),(30.36,89.07),(34.58,87.08)]):
 box('Reprise de béton affleurante','walkSlab',x,.010,z,1.81+(j%3)*.29,.008,.72+(j%2)*.31,0)
 box('Joint fin de réparation','seal',x+.37,.016,z,.021,.005,.68,0)
for x in (21.03,26.98):
 for z in (77.32,82.64):
  box('Trait de chargement usé','servicePaint',x,.014,z,.062,.008,.72,0)
  box('Retour du balisage','servicePaint',x+(.30 if x<24 else -.30),.014,z+(.32 if z<80 else -.32),.58,.008,.062,0)
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.save_as_mainfile(filepath=args[0],compress=True)
bpy.ops.export_scene.gltf(filepath=args[1],export_format='GLB',export_apply=True)
