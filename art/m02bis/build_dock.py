"""PINK WARS — Quai terminal du Directoire, dimensions canoniques."""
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
cast=mat('Patine du béton fracassé · béton du quai',(.168,.185,.193),.86)
charcoal=mat('Acier thermolaqué · tôle charbon',(.049,.064,.071),.61,.67)
titan=mat('Acier brossé · ferrures de quai',(.155,.214,.23),.50,.66)
yellow=mat('Acier peint · jaune usé des ponts roulants',(.39,.251,.083),.64,.46)
azure=mat('Diffuseur industriel blanc-bleu',(.45,.69,.79),.46,.0,1.90)
vermilion=mat('Diffuseur balise d’urgence',(.95,.11,.08),.44,0,2.1)
hazard=mat('Peinture d’allée du quai',(.499,.367,.151),.82)
prison=mat('Acier peint · conteneur sanitaire mat',(.152,.227,.221),.58,.60)
proof=mat('Bois · réemploi du quai',(.205,.149,.095),.83)
joint=mat('Quai · joint graphite',(.029,.039,.048),.94)
deck=mat('Béton gris · dalle de manutention du quai',(.11,.145,.164),.87)
enamel=mat('Quai · acier laqué anthracite',(.067,.098,.116),.63,.47)
inox=mat('Quai · inox patiné des fixations',(.194,.240,.256),.58,.62)
readout=mat('Quai · matrice d’écran sombre',(.019,.046,.057),.56,.14)
ink=mat('Quai · mesure cyan sous verre',(.125,.482,.524),.48,0,1.10)
lens=mat('Quai · verre optique',(.116,.227,.259),.24,.12)
lens.surface_render_method='BLENDED'
lens.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.27

zone='QuaiGrosOeuvre02'
slab(30,-89.10,32.36,14.18,deck)
# Broken-bond expansion joints, kept flush along the central cargo lane.
for z in [-93.82,-90.42,-86.91,-84.23]:
 box('Joint élastomère de dalle',30,.003,z,31.71,.0034,.023,joint)
for a,b,xs in [(-95.07,-93.82,[19.84,25.39,32.16,40.31]),(-93.82,-90.42,[16.31,23.20,29.03,36.57,42.01]),
 (-90.42,-86.91,[19.83,25.92,33.78,39.14,44.08]),(-86.91,-84.23,[17.36,23.96,30.28,37.14,42.62])]:
 for x in xs:box('Coupe irrégulière des dalles de charge',x,.003,(a+b)*.5,.020,.0034,a-b-.029,joint)

for z in [-96.1,-82.04]:
 box('Béton coupe-feu et semelle continue',30,4.94,z,32.32,9.88,.36,cast,.075)
 for x in [17.6,22.94,28.28,33.62,38.96,44.30]:
  box('Poteau de portique à plaque d’appui',x,4.52,z+(.27 if z< -90 else -.27),.51,9.04,.47,titan,.069)
  box('Appui soudé de la voie de manutention',x,6.70,z+(.39 if z< -90 else -.39),.72,.23,.69,charcoal,.041)
box('Fermeture haute de la baie de convoi',46.1,8.34,-89.2,.36,3.09,14.22,cast,.097)
for z in [-95.04,-83.66]:
 box('Trumeau structurel autour de la porte',46.05,3.37,z,.46,6.74,2.25,cast,.074)
box('Plafond en tôle nervurée fixé aux portiques',30,9.90,-89.03,32.34,.33,14.14,charcoal,.056)
for x in [18.5,23.8,29.4,34.9,40.4,44.2]:
 box('Poutre à profil ouvert et semelles',x,9.33,-89.10,.42,.53,13.89,titan,.051)
 for z in [-94.10,-84.30]:lamp(x,8.98,z,azure)
for z in [-95.17,-83.06]:
 for x in [17.18,24.5,32.6,40.77]:
  box('Caniveau de service avec cadre métallique',x,.025,z,5.72,.047,.29,charcoal,.017)
  for j in range(13):
   box('Grille de visite en barres',x-2.67+j*.44,.054,z,.072,.032,.262,inox)
for x in [15.74,16.5,17.26,18.02,21.6,22.36,23.12,23.88,27.56,28.32,29.08,37.57,38.33,39.09,42.01,42.77,43.53]:
 for z in [-91.1,-86.9]:box('Marquage de couloir usé',x,.006,z,.47,.011,.077,hazard,.005)
zone='QuaiPalans02'
for z in [-94.97,-83.2]:
 for y,w in [(6.70,.22),(7.03,.22),(6.86,.11)]:box('Voie longitudinale à profil en I',30,y,z,31.8,.106,w,titan,.013)
for x in [22.65,38.1]:
 for z in [-95.00,-83.20]:
  box('Chariot de rive, butées et bogie',x,6.99,z,1.02,.52,.71,yellow,.054)
  for dx in [-.27,.27]:bar('Galet sur rail',(x+dx,6.80,z-.085),(x+dx,6.80,z+.085),.165,charcoal,10)
 for y in [7.03,7.41]:box('Tablier du pont roulant',x,y,-89.08,.61,.17,12.05,yellow,.041)
 for i in range(10):box('Entretoise du pont roulant',x,7.21,-93.72+i*1.03,.44,.38,.28,titan,.028)
 xx=x+.065; zz=-90.4 if x<30 else -86.03
 box('Palan à engrenage sur son chariot',xx,6.91,zz,.79,.53,.73,enamel,.047)
 for sign in [-1,1]:
  box('Flasque du réducteur de palan',xx+sign*.397,6.89,zz,.065,.331,.511,inox,.018)
  for dy in [-.103,.103]:
   for dz in [-.161,.161]:bar('Goujon du réducteur',(xx+sign*.428,6.89+dy,zz+dz),(xx+sign*.454,6.89+dy,zz+dz),.019,inox,6)
 box('Gorge du tambour et passage de la chaîne',xx,6.647,zz,.45,.112,.44,inox,.017)
 tube('Chaîne courte avec retenue sur le palan',[(xx,6.7,zz),(xx,5.88,zz),(xx+.12,5.61,zz),(xx+.31,5.72,zz)],.058,titan)
zone='QuaiFret02'
def crate(x,z,w,d,h):
 box('Caisse à double cadre et patins',x,h*.50,z,w,h,d,proof,.066)
 for dx in [-w*.40,w*.40]:
  box('Patin et protection d’arête',x+dx,.08,z,w*.14,.16,d*1.05,charcoal,.03)
  for dz in [-d*.41,d*.41]:
   box('Équerre rabattue sur le montant',x+dx,h*.54,z+dz,w*.15,h*.91,.091,titan,.011)
 for k in range(4):box('Planche et joint de charge',x,.22+k*(h-.29)/4,z+d*.501,w*.74,.105,.032,titan,.012)
for x,z,w,d,h in [(25.15,-92.68,5.4,1.68,1.46),(21.50,-84.43,2.12,1.53,1.08),(33.16,-94.62,2.72,1.72,1.61),(39.88,-83.65,1.61,1.77,1.10)]:crate(x,z,w,d,h)
# Civilian container with physically modeled latching bars, hinges, corrugation and cargo sill.
x,z=35,-85.35
box('Conteneur du convoi à parois serties',x,1.30,z,2.54,2.60,4.55,prison,.052)
for side in [-1,1]:
 for i in range(20):
  box('Ondulation de caisse latérale',x+side*1.277,1.31,z+(i-9.5)*.216,.066,2.34,.087,titan,.019)
 for a in [-1,1]:
  box('Montant ISO et coin de levage',x+side*1.24,1.28,z+a*2.235,.19,2.57,.196,charcoal,.028)
 for y in [.21,2.44]:
  box('Longeron supérieur et inférieur',x+side*1.31,y,z,.157,.18,4.66,charcoal,.032)
 bar('Tringle de condamnation du convoi',(x+side*.68,.24,z-2.30),(x+side*.68,2.35,z-2.30),.048,titan)
 for y in [.58,1.31,2.04]:
  box('Gond extérieur assemblé',x+side*.90,y,z-2.30,.33,.13,.09,titan,.020)
 box('Soupirail de ventilation en retrait',x+side*.64,2.07,z-2.31,.45,.205,.048,charcoal,.024)
box('Plaque de scellé cargo',x,1.35,z-2.320,.36,.15,.048,yellow,.014)
zone='QuaiCommande02'
# Keep the latch command on its original side, never across the cargo route.
box('Semelle du pupitre latéral',44.25,.057,-84.60,.79,.11,.94,inox,.028)
box('Pupitre du verrouillage à montant consolidé',44.25,.63,-84.60,.716,1.05,.822,enamel,.041)
box('Capot pare-éclats de commande',44.08,1.309,-84.60,.506,.315,1.010,inox,.037)
box('Bord à joint du moniteur de quai',43.815,1.344,-84.60,.048,.224,.812,enamel,.015)
box('Matrice encastrée du moniteur de quai',43.785,1.344,-84.60,.015,.169,.719,readout,.008)
for k in range(8):
 box('Canal affiché du verrouillage',43.775,1.316+.012*(k%3),-84.85+k*.068,.007,.038+.015*(k%4),.039,ink,.002)
box('Vitre encastrée de la commande de quai',43.768,1.344,-84.60,.009,.167,.712,lens,.008)
box('Plat de levier et bague du pupitre',43.855,1.106,-84.71,.090,.145,.203,enamel,.011)
bar('Levier du verrouillage sur pupitre',(43.80,1.09,-84.71),(43.62,1.12,-84.71),.054,yellow,9)
for k in range(5):box('Fente de ventilation du pupitre',44.25,.44+k*.096,-84.182,.416,.033,.016,readout)
for z in [-94,-86.08]:
 box('Glissière de porte du convoi',45.91,2.98,z,.59,5.96,.28,titan,.042)
 lamp(45.44,4.8,z,vermilion,'z')
zone='PorteConvoi02'
box('Porte sectionnelle du convoi',46.03,2.89,-90.04,.27,5.78,7.82,charcoal,.041)
for i in range(9):box('Lames cannelées de la porte de convoi',45.847,.36+i*.619,-90.04,.17,.535,7.62,prison,.038)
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
bpy.ops.export_scene.gltf(filepath=str(out/'quai-du-directoire.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'quai-du-directoire.blend'),compress=True)

