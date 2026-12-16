"""Boutique ouest et îlot effondré, décor Blender autonome, dimensions en mètres."""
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
zone='Boutique06'
orig_box,orig_bar,orig_obj=box,bar,obj
def obj(name,verts,faces,m):
 return orig_obj(zone+'|'+name,verts,faces,m)
# Every primitive is a component of an assembly. Larger structural breaks are sculpted polygons.
wetfloor=mat('Patine du béton fracassé · sol sous la vitrine',(.16,.178,.193),.57)
coat=mat('Peinture écaillée boîte · rouge oxydé',(.275,.055,.067),.79,.27)
metal=mat('Acier thermolaqué · tôle charbon',(.056,.067,.077),.85,.22)
pale=mat('Peinture écaillée boîte · ivoire usé',(.41,.37,.31),.83,.12)
grit=[mat('Patine du béton fracassé '+str(i),c,.95) for i,c in enumerate([(.147,.14,.132),(.181,.17,.16),(.236,.225,.213),(.116,.12,.126),(.173,.15,.142),(.195,.183,.16)])]
rustr=mat('Métal nu rouille et ferraillage',(.16,.095,.064),.9,.26)
black=mat('Pièces noires en bakélite',(.032,.024,.024),.90)
pink=mat('Lueur signalétique · tube magenta',(.92,.065,.30),.44,0,3.8)
fire=mat('Lentille de balise · vieux verre rouge',(.43,.025,.052),.49,0,1.3)
iodine=mat('Verre ambré de médicament',(.134,.063,.029),.52)
dust=mat('Vitres anciennes en retrait',(.11,.136,.14),.43,.31,.05)
glass0=mat('Verre fracturé · transparent',(.31,.36,.38),.26,.08,.19)
glass0.surface_render_method='BLENDED'
glass0.diffuse_color=(.31,.36,.38,.42)
glass0.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.42
towel=mat('Tissu effiloché · toile brunie',(.20,.146,.114),.99)
towel2=mat('Tissu effiloché · toile décolorée',(.296,.239,.181),.99)
banner=mat('Tissu effiloché · bâche charbon',(.080,.064,.071),.98)
tag=mat('Tissu effiloché · marquage fuchsia',(.39,.038,.16),.96)
tarmac=mat('Patine du béton fracassé · bitume mouillé',(.048,.053,.063),.38,.08)
def irregular(name,x,y,z,w,h,d,m):
 # Fracture with twelve asymmetrical vertices, including chipped top ridgeline.
 pts=[]
 for level,scale in [(0,1),(.41,.88),(1,.58)]:
  for i in range(5):
   a=math.tau*i/5+.28
   f=scale*(.78+random.random()*.30)
   pts.append(v(x+w*.59*math.cos(a)*f+(level-.25)*w*.15,
    y+(level-.5)*h+(random.random()-.5)*h*.15,z+d*.57*math.sin(a)*f))
 faces=[(0,4,3,2,1),(10,11,12,13,14)]
 for k in (0,5):
  for i in range(5):
   j=(i+1)%5;faces.extend([(i+k,j+k,j+k+5),(i+k,j+k+5,i+k+5)])
 return obj(name,pts,faces,m)
def skin(name,shape,z,d,material):
 # shape ordered in XY, visible faces with real depth.
 verts=[v(x,y,q) for q in (z-d/2,z+d/2) for x,y in shape];n=len(shape)
 return obj(name,verts,[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],material)
def drape(name,x,y,z,w,d,drop,base,emblem=False):
 # Folded cloth over a solid surface, row spacing is finer at the folded lip.
 for material in [base,tag] if emblem else [base]:
  nx=27;nz=13
  pts=[v(x+(i/(nx-1)-.5)*w+.015*math.sin(j*.9+i*.7),
   y-(max(0,j-5)/7)**.76*drop+(.020+.016*j/12)*math.sin(i*1.12+j*.23)-.016*math.cos(j*2.7),
   z+(j if j<6 else 5+.31*(j-5))*d/8+.027*math.sin(i*1.28+j*.21))
   for j in range(nz) for i in range(nx)]
  faces=[]
  for j in range(nz-1):
   for i in range(nx-1):
    pink_cell=emblem and j>=7 and 2<i<24 and (abs(i-(31-j*2))<=1 or abs(i-(39-j*2))<=1)
    if pink_cell!=(material==tag) or (j==11 and (i%7 in (0,1) or i<3)):continue
    k=j*nx+i;f=(k,k+nx,k+nx+1,k+1);faces.extend([f,tuple(reversed(f))])
  obj(name,pts,faces,material)
def cable(name,points,r,m=black):
 for a,b in zip(points,points[1:]):bar(name,a,b,r,m,6)
# Passage from the ward, in continuity with the existing door opening.
box('Seuil · dalle de liaison',28.14,-.098,-64.80,2.77,.231,3.69,wetfloor)
for x in [26.69,29.61]:
 box('Vestibule ouest · maçonnerie',x,1.63,-65.16,.22,3.26,2.70,cement,.028)
box('Vestibule · plafond béton',28.15,3.28,-64.96,2.94,.18,2.93,plaster,.02)
box('Boutique · sol continu nivelé',28,-.109,-71.14,13.09,.255,10.43,wetfloor)
for x in [21.37,34.63]:
 box('Murs latéraux du commerce',x,1.68,-71.14,.24,3.36,10.78,brick,.019)
for x in [23.9,32.20]:
 box('Retour isolé · mur de fond',x,1.68,-66.14,5.00,3.36,.25,brick,.03)
# Damaged roof: staggered slabs, exposed zinc pan and channels behind missing gypsum.
box('Charpente ténue · toiture continue de protection',28,3.58,-71.12,13.15,.185,10.72,plaster,.032)
for x in [22.2,24.3,26.4,28.5,30.6,32.7,34.0]:
 box('Poutrelle industrielle à âme',x,3.38,-71.23,.12,.33,10.39,metal,.014)
 for y in [3.23,3.50]:
  box('Poutrelle · semelle rivetée',x,y,-71.23,.31,.061,10.38,steel,.016)
for i in range(9):
 for j in range(5):
  if i+j in (4,8,11) and j not in (0,4):continue
  x=21.93+1.50*i;z=-66.72-1.96*j
  irregular('Dalle de plafond fendue',x,3.32,z,1.49,.082,1.96,grit[(i+j)%3]) if i+j in (5,10) else box('Sous-face patchée de plâtre',x,3.31,z,1.44,.037,1.90,plaster,.006)
zone='Vitrine06' # Outside face stays when distant shop furnishings are hidden.
# The opening stays between the old jambs x=23.05 and x=31.61.
# Its broken edge is carried by a steel beam and folded shopfront sections,
# not a featureless hole or transparent collision across the exit.
greenEnamel=mat('Acier émaillé · vert bouteille du commerce',(.071,.152,.135),.58,.26)
glassGrey=mat('Verre fracturé · feuilleté grisé',(.164,.218,.221),.31,.08)
glassGrey.surface_render_method='BLENDED'
glassGrey.diffuse_color=(.164,.218,.221,.58)
glassGrey.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.58
for x in [21.61,23.05,31.61,34.34]:
 box('Vitrine · pilastre porteur en té',x,1.67,-76.10,.19,3.34,.27,metal,.019)
 for f in [-1,1]:
  box('Vitrine · aile de profil acier',x,1.665,-76.10+f*.132,.248,3.31,.058,greenEnamel,.010)
 box('Vitrine · pied de poteau ancré et platine',x,.13,-76.10,.298,.25,.40,steel,.017)
 for y in [.16,1.49,3.10]:bar('Vitrine · rivet saillant',(x,y,-75.936),(x,y,-75.902),.023,rustr,6)
for x,w in [(22.32,1.56),(32.97,2.49)]:
 box('Vitrine · soubassement maçonné',x,.29,-76.10,w,.56,.27,grit[1],.035)
 box('Vitrine · tablette d’appui en pierre',x,.586,-76.10,w+.074,.087,.43,grit[2],.013)
 box('Vitrine · traverse médiane',x,1.31,-76.12,w,.079,.084,greenEnamel,.009)
 box('Vitrine · châssis de l’alvéole supérieure',x,2.59,-76.12,w,.064,.085,greenEnamel)
# Shattered peripheral panels use true thickness and uneven gaps; no pane in the breach.
for j,(lo,hi) in enumerate([(21.74,22.94),(31.75,34.20)]):
 span=hi-lo
 for k,(yl,yu) in enumerate([(.63,1.265),(1.36,2.54),(2.64,2.94)]):
  side=1 if (j+k)%2 else -1
  u=lo if side>0 else hi
  g=glass0 if (k+j)%2 else glassGrey
  depth=-76.115+(j-k)*.009
  shape=[(u,yl),(u+side*span*.84,yl),(u+side*span*.61,yl+(yu-yl)*.21),
   (u+side*span*.53,yl+(yu-yl)*.71),(u+side*span*.23,yl+(yu-yl)*.81),(u+side*span*.35,yu),(u,yu)]
  skin('Vitre latérale feuilletée brisée',shape,depth,.016,g)
  for a,b in zip(shape[1:6],shape[2:7]):
   bar('Arête de fracture visible',(a[0],a[1],depth-.010),(b[0],b[1],depth-.012),.005,pale,5)
  tip=lo+span*(.029 if side<0 else .971)
  stub=[(tip,yl),(tip-side*span*.21,yl),(tip-side*span*.11,yl+(yu-yl)*.44),(tip,yu)]
  skin('Reste de verre en feuillure opposée',stub,depth+.005,.012,g)
for j in range(12):random.random() # Retain exact downstream fixture and gravel seed.
# Beam and real folded fascia remain attached at each surviving steel jamb.
box('Vitrine · âme porteuse de linteau',28,3.23,-76.108,12.88,.21,.21,metal,.016)
for y in (3.104,3.355):
 box('Vitrine · aile de la poutre à âme acier',28,y,-76.117,12.89,.062,.328,rustr,.012)
for x,w,yy in [(23.28,3.02,3.051),(26.42,3.17,3.069),(29.90,3.60,3.061),(33.13,2.80,3.056)]:
 box('Vitrine · parement de façade vert émaillé',x,yy,-76.287,w,.305,.092,greenEnamel,.016)
 for h in (yy-.15,yy+.15):
  box('Vitrine · joint plié et larmier',x,h,-76.340,w+.02,.037,.106,steel,.011)
for s in (-1,1):
 x=23.05 if s<0 else 31.61
 # Torn shutter guide curls outward, always outside the main player clearance.
 ps=[(x,3.01,-76.17),(x-s*.29,2.93,-76.27),(x-s*.64,2.79,-76.41),(x-s*.91,2.70,-76.64)]
 for a,b in zip(ps,ps[1:]):bar('Rideau arraché · profil plié',a,b,.048,rustr,6)
 for j in range(4):
  pts=[(x-s*(.23+.082*j),3.093,-76.309),(x-s*(.38+.086*j),2.99,-76.42),
     (x-s*(.53+.081*j),2.893,-76.50-.023*j),(x-s*(.49+.074*j),2.83,-76.58-.044*j)]
  for a,b in zip(pts,pts[1:]):bar('Vitrine · extrémité de lame cintrée',a,b,.032,metal,6)
# Local splinters lie against the two sills and never across the step-free bay.
for x,z,n in [(22.48,-76.44,8),(32.66,-76.45,10)]:
 for j in range(n):
  t=j*2.39;r=.084+.019*(j%3);u=x+.035*j+.12*math.cos(t);q=z+.095*math.sin(t)-.021*j
  obj('Éclat de verre couché au pied de la vitrine',[
   v(u-r,.084,q-r*.6),v(u+r,.086,q-r*.26),v(u+r*.27,.079,q+r*.7)],[(0,1,2),(2,1,0)],glassGrey)
zone='Boutique06'
# Market shelves with cans, timber spacers, jars and stock cartons.
for z in [-68.42,-71.18,-73.9]:
 for dz in [-.94,.94]:
  box('Étagère · cornière verticale',21.85,1.26,z+dz,.143,2.46,.06,rustr,.012)
  for y in [.25,.82,1.44,2.05]:
   bar('Étagère · rivet de traverse',(21.94,y,z+dz),(21.977,y,z+dz),.019,steel,6)
 for y in [.215,.788,1.411,2.023]:
  box('Étagère · plateau à bord replié',22.08,y,z,.49,.066,1.94,metal,.017)
  box('Étagère · tablette de bois',22.08,y+.046,z,.46,.045,1.90,tan,.007)
  for j in range(4):
   zz=z-.71+j*.41;xx=22.08+(random.random()-.5)*.11
   if (j+int(y*10))%3!=0:
    r=.053+random.random()*.042;h=.12+random.random()*.15
    bar('Conserve · corps nervuré',(xx,y+.071,zz),(xx,y+.071+h,zz),r,iodine if j==3 else steel,9)
    for yy in [y+.076,y+h+.063]:
     bar('Conserve · sertissage',(xx,yy,zz),(xx,yy+.018,zz),r+.011,rustr,9)
    bar('Conserve · étiquette papier usé',(xx,y+.104,zz),(xx,y+.047+h,zz),r+.006,coat if j%2 else paper,9)
   else:
    box('Carton plié et étiqueté',xx,y+.172,zz,.21,.21,.26,tan,.024)
    box('Reste d’adhésif sur carton',xx+.106,y+.162,zz,.01,.133,.067,paper,.003)
# Cabinet from the old market, transparent doors and cold equipment still out of service.
shop_metal=mat('Boutique · inox satiné',(.24,.30,.31),.35,.76)
shop_plastic=mat('Boutique · polymère graphite',(.062,.080,.081),.58,.12)
shop_glass=mat('Boutique · verre transparent réfléchissant',(.66,.75,.73),.15,.095)
shop_glass.surface_render_method='BLENDED'
shop_glass.diffuse_color=(.66,.75,.73,.19)
shop_glass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.19
for side,x in enumerate([23.35,24.61]):
 for dx in [-.55,.55]:
  box('Glacière · joue en acier profilé',x+dx,1.17,-74.220,.11,2.28,.97,metal,.028)
 for y in [.22,2.28]:
  box('Glacière · capot embouti',x,y,-74.180,1.19,.25,.96,coat,.037)
 box('Glacière · tôle de fond nervurée',x,1.23,-74.610,1.07,1.86,.066,shop_plastic,.02)
 for i in range(7):
  box('Glacière · fente de ventilation en retrait',x-.404+i*.135,.203,-73.695,.079,.062,.015,shop_plastic,.004)
 for j,y in enumerate([.62,1.04,1.43,1.83]):
  box('Glacière · clayette amovible',x,y,-74.210,1.05,.045,.69,steel,.007)
  box('Glacière · rebord de retenue',x,y+.042,-73.875,.997,.071,.032,shop_metal,.006)
  for i in range(4):
   if (i+j+side*2)%5==0:continue
   xx=x+(i-1.5)*.212;zz=-74.247-(.115 if (j+i)%3==0 else .015)
   h=.180+.04*((i+side+j)%3);r=.047+.006*((j+i)%2)
   if (i+side)%3==0:
    bar('Glacière · canette',(xx,y+.024,zz),(xx,y+.024+h,zz),r,iodine if j%2 else coat,9)
    for yy in (y+.029,y+.024+h):
     bar('Glacière · bague de sertissage',(xx,yy,zz),(xx,yy+.010,zz),r+.004,shop_metal,10)
   else:
    bar('Glacière · corps de bouteille',(xx,y+.024,zz),(xx,y+.024+h*.69,zz),r,iodine if j%2 else glassGrey,10)
    bar('Glacière · épaule arrondie',(xx,y+.024+h*.63,zz),(xx,y+.024+h*.81,zz),r*.78,iodine,10)
    bar('Glacière · goulot',(xx,y+.024+h*.77,zz),(xx,y+.024+h*.99,zz),r*.47,pale,9)
    bar('Glacière · banderole papier',(xx,y+.064,zz),(xx,y+.11,zz),r+.002,paper if i%2 else coat,10)
 # One pane, not two overlapping alpha layers. Reflection comes from the authored material.
 obj('Glacière · vitre unique', [v(x-.446, .298,-73.671),v(x+.446,.298,-73.671),v(x+.446,2.198,-73.671),v(x-.446,2.198,-73.671)],
     [(0,1,2,3)],shop_glass)
 for dx in [-.459,.459]:
  box('Glacière · montant en inox',x+dx,1.24,-73.662,.074,1.98,.058,shop_metal,.007)
  box('Glacière · joint de vitrage',x+dx*.92,1.24,-73.652,.026,1.92,.018,black,.003)
 for y in [.30,2.18]:
  box('Glacière · traverse du cadre',x,y,-73.658,.981,.076,.064,shop_metal,.008)
 for y in [.97,1.34]:
  box('Glacière · patte de poignée',x+.317,y,-73.608,.065,.060,.094,shop_metal,.010)
 bar('Glacière · âme de poignée',(x+.317,.95,-73.556),(x+.317,1.36,-73.556),.021,shop_metal,10)
 bar('Glacière · poignée caoutchouc',(x+.317,1.01,-73.556),(x+.317,1.30,-73.556),.022,shop_plastic,10)
# Counter left foreground: worn enamel, POS on a tilting stand, warm emergency lamp.
def case(x,z,w,d,h):
 box('Coffre · châssis chanfreiné',x,h*.47,z,w,h*.91,d,metal,.046)
 box('Coffre · couvercle renforcé',x,h*.96,z,w*1.02,.12,d*1.02,grit[3],.038)
 for k in [-.36,.36]:
  xx=x+k*w
  box('Coffre · sangle usée',xx,h*.83,z+d*.515,.09,h*.32,.038,towel,.006)
  box('Coffre · armature verticale',xx,h*.31,z+d*.515,.089,h*.60,.04,steel,.014)
  box('Coffre · fermoir rabattable',xx,h*.79,z+d*.535,.129,.124,.046,steel,.022)
 box('Coffre · poignée escamotable',x,h*.49,z+d*.54,.27,.11,.08,metal,.023)
x,z=24.80,-72.19
box('Comptoir · panneau principal émaillé',x,.60,z,2.42,.91,.93,pale,.057)
box('Comptoir · renfort de pied',x,.14,z,2.21,.23,.79,metal,.024)
box('Comptoir · socle de protection latéral',x,.49,z+.489,2.26,.28,.047,coat,.019)
box('Comptoir · plateau zinc bordé',x,1.09,z,2.59,.138,1.03,steel,.055)
box('Comptoir · panneau de bord usé',x,1.09,z+.536,2.43,.068,.074,pale,.019)
drape('Toile de protection du comptoir',25.26,1.176,-72.16,1.10,.68,.78,banner,True)
shop_screen=mat('Boutique · écran fumé',(.035,.076,.085),.24,.15)
shop_ink=mat('Boutique · veille résiduelle',(.11,.38,.35),.59,0,.59)
px,pz=24.26,-72.27
box('Caisse · fond du tiroir',px,1.202,pz,.556,.091,.426,shop_plastic,.015)
for dx in [-.21,.21]:
 for dz in [-.145,.145]:box('Caisse · pied souple',px+dx,1.163,pz+dz,.056,.018,.054,black,.006)
box('Caisse · panneau en retrait',px,1.200,pz+.214,.511,.061,.019,shop_metal,.006)
box('Caisse · prise en creux',px,1.196,pz+.229,.193,.026,.008,black,.003)
bar('Caisse · cylindre de serrure',(px+.172,1.201,pz+.224),(px+.172,1.201,pz+.242),.014,shop_plastic,10)
box('Caisse · platine pivotante',px,1.260,pz,.225,.037,.239,shop_metal,.011)
bar('Caisse · fût de l’embase',(px,1.265,pz),(px,1.455,pz-.091),.049,shop_plastic,10)
bar('Caisse · axe de bascule',(px-.081,1.436,pz-.09),(px+.081,1.436,pz-.09),.025,shop_metal,12)
# Merchandise side faces the customer; the head tilts above its stand rather than floating.
def panel(name,left,right,bottom,top,offset,matr):
 def p2(x,t):return v(x,1.333+t*.313,-72.220-t*.217+offset)
 points=[p2(left,bottom),p2(right,bottom),p2(right,top),p2(left,top)]
 return obj(name,points,[(0,1,2,3)],matr)
rect=[(px-.236,1.333,-72.225),(px+.236,1.333,-72.225),(px+.236,1.646,-72.442),(px-.236,1.646,-72.442)]
pts=[v(a,b,c+shift) for shift in (-.052,0) for a,b,c in rect]
obj('Caisse · tête écran et châssis',pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],shop_plastic)
panel('Caisse · pourtour satiné',px-.217,px+.217,.04,.96,.002,shop_metal)
panel('Caisse · joint en retrait',px-.194,px+.194,.115,.906,.004,black)
panel('Caisse · surface du verre',px-.182,px+.182,.146,.871,.007,shop_screen)
panel('Caisse · ligne d’en-tête',px-.161,px+.163,.773,.801,.010,shop_ink)
# Sparse terminal/receipt graphic at low intensity, without generic glowing blocks.
for i in range(5):
 y=.66-i*.090
 panel('Caisse · ligne de ticket',px-.154,px+.064+(i%3)*.016,y,y+.013,.010,shop_ink)
 panel('Caisse · total aligné',px+.104,px+.151,y,y+.013,.010,shop_ink)
for i in range(4):
 panel('Caisse · sérigraphie de bouton',px+.064+i*.028,px+.073+i*.028,.081,.099,.011,shop_plastic)
cable('Caisse · alimentation reliée à l’embase',[(px-.127,1.399,-72.396),(px-.158,1.207,-72.469),(px-.31,1.170,-72.514),(px-.35,1.170,-72.624),(px-.35,.996,-72.685)],.010,black)
for i in range(3):
 box('Comptoir · papiers gondolés',24.4+i*.22,1.168+i*.001,-71.933-i*.008,.30,.009,.21,paper,.004)
# A roll-fed ticket printer feeding a curved paper slip beside the till.
px,pz=24.74,-72.41
section=[(-.14,1.17),(.14,1.17),(.13,1.32),(.07,1.402),(-.07,1.43),(-.14,1.38)]
vs=[v(px+dx,y,pz+dz) for dx in (-.142,.142) for dz,y in section]
obj('Imprimante de caisse · coque moulée',vs,[(0,1,2,3,4,5),(11,10,9,8,7,6)]+[(k,(k+1)%6,6+(k+1)%6,6+k) for k in range(6)],metal)
bar('Imprimante · rouleau presseur',(px-.113,1.337,pz+.116),(px+.113,1.337,pz+.116),.020,black,10)
strip=[(.12,1.345),(.19,1.369),(.23,1.33),(.21,1.25),(.25,1.185)]
vs=[v(px+dx,y,pz+dz) for dx in (-.072,.072) for dz,y in strip]
faces=[(k,5+k,6+k,k+1) for k in range(4)]
obj('Ticket enroulé sur le bord de caisse',vs,faces+[tuple(reversed(f)) for f in faces],paper)
for dx in [-.119,.119]:
 box('Imprimante · embout de vis',px+dx,1.262,pz+.142,.021,.021,.007,shop_metal,.004)
box('Imprimante · fente du massicot',px,1.327,pz+.132,.241,.015,.006,black,.002)
bar('Imprimante · rebord du massicot',(px-.116,1.319,pz+.144),(px+.116,1.319,pz+.144),.007,shop_metal,8)
x,z=25.86,-72.32
bar('Lampe de réserve · socle',(x,1.16,z),(x,1.213,z),.115,metal,12)
bar('Lampe de réserve · corps de verre épais',(x,1.22,z),(x,1.46,z),.066,amber,12)
bar('Lampe de réserve · couronne',(x,1.46,z),(x,1.5,z),.107,metal,10)
for j in range(6):
 a=math.tau*j/6
 bar('Lampe de réserve · cage',(x+.086*math.cos(a),1.21,z+.086*math.sin(a)),(x+.086*math.cos(a),1.48,z+.086*math.sin(a)),.009,metal,6)
case(23.12,-71.58,.81,.76,.55);case(30.94,-73.63,1.27,.73,.77)
drape('Toile et cordage sur le coffre',30.99,.875,-73.96,1.15,.78,.47,towel2)
for k in range(3):
 ps=[(31.52+(.15+k*.022)*math.cos(i*math.tau/24),.56+(.265-k*.021)*math.sin(i*math.tau/24),-73.22+i*.001+k*.018) for i in range(25)]
 cable('Cordage de sauvetage enroulé',ps,.009,towel)
for z in [-73.15,-74.27]:
 box('Veilleuse rose · coque acier',24.6,3.146,z,1.48,.119,.258,metal,.023)
 bar('Veilleuse · tube dans son rail',(23.96,3.057,z),(25.24,3.057,z),.043,pink,10)
for j in range(3):
 cable('Fils arrachés pendants du plafond',[(x,3.21-(.42+j*.105)*math.sin(i*math.pi/12),z) for i,(x,z) in enumerate([(22.42+.4*j+i*.45,-71.22-i*.35) for i in range(13)])],.027+j*.007)
# Close frame texture; litter is a small garnish and never a protruding collision.
for i in range(29):
 x,z=22.9+random.random()*8.6,-71.78-random.random()*4.1
 if 26.1<x<28.9 and i%2:continue
 if i%4==0:
  irregular('Fragments du placage façon gravat',x,.078,z,.16+random.random()*.21,.086,.30,grit[i%6])
 else:
  a=random.random()*.21+.10;b=random.random()*.18+.075
  obj('Papier humide déchiré',[v(x-a,.033,z-b),v(x+a,.035,z-b*.76),v(x+a*.54,.040,z+b),v(x-a*.71,.033,z+b*.90)],[(3,2,1,0)],paper if i%3 else towel)
# Vestiges of a working shop: soldered brackets, water marks, torn shade and trimmings.
for j in range(3):
 z=-74.6+j*1.53
 box('Plinthe intérieure · acier peint caillé',22.96,.14,z,2.07,.084,.093,coat,.012)
for x,z in [(25.32,-65.91),(31.38,-66.48)]:
 cable('Boucle d’ancienne alimentation au mur',[(x+.38*math.cos(j*math.tau/14),2.52+.45*math.sin(j*math.tau/14),z+j*.006) for j in range(15)],.020,black)
for y in [1.01,.57]:
 box('Bas du pupitre · ganse émaillée',25.96,y,-72.192,.076,.059,.861,metal,.008)
for i in range(6):
 x=29.2+i*.39
 obj('Plaque de plâtre arrachée au bord de vitrine',[v(x,.034,-75.71),v(x+.193,.079,-75.64),v(x+.174,.020,-75.38),v(x+.013,.032,-75.24)],[(3,2,1,0),(0,1,2,3)],grit[i%6])
# --- Continuous street outside the shattered window ---
zone='Cour06'
box('Chaussée · asphalte jusqu’aux limites visibles',34.7,-.14,-86.91,36.64,.282,21.60,tarmac)
box('Seuil boutique · bande de granit franchissable',28,.005,-76.05,13.14,.046,.53,grit[2],.013)
for i in range(16):
 x=17.33+i*2.24
 for z in [-76.83,-93.41]:
  box('Dalle de trottoir débitée dans le granit',x,.035,z,2.20,.07,1.41,concrete,.019)
for i in range(12):
 x=19.46+i*2.77
 box('Marquage de l’ancienne chaussée effacé',x,.008,-86.46,1.23,.008,.078,pale)
# Cast gutter grilles sit in ground-level frames at the edge of the surviving kerb.
for x in (26.35,34.21,42.08):
 z=-77.73
 box('Avaloir · feuillure',x,.025,z,1.06,.045,.39,metal,.016)
 for dx in (-.51,.51):box('Avaloir · rive',x+dx,.055,z,.035,.038,.39,steel)
 for j in range(11):
  xx=x-.43+j*.085
  bar('Fonte · passage oblique',(xx,.066,z-.165),(xx+.063,.066,z+.165),.022,steel,6)
# Jersey barriers with sloping sides, segmented reflectors and chipped paint.
def jersey(x,z):
 q=[(x-.77,.055),(x+.77,.055),(x+.71,.30),(x+.50,.84),(x+.36,.96),(x-.45,.96),(x-.69,.37)]
 skin('Muret de sécurité · béton préfabriqué',q,z,.69,grit[2])
 for k in [-.41,.10]:
  obj('Chevron d’alerte écaillé sur le muret',[v(x+k,.32,z+.356),v(x+k+.21,.32,z+.356),v(x+k+.51,.79,z+.356),v(x+k+.30,.79,z+.356)],[(3,2,1,0),(0,1,2,3)],coat)
 for dx in [-.28,.29]:
  bar('Boucle de levage ancrée',(x+dx,.955,z-.22),(x+dx,.989,z+.16),.018,rustr,6)
for x,z in [(29.3,-82.5),(30.95,-82.5),(32.61,-82.5),(17.65,-86.35),(46.2,-90.84),(47.86,-90.84)]:
 jersey(x,z)
# Damaged light at the midground, failed junctions and cloth flapping silhouette.
for x,z,y,turn in [(34.30,-86.40,6.12,1),(44.59,-89.05,5.61,-1)]:
 a=(x,.12,z);b=(x+.72*turn,y,z-.43)
 bar('Mât de signaux tordu au pied',a,b,.092,rustr,10)
 bar('Mât · contrefiche',(x+.58*turn,y-.71,z-.37),(x+2.03*turn,y-.15,z-.47),.038,steel)
 bar('Mât · flèche du feu',b,(x+2.46*turn,y-.07,z-.49),.054,metal,8)
 xx=x+2.29*turn
 for i in range(3):
  box('Bloc optique suspendu · capot',xx,y-.22-i*.30,z-.45,.307,.245,.21,metal,.038)
  bar('Feu ancien · lentille',(xx,y-.22-i*.30,z-.34),(xx,y-.22-i*.30,z-.309),.069,fire if i==0 else black,10)
  box('Feu ancien · casquette pare-soleil',xx,y-.125-i*.30,z-.275,.23,.066,.30,metal,.018)
 box('Armoire de raccordement ancrée',x+.152,.57,z,.335,.92,.35,metal,.04)
 p=[v(x+turn*(.10+i*.18),y-.23-j*.24-.084*math.sin(i*.7+j*.92),z-.31+.075*math.sin(i*.92-j*.21)) for j in range(9) for i in range(9)]
 f=[]
 for j in range(8):
  for i in range(8):
   if j>=6 and (i+2*j)%5==0:continue
   k=j*9+i;face=(k,k+1,k+10,k+9);f.extend([face,tuple(reversed(face))])
 obj('Bâche de quartier déchirée sur le mât',p,f,banner)
 for i in range(3):
  cable('Réseau sectionné suspendu au mât',[(x+.53*turn+i*.10+j*.32,y-.32-1.21*math.sin(j*math.pi/16),z-.42+j*.42) for j in range(9)],.017)
for x,z in [(27.3,-81.9),(39.45,-87.29),(46.57,-88.8)]:
 box('Balise d’angle récupérée · châssis',x,.39,z,.18,.78,.17,metal,.025)
 bar('Tube de signal magenta dans sa cage',(x,.18,z+.103),(x,.64,z+.103),.029,pink,8)
 for y in [.19,.61]:
  box('Tube de signal · appui de verre',x,y,z+.064,.24,.051,.23,steel,.013)
# Ruin geometry. Two sloping fractured slabs with exposed reinforcement, not a row of cubes.
# The slanted wing rests on its north abutment and a broad rubble pile at the broken end.
# Varied thick triangular faces with exposed broken edge, rather than floating slab pieces.
profile=[(19.42,8.52,-96.92),(21.89,8.31,-95.31),(24.13,7.61,-94.62),
 (26.41,6.45,-93.83),(28.18,5.86,-93.34),(30.64,4.52,-92.96),
 (32.81,3.48,-92.62),(35.32,2.50,-92.2),(37.45,1.66,-91.99)]
for i in range(len(profile)-1):
 a,b=profile[i:i+2]
 def pt(q,depth,h=0):return v(q[0],q[1]+h,q[2]+depth)
 verts=[pt(a,-2.8),pt(b,-2.8),pt(b,0),pt(a,0),pt(a,-2.8,-.52),pt(b,-2.8,-.52),pt(b,.22,-.61),pt(a,.19,-.59)]
 obj('Pan de tablier en appui sur les décombres',verts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],grit[2+i%3])
 for j in range(4):
  k=(j+.2)/4;xx,yy,zz=[x+(y-x)*k for x,y in zip(a,b)]
  cable('Ferraillage apparent, raccordé à la dalle',[(xx,yy-.30,zz-.095),(xx+.03,yy-.43,zz+.32),(xx+.11,yy-.66,zz+.68),(xx+.30,yy-.78,zz+.96)],.028,rustr)
 # surviving edge rail rises and sinks with the actual slab
 cable('Lisse de bord arrachée',[(a[0],a[1]+.55,a[2]-.11),(b[0],b[1]+.39,b[2]-.16)],.036,metal)
 for q in [a,b]:
  bar('Garde-corps encore fiché dans la dalle',(q[0],q[1],q[2]-.15),(q[0]+.13,q[1]+.58,q[2]-.21),.029,rustr,7)
# Collapsed masonry in the opening, spare fins of structure and a real torn wedge into its base.
for i in range(12):
 x=23.1+i*.92; z=-94.1+(i%3)*.51; h=1.38+random.random()*1.25
 irregular('Écrasement de maçonnerie sous le tablier',x,h*.37,z,.84+random.random()*.76,h,1.66,grit[i%6])
for x,h,k in [(22.62,8.08,-1.62),(26.42,6.39,-1.05),(30.98,4.91,-.97)]:
 for j in [0,.38]:
  a=(x+j,.18,-95.89);b=(x+k+j,h,-94.35)
  bar('Étau de charpente arraché · double tube porteur',a,b,.123,steel,8)
  for q in [a,b]:
   box('Étau de charpente · platine tordue',q[0],q[1]+.038,q[2],.272,.063,.323,rustr,.017)
box('Appui massif sous le nez de dalle',37.40,.53,-92.35,1.65,1.01,2.34,grit[1],.13)
for i in range(18):
 x=19.25+i*.95;z=-93.18-random.random()*2.49
 for j in range(2):
  w=.88+random.random()*1.97;d=.92+random.random()*1.55;h=.36+random.random()*1.94
  irregular('Éboulis lourd · granulat concassé',x,h*.44+j*.21,z+j*.65,w,h,d,grit[(i+j)%6])
for i in range(26):
 x=20.1+random.random()*19;z=-89.57-random.random()*4.3
 w=.19+random.random()*.5;h=.095+random.random()*.15
 irregular('Éclat périphérique peu saillant',x,h*.38,z,w,h,w*.66,grit[i%6])
# The ruin exposes four distinct buildings, recognizable from the remaining
# masonry and room divisions. Everything is behind the retained street wall.
liner=[mat('Patine du béton fracassé · ancien enduit '+str(i),c,.97) for i,c in enumerate([
 (.223,.218,.193),(.126,.179,.156),(.207,.151,.151),(.176,.169,.146)
])]
facade=[brick,grit[0],grit[3],grit[2]]
reserve=random.Random(61013)
for i in range(4):
 x=21.2+i*4.15;z=-99.62
 n=[5,6,5,4][i];h=n*2.52;finish=liner[i]
 # Jagged stairwell key, drawn as solid 24-cm masonry, not a silhouette sheet.
 left=x-1.94;right=x+1.94;back=z-2.37
 shape=[(left,0),(right,0),(right,h-1.37),(right-.46,h-.94),(right-.56,h-1.10),
  (right-.95,h-.48),(x+.35,h-.27),(x-.03,h-.62),(x-.56,h-.10),(left+.44,h-.39),(left,h-.96)]
 skin('Îlot · refend arrière ébréché au droit de la cage',shape,back,.28,facade[i])
 for k in range(n):
  y=k*2.52
  l=left+(.64 if i==3 and k<3 else 0)
  r=right-(.88 if i>=2 and k>=n-2 else 0)
  front=z+1.75-(.35 if i>=2 and k>=n-2 else 0)
  yc=y+.135;drop=.14+.058*((i+k)%3)
  edge=[(l,y-.008),(l+(r-l)*.29,y-.013),(x-.12,y+drop*.71),(x+.13,y-.012),
    (r-.26,y+.051),(r,y+.017),(r,y+.263),(r-.55,y+.227),(x+.12,y+.273),(l,y+.224)]
  # Intact rear half supports the irregular front edge in every bay.
  box('Îlot · table de plancher sur refend',(l+r)*.5,y+.105,z-.60,r-l,.23,3.98,grit[(i+k)%6])
  skin('Îlot · nez de plancher éclaté',edge,front-.16,.48,grit[(k+i+1)%6])
  for xx in (l+.14,r-.14):
   if k==n-1:
    yy=y+(.92 if xx>x else 1.48)
    poly=[(xx-.13,y),(xx+.13,y),(xx+.13,yy-.24),(xx+.018,yy),(xx-.04,yy-.10),(xx-.13,yy-.29)]
    skin('Îlot · potelet de maçonnerie ébréché en rive haute',poly,z+.46,.55,facade[i])
   else:
    box('Îlot · poteau porteur lié au plancher',xx,y+1.25,z+.10,.255,2.50,3.54,facade[i],.016)
  # Room divisions return onto the rear wall; finishes stay inside, behind the façade.
  if k>=1 and (k+i)%3!=0:
   xx=x+(.30 if (i+k)%2 else -.40)
   box('Îlot · bout de cloison intérieure crevée',xx,y+.92,z-1.14,.109,1.63,2.02,finish)
   skin('Îlot · placage intérieur écaillé',
    [(l+.22,y+.28),(r-.26,y+.28),(r-.42,y+.69),(x+.23,y+.83),(x-.51,y+1.12),(l+.25,y+.98)],back+.157,.018,finish)
  if k<n-1 and (k+i)%4!=2:
   box('Îlot · retombée du linteau survivant',(l+r)*.5,y+2.35,front,r-l,.25,.23,facade[i],.015)
  for bay in range(2):
   xx=l+(r-l)*(.27+.47*bay);width=min(1.47,(r-l)*.41);bw=width*.5
   battered=k==n-1 or (i>=2 and k>=n-2 and bay==1) or reserve.random()<.30
   if battered:
    if bay==0:
     skin('Îlot · allège arrachée en dents de scie',[(xx-bw,y+.09),(xx+bw,y+.09),(xx+bw,y+.23),(xx+.11,y+.30),(xx-.08,y+.53),(xx-bw,y+.65)],front,.26,facade[i])
    if (i+k+bay)%2==0:
     cable('Îlot · fer torsadé fixé au nez de dalle',[(xx-.31,y+.16,front-.17),(xx-.29,y+.13,front+.18),(xx-.19,y-.23,front+.32),(xx-.1,y-.29,front+.58)],.017,rustr)
    continue
   box('Îlot · allège maçonnée',xx,y+.36,front,width,.576,.26,facade[i],.018)
   box('Îlot · appui en pierre encore fiché',xx,y+.663,front+.056,width+.16,.095,.34,grit[2],.013)
   for side in (-1,1):
    if (i+k+bay)%5==0 and side==1:continue
    box('Îlot · tableau de baie irrégulier',xx+side*(bw-.068),y+1.485,front-.027,.119,1.66,.35,grit[2])
    box('Îlot · feuillure de fenêtre en bois peint',xx+side*(bw-.162),y+1.465,front-.123,.047,1.53,.083,metal,.007)
   if (k+bay+i)%3==0:
    skin('Îlot · vitre encore prise dans la feuillure',[(xx-bw+.18,y+.70),(xx+bw-.29,y+.70),(xx+.17,y+.97),(xx-.23,y+1.13),(xx-bw+.18,y+1.87)],front-.143,.013,glass0)
# Preserve the legacy downstream random stream for the gravel and skyline.
for i,n in enumerate((5,6,5,4)):
 for k in range(n):
  for bay in range(2):
   if (i>=2 and k>=n-2 and bay==1) or (k*2.52<8 and random.random()<.30):
    for _ in range(30):random.random()
# Broken asphalt and structural fragments clustered outside the main travel lane.
for i in range(18):
 x=18.7+random.random()*20.7;z=-89.5-random.random()*3.26
 if i%4==0:
  cable('Treillis vrillé dans les petits débris',[(x,.095,z),(x+.18,.26,z+.32),(x+.46,.18,z+.48)],.013,rustr)
 else:
  w=.13+random.random()*.32
  irregular('Brique brisée et pierre de sol',x,.067,z,w,.135,w*.82,grit[i%6])
# Secondary barriers and old scaffolding under the ruin, as seen through the shop.
for x,z,n in [(28.53,-83.12,3),(32.18,-83.13,2),(22.55,-89.11,4)]:
 for i in range(n):
  for j in range(3):
   box('Palette échouée · latte gauchie',x+j*.25,.16+i*.175,z,.19,.075,1.078,tan,.021)
  for j in [-1,1]:
   box('Palette échouée · traverse',x+.26,.09+i*.175,z+j*.40,.80,.095,.115,tan,.016)
# Grounded traffic-signal cabling and pavement skirt at the distant edges.
box('Sol du lointain · continuité visuelle sous le viaduc',36,-.37,-110.1,70,.532,25.9,grit[3])
# West sidewall dissimulates the boundary, with hand-built architecture.
for i in range(6):
 z=-77.93-i*3.13
 box('Îlot latéral · maçonnerie sombre',16.27,3.44,z,.65,6.87,3.09,brick,.029)
 box('Îlot latéral · bandeau de plancher',16.58,2.72,z,.13,.26,3.11,grit[1],.026)
 box('Îlot latéral · chéneau replié',16.60,6.83,z,.205,.18,3.13,metal,.027)
 for zz in [z-.75,z+.75]:
  box('Îlot latéral · baie aveugle en retrait',16.615,4.62,zz,.051,1.74,1.13,black,.023)
  box('Îlot latéral · appui de fenêtre fissuré',16.708,3.748,zz,.33,.15,1.18,grit[i%4],.021)
  for e in [-1,1]:
   box('Îlot latéral · tableau de fenêtre',16.68,4.62,zz+e*.575,.24,1.84,.12,grit[(i+2)%5],.024)
  box('Îlot latéral · meneau peint',16.683,4.62,zz,.10,1.68,.083,metal,.009)
 box('Îlot latéral · rideau métallique baissé',16.62,1.30,z,.09,2.58,2.53,metal,.022)
 for j in range(7):
  box('Rideau métallique · lame emboutie',16.683,.29+j*.318,z,.063,.059,2.45,steel,.009)
# Far retaining barrier with openings omitted; next sector never looks like a void.
for z in [-77.93,-81.06,-84.19,-90.45,-93.58]:
 box('Mur de soutènement est',52.89,2.12,z,.48,4.24,3.13,cement,.034)
 box('Chaperon et goutte d’eau',52.86,4.30,z,.63,.24,3.15,grit[2],.033)
 box('Raidisseur vertical',52.56,2.18,z,.21,4.35,.17,grit[0],.021)
# Retaining-wall opening through the old perimeter, ready for the new crossing.
box('Portail direction viaduc · linteau monolithe',52.89,3.98,-87.32,.56,.63,3.26,cement,.045)
for z in [-85.72,-88.92]:
 box('Portail direction viaduc · jambage et semelle',52.89,1.98,z,.59,3.96,.28,grit[1],.035)
# Finishing the retained threshold: guards anchored either side of the open lane.
for s in (-1,1):
 zz=-87.32+s*1.72
 box('Raccord viaduc · sabot de jambage posé sur le béton',52.70,.29,zz,.559,.575,.46,grit[1],.031)
 box('Raccord viaduc · profil de reprise de baie',52.58,1.93,zz,.15,3.18,.169,rustr,.017)
 for y in (.63,1.55,2.47,3.08):
  box('Raccord viaduc · platine vissée sur jambage',52.497,y,zz,.083,.086,.146,steel,.008)
box('Raccord viaduc · goutte d’eau sur linteau',52.55,3.88,-87.32,.16,.135,3.37,grit[2],.019)
box('Raccord viaduc · boîtier de veille encastré',52.551,3.626,-87.32,.135,.174,.724,metal,.021)
box('Raccord viaduc · veille diffuse sous capot',52.489,3.595,-87.32,.027,.059,.53,amber,.010)
for d in (-.053,.053):
 box('Raccord viaduc · rainure de seuil affleurante',53.087+d,.025,-87.32,.051,.018,3.01,steel)
zone='Sas07'
box('Tablier relevable · acier nervuré',52.92,1.71,-87.32,.18,3.42,3.03,metal,.046)
for y in [.24,.74,1.24,2.24,2.74,3.24]:
 box('Tablier relevable · renfort externe',52.812,y,-87.32,.06,.062,2.95,steel,.017)
box('Tablier relevable · rail central',52.80,1.71,-87.32,.10,3.32,.17,metal,.014)
zone='Horizon06'
horizon=[mat('Silhouette aérienne de Vesper '+str(i),(.064+i*.010,.061+i*.009,.091+i*.011),.97) for i in range(4)]
for i in range(18):
 x=12+i*3.7;z=-114-random.random()*21
 w=2.1+random.random()*3.05;h=7.8+random.random()*13.8
 box('Vesper · volume étagé et plinthe',x,h*.47,z,w,h*.94,2.1,horizon[i%4],.12)
 box('Vesper · retrait des derniers étages',x+w*.13,h*.98,z,w*.65,h*.15,1.66,horizon[i%4],.068)
 for j in (0,1):
  xx=x+(j-.5)*w*.40
  box('Vesper · pilier extérieur',xx,h*.48,z+1.06,.17,h*.93,.31,horizon[(i+1)%4],.035)
for x,z,h in [(46.8,-120.4,28.5),(46.8,-122.1,30.2)]:
 box('Vesper · couronne de tour en niveaux',x,14.4,z,3.73,28.8,3.36,horizon[0],.21)
 box('Vesper · toiture retrait',x,28.69,z,2.69,3.42,2.24,horizon[1],.122)
 bar('Vesper · antenne / balise haute',(x,29.8,z),(x,33.2,z),.052,pink,8)
for i in range(9):
 x=12+i*8.6;y=7.46+.34*i;z=-109.4-.54*i
 box('Viaduc futur · pile à évasement',x,y*.42,z,1.28,y*.84,1.45,horizon[1],.125)
 box('Viaduc futur · appui élargi',x,y-.35,z,2.86,1.37,2.65,horizon[1],.12)
 for yy in [y,y+.42]:
  box('Viaduc futur · tablier et garde-corps',x,yy,z,8.76,.51,3.56,horizon[0],.04)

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
bpy.ops.export_scene.gltf(filepath=str(out/'boutique-ouest.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'boutique-ouest.blend'),compress=True)
