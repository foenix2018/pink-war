"""PINK WARS — Coffre de données du Directoire, dimensions canoniques."""
import bpy, math, sys, random
from pathlib import Path
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
random.seed(107)
def mat(name,c,r=.88,m=0,e=0):
 a=bpy.data.materials.new(name);a.diffuse_color=(*c,1);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m
 if e:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=e
 return a
def v(x,y,z):return (x,-z,y)
def obj(name,verts,faces,m):
 g=bpy.data.meshes.new(name);g.from_pydata(verts,[],faces);g.update()
 o=bpy.data.objects.new(name,g);S.collection.objects.link(o);g.materials.append(m);return o
def box(name,x,y,z,w,h,d,m,b=0):
 pts=[v(x+u*w*.5,y+q*h*.5,z+t*d*.5) for q in (-1,1) for u,t in ((-1,-1),(1,-1),(1,1),(-1,1))]
 o=obj(name,pts,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],m)
 if b:
  be=o.modifiers.new('Chanfrein réel','BEVEL');be.width=b;be.segments=1
 return o
def bar(name,a,b,r,m,n=8):
 a,b=Vector(v(*a)),Vector(v(*b));d=b-a
 q=d.to_track_quat('Z','Y')
 vs=[tuple(a+q@Vector((r*math.cos(j*2*math.pi/n),r*math.sin(j*2*math.pi/n),z))) for z in (0,d.length) for j in range(n)]
 return obj(name,vs,[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],m)
def text(name,message,x,y,z,size,m,fac=1):
 t=bpy.data.curves.new(name,'FONT');t.body=message;t.size=size;t.extrude=.003;t.align_x='CENTER';t.materials.append(m)
 o=bpy.data.objects.new(name,t);S.collection.objects.link(o);o.location=v(x,y,z);o.rotation_euler=(math.pi/2,0,0 if fac==1 else math.pi)
 return o
zone='BasNiveaux'
orig_obj=obj
def obj(name,verts,faces,m):return orig_obj(zone+'|'+name,verts,faces,m)
beton=mat('Patine du béton fracassé · béton des Bas-Niveaux',(.19,.198,.202),.89)
seuil=mat('Patine du béton fracassé · dalle de service',(.135,.145,.150),.56)
steel=mat('Acier brossé · inox d’hôpital',(.236,.265,.255),.48,.67)
fer=mat('Acier thermolaqué · portiques',(.060,.078,.084),.60,.53)
rust=mat('Métal nu rouille · conduites',(.23,.135,.075),.76,.41)
cer=mat('Carrelage technique · faïence du dispensaire',(.35,.422,.406),.62)
plast=mat('Résine technique vert-de-gris',(.094,.22,.21),.56)
greige=mat('Enduit minéral du dispensaire',(.52,.56,.52),.92)
cloth=mat('Tissu effiloché · matelas civil',(.382,.423,.389),.87)
linen=mat('Toile blanche froissée',(.56,.60,.525),.92)
blankets=[mat('Drap plié / '+str(i),c) for i,c in enumerate([(.197,.34,.31),(.28,.287,.208),(.245,.264,.296)])]
rubber=mat('Caoutchouc des roues',(.031,.035,.038),.88)
brass=mat('Laiton des volants',(.40,.28,.14),.60,.47)
ochre=mat('Signalisation ocre patinée',(.42,.27,.11),.82)
pink=mat('Diffuseur rose des gaines',(.74,.098,.255),.47,0,2.4)
white=mat('Diffuseur givré',(.70,.81,.76),.49,0,1.9)
amber=mat('Diffuseur jaune ancien',(.88,.52,.24),.53,0,2.1)
green=mat('Diffuseur témoin réarmement',(.14,.79,.53),.53,0,1.2)
glass=mat('Vitrage armé en feuillure',(.40,.54,.52),.40,.07)
glass.surface_render_method='BLENDED'
glass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.31
paper=mat('Papier jauni · registre',(.63,.51,.34),.87)
wood=mat('Bois · vieux stratifié de dispensaire',(.22,.15,.09),.83)
def slab(x,z,w,d,m):box('Dalle continue',x,-.128,z,w,.258,d,m,.007)
def tube(name,ps,r,m,n=8):
 for a,b in zip(ps,ps[1:]):bar(name,a,b,r,m,n)
def pillar(x,z,h=3.0):
 box('Pied renforcé et tête boulonnée',x,h*.5,z,.24,h,.28,fer,.025)
 for y in (.22,h-.21):box('Ancrage à la maçonnerie',x,y,z,.39,.09,.43,steel,.025)
def lamp(x,y,z,c,axis='x'):
 w,d=(1.34,.19) if axis=='x' else (.19,1.34)
 box('Corps de luminaire à joint',x,y,z,w,.145,d,fer,.026)
 box('Diffuseur sous châssis',x,y-.068,z,w*.94,.032,d*.77,c,.010)
def wax(x,y,z,w,h,d,m):
 # Segmented profile for a padded pillow or mattress, with a lowered edge.
 verts=[v(x+u*w*.5,y+q*h*.5,z+t*d*.5) for u,q,t in
  [(-1,-1,-.82),(1,-1,-.82),(1,-1,.82),(-1,-1,.82),(-.86,1,-1),(.86,1,-1),(.86,1,1),(-.86,1,1)]]
 o=obj('Coussin textile galbé',verts,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],m)
 b=o.modifiers.new('Rembourrage','BEVEL');b.width=.065;b.segments=2
plate=mat('Acier thermolaqué · tôle charbon',(.066,.082,.094),.65,.43)
silver=mat('Acier brossé · racks blindés',(.19,.235,.261),.56,.64)
base=mat('Carrelage technique · dalles de salle serveur',(.195,.229,.237),.68,.22)
chill=mat('Verre optique froid',(.093,.62,.75),.36,.1,2.4)
heat=mat('Voyants circuits haut régime',(.88,.16,.09),.44,0,1.6)
rub=mat('Caoutchouc de gaine noire',(.014,.028,.031),.8)
iron=mat('Coffre · acier bleui des baies',(.089,.132,.158),.62,.53)
satin=mat('Coffre · inox industriel satiné',(.174,.216,.233),.60,.55)
blackout=mat('Coffre · résine noire du tableau',(.018,.040,.051),.66)
fine_blue=mat('Coffre · écran de diagnostic cyan',(.105,.454,.543),.45,0,1.43)
terminal_glass=mat('Coffre · verre fumé du terminal',(.061,.189,.247),.24,.15)
terminal_glass.surface_render_method='BLENDED'
terminal_glass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.27
harness=[mat('Coffre · gaine repérée '+n,c,.76,.10) for n,c in [('bleu',(.043,.115,.151)),('brun oxyde',(.172,.069,.043)),('graphite',(.049,.064,.071))]]

zone='CoffreSocle02'
slab(-27,-89.04,26.24,14.18,base)
for x,z,w,h,d in [(-27,-96.1,26.2,5.75,.28),(-27,-81.97,26.2,5.75,.34),(-40.1,-89, .32,5.75,14.1)]:
 box('Mur coupe-feu en panneaux structuraux',x,h*.5,z,w,h,d,beton,.068)
box('Plafond des modules coupe-feu',-27,5.63,-89,26.2,.35,14.15,plate,.057)
for j in range(10):
 x=-39.0+j*2.7
 for z in [-95.8,-82.25]:
  box('Joint et pilastre des cloisonnements',x,2.41,z,.38,4.74,.34,steel,.037)
for x in [-37,-33,-29,-25,-21,-17]:
 box('Traverse et fixation de réseau',x,4.95,-89,.32,.52,13.50,plate,.045)
 for z in [-93.55,-88.9,-84.4]:lamp(x,4.68,z,chill)
 for z in [-92.5,-86.05]:
  box('Goulotte au plafond et raidisseurs',x,4.52,z,3.15,.22,.33,silver,.039)
  for n in range(4):box('Fixation de plateau perforé',x-.9+n*.58,4.40,z,.18,.054,.46,steel,.010)
# Les dalles et leurs joints sont fournis par le plancher technique déjà posé.
def rack(x,z,i):
 box('Baie serveur à quatre montants',x,1.43,z,.96,2.73,1.48,iron,.033)
 for s in [-1,1]:
  for side in [-1,1]:
   box('Montant incrusté de baie',x+s*.43,1.41,z+side*.685,.087,2.76,.114,satin,.012)
  zz=z+s*.741
  for j in range(8):
   y=.43+j*.263;typ=(i+j+(1 if s>0 else 0))%4
   box('Tiroir de stockage en feuillure',x,y,zz,.78,.197,.038,satin if typ in [0,2] else iron,.015)
   if typ in [0,3]:
    for dx in [-.239,.239]:
     box('Ancrage de tirette du tiroir',x+dx,y,zz+s*.020,.068,.071,.047,iron)
    box('Tirette repliée du tiroir',x,y,zz+s*.039,.490,.039,.037,iron)
   else:
    for k in range(4):
     box('Fente découpée du module',x-.263,y-.058+k*.038,zz+s*.023,.18,.015,.013,blackout)
    box('Port noir encastré',x+.087,y,zz+s*.020,.101,.054,.024,blackout)
    box('Bague de connecteur',x+.088,y,zz+s*.035,.068,.030,.013,satin)
   if (i+j)%3!=0:
    box('Témoin encastré de canal',x+.299,y+.06,zz+s*.022,.038,.025,.013,chill if (i+j)%4 else heat)
  box('Pied ventilé sous les tiroirs',x,.207,zz,.76,.168,.034,iron,.008)
  for y in [.161,.207,.251]:box('Lumière de plinthe ventilée',x,y,zz+s*.023,.61,.018,.012,blackout)
 # Removable, recessed-looking side skins; also readable from the walkway.
 for side in [-1,1]:
  xf=x+side*.474
  box('Flanc démontable de baie',xf,1.42,z,.031,2.52,1.30,iron,.012)
  for zz in [z-.598,z+.598]:
   box('Pli de rigidité du flanc',xf+side*.024,1.42,zz,.018,2.36,.039,satin)
  for y in [.636,1.91]:
   for slot in range(5):box('Fente emboutie du panneau latéral',xf+side*.029,y+slot*.063,z,.014,.026,.81,blackout)
  box('Cartouche de maintenance du flanc',xf+side*.030,1.458,z+.336,.016,.145,.263,satin,.008)
 for xx in [x-.28,x+.28]:
  bar('Colonne de câblage et raccord',(xx,2.79,z),(xx,3.98,z),.035,rub,7)
  bar('Presse-étoupe à la tête de la baie',(xx,2.75,z),(xx,2.85,z),.056,satin,7)
for n,x in enumerate([-34,-30,-26]):
 zone=f'CoffreBaies{n}'
 for i in range(5):rack(x,-93.14+i*1.56,i+n)
 for i in range(3):
  z=-93.14+i*1.56
  for j in [-1,0,1]:
   dx=j*.086
   tube('Faisceau descendant bridé vers la baie',[(x-.31+dx,4.51,z-.48),(x-.29+dx,4.24,z-.31),(x-.215+dx,3.68,z-.17),(x-.108+dx,3.10,z-.08),(x-.04+dx,2.79,z)],.022,harness[j],7)
  for y,xx,zz in [(3.2,x-.13,z-.094),(3.75,x-.23,z-.182)]:
   box('Bride plate de routage de fibre',xx,y,zz,.226,.069,.085,satin)
zone='CoffrePoste02'
box('Table d’intervention à chant inox',-18.6,1.02,-85.36,2.25,.126,.78,satin,.036)
box('Rail de façade de la table',-18.6,.982,-85.731,2.14,.095,.041,iron,.011)
for x in [-19.45,-17.74]:
 box('Piétement creux avec renfort de fixation',x,.511,-85.36,.22,.91,.65,iron,.031)
 box('Semelle réglable du poste',x,.047,-85.36,.29,.085,.69,satin,.018)
box('Socle de l’écran avec rotule en retrait',-18.51,1.104,-85.24,.54,.044,.341,iron,.013)
bar('Pivot du terminal masqué par son boîtier',(-18.51,1.126,-85.21),(-18.51,1.325,-85.21),.056,satin,10)
box('Boîtier blindé du terminal',-18.51,1.485,-85.25,.94,.653,.238,iron,.042)
box('Cadre avant du terminal',-18.51,1.481,-85.378,.838,.553,.049,satin,.014)
box('Matrice sombre en retrait',-18.51,1.48,-85.405,.767,.476,.016,blackout,.008)
for i in range(7):
 w=.19+(i%4)*.111
 box('Lignes d’interface · déchiffrement',-18.79+w*.5,1.31+i*.053,-85.417,w,.013,.008,fine_blue,.002)
box('Verre translucide du terminal',-18.51,1.482,-85.427,.766,.469,.012,terminal_glass,.008)
box('Coque clavier étanche',-18.00,1.110,-85.576,.62,.042,.261,satin,.012)
for row in range(3):
 for col in range(9):box('Touche basse du clavier',-18.235+col*.056,1.139,-85.671+row*.069,.042,.029,.045,blackout,.004)
for x in [-18.913,-18.561]:
 box('Butée latérale de station de module',x,1.099,-85.62,.040,.056,.321,iron,.008)
box('Prise fixe à l’arrière du berceau',-18.74,1.105,-85.467,.331,.077,.049,satin,.010)
tube('Câble de données vers la sous-face',[(-18.80,1.168,-85.430),(-18.85,1.122,-85.417),(-19.33,1.10,-85.315),(-19.44,.997,-85.31),(-19.45,.64,-85.34)],.021,harness[0],7)
zone='CoffreModule02'
box('Module déchiffrable amovible',-18.74,1.124,-85.62,.271,.098,.252,harness[1],.022)
box('Cornière métallique du module',-18.74,1.172,-85.622,.248,.021,.230,satin,.010)
box('Insert isolant du module',-18.74,1.184,-85.619,.180,.012,.166,blackout,.005)
bar('Voyant du module amovible',(-18.817,1.194,-85.678),(-18.677,1.194,-85.678),.011,fine_blue,6)
zone='CoffrePoste02'
for x in [-22,-19,-16.5]:
 box('Unité de climatisation suspendue',x,3.97,-82.76,1.32,.68,.78,plate,.069)
 for i in range(7):
  box('Grille de soufflage à lames',x-.43+i*.14,3.94,-83.172,.068,.37,.036,silver,.008)
for x in [-37.59,-24.29,-18.95]:
 lamp(x,3.82,-95.868,heat)
# World UVs and batches: compact deterministic equal-material buckets.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get();buckets={}
for o in sorted(list(S.objects),key=lambda p:p.name):
 e=o.evaluated_get(deps);m=bpy.data.meshes.new_from_object(e)
 if not m.polygons or not m.materials:continue
 m.transform(o.matrix_world);m.calc_loop_triangles()
 material=m.materials[0];chunk=(o.name.split('|',1)[0],material)
 if chunk not in buckets:buckets[chunk]=[[],[]]
 verts,faces=buckets[chunk];off=len(verts);verts.extend([tuple(w.co) for w in m.vertices]);faces.extend([[off+i for i in p.vertices] for p in m.polygons]);bpy.data.meshes.remove(m)
for o in list(S.objects):bpy.data.objects.remove(o,do_unlink=True)
for (section,material),(verts,faces) in sorted(buckets.items(),key=lambda i:(i[0][0],i[0][1].name)):
 o=orig_obj(section+'_'+material.name,verts,faces,material);uv=o.data.uv_layers.new(name='SurfaceUV')
 for p in o.data.polygons:
  axis=max(range(3),key=lambda j:abs(p.normal[j]));a,b=[i for i in range(3) if i!=axis]
  for l in p.loop_indices:
   co=o.data.vertices[o.data.loops[l].vertex_index].co;uv.data[l].uv=(co[a]/2.4,co[b]/2.4)
 o.select_set(True)
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out/'coffre-de-donnees.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'coffre-de-donnees.blend'),compress=True)

