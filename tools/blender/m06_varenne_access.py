"""Static service ramp and control-cabin fittings, independent of collision geometry."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'varenneGlass':(.26,.46,.49),'varenneLamp':(.78,.69,.52)}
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
def H(x):
 return .45*(-8-x)
def rampface(n,m,a,b,z0,z1,lift=0):
 return make(n,m,[(a,H(a)+lift,z0),(a,H(a)+lift,z1),(b,H(b)+lift,z1),(b,H(b)+lift,z0)],[(0,1,2,3)])
def stringer(n,m,a,b,z,w,t0,t1):
 vs=[(x,H(x)+dy,z+dz) for x,dz,dy in [(a,-w/2,t0),(b,-w/2,t0),(b,-w/2,t1),(a,-w/2,t1),(a,w/2,t0),(b,w/2,t0),(b,w/2,t1),(a,w/2,t1)]]
 return make(n,m,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],.008)
# Two inset walking strips and a continuous backing follow exactly the 4.5 m rise.
rampface('Substrat de rampe','plate',-18,-8,46,50,-.002)
bounds=[-17.99,-17.07,-16.31,-15.40,-14.55,-13.68,-12.95,-12.06,-11.27,-10.39,-9.60,-8.81,-8.012]
for i,(a,b) in enumerate(zip(bounds,bounds[1:])):
 for j,(z0,z1) in enumerate([(46.22,47.51),(47.55,48.55),(48.59,49.78)]):
  t=((i+j*2)%7==3)
  rampface('Panneau antidérapant','grid' if j!=1 or t else 'steel',a+.016,b-.016,z0,z1,.004+(.001 if t else 0))
 for z0,z1 in [(46.13,46.18),(49.82,49.87)]:rampface('Liseré de rive galvanisé','steel',a+.011,b-.011,z0,z1,.007)
for i in range(22):
 x=-17.76+i*.438
 rampface('Barrette de grip','dark',x-.020,x+.020,46.27,49.72,.010)
for a,b in [(-17.94,-17.76),(-8.23,-8.013)]:
 rampface('Selle de raccord affleurante','steel',a,b,46.02,49.98,.013)
 for x in (a+.037,b-.034):rampface('Gorge de raccord','dark',x-.008,x+.008,46.2,49.8,.015)
for z in (46.045,49.955):
 for a,b in [(-17.94,-8.17)]:
  stringer('Âme de longeron','oxidised',a,b,z,.10,-.305,-.032)
  stringer('Semelle de longeron','steel',a,b,z,.228,-.329,-.300)
  stringer('Protection de rive','plate',a,b,z,.135,-.013,.071)
 for x in (-17.87,-16.08,-14.27,-12.48,-10.67,-8.41):
  y=H(x)
  box('Platine des garde-corps boulonnée','plate',x,y+.025,z,.21,.062,.197,.011)
  rod('Montant de garde-corps','steel',(x,y+.044,z),(x,y+1.069,z),.035)
  for s in (-1,1):rod('Écrou de platine','steel',(x+s*.070,y+.038,z),(x+s*.070,y+.065,z),.026,count=6)
 for h,r,m in [(1.07,.041,'steel'),(.54,.026,'steel'),(.119,.032,'oxidised')]:
  a,b=-17.87,-8.40
  rod('Barre continue de garde-corps',m,(a,H(a)+h,z),(b,H(b)+h,z),r)
 for x,e in [(-17.87,-.123),(-8.40,.126)]:
  y=H(x)
  rod('Retour arrondi de la main courante','steel',(x,y+1.07,z),(x+e,y+1.045,z),.041)
  rod('Retour arrondi descendant','steel',(x+e,y+1.045,z),(x+e*1.6,y+.94,z),.041)
 for x in (-17.75,-15.52,-13.53,-11.57,-9.48):
  for xx in (x-.08,x+.08):rod('Boulon de longeron','steel',(xx,H(xx)-.17,z-.066),(xx,H(xx)-.17,z+.066),.025,count=6)
# Deck transition and side rails preserve the central four metre entrance.
for z in (45.0,51.0):
 for yy,d,m in [(5.57,.087,'steel'),(5.04,.061,'steel'),(4.626,.111,'plate')]:
  box('Retour du garde-corps du palier',m,-18.04,yy,z,.061,d,1.98)
 for zz in [z-.82,z+.82]:rod('Ancrage vertical du retour','steel',(-18.04,4.52,zz),(-18.04,5.575,zz),.035)
box('Plaque de raccord du palier','steel',-18.22,4.515,48,.42,.014,3.985,.007)
for z in (46.12,49.87):
 box('Repère discret du palier','servicePaint',-18.50,4.527,z,.38,.008,.075,0)
for z in (44.62,51.38):
 for x in (-27.4,-18.6):
  # Bearing plates fit inside the four authored supporting piers.
  for y in (.16,4.223):box('Collier sur poteau porteur','steel',x,y,z,.585,.110,.585,.015)
  for y in (1.29,3.41):box('Gousset plat sur poteau','oxidised',x,y,z,.589,.11,.589,.009)
for z in (44.59,51.41):
 box('Longeron du plancher cabine','plate',-23,4.18,z,9.33,.435,.194,.014)
 for y in (4.009,4.366):box('Semelle du plancher cabine','steel',-23,y,z,9.33,.04,.293,.007)
 for x in (-27.01,-25.34,-23,-20.71,-18.97):box('Éclisse de longeron de cabine','oxidised',x,4.185,z,.215,.328,.318,.01)
# Keep the visual transparency of the front and support it with glazing channels.
for xa,xb in zip([-27.91,-25.92,-23.95,-21.98,-20.02],[-25.93,-23.96,-21.99,-20.03,-18.09]):
 x=(xa+xb)/2
 make('Vitrage transparent rythmé','varenneGlass',[(xa,4.60,43.972),(xb,4.60,43.972),(xb,6.85,43.972),(xa,6.85,43.972)],[(0,1,2,3)])
for x in (-27.969,-25.925,-23.955,-21.985,-20.025,-18.033):
 box('Montant de vitrage','steel',x,5.724,43.982,.085,2.447,.127,.013)
for y in (4.575,6.879):
 box('Traverse de vitrage étanche','plate',-23.00,y,43.997,9.98,.126,.184,.016)
for x in (-26.38,-23.04,-19.58):
 box('Support de gaine sous plafond','steel',x,7.596,48,.103,.293,.18,.011)
box('Chemin de câble perforé sous toit','plate',-23,7.44,48,8.48,.078,.261,.018)
for x in (-26.1,-24.25,-22.3,-20.35):
 box('Éclisse de chemin de câble','steel',x,7.389,48,.215,.050,.282)
box('Bâti du luminaire de cabine','oxidised',-24,7.479,48,1.89,.113,.351)
box('Diffuseur double du plafonnier','varenneLamp',-24,7.385,48,1.67,.074,.237,.016)
for x in (-24.715,-24.22,-23.78,-23.285):box('Grille de protection du plafonnier','steel',x,7.335,48,.037,.058,.326,.007)
# Console wiring is decorative and fixed under the existing deck, not on the route.
for z in (50.89,51.13):
 rod('Gaine de retour sous cabine','oxidised',(-27.42,4.258,z),(-19.1,4.258,z),.041)
 for x in (-26.68,-23.65,-20.79):box('Collier de conduit sous le plancher','steel',x,4.267,z,.074,.090,.139)
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.save_as_mainfile(filepath=args[0],compress=True)
bpy.ops.export_scene.gltf(filepath=args[1],export_format='GLB',export_apply=True)
