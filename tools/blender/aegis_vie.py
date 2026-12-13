"""Blender 4.3 --background -P tools/blender/aegis_vie.py -- CACHE
Run aegis_sources.py first. Metres, +Y up, +Z front in game coordinates.
"""
import bpy,sys,math,gzip,json,random
from mathutils import Vector
from math import sin,cos,pi
from pathlib import Path
src=Path(sys.argv[-1])
root=Path(__file__).resolve().parents[2]
out=root/'dist/assets/aegis-blender'
art=root/'art/refuge-vie'
art.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(44)
palette=bpy.data.materials.new('RefugeAtlas')
v=[];faces=[];uvs=[];smooth=[]
models=[];footprints={}
def add(pts,ids,mat,soft=False,custom=None):
 start=len(v);v.extend(pts)
 for i,face in enumerate(ids):
  faces.append([start+j for j in face]);smooth.append(soft)
  if custom:
   x,y,t=mat
   uvs.append([((x+1+u*(t-2))/1024,1-(y+1+(1-w)*(t-2))/1024) for u,w in custom[i]])
  else:
   x=mat%8*128;y=768+mat//8*64
   coords=[(.07,.08),(.93,.08),(.93,.92),(.07,.92)] if len(face)==4 else [(.5+.4*cos(2*pi*j/len(face)),.5+.4*sin(2*pi*j/len(face))) for j in range(len(face))]
   uvs.append([((x+128*u)/1024,1-(y+64*w)/1024) for u,w in coords])
def seal(name):
 me=bpy.data.meshes.new(name)
 me.from_pydata([(x,-z,y) for x,y,z in v],[],faces);me.update()
 layer=me.uv_layers.new(name='Atlas')
 for f,coords,s in zip(me.polygons,uvs,smooth):
  f.use_smooth=s
  for i,coord in zip(f.loop_indices,coords):layer.data[i].uv=coord
 o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);o.data.materials.append(palette)
 me.calc_loop_triangles()
 models.append((name,len(me.loop_triangles)))
 footprints[name]=[round(f(p[j] for p in v),5) for f in (min,max) for j in range(3)]
 v.clear();faces.clear();uvs.clear();smooth.clear()
def bridge(n,k,cap=True):
 fs=[(j*n+i,j*n+i+n,j*n+(i+1)%n+n,j*n+(i+1)%n) for j in range(k-1) for i in range(n)]
 if cap:fs+=[tuple(range(n)),tuple(reversed(range((k-1)*n,k*n)))]
 return fs
def box(x,y,z,w,h,d,m,b=0):
 a=w*.5;c=d*.5;b=min(a*.42,c*.42,h*.32,b)
 pts=[]
 for dy,t in ([(-h*.5,0),(h*.5,0)] if b==0 else [(-h*.5,b*.52),(-h*.5+b,0),(h*.5-b,0),(h*.5,b*.52)]):
  X=a-t;Z=c-t
  corners=[(X,-Z),(X,Z),(-X,Z),(-X,-Z)] if not b else [(X,-Z+b),(X,Z-b),(X-b,Z),(-X+b,Z),(-X,Z-b),(-X,-Z+b),(-X+b,-Z),(X-b,-Z)]
  pts.extend((x+u,y+dy,z+w) for u,w in corners)
 add(pts,bridge(len(corners),len(pts)//len(corners)),m)
def rod(a,b,r,m,n=7,r2=None):
 start,end=Vector(a),Vector(b);t=(end-start).normalized()
 u=t.orthogonal().normalized();w=u.cross(t)
 add([tuple(p+(u*cos(i*2*pi/n)+w*sin(i*2*pi/n))*s) for p,s in [(start,r),(end,r2 or r)] for i in range(n)],bridge(n,2),m,True)
def cable(points,r,m,n=6):
 for a,b in zip(points,points[1:]):rod(a,b,r,m,n)
def turn(x,y,z,rs,m,n=12,d=1):
 add([(x+rad*cos(i*2*pi/n),y+dy,z+d*rad*sin(i*2*pi/n)) for dy,rad in rs for i in range(n)],bridge(n,len(rs)),m,True)
def label(x,y,z,w,h,i):
 add([(x-w/2,y-h/2,z),(x+w/2,y-h/2,z),(x+w/2,y+h/2,z),(x-w/2,y+h/2,z)],[(0,1,2,3)],(512+i%2*256,256+i//2*256,256),False,[[(0,0),(1,0),(1,1),(0,1)]])
def can(x,y,z,r,h,m):
 turn(x,y,z,[(0,r*.87),(.008,r),(h-.009,r),(h,r*.89)],m,9)
 turn(x,y+h,z,[(0,r*.88),(.013,r*.87)],2,9)
def imports(file,parts,scale=1,center=(0,0,0)):
 before=set(bpy.data.objects)
 bpy.ops.import_scene.gltf(filepath=str(src/(file+'.glb')))
 for o in sorted(set(bpy.data.objects)-before,key=lambda obj:obj.name):
  if o.name not in parts:continue
  mat,limit=parts[o.name]
  o.modifiers.new('Triangulation','TRIANGULATE')
  if limit:
   dec=o.modifiers.new('Budget mobile','DECIMATE');dec.ratio=limit
  obj=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=obj.data
  pts=[obj.matrix_world@p.co for p in me.vertices]
  pts=[((p.x-center[0])*scale,(p.z-center[2])*scale,(-p.y+center[1])*scale) for p in pts]
  uv=me.uv_layers.active.data
  coords=[[tuple(uv[i].uv) for i in f.loop_indices] for f in me.polygons] if isinstance(mat,tuple) else None
  add(pts,[list(f.vertices) for f in me.polygons],mat,True,coords)
 for o in set(bpy.data.objects)-before:bpy.data.objects.remove(o,do_unlink=True)

imports('WaterBottle',{'WaterBottle':((512,0,256),.145)},center=(0,0,-.1302))
seal('gourde')
imports('GlassVaseFlowers',{'Flowers1':((0,256,512),.60),'GlassAlpha':(7,.12)},scale=2)
seal('bouquet')
imports('Avocado',{'Avocado':((768,0,256),.54)},scale=2)
seal('avocat')
imports('CommercialRefrigerator',{'FridgeCase':((0,0,256),0),'FridgeDoor':((0,0,256),0),'FridgeDoorInner':(1,0)},center=(-.033,0,0))
box(0,1.15,-.21,.775,1.51,.036,8)
for row in range(5):
 y=.455+row*.296
 box(0,y,.09,.744,.036,.574,2)
 for j in range(5):
  x=(j-2)*.14;h=rng.uniform(.16,.233)
  can(x,y+.018,.235,.059,h,[9,14,10,5,7][(row+j//3)%5])
  box(x,y+.102,.294,.069,.061,.003,3)
seal('froid')
for name,col in [('sac-bleu',24),('sac-rose',12),('sac-kaki',15)]:
 box(0,.202,-.025,.348,.404,.239,col,.069)
 box(0,.193,.094,.28,.254,.096,28,.03)
 box(0,.178,.117,.274,.204,.068,col,.026)
 box(0,.242,.154,.212,.016,.009,1)
 label(0,.186,.153,.079,.049,2)
 cable([(-.085,.385,0),(-.067,.474,0),(0,.486,0),(.067,.474,0),(.085,.385,0)],.015,0)
 for s in [-1,1]:
  box(s*.174,.135,-.026,.105,.224,.183,col,.026)
  box(s*.191,.213,-.026,.076,.028,.181,0,.009)
  cable([(s*.11,.349,-.116),(s*.14,.271,-.188),(s*.14,.083,-.182),(s*.111,.041,-.111)],.022,0)
  box(s*.103,.333,.087,.033,.116,.024,0)
  box(s*.103,.313,.107,.04,.031,.023,2)
 seal(name)
for name,col,tag in [('secours',5,0),('transit',7,2)]:
 box(0,.133,0,.60,.25,.38,col,.038)
 box(0,.27,0,.616,.057,.396,0,.013)
 box(0,.309,0,.595,.05,.38,col,.011)
 for s in [-1,1]:
  box(s*.211,.246,.199,.061,.099,.024,2,.007)
  box(s*.211,.246,.213,.042,.049,.015,28)
  box(s*.276,.137,0,.037,.273,.397,0,.01)
 cable([(-.09,.312,0),(-.077,.389,0),(.077,.389,0),(.09,.312,0)],.013,1)
 label(0,.142,.192,.212,.118,tag)
 seal(name)
turn(0,0,0,[(0,.06),(.012,.077),(.075,.111),(.081,.11),(.081,.102),(.063,.099)],14,16)
turn(0,.065,0,[(0,.098),(.002,.098)],18,16)
for i in range(9):turn(.065*cos(i*1.9),.067,.055*sin(i*1.9),[(0,.009),(.004,.006)],15,5)
seal('soupe')
box(0,.013,0,.58,.026,.33,1,.012)
for i in [-1,1]:box(0,.032,i*.159,.566,.023,.012,2)
turn(.029,.026,.024,[(0,.09),(.026,.123),(.03,.113),(.02,.089)],14)
for i in range(2):turn(.018,.049+i*.038,.024,[(0,.077),(.029,.086),(.044,.075)],4 if i==0 else 10,10,.63)
turn(-.183,.026,-.036,[(0,.044),(.184,.046),(.222,.022),(.257,.021)],7,10)
can(.213,.026,-.061,.046,.09,13)
label(-.183,.13,.013,.067,.067,1)
seal('plateau')
def binders(x,y,z,n,w):
 for i in range(n):
  a=x+i*w;h=rng.uniform(.218,.324);col=rng.choice([4,19,7,24,21,5,12,10])
  box(a,y+h/2,z,w*.94,h,.234,col)
  box(a,y+h*.68,z+.119,w*.81,.055,.005,3)
  box(a,y+.042,z+.119,w*.91,.014,.006,23)
for name in ['epicerie','rayonnage','reserve']:
 for s in [-1,1]:
  for t in [-1,1]:box(s*.884,1.09,t*.22,.061,2.18,.065,0,.009)
 for j in range(6):
  y=.127+j*.398
  box(0,y,0,1.824,.052,.494,21 if name=='rayonnage' else 1,.01)
  if j==5:continue
  if name=='rayonnage':
   binders(-.792,y+.026,.06,17-j%3,.093)
  elif name=='epicerie':
   for i in range(9-j%3):
    x=-.744+i*.184;h=rng.uniform(.17,.273)
    can(x,y+.026,.047,.079,h,[11,7,10,18,14][(j+i//4)%5])
    label(x,y+.119,.129,.117,.087,3)
  else:
   for i in [-1,0,1]:
    if j%3==0 and i==1:continue
    box(i*.548,y+.158,0,.509,.262,.421,15 if j%2 else 8,.019)
    box(i*.548,y+.283,0,.524,.029,.435,0)
    label(i*.548,y+.162,.213,.157,.077,2)
    for s in [-1,1]:box(i*.548+s*.181,y+.259,.22,.043,.081,.013,2)
 seal(name)
turn(-.054,0,0,[(0,.039),(.178,.044),(.178,.036),(.151,.035)],7)
for i in [-1,1]:rod((-.054,.147,0),(-.054+i*.036,.26,.01),.009,5 if i<0 else 25)
turn(.048,0,0,[(0,.041),(.122,.04),(.142,.017),(.182,.013)],14)
box(.053,.184,.023,.024,.016,.072,1,.004)
seal('toilette')
def towels(x,y,z):
 for j,col in enumerate([8,9,3]):
  box(x+j*.006,y+.04+j*.079,z,.406,.08,.297,col,.024)
  box(x+.124,y+.04+j*.079,z,.021,.081,.301,14 if j<2 else 9,.006)
towels(0,0,0);seal('linge')
turn(0,0,0,[(0,.132),(.023,.126),(.039,.075)],1)
for s in [-1,1]:cable([(0,.026,s*.021),(-.12,.286,s*.021),(.131,.517,s*.021)],.012,2)
for x,y in [(0,.048),(-.12,.286),(.131,.517)]:rod((x,y,-.041),(x,y,.041),.026,0)
turn(.155,.363,0,[(0,.099),(.094,.049),(.155,.041)],7)
turn(.155,.36,0,[(0,.09),(.013,.09)],23)
seal('lampe')
for i,c in enumerate([19,3,7,10]):
 box(i*.005,.02+i*.04,0,.296,.039,.194,c,.006)
 box(i*.005,.02+i*.04,.094,.256,.024,.01,14)
seal('dossiers')
turn(0,0,0,[(0,.05),(.121,.057),(.121,.049),(.098,.046)],8)
for j in range(7):
 x=.057*cos(j*2.4);z=.054*sin(j*2.4);h=rng.uniform(.19,.254)
 rod((x*.43,.105,z*.43),(x,h,z),.009,[13,25,6,9,5,2,16][j],5)
 rod((x,h,z),(x,h+.019,z),.009,10,5,.001)
seal('crayons')
for name in ['soins','retours']:
 for s in [-1,1]:
  for t in [-1,1]:
   x=s*.316;z=t*.222
   rod((x-.023,.05,z),(x+.023,.05,z),.05,0,9)
   rod((x,.056,z),(x,1.027,z),.022,2)
  rod((x,1.027,-.224),(x,1.027,.224),.019,1)
 for y in [.18,.52,.912]:box(0,y,0,.726,.062,.532,2,.018)
 if name=='soins':
  towels(0,.211,0)
  box(0,.698,0,.618,.28,.438,5,.023)
  label(0,.697,.221,.245,.143,0)
  for i in range(5):can(-.249+i*.125,.943,.014,.05,.127+(i%3)*.033,[14,7,5][i%3])
 else:
  binders(-.259,.211,0,8,.071);binders(-.263,.551,0,7,.084)
  box(0,.974,0,.41,.068,.298,11,.012)
 seal(name)
# Hydroponic beds with irrigation risers and rolled leaf margins.
for s in [-1,1]:
 box(s*1.065,1.168,0,.074,2.336,.538,0,.013)
 rod((s*1.01,.067,.196),(s*1.01,2.29,.196),.029,4)
box(0,1.107,-.251,2.12,2.19,.043,8,.01)
box(0,.164,0,2.114,.294,.468,7,.028)
for i in range(3):
 y=.292+i*.666
 box(0,y,0,2.073,.164,.45,9,.021)
 box(0,y+.083,0,1.92,.025,.342,19)
 box(0,y+.66,0,2.086,.082,.475,1,.01)
 box(0,y+.61,.113,2,.027,.161,14)
 for j in range(9):
  x=-.862+j*.216
  for k in range(8):
   t=k*2.4+rng.random();r=rng.uniform(.076,.196);h=rng.uniform(.14,.41)
   P=[(x,y+.082,.013)]
   for along,width,rise in [(.41,.036,.65),(.83,.064,.94),(1.08,.044,1)]:
    for side in [-1,0,1]:
     P.append((x+along*r*cos(t)-side*width*sin(t),y+.08+rise*h-.014*abs(side),.029+along*r*sin(t)+side*width*cos(t)))
   P.append((x+1.23*r*cos(t),y+.057+h,.029+1.23*r*sin(t)))
   fs=[(0,1,2),(0,2,3),(7,10,8),(8,10,9)]
   for l in [1,2,4,5]:fs.append((l,l+3,l+4,l+1))
   add(P,fs,[17,16,15,31][k%4],True)
label(0,.166,.243,.39,.17,3)
seal('culture')
# Water circulation and hose storage.
for s in [-1,1]:
 box(s*.523,.14,0,.211,.28,.698,0,.019)
 cable([(s*.546,.702,0),(s*.546,1.306,0),(s*.42,1.43,0),(0,1.43,0)],.084,1,10)
 for y in [1,1.314]:turn(s*.546,y,0,[(0,.149),(.062,.149)],4)
rod((-.659,.631,0),(.659,.631,0),.341,7,16)
for s in [-1,1]:
 for z in [.52,.62]:rod((s*z,.631,0),(s*(z+.05),.631,0),.371,0,16)
for j in range(12):
 a=j*pi/6
 rod((-.486,.63+.34*cos(a),.34*sin(a)),(.486,.63+.34*cos(a),.34*sin(a)),.03,9)
box(0,1.066,0,.661,.398,.511,8,.022)
rod((0,1.067,.226),(0,1.067,.301),.182,1,16)
rod((0,1.067,.302),(0,1.067,.314),.142,14,16)
rod((0,1.067,.317),(.077,1.149,.317),.009,5)
seal('pompe')
for i in range(15):
 x=i*.021-.156
 rod((x,.36,0),(x+.018,.36,0),.235,0,14)
for s in [-1,1]:
 rod((s*.165,.36,0),(s*.199,.36,0),.29,5,14)
 rod((s*.2,.36,0),(s*.251,.36,0),.09,1,9)
 cable([(s*.224,.044,.262),(s*.224,.362,0),(s*.224,.725,-.227),(s*.224,.862,-.234),(0,.862,-.234)],.021,1)
 rod((s*.198,.067,-.204),(s*.26,.067,-.204),.067,28,10)
 rod((s*.224,.358,0),(s*.224,.067,-.204),.019,1)
seal('touret')
# Jackets pitched on rounded shoulder yokes, boot pairs, hangers.
for s in [-1,1]:
 box(s*.921,1.134,0,.081,2.268,.607,0,.014)
 rod((-.91,1.962,s*.055),(.91,1.962,s*.055),.018,2)
for y in [.115,2.242]:box(0,y,0,1.864,.067,.578,1,.009)
for i,col in enumerate([6,24,12]):
 x=(i-1)*.579
 cable([(x-.197,1.723,0),(x,1.808,0),(x+.193,1.72,0)],.019,4)
 cable([(x,1.793,0),(x,1.986,-.061),(x,1.975,.093)],.014,2)
 turn(x,.833,0,[(0,.21),(.31,.213),(.584,.187),(.837,.23),(.93,.103),(.98,.106)],col,10,.64)
 turn(x,1.04,0,[(0,.216),(.045,.215)],3,10,.64)
 box(x,1.28,.14,.017,.881,.019,0)
 for s in [-1,1]:
  rod((x+s*.149,1.648,0),(x+s*.221,.993,0),.083,col,8,.064)
  rod((x+s*.211,1.154,0),(x+s*.208,1.201,0),.074,3)
  box(x+s*.11,1.24,.118,.123,.149,.063,col,.013)
  turn(x+s*.106,.148,-.046,[(0,.083),(.166,.076),(.322,.09),(.346,.096)],28,8)
  box(x+s*.106,.211,.038,.158,.121,.319,0,.03)
seal('vestes')
box(0,1.119,0,1.363,2.238,.501,0,.016)
for j in range(8):
 for i in [-1,0,1]:
  x=.443*i;y=.192+j*.265
  box(x,y,.242,.418,.239,.047,8 if j%3 else 7)
  box(x,y+.048,.268,.173,.06,.008,3)
  box(x,y+.051,.274,.086,.013,.008,21)
  cable([(x-.075,y-.039,.262),(x-.075,y-.039,.306),(x+.075,y-.039,.306),(x+.075,y-.039,.262)],.011,2,5)
seal('fiches')
box(0,.04,0,.463,.08,.349,8,.017)
box(0,.084,.013,.323,.016,.236,2)
for s in [-1,1]:
 rod((s*.17,.08,-.099),(s*.17,.568,-.099),.025,1)
 box(s*.159,.058,.176,.044,.018,.009,9)
box(0,.549,-.054,.442,.071,.165,1,.011)
cable([(-.172,.533,-.09),(-.088,.675,-.092),(.054,.677,-.098),(.082,.52,.018)],.012,5)
turn(.081,.216,.015,[(0,.031),(.107,.043),(.136,.071),(.313,.07)],8)
rod((.018,.409,.023),(.018,.409,.094),.039,2)
seal('inspection')
for x in [-.731,.731]:
 for z in [-.16,.16]:box(x,.233,z,.054,.466,.054,1,.009)
for y in [.102,.432]:box(0,y,0,1.59,.058,.38,4,.015)
box(0,.512,0,1.582,.142,.434,8,.047)
for x in [-.68,.68]:box(x,.521,0,.054,.14,.437,11,.015)
seal('banquette')
# Five swivels, gas lift, lumbar frame and padded arms.
for i in range(5):
 a=2*pi*i/5
 x,z=.31*cos(a),.31*sin(a)
 rod((0,.155,0),(x,.105,z),.027,1,7,.021)
 rod((x,.048,z),(x,.113,z),.018,2)
 rod((x-.033,.041,z),(x+.033,.041,z),.041,28,9)
turn(0,.099,0,[(0,.063),(.187,.055),(.193,.038),(.33,.038)],1)
box(0,.45,0,.49,.078,.469,0,.024)
box(0,.511,.014,.503,.098,.478,24,.04)
for s in [-1,1]:
 cable([(s*.205,.434,0),(s*.282,.453,0),(s*.282,.713,0)],.023,1)
 box(s*.282,.723,.015,.082,.054,.299,0,.024)
 cable([(s*.137,.435,-.13),(s*.153,.503,-.27),(s*.16,.839,-.317),(s*.126,1.117,-.344)],.023,1)
P=[]
for y,w,z in [(.576,.195,-.258),(.62,.226,-.229),(.741,.211,-.246),(.88,.204,-.273),(1.021,.239,-.282),(1.122,.202,-.292)]:
 for u,t in [(1,-.005),(1,.05),(.83,.062),(0,.037),(-.83,.062),(-1,.05),(-1,-.005),(0,-.038)]:
  P.append((w*u,y,z+t))
add(P,bridge(8,6),24,True)
box(0,.944,-.329,.356,.108,.042,1,.014)
box(0,.944,-.353,.14,.037,.012,4,.004)
seal('fauteuil')
# Ribbed wall backing with coat hooks, key shelf and registration lanyards.
box(0,1.226,-.158,1.771,2.452,.064,19,.016)
for i in range(21):
 x=(i-10)*.084
 box(x,1.242,-.111,.062,2.369,.039,[4,11,4,21][i%4],.006)
for y in [1.71,2.317]:box(0,y,-.079,1.766,.054,.052,0,.008)
for i in [-2,-1,0,1,2]:
 x=i*.34
 cable([(x,1.71,-.074),(x,1.71,.003),(x,1.75,.024)],.013,2)
 if i in [-1,2]:
  cable([(x,1.728,.006),(x+.04,1.524,.022),(x,1.437,.02),(x-.04,1.524,.022),(x,1.728,.006)],.008,29 if i<0 else 25)
  box(x,1.386,.021,.078,.105,.017,28)
  box(x,1.386,.031,.067,.088,.005,3)
  box(x,1.371,.034,.059,.022,.003,8)
box(0,2.063,-.012,1.777,.057,.274,1,.009)
for i in range(2):
 x=-.49+i*.334
 box(x,2.174,0,.30,.156,.218,21,.012)
 box(x,2.26,0,.32,.034,.235,10,.006)
 box(x,2.167,.11,.14,.045,.009,3)
 box(x,2.164,.117,.086,.01,.005,19)
seal('patere')

glb=out/'vie.glb'
bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False,export_yup=True)
raw=glb.read_bytes();glb.with_suffix('.glb.gz').write_bytes(gzip.compress(raw,compresslevel=9,mtime=0));glb.unlink()
(root/'dist/aegis-vie-catalogue.js').write_text('// Generated by tools/blender/aegis_vie.py\nexport const bytes='+str(len(raw))+';\nexport const catalogue=Object.freeze('+json.dumps(dict(models),indent=1)+');\nexport const bounds=Object.freeze('+json.dumps(footprints,indent=1)+');\n')
palette.use_nodes=True
nodes=palette.node_tree.nodes
for filename,uses in [('vie.webp',['Base Color','Alpha']),('vie-rm.webp',['Roughness','Metallic'])]:
 tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(out/filename));tex.image.pack()
 tex.location=(-740,0 if len(nodes)<4 else -400)
 if uses[0]=='Roughness':
  tex.image.colorspace_settings.name='Non-Color'
  sep=nodes.new('ShaderNodeSeparateColor');sep.location=(-395,-380)
  palette.node_tree.links.new(tex.outputs[0],sep.inputs[0]);slots=[sep.outputs[1],sep.outputs[2]]
 else:slots=[tex.outputs[0],tex.outputs[1]]
 for k,l in zip(uses,slots):palette.node_tree.links.new(l,nodes.get('Principled BSDF').inputs[k])
for i,o in enumerate(bpy.context.scene.objects):o.location=((i%6-3)*2.65,(i//6)*2.45,0)
bpy.ops.outliner.orphans_purge(do_recursive=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(art/'AEGIS-Vie.blend'),compress=True)
print('PACK',models,len(raw))
