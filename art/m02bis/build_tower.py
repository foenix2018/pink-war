"""Parvis et poste de contrôle du Transit, dimensions canoniques."""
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
floor=mat('Carrelage technique · granit de la tour',(.24,.28,.28),.60,.14)
slate=mat('Patine du béton fracassé · béton sombre de la tour',(.116,.144,.158),.82)
black=mat('Acier thermolaqué · tôle charbon',(.049,.065,.074),.56,.60)
titan=mat('Acier brossé · châssis de contrôle',(.18,.24,.247),.43,.68)
copper=mat('Acier peint · tôles de la tour',(.22,.14,.095),.61,.53)
cool=mat('Lampes de sas du Directoire',(.49,.74,.85),.48,.10,2.1)
alert=mat('Éclairage des lecteurs HELIX',(.88,.16,.12),.47,0,1.63)
display=mat('Écran opalin du contrôle',(.098,.58,.67),.39,.18,2.0)
smoke=mat('Vitrage fumé de la tour',(.069,.107,.116),.29,.19)
ledger=mat('Directoire · inox satiné du contrôle',(.159,.211,.230),.59,.57)
cabinet=mat('Directoire · laque anthracite',(.048,.068,.084),.68,.46)
seal=mat('Directoire · joint graphite',(.028,.036,.044),.93)
porch=mat('Directoire · béton gris du parvis',(.122,.153,.177),.85)
console_face=mat('Directoire · matrice sombre',(.020,.050,.066),.50,.12)
trace=mat('Directoire · tracé de télémétrie',(.111,.454,.526),.40,0,1.12)
glass2=mat('Directoire · dalle optique transparente',(.121,.256,.300),.24,.12)
glass2.surface_render_method='BLENDED'
glass2.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.27

# The widened landing connects the already-lit auxiliary vestibule to the actual tower.
zone='ApprocheTour02'
slab(0,-75.03,28,13.95,porch)
# Expansion lines follow broken-bond slabs and stop at the two thresholds.
for z in [-70.51,-73.72,-77.08,-80.35]:
 box('Joint large de dilatation au parvis',0,.0036,z,26.8,.0038,.029,seal)
for a,b,xs in [(-70.51,-73.72,[-7.62,-2.62,3.55,9.11]),(-73.72,-77.08,[-9.11,-4.29,1.36,6.83]),
 (-77.08,-80.35,[-7.52,-2.54,3.08,9.02])]:
 for x in xs:box('Joint transversal décalé des grandes dalles',x,.0036,(a+b)*.5,.022,.0038,a-b-.034,seal)
for x in [-2.47,2.47]:
 box('Liseré de seuil en tôle mate',x,.004,-81.15,1.17,.009,.294,ledger,.003)

for z in [-70.1,-73.25,-76.55,-79.75]:
 for x in [-12.2,11.3]:
  box('Soutènement en retrait et joint vertical',x,2.52,z,.58,5.04,3.23,slate,.040)
  box('Bandeau de fixation',x,3.51,z,.73,.265,3.24,black,.029)
  lamp(x-(.39 if x>0 else -.39),3.37,z,amber)
for x in [-7.16,-2.84]:
 box('Retour du vestibule vers le parvis',x,2.02,-69.30,.17,4.04,1.65,beton,.029)
box('Linteau du passage prolongé',-5,4.15,-68.87,4.62,.37,2.16,black,.039)
for i in range(10):
 for x in [-10.62,9.91]:
  z=-73.63-i*.57
  box('Collecteur à cadre de fonte',x,.010,z,.342,.019,.555,cabinet,.008)
  for j in range(4):box('Barreau affleurant de la grille',x,.020,z-.197+j*.13,.291,.018,.052,ledger)

for z in [-74.8,-77.7,-80.6]:
 for i in range(7):
  box('Passage piéton de la tour, effacé au centre',-2.37+i*.79,.008,z,.46,.012,.22,ochre,.004)
zone='FaçadeTour02'
for x in [-8.52,8.52]:
 box('Tour massive à trame porteuse',x,5.4,-82.25,11.04,10.8,1.12,slate,.073)
 box('Haut de pile et retraite de façade',x,11.95,-84.28,10.80,2.8,4.72,black,.095)
 for i in range(4):
  xx=x+(i-1.5)*2.59
  box('Nervure à épaisseur et reprise de charge',xx,5.9,-81.56,.36,11.8,.76,titan,.069)
  box('Goutte d’eau de traverse',xx,4.71,-81.26,.63,.24,.64,black,.045)
  for yy in [5.1,7.63,9.52]:
   box('Feuillure industrielle',xx+.94,yy,-81.662,1.26,.77,.13,black,.019)
   box('Verre vissé derrière son arrêt',xx+.94,yy,-81.607,1.14,.65,.025,smoke,.007)
for sign in [-1,1]:
 x=sign*3.18
 box('Glissière lourde d’entrée et butée',x,2.43,-82.05,.34,4.86,.97,black,.077)
 box('Joint métallique de porte',x-sign*.104,2.24,-81.56,.093,4.48,.047,titan,.022)
 lamp(sign*2.35,4.66,-81.54,cool)
 # Controls and cable runs keep the threshold clear, fixed into the tower pier.
 xx=sign*3.59
 box('Boîtier de connexion ancré au jambage',xx,2.08,-81.646,.51,1.12,.25,cabinet,.036)
 box('Capot replié à fixations',xx,2.08,-81.503,.427,.979,.061,ledger,.017)
 for dx in [-.159,.159]:
  for dy in [-.411,.411]:
   bar('Vis de visite du boîtier',(xx+dx,2.08+dy,-81.472),(xx+dx,2.08+dy,-81.450),.017,ledger,7)
 tube('Gaine de la motorisation fixée à la façade',[(xx,2.64,-81.54),(xx,3.82,-81.54),(xx,4.05,-81.56),(sign*2.76,4.39,-81.60)],.047,ledger,8)
 for y in [2.91,3.48,3.85]:
  box('Collier sur la gaine de façade',xx,y,-81.59,.172,.095,.15,cabinet,.011)

box('Poutre mère à la traversée de baie',0,4.87,-82.24,6.12,1.32,1.09,slate,.083)
box('Fascia et local de ventilation haut',0,9.0,-83.3,6.2,7.03,3.13,slate,.12)
for i in range(13):
 box('Persiennes supérieures à chicane',0,9.54+i*.175,-81.735,4.9,.082,.24,titan,.033)
for i,(y,w,z) in enumerate([(14,19,-85.1),(16.7,15.8,-86.05),(19.35,12.2,-86.7)]):
 box('Retrait progressif et couronne technique',0,y,z,w,2.9,6.4,black,.135)
 for x in [-w*.42,w*.42]:
  box('Mât de transmission capoté',x,y+1.6,z,.41,2.25,.62,titan,.067)
  bar('Liaison de ventilation extérieure',(x,y+.2,z-3.55),(x,y+.2,z-2.5),.18,rust)
zone='TourPorte02'
for x in [-1.50,1.50]:
 box('Demi-vantail structurel',x,2.06,-82.06,2.99,4.12,.28,black,.063)
 for i in range(6):
  box('Lames de blindage serties',x,.36+i*.65,-81.89,2.84,.566,.13,copper,.040)
box('Noyau de verrouillage',0,1.46,-81.81,.59,.78,.2,titan,.066)
zone='HallTransit02'
slab(0,-88.06,28.2,12.13,floor)
for z in [-83.81,-86.38,-88.95,-91.52]:
 box('Joint souple transversal du hall',0,.003,z,27.56,.0038,.025,seal)
for a,b,xs in [(-82.22,-83.81,[-9.66,-4.13,3.64,9.41]),(-83.81,-86.38,[-11.75,-6.10,0,6.10,11.75]),(-86.38,-88.95,[-9.44,-3.94,3.94,9.44]),(-91.52,-93.89,[-8.75,-4.35,4.35,8.75])]:
 for x in xs:box('Joint décalé du sol de contrôle',x,.003,(a+b)*.5,.017,.0038,a-b-.026,seal)

for x in [-14,14]:
 for a,b in [(-94.1,-90),(-86,-82.22)]:
  box('Cloison du hall avec son épaisseur',x,3.82,(a+b)*.5,.32,7.64,b-a,slate,.046)
 box('Retombée au-dessus des passages latéraux',x,5.36,-88,.35,4.61,4.1,slate,.050)
 for z in [-90.02,-85.97]:
  box('Cadre intégré en feuillure',x,1.78,z,.72,3.56,.36,titan,.044)
zone='QuaiMembrane02'
box('Fermeture latérale avant raccord du quai',14,1.62,-88,.29,3.24,4.03,black,.034)
zone='HallTransit02'
zone='CoffrePorte02'
box('Vantail blindé du coffre',-14,1.62,-88,.29,3.24,4.03,black,.034)
for j in range(5):
 box('Raidisseur plissé de porte',-13.81,.36+j*.53,-88,.12,.41,3.67,copper,.032)
zone='HallTransit02'
box('Mur de fond et passage technique clos',0,3.8,-94.1,28,7.6,.38,slate,.081)
box('Sous-face du plafond structurel',0,7.63,-88.08,28.4,.46,12.1,slate,.075)
for z in [-83.9,-87.45,-91.03]:
 for x in [-11.6,11.6]:
  box('Colonne cannelée fixée à la dalle',x,3.71,z,.54,7.42,.41,black,.061)
  box('Socle de colonne à platine',x,.16,z,.76,.32,.65,titan,.043)
 box('Traverse du plafond à semelles',0,6.94,z,24.21,.46,.42,black,.071)
 for x in [-8.3,0,8.3]:lamp(x,6.66,z,cool)
for x in [-4.5,4.5,-8.8,8.8]:
 for z in [-83.5,-86.7,-89.7,-92.75]:
  box('Insert de sol strié au bord de voie',x,.015,z,.13,.033,2.97,titan,.006)
for x in [-8,8]:
 box('Socle lourd à gorge du scanner',x,.165,-86,.69,.33,3.15,titan,.039)
 for z in [-87.51,-84.51]:
  box('Portique de scanner et plaque de service',x,1.27,z,.31,2.24,.28,black,.041)
  box('Émetteur encastré',x,1.81,z,.315,.24,.285,alert,.018)
 box('Guide de tête incliné du capteur',x,2.43,-86,.35,.17,3.05,cabinet,.024)
 for z in [-87.51,-84.51]:
  box('Trappe vissée de pied du scanner',x,1.03,z+.115,.224,.56,.05,ledger,.011)
  for xx in [x-.082,x+.082]:
   for y in [.818,1.237]:bar('Vis captive sur trappe du portique',(xx,y,z+.14),(xx,y,z+.161),.013,ledger,6)
  tube('Arrivée de signal intégrée au portique',[(x,.329,z),(x,.429,z-.17),(x,2.34,z-.17)],.025,cabinet,7)

 lamp(x,2.32,-86,display,'z')
for x in [-4.8,4.8]:
 box('Garde de tir · pupitre pare-éclats',x,.51,-86.9,1.55,1.02,.68,black,.075)
 for xx in [x-.52,x+.52]:
  box('Butée de fixation au sol',xx,.077,-86.9,.27,.15,.93,titan,.025)
  box('Inset écaillé sur le parement',xx,.64,-86.537,.24,.25,.041,copper,.014)
for x in [-11,11]:
 box('Bac de collecte de condensats',x,.422,-84.4,1.72,.844,1.73,slate,.091)
 box('Couvercle grillagé sur bac',x,.85,-84.4,1.69,.06,1.70,titan,.019)
 for n in range(5):box('Montant en retrait de la grille',x+(n-2)*.24,.873,-84.4,.075,.025,1.44,black,.002)
# Keep the badge and controls at the original position, and use backs
# and supports rather than floating screens or a freestanding middle post.
box('Bureau de contrôle principal à niches',0,.91,-90.96,5.92,.17,1.42,ledger,.043)
box('Rail à façades démontables sous le bureau',0,.794,-90.41,5.67,.139,.111,cabinet,.016)
for x in [-2.54,0,2.54]:
 box('Support nervuré du pupitre',x,.45,-91.09,.52,.86,1.13,cabinet,.04)
 box('Semelle d’ancrage du bureau',x,.037,-91.09,.59,.071,1.17,ledger,.013)
for x in [-1.85,1.85]:
 bar('Col orientable du moniteur',(x,1.005,-91.17),(x,1.20,-91.16),.060,ledger,10)
 box('Semelle du moniteur au plan de travail',x,1.014,-91.17,.49,.038,.34,cabinet,.014)
 box('Coque ventilée du moniteur',x,1.42,-91.13,1.107,.653,.197,cabinet,.042)
 box('Cadre satiné du moniteur',x,1.416,-91.025,1.018,.567,.062,ledger,.017)
 box('Écran en retrait',x,1.416,-90.987,.922,.471,.018,console_face,.009)
 for j in range(10):
  h=.038+((j*3+(1 if x<0 else 4))%7)*.039
  box('Canal du réseau dans l’écran',x-.383+j*.079,1.245+h*.48,-90.975,.040,h,.004,trace,.001)
 for y in [1.209,1.596]:box('Ligne fine de contrôle',x,y,-90.975,.797,.009,.004,trace)
 box('Verre transparent de la dalle de contrôle',x,1.416,-90.962,.913,.463,.011,glass2,.008)
 box('Boîtier clavier bas',x,1.029,-90.57,.79,.063,.323,cabinet,.02)
 for row in range(3):
  for j in range(12):
   box('Touche en résine basse',x-.351+j*.063,1.067,-90.662+row*.069,.053,.015,.050,console_face,.004)
 tube('Faisceau derrière le moniteur',[(x,1.398,-91.232),(x,1.101,-91.294),(x+.062,.933,-91.361),(x+.25,.811,-91.43)],.024,cabinet,7)
for x in [-6,-4.7,4.7,6]:
 box('Casiers ventilés de contrôle',x,1.02,-93.68,1.19,2.01,.50,cabinet,.040)
 box('Capot ajusté du casier',x,1.042,-93.42,1.008,1.81,.06,ledger,.018)
 for i in range(6):box('Fente de ventilation sur casier',x,1.43+i*.068,-93.38,.73,.027,.023,console_face)
 bar('Poignée externe du casier',(x+.366,.944,-93.369),(x+.366,1.204,-93.369),.025,ledger,8)
zone='TourBadge02'
box('Badge de l’officier · support et bague',0,1.022,-90.49,.21,.048,.29,copper,.016)
box('Bande réfléchissante du badge',0,1.05,-90.49,.15,.011,.11,ochre,.005)
zone='HallTransit02'
box('Lecteur ouest · plaque et canalisation',-13.77,1.29,-86.59,.18,.46,.294,black,.036)
box('Témoin incrusté du lecteur ouest',-13.668,1.378,-86.59,.014,.124,.188,alert,.012)
bar('Gaine horizontale sur mur',(-13.78,1.1,-86.59),(-13.78,.22,-86.59),.037,rust)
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
bpy.ops.export_scene.gltf(filepath=str(out/'tour-du-transit.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'tour-du-transit.blend'),compress=True)

