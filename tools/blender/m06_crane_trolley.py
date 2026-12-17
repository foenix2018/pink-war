"""Static trolley for Pink Wars M06. Geometry in game-world metres.
blender -b -t 2 -P m06_crane_trolley.py -- source.blend standard.glb compact.glb
"""
import bpy
import bmesh
import math
import sys
from pathlib import Path
from mathutils import Vector

COMPACT = False
MATERIALS = {
 'pressPaint': ((.55,.305,.066), .28,.59),
 'steel': ((.31,.33,.36), .76,.38),
 'plate': ((.19,.20,.215), .68,.48),
 'oxidised': ((.16,.116,.088), .58,.75),
 'dark': ((.050,.048,.045), .42,.70),
 'grease': ((.037,.041,.045), .54,.35),
 'ledYellow': ((1,.47,.055), 0,.36),
}
SECTIONS = (
 '01 · Bogies — roues de roulement et paliers',
 '02 · Traverses caissonnées — acier et ocre de sécurité',
 '03 · Motoréducteur — frein, tambour et moufle',
 '04 · Conduits, capteurs et détails de maintenance',
)

def reset():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 for name,(color,metal,rough) in MATERIALS.items():
  mat=bpy.data.materials.new(name)
  mat.diffuse_color=(*color,1.0);mat.use_nodes=True
  bsdf=mat.node_tree.nodes.get('Principled BSDF')
  bsdf.inputs['Base Color'].default_value=(*color,1)
  bsdf.inputs['Metallic'].default_value=metal
  bsdf.inputs['Roughness'].default_value=rough
  if name=='ledYellow':
   bsdf.inputs['Emission Color'].default_value=(*color,1)
   bsdf.inputs['Emission Strength'].default_value=1.2
 for name in SECTIONS:
  col=bpy.data.collections.new(name)
  bpy.context.scene.collection.children.link(col)
 bpy.context.scene['game-world centre']=(16,10.8,22)
 bpy.context.scene['existing rails']=(20,24)
 bpy.context.scene['unchanged hanger top']=(16,10.75,21.915)

def W(x,y,z):
 return (16+x,-22-z,10.8+y)

def mesh(name,mat,v,f,section=0,bevel=0,detail=False):
 data=bpy.data.meshes.new(name)
 data.from_pydata([W(*a) for a in v],[],f)
 bm=bmesh.new();bm.from_mesh(data)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 bm.to_mesh(data);bm.free();data.update()
 ob=bpy.data.objects.new(name,data)
 bpy.context.scene.collection.children[section].objects.link(ob)
 data.materials.append(bpy.data.materials[mat])
 ob['detail']=detail
 if bevel and (not COMPACT or bevel>.021):
  mod=ob.modifiers.new('Arêtes mécaniques cassées','BEVEL')
  mod.width=bevel;mod.segments=1;mod.affect='EDGES';mod.angle_limit=.4
  normals=ob.modifiers.new('Normales de surface pondérées','WEIGHTED_NORMAL')
  normals.keep_sharp=True
 return ob

def box(name,mat,x,y,z,sx,sy,sz,section=0,bevel=.014,detail=False):
 v=[(x+i*sx/2,y+j*sy/2,z+k*sz/2) for i,j,k in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
 return mesh(name,mat,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],section,bevel,detail)

def prism(name,mat,face,z1,z2,section=0,bevel=.015,detail=False):
 n=len(face)
 v=[(x,y,z) for z in (z1,z2) for x,y in face]
 return mesh(name,mat,v,[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],section,bevel,detail)

def profile(name,mat,a,b,rings,n=16,section=0,detail=False,smooth=True,closed=True):
 A,B=Vector(a),Vector(b)
 normal=(B-A).normalized()
 u=normal.cross(Vector((0,1,0)))
 if u.length<.05:u=normal.cross(Vector((1,0,0)))
 u.normalize(); v=normal.cross(u)
 verts=[]
 loop=not closed and rings[0]==rings[-1]
 if loop:rings=rings[:-1]
 for along,r in rings:
  P=A.lerp(B,along)
  verts.extend(list(P+r*(u*math.cos(2*math.pi*i/n)+v*math.sin(2*math.pi*i/n))) for i in range(n))
 faces=[(j*n+i,j*n+(i+1)%n,((j+1)%len(rings))*n+(i+1)%n,((j+1)%len(rings))*n+i) for j in range(len(rings) if loop else len(rings)-1) for i in range(n)]
 if closed: faces += [tuple(reversed(range(n))),tuple(range((len(rings)-1)*n,len(rings)*n))]
 obj=mesh(name,mat,verts,faces,section,0,detail)
 if smooth:
  for p in obj.data.polygons:p.use_smooth=len(p.vertices)==4 and len(rings)>2
 return obj

def pin(name,mat,a,b,r,n=12,section=0,detail=False):
 return profile(name,mat,a,b,[(0,r),(1,r)],max(6,2*int(n*.375)) if COMPACT else n,section,detail,False)

def hoop(name,mat,x,y,z,r,depth,w,axis='z',section=2,detail=False,n=18):
 # Axial profile folds in to make a one-piece ring with an open centre.
 a,b=((x,y,z-depth/2),(x,y,z+depth/2)) if axis=='z' else (((x-depth/2,y,z),(x+depth/2,y,z)) if axis=='x' else ((x,y-depth/2,z),(x,y+depth/2,z)))
 return profile(name,mat,a,b,[(0,r),(1,r),(1,r-w),(0,r-w),(0,r)],n,section,detail,False,False)

def route(name,mat,points,r,n=8,section=3,detail=False):
 # A single continuous mesh round gradual bends in the conduit.
 data=[]
 nl=len(points)
 for j,p in enumerate(points):
  centre=Vector(p)
  normal=(Vector(points[min(nl-1,j+1)])-Vector(points[max(0,j-1)])).normalized()
  u=normal.cross(Vector((0,0,1)))
  if u.length<.1:u=normal.cross(Vector((0,1,0)))
  u.normalize();v=normal.cross(u)
  data.extend(list(centre+r*(u*math.cos(2*math.pi*i/n)+v*math.sin(2*math.pi*i/n))) for i in range(n))
 faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(nl-1) for i in range(n)]
 return mesh(name,mat,data,faces+[tuple(reversed(range(n))),tuple(range((nl-1)*n,nl*n))],section,0,detail)

def bogies():
 # Lower existing rails: height centre .00, top .26; z half-width .24.
 # Existing diagonal bracing is only .24 wide in z (inside edge .12).
 # Treads sit on the inner ledge from .142 to .232, flange just beyond .24.
 for side in (-1,1):
  rail=2.0*side
  z=lambda inset:rail-side*inset
  box('Longeron central du bogie','oxidised',0,.587,z(.46),2.95,.36,.33,bevel=.043)
  box('Semelle nervurée du bogie','steel',0,.735,z(.49),2.77,.102,.41)
  for xx in (-1.015,1.015):
   wheel=((xx,.531,z(.143)),(xx,.531,z(.233)))
   profile('Bandage de roulement et chanfreins','steel',*wheel,[(0,.261),(.15,.271),(.85,.271),(1,.261)],20)
   profile('Boudin de guidage intérieur','plate',(xx,.531,z(.232)),(xx,.531,z(.294)),[(0,.261),(.222,.261),(.43,.289),(.77,.289),(1,.267)],20)
   pin('Axe traversant du bogie','steel',(xx,.531,z(.169)),(xx,.531,z(.692)),.101,12)
   pin('Palier démontable du bogie','oxidised',(xx,.531,z(.55)),(xx,.531,z(.696)),.179,16)
   hoop('Bague de palier', 'steel',xx,.531,z(.703),.160,.040,.034,section=0,n=16)
   pin('Couvercle graissé','grease',(xx,.531,z(.697)),(xx,.531,z(.746)),.106,14)
   for i in range(4):
    a=math.tau*i/4+math.pi/4
    bx=xx+.133*math.cos(a);by=.531+.133*math.sin(a)
    pin('Goujon de flasque','steel',(bx,by,z(.708)),(bx,by,z(.739)),.024,6,detail=True)
  for s in (-1,1):
   box('Entretoise de guidage intérieure','plate',s*1.41,.577,z(.42),.209,.394,.337,bevel=.038)
   box('Tampon frontal de fin de course','grease',s*1.549,.587,z(.415),.100,.24,.224,bevel=.023)
   box('Joue du tampon — ocre usé','pressPaint',s*1.462,.590,z(.53),.179,.283,.090,bevel=.019)
  # Rail sweepers clear the end of each flange and attach to the underside frame.
  for s in (-1,1):
   box('Support chasse-débris','steel',s*1.388,.388,z(.41),.106,.215,.19)
   box('Bavette chasse-débris','oxidised',s*1.435,.307,z(.295),.106,.082,.106)
  box('Cornière de liaison du bogie','steel',0,.615,z(.665),2.18,.258,.225,bevel=.023)

def beams():
 # Two cross beams, not a closed top: the drive is visible through and below them.
 for i in (-1,1):
  x=i*.89
  box('Âme de la traverse peinte','pressPaint',x,.647,0,.177,.323,3.21,1,.028)
  box('Semelle inférieure de traverse','oxidised',x,.465,0,.370,.110,3.22,1,.018)
  box('Table supérieure de traverse','pressPaint',x,.827,0,.397,.106,3.28,1,.025)
  for side in (-1,1):
   z=side*1.36
   box('Platine boulonnée de traverse','steel',x,.641,z,.463,.450,.177,1,.036)
   for off in (-.166,.166):
    for yy in (.54,.756):
     pin('Tête de vis de connexion','steel',(x+off,yy,z-side*.087),(x+off,yy,z-side*.121),.031,6,1,True)
   # Web stiffeners form readable ribs yet do not fill the centre.
   z1,z2=sorted((side*.83,side*.88))
   prism('Gousset triangulaire de traverse','plate',[(x-.174,.516),(x+.174,.516),(x+.072,.776),(x-.072,.776)],z1,z2,1,.012,True)
 for side in (-1,1):
  box('Longeron du châssis de levage','steel',0,.650,side*.584,1.56,.240,.138,1,.021)
  box('Appui anti-vibration moteur','grease',0,.530,side*.551,1.42,.091,.171,1,.010)
  for xx in (-.42,.42):
   box('Patte de suspension vissée','plate',xx,.401,side*.46,.242,.210,.161,1,.028)

def hoist():
 # Compact split castings leave the bottom central takeoff under the chain.
 # The original hanger reaches the pivot at world (16,10.75,21.915).
 z=-.085
 frame=[(-.596,.197),(-.565,.100),(-.416,.052),(.420,.052),(.554,.122),(.575,.370),(.462,.471),(-.448,.471),(-.589,.397)]
 for face in (-1,1):
  zz=z+face*.385
  prism('Carter nervuré en fonte','pressPaint',frame,zz-.095,zz+.095,2,.028)
  prism('Plaque de visite vissée','plate',
       [(-.450,.19),(-.435,.125),(.350,.125),(.463,.180),(.463,.345),(.388,.403),(-.409,.403),(-.450,.348)],
       zz+min(face*.087,face*.122),zz+max(face*.087,face*.122),2,.024)
  for a in (-.383,.388):
   for y in (.203,.340):
    pin('Vis de plaque de visite','steel',(a,y,zz+face*.122),(a,y,zz+face*.151),.025,6,2,True)
  for a in (-.17,-.045,.080,.205):
   box('Nervure du couvercle','steel',a,.261,zz+face*.122,.043,.125,.043,2,.012,True)
 box('Fond du châssis de palan','oxidised',0,.190,z,.82,.162,.77,2,.032)
 # Ring profile around a visible drum, gearbox and finned electric motor.
 profile('Tambour — joues et profil de gorge','steel',(-.438,.308,z),(.235,.308,z),
         [(0,.154),(.10,.214),(.19,.213),(.23,.145),(.77,.145),(.81,.213),(.91,.214),(1,.154)],16,2)
 for i in range(3):
  hoop('Bague de renvoi interne','grease',-.235+i*.113,.308,z,.168,.026,.029,'x',2,True,16)
 profile('Carter de réducteur à deux étages','oxidised',(.295,.323,z),(.561,.323,z),
         [(0,.242),(.14,.269),(.48,.269),(.61,.231),(.88,.231),(1,.208)],16,2)
 profile('Corps du moteur de levage','plate',(.550,.323,z),(1.227,.323,z),[(0,.182),(.15,.206),(.79,.206),(1,.171)],18,2)
 for i in range(7):
  x=.634+i*.075
  pin('Ailette de refroidissement du moteur','oxidised',(x,.323,z),(x+.026,.323,z),.241,16,2,i%2==1)
 profile('Couvercle de ventilateur embouti','steel',(1.138,.323,z),(1.263,.323,z),[(0,.225),(.53,.225),(1,.188)],18,2)
 pin('Grille de ventilateur en retrait','dark',(1.265,.323,z),(1.280,.323,z),.168,18,2)
 for y in (-.105,-.061,-.013,.037,.082,.121):
  width=2*math.sqrt(.153**2-y*y)
  box('Lame du carter de ventilateur','plate',1.281,.323+y,z,.019,.016,width,2,.004,True)
 pin('Flasque du frein ressort','plate',(-.508,.317,z),(-.856,.317,z),.213,16,2)
 profile('Capot amorti du frein','pressPaint',(-.848,.317,z),(-.983,.317,z),[(0,.212),(.28,.225),(.69,.225),(1,.169)],16,2)
 pin('Bouchon de contrôle du frein','steel',(-.969,.317,z),(-1.020,.317,z),.091,10,2)
 # Captive hanger cue: the lower collar admits the entire swept hanger top,
 # including its existing ±0.025 rad swing, without colliding with the lip.
 # Funnel below is decorative, and intentionally does not animate or replace the chain.
 hoop('Collet articulé — débouché du palan','oxidised',0,.045,z,.201,.120,.058,'y')
 hoop('Anneau-guide inférieur durci','steel',0,-.038,z,.207,.043,.022,'y')
 for side in (-1,1):
  box('Chape du collet','steel',side*.174,.084,z,.090,.139,.301,2,.020)

def connections():
 box('Boîtier électrique étanche','dark',.773,.567,.378,.428,.258,.266,3,.038)
 box('Trappe nervurée du boîtier','plate',.773,.562,.524,.355,.194,.035,3,.017)
 box('Témoin d’état ambré de faible taille','ledYellow',.871,.562,.546,.060,.047,.015,3,.005)
 for x in (.647,.899):
  for y in (.639,.482):
   pin('Vis du coffret','steel',(x,y,.535),(x,y,.553),.018,6,3,True)
 # Real cable terminations, right on flanges; no floating sensor body.
 route('Gaine de puissance moteur','grease',[(.835,.435,.399),(.815,.407,.353),(.792,.350,.273),(.788,.320,.232),(.788,.318,.118)],.030)
 pin('Presse-étoupe moteur','steel',(.788,.318,.108),(.788,.318,.178),.048,8,3)
 route('Conduit de commande du frein et retour','dark',[(.545,.579,.460),(.393,.566,.478),(-.455,.566,.478),(-.650,.549,.418),(-.724,.480,.316),(-.744,.446,.113)],.025)
 pin('Presse-étoupe du frein','steel',(-.744,.446,.092),(-.744,.446,.150),.042,8,3)
 for i in (-.37,.35):
  box('Collier vissé de conduit','steel',i,.562,.476,.046,.078,.073,3,.01,True)
 for side in (-1,1):
  box('Butée du capteur de fin de course','steel',1.298,.593,side*1.183,.201,.125,.155,3,.018)
  box('Capteur monté sur butée','dark',1.312,.597,side*1.098,.110,.077,.088,3,.017,True)

def pack(path,compact):
 bins={}
 for ob in list(bpy.context.scene.objects):
  if compact and ob.get('detail'):
   bpy.data.objects.remove(ob,do_unlink=True);continue
  mat=ob.data.materials[0].name
  bins.setdefault((mat,'detail' if ob.get('detail') else 'solid'),[]).append(ob)
 for (mat,variant),items in sorted(bins.items()):
  bpy.ops.object.select_all(action='DESELECT')
  for o in items:o.select_set(True)
  bpy.context.view_layer.objects.active=items[0]
  bpy.ops.object.convert(target='MESH')
  if len(items)>1:bpy.ops.object.join()
  bpy.context.object.name=f'CraneTrolley0_{variant}_{mat}'
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_apply=True,export_yup=True)

if __name__=='__main__':
 args=sys.argv[sys.argv.index('--')+1:]
 reset()
 bogies();beams();hoist();connections()
 bpy.ops.wm.save_as_mainfile(filepath=str(Path(args[0]).resolve()),compress=True)
 pack(Path(args[1]).resolve(),False)
 if len(args)>2:
  COMPACT=True
  reset()
  bogies();beams();hoist();connections()
  pack(Path(args[2]).resolve(),True)
