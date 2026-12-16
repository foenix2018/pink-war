"""Archives végétales, décor Blender autonome, dimensions en mètres."""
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
zone='Archives09'
orig_obj=obj
def obj(name,verts,faces,m):return orig_obj(zone+'|'+name,verts,faces,m)
# No vehicle is modeled here. The runtime can reuse the project's licensed wreck.
black=mat('Isolant noir · câbles et consoles',(.032,.036,.046),.81)
pink=mat('Source lumineuse · magenta sous verre',(.94,.046,.262),.48,0,3.6)
pinkoff=mat('Acier émaillé · bordeaux',(.226,.045,.086),.76,.18)
ivory=mat('Marquage urbain · ivoire usé',(.44,.411,.351),.78)
amber=mat('Projecteur · blanc chaud derrière grille',(.84,.80,.69),.55,0,2.35)
road=mat('Asphalte humide · carrefour',(.043,.047,.052),.48)
steelcore=mat('Patine du béton fracassé · alliage de capotage',(.205,.205,.226),.75,.28)
neutral=mat('Patine du béton fracassé · ciment froid',(.194,.208,.228),.91)
joint=mat('Patine du béton fracassé · ciment de joints',(.138,.151,.166),.93)
paint=mat('Peinture écaillée boîte · rouge balisage',(.25,.043,.063),.79)
def prism(name,x,y,z,rx,rz,h,m,n=8,scale=1):
 pts=[v(x+rx*k*math.cos(math.tau*(i+.5)/n),yy,z+rz*k*math.sin(math.tau*(i+.5)/n)) for yy,k in [(y,1),(y+h,scale)] for i in range(n)]
 return obj(name,pts,[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m)
def rail(name,points,r,m,n=7):
 for a,b in zip(points,points[1:]):bar(name,a,b,r,m,n)
def ac(name,a,b,w,h,m):
 # Horizontal beam tracing a curve in successive engineered spans.
 x,y,z=a;X,Y,Z=b;d=math.hypot(X-x,Z-z);nx=(Z-z)*w/2/d;nz=-(X-x)*w/2/d
 pts=[v(px+nx*i,py+j*h/2,pz+nz*i) for j in [-1,1] for px,py,pz,i in [(x,y,z,1),(X,Y,Z,1),(X,Y,Z,-1),(x,y,z,-1)]]
 return obj(name,pts,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],m)
# Metre-scale cross-section. Walkable ramp is paired exactly with archiveGround().
slab=mat('Patine du béton fracassé · dalles humides d’archives',(.171,.176,.154),.42)
ash=mat('Patine du béton fracassé · pierre calcaire aux joints ouverts',(.335,.315,.248),.87)
wall=mat('Patine du béton fracassé · maçonnerie des archives',(.245,.251,.210),.87)
iron=mat('Acier thermolaqué · tôle charbon',(.096,.132,.122),.76,.39)
bronze=mat('Métal nu rouille · laiton patiné',(.335,.239,.123),.59,.43)
brown=mat('Bois · chêne assombri',(.252,.159,.097),.73)
brown2=mat('Bois · noyer de meuble d’herbier',(.174,.089,.056),.67)
sedge=mat('Habitat sec · terre et écorce',(.097,.066,.047),.94)
ivory=mat('Papier jauni · planches botaniques',(.61,.525,.366),.87)
white=mat('Diffusion froide des verrières',(.72,.79,.69),.59,0,1.3)
lamp=mat('Cristal ambre du bureau',(.90,.52,.163),.44,0,3.8)
violet=mat('Balise de porte ancienne',(.61,.14,.27),.55,0,1.8)
leaves=[mat('Feuillage travaillant '+str(i),c,.86) for i,c in enumerate([(.079,.157,.058),(.147,.242,.067),(.126,.190,.075),(.226,.269,.094),(.184,.135,.071)])]
petals=[mat('Corolle '+str(i),c,.82) for i,c in enumerate([(.61,.24,.31),(.44,.15,.25),(.68,.40,.45),(.34,.127,.236)])]
books=[mat('Reliure de registre '+str(i),c,.84) for i,c in enumerate([(.20,.109,.066),(.126,.193,.144),(.233,.170,.104),(.215,.082,.075),(.166,.174,.196),(.264,.241,.180)])]
glaze=mat('Verrière ancienne · feuillure et verre opalin',(.62,.66,.54),.44,.05,.12)
glaze.surface_render_method='BLENDED'
glaze.diffuse_color=(.62,.66,.54,.27);glaze.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.27
def floor(z):return max(.018,4.80-4.782*max(0,min(1,(z+86.08)/19.95)))
def deck(a,b):
 x0,x1=117.04,120.06
 pts=[v(x,floor(z)+d,z) for d in [-.29,0] for x,z in [(x0,a),(x1,a),(x1,b),(x0,b)]]
 obj('Descente monolithique depuis A3',pts,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],slab)
 for x in [117.16,119.94]:
  for h in [.48,1.09]:
   rail('Garde-corps de descente',[(x,floor(a)+h,a),(x,floor(b)+h,b)],.044,bronze)
  for t in [0,.5]:
   z=a+(b-a)*t
   bar('Montant ancré',(x,floor(z)+.055,z),(x,floor(z)+1.08,z),.039,iron)
for a,b in [(-86.42,-86.08),(-86.08,-82.09),(-82.09,-78.10),(-78.10,-74.11),(-74.11,-70.12),(-70.12,-66.13),(-66.13,-65.94)]:
 deck(a,b)
# Low stone kerbs and weathered bronze sockets carry the ramp rail uprights.
for x in (117.16,119.94):
 for j in range(5):
  a=-86.04+j*3.988;b=a+3.94
  ac('Chasse-roue en pierre',(x,floor(a)+.090,a),(x,floor(b)+.090,b),.16,.17,ash)
  for z in [a+.05,(a+b)/2]:
   prism('Sabot de montant démontable',x,floor(z)+.14,z,.086,.09,.12,bronze,8,.76)
# masonry foundation bears the ramp instead of floating above the city.
for z in [-83.81,-79.50,-75.16,-70.87]:
 h=floor(z)+2.25
 box('Pile · appui de rampe sur ancien mur',118.55,-2.62+h*.5,z,.86,h,.94,wall,.041)
 box('Pile · joint de reprise',118.55,floor(z)-.31,z,2.13,.14,1.02,iron,.028)
box('Porche · seuil de granit affleurant',118.58,-.12,-65.22,5.34,.274,1.90,ash,.023)
for x in [116.10,121.06]:
 box('Porche · mur latéral et assise de l’arche',x,1.44,-65.12,.33,2.87,1.40,wall,.027)
 box('Porche · soubassement épais',x,.26,-65.39,.53,.45,1.08,ash,.027)
box('Porche · auvent de pierre',118.55,3.21,-65.55,5.48,.29,1.31,wall,.031)
box('Commande manuelle à droite du dormant',120.17,1.03,-65.80,.323,.467,.182,iron,.031)
bar('Commande manuelle · poignée relevable',(120.17,.92,-65.936),(120.17,1.17,-65.936),.055,bronze)
bar('Commande manuelle · gaine au tableau',(120.26,1.25,-65.88),(120.26,2.75,-65.88),.035,iron)
# Main room: continuous paving, cavities and side walls with external buttresses.
box('Galerie · fondation sous les dalles',119.15,-3.18,-53.55,17.05,6.28,23.93,wall,.043)
box('Galerie · sol jointé et dalle continue',119.15,-.113,-53.52,17.17,.262,23.94,slab,.024)
for x in [110.73,127.59]:
 box('Galerie · mur porteur de pierre',x,2.57,-53.41,.37,5.14,24.06,wall,.03)
 box('Galerie · corniche et joint de plomb',x,4.78,-53.43,.57,.225,24.30,ash,.028)
for x,w in [(113.65,5.86),(123.82,7.39)]:
 box('Archives · retour maçonné de façade',x,2.39,-65.30,w,4.78,.376,wall,.034)
box('Archives · linteau au droit de la porte',118.56,3.65,-65.30,3.84,1.86,.431,wall,.033)
for x in [117.04,120.06]:
 box('Porte · dormant en fer',x,1.45,-65.305,.132,2.87,.31,iron,.012)
box('Porte · linteau en fer',118.55,2.81,-65.309,3.18,.134,.34,bronze,.013)
# Kinematic glass and metal door leaves.
for side in [-1,1]:
 zone='Porte09G' if side<0 else 'Porte09D'
 x=118.55+side*.735
 box('Vantail · panneau de verre feuilleté',x,1.66,-65.29,1.31,2.02,.051,glaze,.016)
 box('Vantail · allège d’acier repercée',x,.312,-65.29,1.441,.603,.089,iron,.024)
 for xx in [x-.674,x+.674]:
  box('Vantail · cadre raidisseur',xx,1.409,-65.29,.078,2.77,.099,iron,.013)
 for y in [.65,1.4,2.70]:box('Vantail · traverse et joint',x,y,-65.29,1.44,.072,.113,bronze,.013)
 bar('Vantail · poignée physiquement sur cadre',(x-side*.48,1.01,-65.37),(x-side*.48,1.41,-65.37),.038,bronze)
zone='Archives09'
interior_start=set(S.objects)
# A few inset flagstones with real joints, patches of soil and pipes for irrigation.
for j in range(12):
 z=-64.25+j*1.87
 for x in [112.15,115.30,119.00,122.70,125.85]:
  box('Dalle d’ancien carreau de pierre',x,.012+random.random()*.004,z,2.75,.026,1.72,slab,.019)
 for x in [110.94,127.38]:
  box('Muret de circulation · soubassement',x,.278,z,.574,.554,1.79,ash,.021)
for x in [111.17,127.06]:
 for j in range(4):
  z=-63.77+j*5.69
  rail('Irrigation · conduite basse fixée sur console',[(x,.62,z),(x,.61,z+5.73)],.057,bronze)
  box('Irrigation · patte d’ancrage',x,.62,z+2.2,.21,.122,.128,iron,.015)
# Vault ribs in the shape of the real greenhouse, continuous structural grid.
cx=119.15;rx=8.33
def arch(a,z,dy=0):return (cx+rx*math.cos(a),4.79+3.45*math.sin(a)+dy,z)
R=[-64.7,-61.01,-57.32,-53.63,-49.94,-46.25,-42.56]
for z in R:
 for n in range(19):
  a=n*math.pi/19;b=(n+1)*math.pi/19
  rail('Verrière · arceau porteur et lisse intérieure',[arch(a,z),arch(b,z)],.079,iron,8)
  rail('Verrière · arceau porteur et lisse haute',[arch(a,z,.19),arch(b,z,.19)],.052,bronze,7)
 for a in [.29,.65,1.03,1.42,1.72,2.11,2.49,2.82]:
  rail('Verrière · entretoise boulonnée',[arch(a,z),arch(a+.07,z,.19)],.036,iron)
 for x in [111.16,127.12]:
  prism('Poteau de verrière · socle polygonal',x,.016,z,.37,.31,.58,ash,8,.95)
  box('Poteau de verrière · profil de fonte',x,2.63,z,.27,4.54,.27,iron,.031)
  box('Poteau de verrière · platine de tête',x,4.88,z,.47,.18,.42,bronze,.018)
for n in range(15):
 a=n*math.pi/14
 for j,(u,vv) in enumerate(zip(R,R[1:])):
  rail('Verrière · panne et feuilletage longitudinal',[arch(a,u,.105),arch(a,vv,.105)],.035,iron,6)
  if n==14 or (j*17+n)%11 in [1,3,7]:continue
  b=(n+1)*math.pi/14
  verts=[v(*arch(a+.009,u+.034,.124)),v(*arch(b-.009,u+.034,.124)),v(*arch(b-.009,vv-.034,.124)),v(*arch(a+.009,vv-.034,.124))]
  if (j*13+n)%9==3:
   obj('Vitrage resté en feuillure après fissure',verts,[(0,1,3),(3,1,0)],glaze)
  else:obj('Vitrage de la nef',verts,[(0,1,2,3),(3,2,1,0)],glaze)
# Maçonnerie découpée et vantaux intégrés : le sas reste visible en cas de chargement retardé.
for x in [114.01,124.29]:
 box('Fond de nef · jambage maçonné',x,2.44,-41.51,6.63,4.88,.395,wall,.04)
box('Fond de nef · linteau au-dessus du sas',119.15,4.145,-41.51,3.65,1.47,.395,wall,.04)
for side in [-1,1]:
 zone='Sas10D' if side<0 else 'Sas10G'
 x=119.15+side*.91
 box('Sas vitré · tôle basse',x,.493,-41.53,1.795,.926,.121,iron,.028)
 box('Sas vitré · panneau armé',x,2.08,-41.53,1.725,2.26,.068,glaze,.018)
 for xx in [x-.87,x+.87]:box('Sas vitré · dormant de vantail',xx,1.59,-41.53,.08,3.18,.13,steel,.016)
 for y in [1.01,3.19]:box('Sas vitré · traverse',x,y,-41.53,1.81,.094,.145,steel,.018)
zone='Archives09'
z=-41.84
for x in [117.62,120.70]:
 box('Fond du chœur · pilastre en retrait',x,1.55,z,.37,3.09,.49,ash,.035)
for i in range(12):
 a=i*math.pi/12;b=(i+1)*math.pi/12
 rail('Fond du chœur · arc de porte',[(119.16+1.55*math.cos(a),2.85+1.46*math.sin(a),z),(119.16+1.55*math.cos(b),2.85+1.46*math.sin(b),z)],.132,ash)

for s in [-1,1]:
 x=119.16+s*1.26
 bar('Fond du chœur · réglette de sécurité',(x,.44,z+.045),(x,2.48,z+.045),.039,violet)
# Wood furniture with visible section, preserved leg room, genuine labels.
def book(x,y,z,w,h,d,m):
 box('Registre · dos de cuir',x,y,z,w,h,d,m,.010)
 box('Registre · tranche en papier',x,y,z+d*.50,w*.73,h*.88,.013,ivory,.003)
 for yy in [y-h*.31,y+h*.31]:
  box('Registre · filet usé',x,yy,z-d*.515,w*.58,.011,.009,bronze,.001)
for i in range(5):
 z=-60.95+i*2.7
 for j in range(2):
  zz=z+j*.72-.36
  box('Rayonnage · joue ancrée au mur',111.59,1.75,zz,.57,3.49,.102,brown2,.022)
 for y in [.40,1.00,1.62,2.28,2.94]:
  box('Rayonnage · tablette assemblée',111.64,y,z,.71,.095,2.48,brown,.017)
  for j in range(10):
   zz=z-1.10+.23*j;h=.19+random.random()*.29
   if (i+j*2+int(y*10))%9 in [2,3]:continue
   box('Herbier relié debout',111.67,y+.047+h*.5,zz,.236,h,.141,books[(i+j)%len(books)],.009)
   box('Herbier relié · étiquette au dos',111.799,y+.138,zz,.012,.042,.101,ivory,.003)
 for y in [1.01,2.3]:
  box('Rayonnage · porte-étiquette en laiton',112.014,y,z,.039,.079,1.71,bronze,.012)
for z in [-61.35,-58.56,-55.76,-52.95,-50.15,-47.35]:
 for x in [125.99]:
  box('Meuble d’herbier · socle chanfreiné',x,.12,z,.95,.25,2.49,brown2,.039)
  box('Meuble d’herbier · châssis compartimenté',x,1.02,z,.87,1.72,2.38,brown2,.035)
  box('Meuble d’herbier · plateau réellement épais',x,1.93,z,1.01,.137,2.49,brown,.028)
  for y in [.47,.80,1.14,1.47,1.79]:
   for dz in [-.80,0,.80]:
    box('Tiroir d’herbier · façade encastrée',x-.457,y,z+dz,.088,.277,.729,brown,.017)
    bar('Tiroir d’herbier · poignée', (x-.52,y+.041,z+dz-.083),(x-.52,y+.041,z+dz+.083),.026,bronze,8)
    box('Tiroir d’herbier · porte-fiche',x-.518,y-.050,z+dz,.020,.069,.113,ivory,.005)
def table(x,z,w,d):
 box('Conservateur · plateau de chêne bordé',x,.918,z,w,.135,d,brown,.048)
 for xx in [-w*.42,w*.42]:
  for zz in [-d*.37,d*.37]:
   bar('Conservateur · pied de table à section ancienne',(x+xx,.06,z+zz),(x+xx*.92,.855,z+zz*.95),.062,brown2,9)
 box('Conservateur · traverse mortaisée',x,.34,z,w*.822,.091,.156,brown2,.018)
def deskLamp(x,z):
 bar('Lampe de lecture · soubassement',(x,.97,z),(x,1.035,z),.114,bronze,12)
 rail('Lampe de lecture · potence',( (x,1.035,z),(x-.07,1.423,z),(x+.19,1.55,z+.07),(x+.37,1.50,z+.07)),.034,bronze)
 prism('Lampe de lecture · abat-jour profilé',x+.37,1.40,z+.07,.29,.145,.135,iron,12,.69)
 prism('Lampe de lecture · diffuseur',x+.37,1.392,z+.07,.231,.115,.014,lamp,12)
table(115.36,-59.70,2.67,1.34);deskLamp(114.53,-59.82)
for i in range(5):
 x=114.38+(i%2)*.24;z=-59.29+(i%2)*.042
 book(x,.994+(i//2)*.11,z,.34,.102,.26,books[i])
# Open botanical folio with book fold and individual botanical stems.
for side in [-1,1]:
 pts=[v(115.48+side*x,1.00+.06*(1-x/.446),-59.69+zz) for x,zz in [(.008,-.25),(.44,-.245),(.45,.24),(.013,.24)]]
 obj('Herbier ouvert · feuille cintrée',pts,[(0,1,2,3),(3,2,1,0)],ivory)
for j in range(7):
 x=115.51+j*.049;z=-59.82+j*.026
 bar('Herbier ouvert · nervure sèche',(x,1.054-j*.006,z),(x+.043,1.052-j*.006,z+.088),.006,leaves[2],5)
 for s in [-1,1]:
  p=[v(x,1.055-j*.006,z+.02),v(x+s*.041,1.054-j*.006,z+.057),v(x+.016,1.053-j*.006,z+.075)]
  obj('Herbier ouvert · feuille pressée',p,[(0,1,2),(2,1,0)],leaves[(j+1)%5])
box('Carnet du bivouac · couverture sous le presse-papier',116.12,.993,-59.96,.28,.071,.39,books[3],.012)
box('Carnet du bivouac · étiquette vierge',116.12,1.032,-59.999,.177,.012,.093,ivory,.004)
# A small, clamped herbarium press alongside the open folio.
px,pz=114.64,-60.03
for y in (1.035,1.205):
 box('Presse à spécimen · traverse en noyer',px,y,pz,.63,.061,.44,brown2,.014)
for j in range(6):
 box('Papier buvard · feuillet intercalaire',px+.007*(j%2),1.082+j*.018,pz,.54,.014,.37,ivory,.002)
for dx in (-.272,.272):
 bar('Tige filetée de la presse',(px+dx,.99,pz),(px+dx,1.328,pz),.018,bronze)
 bar('Écrou à oreilles',(px+dx,1.235,pz),(px+dx,1.272,pz),.043,bronze,6)
 bar('Oreilles de serrage',(px+dx-.067,1.292,pz),(px+dx+.067,1.292,pz),.014,bronze)
# Bespoke chair backs following curved cut timber.
for x,z in [(117.07,-59.68),(115.54,-58.65),(123.27,-45.93)]:
 prism('Chaise de conservateur · assise profilée',x,.49,z,.237,.263,.083,brown,8,.94)
 for s in [-1,1]:
  rail('Chaise · pied et montant du dossier',[(x+s*.21,.05,z-.17),(x+s*.18,.49,z-.16),(x+s*.19,.92,z-.24)],.029,brown2,8)
  bar('Chaise · pied antérieur',(x+s*.19,.06,z+.173),(x+s*.179,.51,z+.145),.032,brown2)
 for y in [.66,.77,.88]:
  rail('Chaise · latte cintrée y compris feuillures',[(x-.208,y,z-.19),(x,y+.027,z-.24),(x+.208,y,z-.19)],.045,brown)
# Reading service desk and a real recessed off-network terminal in the copy alcove.
table(122.49,-44.67,2.82,1.27);deskLamp(121.71,-44.57)
for i in range(3):book(121.72,.995+i*.081,-44.19,.425,.073,.30,books[(i+2)%6])
terminal_enamel=mat('VEILLE · laque graphite',(.044,.075,.088),.48,.21)
terminal_al=mat('VEILLE · aluminium satiné',(.32,.35,.37),.33,.76)
terminal_blue=mat('VEILLE · fond optique bleu pétrole',(.020,.075,.094),.23,.12,.25)
terminal_cyan=mat('VEILLE · affichage cyan',(.20,.63,.69),.49,0,1.16)
terminal_dim=mat('VEILLE · affichage secondaire',(.078,.209,.242),.57,0,.54)
terminal_amber=mat('VEILLE · voyant mémoire',(.69,.31,.095),.46,0,.82)
tx=123.00
box('VEILLE-4 · bâti d’atelier',tx,1.095,-44.45,.768,.224,.541,terminal_enamel,.029)
box('VEILLE-4 · rebord rapporté',tx,1.206,-44.46,.733,.038,.503,terminal_al,.012)
for x in (tx-.25,tx+.25):
 for z in (-44.282,-44.656):box('VEILLE-4 · pied caoutchouc',x,.981,z,.114,.058,.093,black,.013)
for x in (tx-.270,tx+.270):
 box('VEILLE-4 · joint de charnière',x,1.228,-44.351,.079,.095,.075,black,.013)
 bar('VEILLE-4 · axe et rondelle',(x-.045,1.268,-44.35),(x+.045,1.268,-44.35),.034,terminal_al,12)
box('VEILLE-4 · coque d’affichage',tx,1.464,-44.414,.702,.420,.117,terminal_enamel,.030)
box('VEILLE-4 · cadre satiné',tx,1.465,-44.477,.641,.368,.021,terminal_al,.010)
box('VEILLE-4 · joint noir encastré',tx,1.466,-44.491,.600,.333,.014,black,.008)
box('VEILLE-4 · vitrage fumé sur dalle',tx,1.466,-44.500,.578,.313,.006,terminal_blue,.005)
# The casing includes physical connectors, a keyboard and a status display rather than a luminous blank plate.
box('VEILLE-4 · ligne de titre',tx,1.596,-44.505,.515,.008,.002,terminal_cyan)
for j in range(4):
 y=1.547-j*.033
 box('VEILLE-4 · séparation de ligne',tx-.146,y,-44.505,.180,.005,.002,terminal_dim)
 box('VEILLE-4 · témoin de canal',tx-.244,y,-44.508,.010,.009,.002,terminal_cyan if j<3 else terminal_amber)
for j in range(12):
 h=[.021,.029,.038,.030,.025,.048,.077,.046,.039,.050,.035,.063][j]
 box('VEILLE-4 · histogramme',tx+.012+j*.018,1.428+h*.5,-44.507,.008,h,.002,terminal_cyan)
for j in range(3):
 box('VEILLE-4 · barre de sauvegarde',tx-.120+j*.079,1.352,-44.505,.060,.012,.002,terminal_cyan if j<2 else terminal_dim,.002)
for row,n in enumerate([10,10,9,7]):
 z=-44.557-row*.032
 for j in range(n):
  off=(j-(n-1)/2)*.048
  box('VEILLE-4 · touche avec retour',tx+off,1.228,z,.039,.017,.024,terminal_al if j==n-1 else terminal_enamel,.005)
box('VEILLE-4 · pavé de validation',tx+.289,1.226,-44.656,.068,.018,.056,terminal_al,.006)
for i in range(3):
 x=tx-.264+i*.037
 box('VEILLE-4 · logement de voyant',x,1.118,-44.725,.026,.031,.011,black,.002)
 box('VEILLE-4 · témoin derrière lentille',x,1.121,-44.732,.012,.010,.003,terminal_amber if i==1 else terminal_cyan,.001)
for i in range(7):
 box('VEILLE-4 · grille d’aspiration',tx+.353,1.094,-44.31-i*.045,.015,.024,.022,black,.003)
rail('VEILLE-4 · câble vissé au dos',[(tx+.237,1.085,-44.18),(tx+.29,1.047,-44.11),(tx+.40,1.011,-44.078),(tx+.619,1.000,-44.112)],.017,black,7)
for x in [121.9,123.51]:
 rail('VEILLE-4 · câble hors réseau',[(x,1.02,-45.07),(x+.07,.49,-45.19),(x+.19,.078,-45.41),(x+.66,.062,-45.65)],.029,iron)
# Botanical mesh cards arc off 3D stems; paired folds have different response to skylight.
def leaf(A,B,width,m,fold=.12):
 ax,ay,az=A;bx,by,bz=B;dx=bx-ax;dz=bz-az;l=max(.01,math.hypot(dx,dz));px=-dz/l; pz=dx/l
 q=(ax+.46*dx,(ay+by)*.5+fold*width,az+.46*dz)
 L=(q[0]+px*width,q[1]-width*.27,q[2]+pz*width);R=(q[0]-px*width,q[1]-width*.29,q[2]-pz*width)
 verts=[v(*A),v(*L),v(*B),v(R[0],R[1]+width*.22,R[2])]
 obj('Limbe à nervure pliée',verts,[(0,1,2),(0,2,3)],m)
def fern(x,y,z,size,n,c):
 for j in range(n):
  a=math.tau*j/n+random.random()*.35;r=size*(.81+random.random()*.42)
  stem=[(x+r*(k/7)*math.cos(a),y+size*(.6*math.sin(k/7*math.pi*.73)+.21*k/7),z+r*k/7*math.sin(a)) for k in range(8)]
  rail('Tige de fougère profondément arquée',[stem[k] for k in [0,2,4,7]],.011+size*.004,leaves[0],5)
  for k in range(2,8):
   xx,yy,zz=stem[k]
   w=size*(.34-.028*k)
   for s in [-1,1]:
    aa=a+s*1.03
    leaf((xx,yy,zz),(xx+w*math.cos(aa),yy+.082*w,zz+w*math.sin(aa)),w*.22,leaves[(k+j+c)%5])
def planter(x,z,r,size,n,c):
 prism('Bac de terre cuite tourné et patiné',x,.023,z,r,r,.46,brown2,12,1.10)
 prism('Terreau au-dessous du rebord',x,.473,z,r*.95,r*.95,.040,sedge,12)
 for y in [.445,.49]:
  prism('Bac · anneau façonné par le potier',x,y,z,r*1.13,r*1.13,.046,brown,12)
 fern(x,.546,z,size,n,c)
for x,z,r,s,n,i in [(113.22,-62.87,.45,.86,6,0),(113.08,-57.44,.44,1.09,8,2),(125.03,-56.76,.39,.82,7,1),(125.17,-51.41,.45,1.14,9,3),(113.11,-48.35,.53,1.18,9,2),(126.03,-45.60,.41,.81,7,4),(118.32,-44.47,.36,.78,7,0),(124.90,-63.28,.37,.78,7,1)]:
 planter(x,z,r,s,n,i)
# Hanging vines from vault to cabinets with broad variable scales and creamy/pink flowers.
for i in range(19):
 x=[111.45,113.1,116.0,126.83,125.1,121.8][i%6];z=-63.15+(i*3.79)%21.3
 length=1.28+random.random()*3.32;y=5.5+((i%3)*.51)
 stem=[(x+.215*math.sin(k*.39+i),y-length*k/14,z+.18*math.cos(k*.66+i)) for k in range(15)]
 rail('Lierre suspendu traçable jusqu’à la charpente',stem[::2],.021,leaves[0],5)
 for j,(xx,yy,zz) in enumerate(stem[1:]):
  for s in [-1,1]:
   w=.19+random.random()*.22
   leaf((xx,yy,zz),(xx+s*w,yy-.19,zz+(random.random()-.45)*.38),w*.27,leaves[(i+j)%5])
  if i%4==0 and j%5==1:
   for s in range(6):
    a=math.tau*s/6
    leaf((xx,yy,zz),(xx+.12*math.cos(a),yy-.083,zz+.14*math.sin(a)),.067,petals[(i+s)%4])
# Page frames for herbarium exhibition, with actual stems and leaf silhouettes.
for z in [-61.92,-57.87,-53.43,-49.23,-46.53]:
 x=127.371
 box('Cadre d’herbier · chêne doublé',x,3.01,z,.086,1.06,1.23,brown2,.021)
 box('Cadre d’herbier · planche d’étude',x-.056,3.01,z,.032,.88,1.04,ivory,.007)
 for j in range(3):
  zz=z-.26+j*.24
  bar('Planche d’herbier · tige', (x-.079,2.68,zz),(x-.081,3.27,zz+.034),.012,leaves[2],6)
  for k in range(4):
   a=(x-.083,2.75+k*.123,zz+.009*k)
   leaf(a,(x-.084,a[1]+.077,a[2]+(-1)**k*.103),.043,leaves[(j+k)%5],0)
# Fragments along stone joints and leaves at feet reinforce grounding near camera.
for i in range(93):
 x=111.16+random.random()*16.0;z=-64.11+random.random()*21.6
 if 117.2<x<121.6 and i%3:continue
 if i%4==0:prism('Éclat de calcaire près d’un joint',x,.025,z,.054+random.random()*.12,.07,.07,ash,5,.64)
 else:leaf((x,.048,z),(x+.14,.023,z+.094),.042,leaves[i%5])

# Secondary botanical benches on each side of the main axis. The wide centre is left clear.
for x,z,n in [(115.04,-53.62,5),(123.51,-57.42,5),(122.94,-49.73,5),(114.76,-46.8,5)]:
 w=1.48;d=2.49
 box('Planter collectif · assise de bois sur maçonnerie',x,.242,z,w,.47,d,ash,.048)
 box('Planter collectif · bac ajouré',x,.51,z,w*.94,.13,d*.97,brown2,.024)
 box('Planter collectif · terre meuble en retrait',x,.580,z,w*.80,.045,d*.90,sedge,.019)
 for xx in [x-w*.46,x+w*.46]:
  box('Planter collectif · lèvre drainante',xx,.62,z,.088,.117,d,brown,.012)
 for zz in [z-d*.485,z+d*.485]:
  box('Planter collectif · bord de traverse',x,.62,zz,w,.117,.096,brown,.012)
 for j in range(n):
  X=x+(.24 if j%2 else -.24);Z=z-.88+j*.43
  fern(X,.61,Z,.63+random.random()*.46,6,j)
  for k in range(2):
   Y=.91+random.random()*.24;A=(X+.093*k,Y,Z+.10*k)
   bar('Corolle · tige courte et étamines',(A[0],.63,A[2]),A,.013,leaves[2],6)
   for e in range(5):
    q=e*math.tau/5
    leaf(A,(A[0]+.114*math.cos(q),Y+.043,A[2]+.114*math.sin(q)),.059,petals[(j+k)%4])
# Gravity strands sweep across the ribs but never obstruct the collision route.
for z in [-60.9,-56.63,-51.8,-47.34,-43.27]:
 for x in [113.3,124.83]:
  start=7.21
  for k in range(3):
   pts=[(x+.16*k+.32*math.sin(.31*i+k),start-.225*i,z+.19*math.cos(.47*i+k)) for i in range(20)]
   rail('Grimpeuse · vrille de soutien',pts[::2],.017,leaves[0],5)
   for j,(xx,yy,zz) in enumerate(pts[2:]):
    for d in [-1,1]:
     p=.20+random.random()*.25
     leaf((xx,yy,zz),(xx+d*p,yy-.20,zz+(.5-random.random())*.34),p*.31,leaves[(j+k)%5])
# Darkens the rear recess and provides the halo from the reference through the deep frame.
box('Fond du chœur · boîtier de veille au-dessus de l’ouverture',119.16,2.77,-42.20,.49,.103,.15,iron,.018)
bar('Fond du chœur · veille magenta enfermée',(118.95,2.72,-42.26),(119.37,2.72,-42.26),.033,violet)
# Reflect the interior composition so the table reads at player's left, cabinets at right.
# Collision and interaction anchors are reflected by archiveX() in the runtime.
for o in list(S.objects):
 if o in interior_start:continue
 if o.type=='MESH':
  for point in o.data.vertices:point.co.x=238.30-point.co.x
  o.data.flip_normals()
 else:o.location.x=238.30-o.location.x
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
bpy.ops.export_scene.gltf(filepath=str(out/'archives-vegetales.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'archives-vegetales.blend'),compress=True)
