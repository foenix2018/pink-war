"""Varenne control room furnishings. Uses authored game coordinates; render-only."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'varenneGlass':(.26,.46,.49),'varenneLamp':(.78,.69,.52),'soot':(.09,.10,.10)}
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
def slab(n,m,x,y,z,w,h,d,angle=0,b=.008):
 # Rotate about the width of the console to model a sloped operator deck.
 a=w/2;e=h/2;c=d/2
 vs=[(x+i*a,y+j*e*cos(angle)-k*c*sin(angle),z+j*e*sin(angle)+k*c*cos(angle)) for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 return make(n,m,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],b)
# Rear row: thermal monitors, interlock console, incident recorder. Beneath the hand
# rests sit removable modules, exposed louver slots and fixed feet rather than solid blocks.
for i,x in enumerate((-25.54,-23.00,-20.47)):
 for xx in (x-.88,x+.88):
  box('Pied de baie sur platine','steel',xx,4.557,51.47,.36,.078,.61)
  box('Montant ouvert de la baie','oxidised',xx,4.930,51.53,.145,.715,.52)
 box('Traverse arrière de châssis','steel',x,4.92,51.785,1.81,.16,.11)
 box('Cassette électronique amovible','dark',x,5.170,51.54,1.82,.29,.49,.020)
 box('Face ventilée en tôle','plate',x,5.165,51.286,1.74,.248,.057)
 for j in range(7):
  box('Ouïe en creux','soot',x-.61+j*.144,5.156,51.255,.097,.077,.009,.002)
 box('Poignée de cassette','steel',x+.695,5.167,51.225,.17,.029,.041,.008)
 slab('Pupitre incliné à angle adouci','steel',x,5.509,51.424,2.25,.134,.82,-.13,.027)
 slab('Insert phénolique de commande','dark',x-.18,5.592,51.361,1.49,.045,.36,-.13,.014)
 for j in range(6):
  slab('Touche de commande en relief','steel',x-.76+j*.13,5.626+j*0,51.32,.095,.037,.080,-.13,.005)
 for j in range(3):
  rod('Voyant d’état encastré','varenneLamp' if j==i else 'soot',(x+.68+j*.108,5.605,51.295),(x+.68+j*.108,5.626,51.295),.024,count=8)
 # Monitor face remains separate for proper inset displays.
 for xx in (x-.39,x+.39):box('Fixation écran','steel',xx,5.764,51.69,.105,.341,.16,.021)
 box('Coque écran de fonderie','oxidised',x,6.010,51.661,1.83,.712,.204,.043)
 box('Encadrement vissé','dark',x,6.010,51.546,1.69,.592,.048,.019)
 for dx in (-.79,.79):
  for dy in (-.238,.238):
   rod('Vis d’encadrement','steel',(x+dx,6.010+dy,51.528),(x+dx,6.010+dy,51.513),.017,6)
 for dx in (-.68,.64):
  rod('Gaine verticale des pupitres','soot',(x+dx,4.58,51.862),(x+dx,5.47,51.862),.036)
  box('Attache de gaine au châssis','steel',x+dx,4.836,51.865,.104,.050,.100)
# Fixed service tray links the three desks behind the walkway.
box('Chemin de câbles arrière','plate',-23.03,4.690,51.92,7.44,.095,.134)
for x in (-26.5,-25.1,-23.68,-22.23,-20.8,-19.5):
 box('Étrier du chemin arrière','steel',x,4.623,51.90,.097,.165,.172)
# Floor-installed physical objective. Original centered footprint (.58 x .45 m),
# facing the incoming ramp to the east (+X) without shifting interaction coordinates.
box('Semelle du poste de déverrouillage','steel',-23,4.554,48,.43,.075,.53,.019)
for z in (47.82,48.18):
 rod('Ancrage du poste','steel',(-22.864,4.583,z),(-22.864,4.605,z),.027,6)
 box('Jambe de pupitre','oxidised',-23.04,4.941,z,.112,.724,.089,.012)
box('Trappe de pied du pupitre','plate',-23.018,4.91,48,.145,.497,.24,.018)
box('Capot antichoc du pupitre central','steel',-23.033,5.644,48,.205,.474,.570,.045)
box('Écran en retrait dans le pupitre','dark',-22.914,5.697,48,.055,.299,.486,.018)
box('Protection supérieure écran','oxidised',-22.902,5.861,48,.114,.048,.538,.013)
box('Platine des commandes','plate',-22.917,5.468,48,.098,.104,.482,.016)
for z in (47.858,47.945,48.04):
 rod('Bouton du poste','steel',(-22.876,5.467,z),(-22.847,5.467,z),.026,8)
rod('Capuchon de déverrouillage','servicePaint',(-22.885,5.467,48.163),(-22.845,5.467,48.163),.036,8)
rod('Prise sous pupitre','soot',(-23.032,5.219,48),(-23.032,5.438,48),.035)
# Plated tiny maintenance cover conceals the service drop on the floor; no cable
# crosses the ground at foot level.
box('Capot de traversée au pied du poste','plate',-23.17,4.532,48,.21,.019,.25,.005)
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.save_as_mainfile(filepath=args[0],compress=True)
bpy.ops.export_scene.gltf(filepath=args[1],export_format='GLB',export_apply=True)
