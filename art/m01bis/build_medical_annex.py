"""Annexe médicale, décor Blender autonome, dimensions en mètres."""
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
cement=mat('Béton gris · façade',(.19,.20,.205));concrete=mat('Béton humide · sol',(.072,.078,.084),.59);asphalt=mat('Asphalte humide',(.034,.042,.049),.38)
wet=mat('Nappes urbaines',(.052,.062,.073),.19,.15);brick=mat('Brique sombre',(.183,.114,.081));dark=mat('Acier thermolaqué',(.056,.067,.077),.59,.48)
steel=mat('Acier brossé',(.245,.263,.273),.45,.64);wine=mat('Acier peint AEGIS',(.239,.062,.077),.74,.22)
tan=mat('Bois et papier',(.30,.224,.141),.87);paper=mat('Papier jauni',(.55,.41,.26),.8)
glass=mat('Vitrage fumé',(.032,.070,.087),.21,.17);amber=mat('Diffuseur ambre',(.92,.44,.126),.48,.06,2.7);rose=mat('Tube de signalisation rose',(.63,.026,.148),.53,0,2.6)
moss=[mat('Lierre '+str(i),c) for i,c in enumerate([(.095,.132,.061),(.14,.17,.077),(.062,.103,.057)])]
greens=mat('Vigne sèche',(.095,.075,.039),.93)
tiles=mat('Carrelage technique · station',(.33,.31,.29),.80)
plaster=mat('Enduit plafond · sec',(.19,.178,.161),.97)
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
# The entry is flush with the street; a short vestibule expands into the ward.
white=mat('Céramique médicale · blanc cassé',(.48,.46,.42),.72)
red=mat('Émail médical · framboise usée',(.24,.037,.087),.64,.18)
cloth=mat('Toile de soin écrue',(.43,.412,.376),.99)
dyed=mat('Toile de soin · bande magenta',(.33,.061,.14),.96)
plaster=mat('Enduit plafond · sec',(.19,.178,.161),.97)
stone=mat('Carrelage technique · annexe',(.33,.31,.29),.80)
floor=mat('Sol PVC médical · joints thermosoudés',(.26,.26,.27),.41)
black=mat('Polymère · antistatique',(.028,.033,.036),.84)
yellow=mat('Jaune sécurité · marquage',(.50,.325,.125),.68)
cold=mat('Diffuseur blanc médical',(.89,.94,1),.43,0,3.4)
rose=mat('Diffuseur veille médicale',(.82,.024,.191),.51,0,2.7)
paper=mat('Papier jauni',(.55,.41,.26),.8)
box('Seuil affleurant',27.93,-.083,-50.90,6.20,.24,4.52,floor)
box('Dalle continue · salle de soins',28,-.091,-58.56,12.76,.22,11.06,floor)
box('Corps de bâtiment et plafond suspendu',28,3.50,-57.12,12.88,.32,13.95,plaster,.026)
for x in [24.99,30.87]:
 box('Vestibule · mur en retrait',x,1.65,-51.25,.33,3.30,2.65,cement,.02)
for x in [21.72,34.28]:
 box('Mur porteur',x,1.66,-58.42,.28,3.32,10.82,cement,.025)
for x in [23.38,32.61]:
 box('Retour du mur de façade',x,1.66,-52.98,3.24,3.32,.30,cement,.020)
for x,w in [(24.29,5.08),(31.6975,4.886)]:
 box('Mur arrière · jambage maçonné',x,1.66,-63.87,w,3.32,.27,cement,.021)
box('Mur arrière · linteau porteur',28.14,3.04,-63.87,2.66,.56,.27,cement,.021)
# Faïence basse protégée de chocs ; lambris démontable / plinthes inox.
for x in [21.88,34.12]:
 for z in [-54.26,-56.57,-58.88,-61.19,-62.96]:
  box('Panneau d’hygiène jointoyé',x,1.17,z,.05,1.60,1.81,stone,.012)
  box('Plinthe pare-chocs',x,.26,z,.09,.13,1.89,red,.015)
for x in [22.91,25.22,31.0,33.18]:
 box('Faïence · mur du fond',x,1.15,-63.69,2.28,1.64,.06,stone,.007)
 box('Protection basse du mur',x,.28,-63.62,2.28,.14,.08,red,.014)
for z in [-53.43,-56.38,-59.42,-62.50]:
 box('Poutre à âme acier',28,3.21,z,12.38,.23,.14,dark)
 box('Semelle apparente de poutre',28,3.08,z,12.36,.06,.24,steel,.012)
 box('Passage technique de câbles',28,2.95,z,11.98,.058,.24,dark,.009)
 for x in [24.6,27.7,30.9]:
  box('Support suspendu de passage technique',x,3.16,z,.05,.40,.34,steel,.01)
for i in range(3):
 x=23.2+i*.125
 bar('Conduite inox plafond',(x,2.92,-63.65),(x,2.92,-53.10),.042,steel,8)
 for z in [-54,-57,-60,-63]:
  bar('Collier de conduite',(x,2.92,z-.06),(x,2.92,z+.06),.062,dark,8)
for x,z in [(27.7,-53.75),(24.65,-55.65),(28.42,-57.83),(31.18,-61.92),(27.4,-62.91)]:
 box('Luminaire étanche · coque',x,3.11,z,1.38,.098,.275,dark,.027)
 box('Luminaire étanche · diffuseur',x,3.044,z,1.24,.037,.19,cold,.013)
for x,z in [(26.8,-51.85),(24.07,-59.95),(29.25,-54.1)]:
 box('Applique de garde · capot',x,2.61,z,.72,.126,.21,dark,.018)
 box('Applique de garde · veilleuse',x,2.535,z,.65,.045,.13,rose,.012)
# Admission à gauche, avec guichet incliné : bois arrière, acier émaillé côté public.
x,z=24.32,-55.38
box('Accueil · soubassement',x,.49,z,2.69,.96,.78,white,.058)
box('Accueil · plateau rayé et chanfreiné',x,.995,z,2.86,.11,1.03,tan,.043)
box('Accueil · panneau d’accent',x,.50,z+.405,2.53,.61,.039,red,.036)
box('Accueil · tablette basse derrière le comptoir',x,.65,z-.48,2.47,.07,.29,dark,.016)
for dx in [-.9,-.35]:
 box('Registre à couverture rigide',x+dx,1.077,z+.02,.31,.044,.32,paper,.007)
 box('Tranche de registre',x+dx,1.093,z+.159,.27,.029,.052,dark,.004)
# Carried to triage on the admission desk; modeled two pressed halves and a folding grip.
bx,bz=25.12,-55.47
box('Mallette de tri · fond embouti',bx,1.20,bz,.76,.31,.38,white,.065)
box('Mallette de tri · joint',bx,1.35,bz,.75,.042,.373,dark,.018)
box('Mallette de tri · couvercle',bx,1.405,bz,.76,.09,.38,red,.038)
for side in (-1,1):
 bar('Poignée rabattable · pivot',(bx+side*.135,1.444,bz),(bx+side*.135,1.53,bz),.022,steel)
 box('Fermoir inox',bx+side*.247,1.35,bz+.196,.065,.104,.036,steel,.012)
bar('Poignée antidérapante',(bx-.135,1.53,bz),(bx+.135,1.53,bz),.029,dark)
box('Croix de secours · traverse',bx,1.21,bz+.195,.176,.045,.01,red)
for dy in (-.055,.055):box('Croix de secours · montant',bx,1.21+dy,bz+.195,.045,.066,.01,red)
box('Document à lire · dossier de garde',24.85,1.09,-55.01,.36,.036,.255,red,.011)
for i in range(6):
 box('Trace de texte sur le registre',24.85,1.110,-55.11+i*.031,.21 if i%2 else .25,.002,.006,paper)
bar('Lampe de bureau · pied',(23.14,1.05,-55.5),(23.14,1.49,-55.5),.028,steel)
bar('Lampe de bureau · bras',(23.14,1.49,-55.5),(23.35,1.49,-55.35),.021,dark)
box('Lampe de bureau · abat-jour',23.38,1.457,-55.33,.23,.12,.17,dark,.025)
box('Lampe de bureau · ampoule',23.38,1.394,-55.33,.18,.018,.12,amber,.012)
box('Cartouche peint du service',24.4,2.27,-56.44,2.68,.78,.073,white,.022)
text('Lettrage annexe','ANNEXE 05',24.4,2.09,-56.394,.31,red)
# Dos du comptoir : casiers, flacons et dossiers, coffrets étiquetés.
for y in [.53,1.02,1.51,2]:
 box('Admission · tablette acier',24.12,y,-56.53,3.43,.07,.26,dark,.009)
 for i in range(8):
  x=22.62+i*.41
  if (i+int(y*4))%3==0:
   bar('Flacon · verre opaque',(x,y+.035,-56.52),(x,y+.214,-56.52),.066,white)
   bar('Flacon · capuchon',(x,y+.213,-56.52),(x,y+.250,-56.52),.05,red)
  else:
   box('Dossier cartonné',x,y+.18,-56.51,.118,.292,.195,tan if i%3 else red,.008)
for x in [22.38,25.86]:
 box('Casiers · montant acier',x,1.26,-56.54,.064,1.66,.35,steel,.011)
# Poste opératoire sur la droite : trois lits crédibles et un luminaire articulé.
bedwest=mat('Similicuir · mousse de matelas',(.268,.274,.251),.90)
def bed(x,z):
 for dx in [-.36,.36]:
  bar('Lit · longeron',(x+dx,.51,z-.86),(x+dx,.51,z+.86),.037,steel)
  bar('Lit · rail de sécurité',(x+dx,.91,z-.66),(x+dx,.91,z+.34),.032,steel)
  for dz in [-.72,.72]:
   bar('Lit · potence du galet',(x+dx,.15,z+dz),(x+dx,.53,z+dz),.035,dark)
   bar('Lit · roulette',(x+dx-.034,.115,z+dz),(x+dx+.034,.115,z+dz),.115,black)
  for dz in [-.54,.24]:
   bar('Lit · bras du rail',(x+dx,.66,z+dz),(x+dx,.91,z+dz),.026,steel)
 box('Lit · sommier articulé',x,.57,z,.79,.10,1.88,dark,.042)
 box('Lit · matelas segmenté',x,.665,z,.75,.112,1.77,bedwest,.055)
 box('Lit · oreiller de soin',x,.748,z-.61,.59,.133,.38,cloth,.06)
 box('Lit · couverture repliée',x,.754,z+.48,.735,.063,.76,cloth,.028)
 for j in range(3):
  box('Lit · ourlet du drap',x,.789-j*.009,z+.801+j*.013,.719,.009,.021,white,.004)
 box('Lit · pied émaillé',x,.788,z+.917,.69,.32,.073,red,.034)
 box('Collecteur mural · air médical',x,1.23,z-1.08,.72,.094,.093,white,.012)
for x,z in [(32.22,-56.77),(32.28,-60.0),(24.1,-61.17)]:bed(x,z)
for x,z in [(30.82,-56.52),(30.75,-59.82),(25.41,-61.30)]:
 for y in [.40,.85]:
  box('Chariot de soin · plateau embouti',x,y,z,.48,.073,.53,steel,.027)
 for a in [-.197,.197]:
  for b in [-.211,.211]:
   bar('Chariot de soin · tube inox',(x+a,.13,z+b),(x+a,.92,z+b),.021,steel)
 for a in [-.12,.06]:
  box('Pince et compresse sous étui',x+a,.923,z,.082,.063,.19,white,.012)
# Plis des rideaux en double face et ourlet : ne traversent pas la voie.
def curtains(x,z,length):
 bar('Rail de rideau suspendu',(x,2.79,z),(x,2.79,z-length),.026,steel)
 for d in [0,length]:
  bar('Patte du rail au plafond',(x,3.12,z-d),(x,2.79,z-d),.017,steel)
 for y0,y1,material in [(.37,1.05,dyed),(1.05,2.624,cloth)]:
  pts=[v(x+math.sin(j*math.pi/4)*.060,y+math.sin(j*.77)*(.024 if y<1 else .018),z-j*length/48) for y in [y0,y1] for j in range(49)]
  faces=[(j,j+49,j+50,j+1) for j in range(48)]
  obj('Rideau textile à plis',pts,faces+[tuple(reversed(f)) for f in faces],material)
 for j in range(0,25,4):
  bar('Crochet textile',(x,2.66,z-j*length/24),(x,2.79,z-j*length/24),.012,steel,6)
curtains(30.31,-55.1,1.14);curtains(30.27,-58.83,1.04);curtains(25.92,-61.28,.85)
for x,z in [(32.00,-56.95),(31.75,-59.96)]:
 bar('Scialytique · fixation plafond',(x+.3,3.29,z-.52),(x+.3,2.89,z-.52),.061,steel)
 bar('Scialytique · bras supérieur',(x+.3,2.89,z-.52),(x,2.78,z-.06),.049,white)
 bar('Scialytique · dernier pivot',(x,2.78,z-.06),(x,2.54,z),.052,steel)
 bar('Scialytique · disque profilé',(x,2.50,z),(x,2.61,z),.42,white,16)
 for i in range(7):
  a=i*math.tau/7
  p=(x+.288*math.cos(a),z+.288*math.sin(a))
  bar('Scialytique · lentille séparée',(p[0],2.485,p[1]),(p[0],2.51,p[1]),.081,cold,8)
 bar('Scialytique · poignée stérile',(x,2.37,z),(x,2.52,z),.034,dark,8)
for x,z in [(33.62,-57.76),(33.62,-58.07),(22.25,-60.25)]:
 bar('Oxygène · bouteille',(x,.11,z),(x,.91,z),.113,white,12)
 bar('Oxygène · épaule',(x,.85,z),(x,.965,z),.091,steel,10)
 bar('Oxygène · robinet',(x,.96,z),(x,1.049,z),.043,steel)
 bar('Oxygène · collier de maintien',(x,.54,z),(x,.595,z),.118,red,12)
 bar('Oxygène · manomètre',(x,.99,z),(x-.087,.99,z),.054,black,8)
# Coffret et lavabo côté fond ; porte vers zone suivante encore fermée.
for x in [22.88,33.20]:
 box('Armoire médicale · socle',x,.14,-63.26,.85,.22,.59,steel,.026)
 box('Armoire médicale · corps',x,1.18,-63.33,.90,1.91,.54,white,.04)
 for y in [.74,1.67]:
  box('Armoire médicale · ouvrant',x,y,-63.044,.80,.85,.061,white,.025)
  box('Armoire médicale · poignée cintrée',x+.19,y,-62.993,.042,.181,.076,steel,.021)
for side in [-1,1]:
 x=28.14+side*.602
 suffix='G' if side<0 else 'D'
 box('Issue technique -'+suffix+'- · panneau mobile',x,1.35,-63.63,1.203,2.68,.122,dark,.037)
 box('Issue technique -'+suffix+'- · poignée en creux',x,1.18,-63.49,.74,.071,.11,steel,.023)
for x in [26.91,29.37]:
 box('Issue technique · cadre',x,1.40,-63.49,.117,2.81,.20,red,.018)
box('Issue technique · linteau',28.14,2.74,-63.49,2.56,.158,.20,steel,.02)

for x,z in [(29.62,-54.18),(28.5,-59.11)]:
 box('Sol · trappe de service',x,.021,z,.72,.02,.47,dark,.021)
 for j in range(6):
  box('Trappe · rainure',x-.255+j*.103,.035,z,.035,.01,.33,steel,.004)

# Architecture and care details placed against the walls, never in the route.
for x in [22.08,26.24,29.88,33.92]:
 box('Pilastre de contreventement et gaine visitable',x,1.78,-63.54,.21,2.95,.28,dark,.026)
 box('Gaine · platine boulonnée',x,2.25,-63.37,.28,.29,.12,steel,.016)
 for y in [.52,1.29,2.73]:
  box('Gaine · collier sur le montant',x,y,-63.36,.32,.067,.145,steel,.011)
for x in [23.65,32.33]:
 for y in [2.4,2.74]:
  box('Restitution d’air filtrée · cadre',x,y,-63.47,1.29,.29,.126,dark,.021)
  for j in range(8):
   box('Restitution d’air filtrée · lamelle inclinée',x,y-.105+j*.030,-63.391,1.17,.019,.058,steel,.007)
for x,z,side in [(32.22,-57.75,-1),(32.28,-61.04,-1),(24.1,-62.14,1)]:
 # A headwall mounted on a safe stand immediately behind the head of the bed.
 box('Tête de lit · bandeau de prises',x,1.275,z-.10,.78,.137,.118,steel,.023)
 for dx in [-.239,0,.225]:
  bar('Tête de lit · bague de raccord',(x+dx,1.274,z-.037),(x+dx,1.274,z+.009),.043,red if dx>0 else dark,10)
 for dx in [-.34,.34]:
  bar('Tête de lit · profil porteur',(x+dx,.11,z-.134),(x+dx,1.27,z-.134),.024,dark,8)
 box('Moniteur de soins hors tension',x+side*.22,1.47,z-.10,.307,.236,.127,dark,.026)
 box('Moniteur · écran fumé encastré',x+side*.22,1.489,z-.029,.260,.167,.022,glass,.016)
 for j in range(3):
  box('Moniteur · touches physiques',x+side*.22-.073+j*.04,1.398,z-.022,.022,.016,.018,steel,.003)
 bar('Tête de lit · cordon descendant',(x+.34,1.24,z-.09),(x+.34,.5,z-.11),.014,black,7)
# Lavabo technique by the back wall, modeled recess rather than a solid slab.
x,z=30.93,-63.25
box('Lavabo · meuble suspendu',x,.55,z,1.12,.52,.52,white,.033)
for dx in [-.475,.475]:
 box('Lavabo · repli latéral embouti',x+dx,.875,z,.15,.13,.56,steel,.023)
for dz in [-.208,.208]:
 box('Lavabo · lèvre de cuve',x,.875,z+dz,.81,.13,.143,steel,.023)
box('Lavabo · fond de cuve en retrait',x,.792,z,.85,.058,.50,dark,.034)
bar('Lavabo · bec inox',(x,.90,z-.213),(x,1.125,z-.213),.026,steel)
bar('Lavabo · sortie du bec',(x,1.125,z-.213),(x,1.12,z-.052),.026,steel)
box('Lavabo · poignée sanitaire',x+.247,.63,z+.274,.28,.041,.049,steel,.013)
# Waiting seats against the left wall, low silhouettes and no anonymous figures.
for z in [-57.52,-58.06,-58.60]:
 box('Attente · assise rembourrée',22.33,.50,z,.51,.10,.46,bedwest,.040)
 box('Attente · dossier rembourré',22.08,.75,z,.105,.46,.46,bedwest,.035)
 for dz in [-.16,.16]:
  bar('Attente · pied tubulaire',(22.49,.08,z+dz),(22.49,.47,z+dz),.025,steel)
  bar('Attente · cadre du siège',(22.11,.48,z+dz),(22.5,.48,z+dz),.021,steel)
# Service side of entry: exposed pipework, conduit and guarded call point.
for x in [25.22,30.64]:
 box('Sas · platine latérale et coulisse',x,1.63,-50.35,.14,3.20,.13,dark,.024)
 box('Sas · sabot du rail',x,.21,-50.31,.28,.39,.22,steel,.026)
 for y in [.42,1.04,2.33,2.84]:
  bar('Sas · tête de boulon',(x,y,-50.267),(x,y,-50.234),.022,steel,6)
for x in [26.20,27.56,28.92,30.23]:
 box('Sas · jonction du conduit de plafond',x,2.97,-51.35,1.18,.076,.188,dark,.024)
 for y in [2.92,3.016]:
  bar('Sas · gaine de plafond',(x-.56,y,-51.39),(x+.56,y,-51.39),.022,steel,7)
# Scuff marks where trolleys repeatedly rub the panels; no panels pasted into doors.
for x in [21.937,34.063]:
 for i in range(28):
  z=-53.45-random.random()*9.8;y=.34+random.random()*.42
  box('Trace de chariot sur la faïence',x,y,z,.007,.012+random.random()*.018,.14+random.random()*.49,bedwest)
# World UVs and batches: compact deterministic equal-material buckets.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get();buckets={}
for o in sorted(list(S.objects),key=lambda p:p.name):
 e=o.evaluated_get(deps);m=bpy.data.meshes.new_from_object(e)
 if not m.polygons or not m.materials:continue
 m.transform(o.matrix_world);m.calc_loop_triangles()
 material=m.materials[0];chunk=(('Annexe05_Ouest_'+('G' if '-G-' in o.name else 'D')) if '-G-' in o.name or '-D-' in o.name else 'Annexe05',material)
 if chunk not in buckets:buckets[chunk]=[[],[]]
 verts,faces=buckets[chunk];off=len(verts);verts.extend([tuple(w.co) for w in m.vertices]);faces.extend([[off+i for i in p.vertices] for p in m.polygons]);bpy.data.meshes.remove(m)
for o in list(S.objects):bpy.data.objects.remove(o,do_unlink=True)
for (section,material),(verts,faces) in sorted(buckets.items(),key=lambda i:(i[0][0],i[0][1].name)):
 o=obj(section+'_'+material.name,verts,faces,material);uv=o.data.uv_layers.new(name='SurfaceUV')
 for p in o.data.polygons:
  axis=max(range(3),key=lambda j:abs(p.normal[j]));a,b=[i for i in range(3) if i!=axis]
  for l in p.loop_indices:
   co=o.data.vertices[o.data.loops[l].vertex_index].co;uv.data[l].uv=(co[a]/2.4,co[b]/2.4)
 o.select_set(True)
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out/'annexe-medicale.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'annexe-medicale.blend'),compress=True)
