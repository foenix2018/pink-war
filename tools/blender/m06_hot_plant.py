"""Vesper-Nord foundry ladles and three decorative carrier stages."""
import bpy,math,sys
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
colors={'refractory':(.29,.21,.18),'ledRed':(.92,.10,.10),'slab':(.31,.31,.31),'walkSlab':(.24,.26,.27),'antiSkid':(.23,.27,.30),'kimDeck':(.25,.28,.31),'kimTread':(.28,.31,.34),'ledWhite':(.9,.91,.84),'ledMagenta':(.9,.12,.48),'concrete':(.2,.21,.23),'steel':(.34,.38,.40),'plate':(.23,.25,.27),'oxidised':(.18,.16,.15),'grid':(.31,.33,.32),'dark':(.09,.10,.11),'servicePaint':(.58,.42,.18),'seal':(.105,.12,.12)}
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


def cyl(n,m,x,z,r0,r1,lo,hi,N=24):
 vs=[(x+r*cos(k*2*pi/N),y,z+r*sin(k*2*pi/N)) for r,y in ((r0,lo),(r1,hi)) for k in range(N)]
 fs=[(k,k+N,(k+1)%N+N,(k+1)%N) for k in range(N)]
 fs.extend([tuple(range(N)),tuple(range(2*N-1,N-1,-1))])
 return make(n,m,vs,fs)
def ring(n,m,x,z,ri,ro,lo,hi,N=24):
 v=[(x+r*cos(k*2*pi/N),y,z+r*sin(k*2*pi/N)) for k in range(N) for r,y in ((ri,lo),(ro,lo),(ro,hi),(ri,hi))]
 fs=[]
 for i in range(N):
  a=i*4;b=(i+1)%N*4
  fs.extend([(a+h,a+(h+1)%4,b+(h+1)%4,b+h) for h in range(4)])
 return make(n,m,v,fs)
def cone_shell(n,m,x,z,profile,N=24):
 vs=[(x+r*cos(k*2*pi/N),y,z+r*sin(k*2*pi/N)) for r,y in profile for k in range(N)]
 fs=[]
 for j in range(len(profile)-1):
  a=j*N;b=(j+1)*N
  fs.extend([(a+k,b+k,b+(k+1)%N,a+(k+1)%N) for k in range(N)])
 return make(n,m,vs,fs)
old=set(bpy.data.objects)
for ii,(x,z) in enumerate(((10,16),(24,36))):
 # Real hollow ladle lip, interior lining, trunnions and floor skids.
 for s in (-1,1):
  box('Ski épais du bâti de poche','steel',x+s*1.52,.113,z,.465,.226,4.52,.038)
  box('Châssis de reprise','oxidised',x+s*1.55,.615,z,.38,1.08,3.91,.039)
  for zz in (-1.79,1.79):
   box('Plat de reprise en pied','plate',x+s*1.58,.44,z+zz,.64,.48,.56,.035)
   for dx in (-.18,.18):rod('FIX_Boulon de sabot','steel',(x+s*1.58+dx,.65,z+zz),(x+s*1.58+dx,.73,z+zz),.049,6)
  xx=x+s*2.00
  box('Pied moulé de palier','steel',xx,1.17,z,.63,1.74,1.18,.077)
  box('Coquille de palier','plate',xx,2.035,z,.62,.56,1.12,.052)
  rod('Tourillon fixé dans le palier','steel',(x+s*1.53,2.147,z),(x+s*2.35,2.147,z),.329,16)
  rod('Flasque du tourillon','oxidised',(x+s*2.28,2.147,z),(x+s*2.37,2.147,z),.387,16)
  for xx2 in (xx-.22,xx+.22):box('FIX_Bride vissée du palier','steel',xx2,2.355,z,.123,.093,.82,.018)
 cyl('Fond de la poche','dark',x,z,1.45,1.46,1.10,1.25)
 cone_shell('Coque évasée en acier patiné','oxidised',x,z,[(1.43,1.19),(1.54,1.40),(1.81,2.43),(2.09,3.50),(1.87,3.50),(1.62,2.59),(1.28,1.42)])
 cone_shell('Briques de revêtement intérieur','refractory',x,z,[(1.90,3.486),(1.77,3.21),(1.61,2.72),(1.28,1.42)])
 for y,r in ((1.38,1.58),(2.47,1.85),(3.48,2.13)):
  ring('Frette annulaire segmentée','steel',x,z,r-.14,r,y-.058,y+.071)
 for k in range(12):
  t=k*pi/6
  a=(x+1.564*cos(t),1.58,z+1.564*sin(t));b=(x+1.972*cos(t),3.12,z+1.972*sin(t))
  rod('Renfort de la robe','plate',a,b,.073,4)
  if k%2==0:
   p=(x+1.879*cos(t),2.49,z+1.879*sin(t))
   rod('FIX_Goujon de la frette','steel',p,(p[0],p[1]+.105,p[2]),.044,6)
 # Steel steps are ornamental and stay within the old footprint.
 for j in range(3):
  box('Marche de service gaufrée','steel',x-1.10,.29+j*.24,z+2.10,.66,.073,.28,.013)
for o in set(bpy.data.objects)-old:o['section']=0
# Mobile shell prototypes, only visual. The old group origin and cradles stay in place.
for stage in range(3):
 old=set(bpy.data.objects)
 heavy=stage==2
 box('Hanche et articulation de torse','steel',0,1.675,.008,1.33,.43,.70,.096)
 box('Bloc central sous les côtes','oxidised',0,2.126,-.035,.804,.84,.665,.088)
 box('Câblage protégé au dos','dark',0,2.277,-.386,.708,1.15,.293,.074)
 for s in (-1,1):
  x=s*.578
  box('Pied robotique avec semelle plate','steel',x,.105,.173,.466,.19,.68,.038)
  box('Semelle antidérapante','dark',x,.024,.191,.436,.047,.672,.008)
  for z in (-.061,.12,.306):
   box('Rainure de semelle','dark',x,.204,z,.321,.022,.031,.004)
  box('Tibia mécanique blindé','plate',x,.445,.012,.39,.61,.475,.071)
  box('Protection frontale du tibia','steel',x,.466,.242,.315,.43,.117,.037)
  rod('Axe de genou visible','steel',(x-.221,.826,.027),(x+.221,.826,.027),.181,12)
  rod('Vérin externe de jambe','steel',(x+s*.231,.312,-.060),(x+s*.231,.951,-.046),.069,8)
  rod('Étrier de pied','oxidised',(x,.142,-.169),(x,.348,-.229),.061,6)
  box('Cuisse de structure','oxidised',x,1.244,.018,.486,.72,.56,.077)
  box('Guide interne de hanche','steel',x,1.588,-.01,.459,.187,.546,.034)
  if stage>0 or s==-1:
   rod('Axe d’épaule','steel',(s*.758,2.596,-.032),(s*1.251,2.596,-.032),.188,12)
   box('Carter d’épaule','plate',s*1.172,2.572,.036,.471,.465,.547,.093)
   box('Segment de bras','oxidised',s*1.319,2.191,-.015,.37,.53,.42,.072)
   rod('Goujon du coude','steel',(s*1.17,1.908,-.04),(s*1.49,1.908,-.04),.128,10)
   box('Avant-bras angulaire','steel',s*1.357,1.676,.035,.373,.47,.451,.067)
   if heavy:box('Main mécanique repliée','dark',s*1.357,1.356,.159,.265,.189,.279,.055)
   for k in range(3):
    box('Ouïe de blindage','dark',s*1.365,1.59+k*.123,.273,.214,.024,.038,.004)
  for j in range(3):
   rod('Rail de poitrine ajouré','steel',(s*.24,1.99+j*.158,.401),(s*.715,2.075+j*.158,.263),.037,6)
   if stage<2:
    rod('Gaine apparente de flanc','dark',(s*(.22+j*.14),2.40,-.22),(s*(.24+j*.14),2.70,-.06),.039,6)
  if heavy:
   box('Blindage biseauté de poitrine','oxidised',s*.439,2.423,.279,.647,.578,.323,.126)
   box('Insert acier de poitrine','steel',s*.439,2.440,.441,.557,.440,.102,.049)
   box('Grille de poitrine','dark',s*.489,2.389,.495,.323,.096,.033,.016)
 if stage>0:
  rod('Pivot de cou','steel',(0,2.66,-.034),(0,2.88,-.034),.188,12)
  box('Tête optique mécanique','plate',0,3.025,-.017,.568,.393,.582,.105)
  box('Visière sombre sertie','dark',0,3.050,.277,.519,.161,.071,.032)
  for x in (-.154,.154):
   box('Optique rouge en retrait','ledRed',x,3.054,.318,.142,.054,.021,.015)
 if heavy:
  rod('Bague frontale du réacteur visuel','steel',(0,2.40,.376),(0,2.40,.544),.218,16)
  rod('Vitre rouge du réacteur visuel','ledRed',(0,2.40,.531),(0,2.40,.575),.148,16)
 else:
  box('Logement du réacteur laissé ouvert','dark',0,2.345,.382,.406,.32,.153,.025)
  for i in range(4):
   box('Contact du logement','steel',-.131+i*.083,2.343,.472,.038,.146,.028,.004)
 for o in set(bpy.data.objects)-old:o['section']=stage+1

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
  bpy.context.object.name=f'HotPlant{section}_{detail}_{mat}'
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
export_packed(args[1])
if len(args)>2:
 bpy.ops.wm.open_mainfile(filepath=args[0])
 mats={m.name:m for m in bpy.data.materials}
 export_packed(args[2],compact=True)
