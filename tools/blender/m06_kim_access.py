"""Vesper-Nord, inclined maintenance access to Kim’s crane and the flat landing."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'antiSkid':(.23,.27,.30),'kimDeck':(.25,.28,.31),'kimTread':(.28,.31,.34),'ledWhite':(.9,.91,.84),'concrete':(.2,.21,.23),'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'seal':(.105,.12,.12)}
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

# World units, independent of traversable geometry: z=-18..-12 is level.
def H(z):return max(0,min(6,(2-z)*6/14))
def slab(n,m,x1,x2,z1,z2,top=.0,t=.08):
 vs=[]
 for z in (z1,z2):
  y=H(z)+top
  vs.extend([(x1,y-t,z),(x2,y-t,z),(x2,y,z),(x1,y,z)])
 return make(n,m,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
for phase,(a,b) in enumerate(((-5,2),(-12,-5),(-18,-12))):
 before=set(bpy.data.objects)
 plateau=phase==2
 # Continuous structural diaphragm beneath removable, staggered treads.
 slab('Fond porteur continu','dark',88,94,a,b,top=-.037,t=.088)
 for i,(l,r) in enumerate(((88.13,90.01),(90.026,91.97),(91.986,93.87))):
  cuts=[a+.04]
  for j in range(1,5):
   cuts.append(a+(b-a)*j/5+(i-1)*.23*(1 if j%2 else -1))
  cuts.append(b-.04)
  for j,(p,q) in enumerate(zip(cuts,cuts[1:])):
   slab('Cassette rapportée antidérapante','antiSkid' if (i+j)%4 else 'kimDeck',l,r,p+.006,q-.006,top=-.004,t=.029)
   for x in (l+.08,r-.08):
    for z in (p+.105,q-.105):
     rod('FIX_Vis affleurante','steel',(x,H(z)-.016,z),(x,H(z)-.002,z),.023,6)
 # Shallow, segmented grip ribs at the change of grade and at intervals.
 for j in range(7 if not plateau else 5):
  z=a+.48+(b-a-.96)*j/(6 if not plateau else 4)
  for l,r in [(88.29,89.88),(90.16,91.83),(92.11,93.71)]:
   shift=(0 if j%2 else .035)
   slab('Empreinte de prise antidérapante','kimTread',l+shift,r-shift,z-.022,z+.022,top=.010,t=.017)
 # End plates are flush, in particular the two sides of the break in grade.
 for p,q in ((a,a+.043),(b-.043,b)):
  slab('Traverse de raccord affleurante','steel',88.08,93.92,p,q,top=-.002,t=.046)
 for x,e in ((88.065,-1),(93.935,1)):
  slab('Profil latéral avec semelle','oxidised',x-.065,x+.065,a,b,top=-.043,t=.21)
  outside=plateau and e==-1
  if outside: continue # west edge of landing opens onto the bridge
  slab('Plinthe de retenue','steel',x-.036,x+.036,a,b,top=.11,t=.125)
  za=a+.13;zb=b-.13
  for s in range(4):
   z=a+(b-a)*(s+.5)/4
   y=H(z)
   box('Pied de montant boulonné','plate',x,y+.079,z,.14,.075,.22,.008)
   rod('Montant carré de garde-corps','oxidised',(x,y+.09,z),(x,y+1.02,z),.046,4)
  for k in (.54,1.04):
   rod('Lisse inclinée à raccord','steel',(x,H(za)+k,za),(x,H(zb)+k,zb),.047 if k>1 else .030,8)
  for z in (za,zb):
   rod('Arrêt adouci du garde-corps','plate',(x,H(z)+.94,z),(x,H(z)+1.04,z),.047,8)
 # Cantilever brackets tie into the east façade, outside the footpath beneath.
 for z in (() if phase==0 else (-6.7,-10.65) if phase==1 else (-14,-17.05)):
  y=H(z)
  rod('Traverse de charpente sous accès','oxidised',(88.22,y-.225,z),(95.71,y-.225,z),.123,4)
  rod('Jambe de force de console','steel',(92.33,y-.26,z),(95.72,y-max(.42,min(1.48,y-.33)),z),.084,4)
  box('Selle ancrée à la façade','plate',95.80,y-.37,z,.11,.44,.47,.026)
  for dz in (-.13,.13):
   rod('FIX_Ancre de selle','steel',(95.70,y-.29,z+dz),(95.82,y-.29,z+dz),.035,6)
 # North landing has a guard across the blind end, no barrier on the turning axis.
 if plateau:
  for x in (88.19,90.08,92.01,93.90):
   rod('Montant sur fond de palier','oxidised',(x,6,-17.92),(x,7.045,-17.92),.044,6)
  for y in (6.55,7.045):
   rod('Rampe de fond du palier','steel',(88.16,y,-17.92),(93.94,y,-17.92),.043,8)
 for z in ((-2,) if phase==0 else () if phase==1 else (-14,)):
  y=H(z)+2.29
  rod('Gaine ancrée sous luminaire','dark',(95.72,y+.11,z),(95.72,y+.11,z-1.6),.062,8)
  rod('Suspente du luminaire blindé','steel',(95.76,y+.14,z),(94.72,y+.14,z),.046,8)
  box('Boîtier nervuré de luminaire','oxidised',94.72,y,z,.35,.17,.72,.034)
  box('Diffuseur en retrait','ledWhite',94.72,y-.091,z,.238,.024,.52,.008)
  for zf in (z-.277,z+.277):
   rod('Étrier de protection du diffuseur','steel',(94.54,y-.112,zf),(94.89,y-.112,zf),.024,6)
 for obj in set(bpy.data.objects)-before: obj['section']=phase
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
   alias={'grid':'steel','seal':'dark'}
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
  bpy.context.object.name=f'KimAccess{section}_{detail}_{mat}'
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
export_packed(args[1])
if len(args)>2:
 bpy.ops.wm.open_mainfile(filepath=args[0])
 mats={m.name:m for m in bpy.data.materials}
 export_packed(args[2],compact=True)
