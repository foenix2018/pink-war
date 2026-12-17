"""Foundry-to-assembly threshold. Static construction in world coordinates."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'walkSlab':(.38,.41,.42),'wornFloor':(.32,.33,.32),'seal':(.11,.12,.12),'chainLens':(.86,.73,.47)}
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
def plane(n,m,x1,x2,z1,z2,y):
 return make(n,m,[(x1,y,z1),(x1,y,z2),(x2,y,z2),(x2,y,z1)],[(0,1,2,3)])
# Cast service aprons, construction joints and a galvanized bridge over the wall line.
# The crossing is completely flush relative to the playable ground plane.
plane('Fond de joints encastré','seal',33.42,46.62,27.18,32.82,.017)
rows=[(27.18,28.49),(28.52,30.15),(30.18,31.72),(31.75,32.82)]
for i,(a,b) in enumerate(rows):
 x1=[33.43,35.63+(i%2)*.49,37.40+(i%3)*.29,39.18]
 x2=[41.07,42.57+(i%2)*.41,44.82+(i%3)*.20,46.61]
 for j,v in enumerate((x1,x2)):
  for k,(x,y) in enumerate(zip(v,v[1:])):
   plane('Dalle de réparation à joints croisés','walkSlab' if (i+k+j)%4==0 else 'wornFloor',x+.014,y-.014,a+.014,b-.014,.019)
 for j,(x,y) in enumerate([(39.18,39.59),(39.61,40.62),(40.64,41.07)]):
  plane('Cassette antidérapante de seuil','grid' if j==1 else 'plate',x+.012,y-.012,a+.013,b-.013,.025)
  for z in (a+.155,b-.166):
   for xx in (x+.076,y-.077):
    plane('Ancrage affleurant de cassette','steel',xx-.019,xx+.019,z-.019,z+.019,.028)
for x in (38.979,41.153):
 plane('Gorge de dilatation dans le béton','seal',x,x+.035,27.22,32.78,.026)
for z in (27.585,32.415):
 for lo,hi in [(34.02,36.1),(36.14,38.79),(41.32,43.74),(43.78,46.05)]:
  plane('Bordereau de guidage usé','servicePaint',lo,hi,z-.041,z+.041,.023)
  for j in range(3):
   u=lo+(j+1)*(hi-lo)/4
   plane('Éraflure dans le balisage','wornFloor',u-.032,u+.026,z-.046,z+.009,.024)
# Twin recessed drains stay at the shoulders, never across the center.
for z in (27.412,32.588):
 plane('Fond de caniveau latéral','seal',38.36,41.65,z-.16,z+.16,.029)
 for zz in (z-.145,z+.145):
  plane('Cornière haute de caniveau','steel',38.36,41.65,zz-.019,zz+.019,.030)
 for i in range(19):
  x=38.42+i*.174
  plane('Barrette du caniveau','plate',x-.041,x+.041,z-.131,z+.131,.032)
# Open, passive portal: a heavy rolled-steel frame, no leaves and no collision change.
# All jamb detail stops at the actual z limits, preserving the six metre clear span.
for j,(z,s) in enumerate([(26.85,-1),(33.15,1)]):
 box('Âme de jambage en profil H','oxidised',40,3.015,z,.53,5.95,.238,.013)
 for x in (39.65,40.35):
  box('Semelle latérale du profil H','plate',x,3.015,z,.198,5.95,.294,.012)
  for y in (.16,1.81,3.69,5.75):
   box('Éclisse chevillée du montant','steel',x,y,z+s*.181,.213,.143,.09,.009)
   for xx in (x-.064,x+.064):
    rod('Tête de fixation six pans','steel',(xx,y,z+s*.206),(xx,y,z+s*.233),.019,6)
 box('Sabot de protection de jambage','oxidised',40,.405,z+s*.20,.79,.80,.256,.025)
 for x in (39.678,40.322):
  box('Bande avertisseuse du sabot','servicePaint',x,.46,z+s*.224,.112,.44,.183,.015)
 # Fixed power disconnect enclosure, two visible supply conduits with supports.
 x=39.67 if j==0 else 40.33
 direction=-1 if j==0 else 1
 bx=x+direction*.095
 zz=z+s*.59
 box('Boîtier de raccordement fixé','plate',x,1.71,zz,.171,.610,.486,.036)
 box('Trappe du boîtier','oxidised',bx,1.71,zz,.036,.492,.386,.017)
 box('Poignée du boîtier','steel',bx+direction*.023,1.715,zz,.040,.109,.063,.010)
 for dz in (-.166,.152):
  rod('Presse-étoupe','steel',(x,2.01,zz+dz),(x,2.077,zz+dz),.041,8)
  rod('Conduit de montée fixé','oxidised',(x,2.045,zz+dz),(x,5.85,zz+dz),.027,8)
  for y in (2.18,3.21,4.29,5.33):
   box('Bride de conduit au mur','steel',x,y,zz+dz,.121,.046,.091,.010)
# Keep both directional plates above the lintel unobscured. Lighting is protected
# by three ribs on each side and bound to the existing nearby source candidates.
box('Âme du linteau','oxidised',40,6.12,30,.598,.230,6.355,.015)
box('Semelle basse du linteau','steel',40,6.023,30,.784,.070,6.340,.014)
for x in (39.48,40.52):
 box('Corps de lampe sous linteau','oxidised',x,5.974,30,.310,.152,2.420,.031)
 box('Diffuseur protégé','chainLens',x,5.880,30,.218,.048,2.196,.012)
 for z in (29.22,30,30.78):
  box('Arceau de lampe','steel',x,5.855,z,.294,.028,.054,.005)
 for z in (27.024,32.976):
  box('Console d’angle du linteau','steel',x,6.025,z,.21,.203,.224,.010)
for x in (39.86,40.14):
 for z in (27.16,28.49,29.24,30.76,31.52,32.84):
  rod('Boulon d’assemblage du linteau','steel',(x,5.982,z),(x,6.018,z),.029,6)
args=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.save_as_mainfile(filepath=args[0],compress=True)
bpy.ops.export_scene.gltf(filepath=args[1],export_format='GLB',export_apply=True)
