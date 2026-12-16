"""Grande serre et monte-charge du chapitre 1 bis, dimensions en mètres."""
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
zone='Serre10'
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
# Serre de production contiguë aux Archives. Coordonnées et sols dans le repère du jeu.
zone='Serre10'
pav=mat('Patine du béton fracassé · béton humide de la serre',(.131,.142,.133),.45)
frame=mat('Acier thermolaqué · vert de serre',(.087,.139,.111),.52,.62)
galv=mat('Acier brossé · treillis galvanisé',(.208,.261,.232),.44,.68)
rust=mat('Métal nu rouille · ancienne ossature',(.233,.135,.078),.81,.32)
amber=mat('Marquage · jaune industriel usé',(.55,.307,.077),.73)
soil=mat('Terre des bacs',(.082,.049,.026),.98)
petal=[mat('Floraison '+str(i),c) for i,c in enumerate([(.53,.104,.209),(.73,.245,.35),(.42,.091,.143)])]
leaf=[mat('Feuille '+str(i),c,.78) for i,c in enumerate([(.059,.128,.045),(.10,.211,.052),(.168,.247,.067),(.10,.153,.068)])]
glaze=mat('Verrière · vitrage armé',(.47,.59,.51),.31,.05,.19)
glaze.surface_render_method='BLENDED'
glaze.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.21
rose=mat('Luminaire rose des boutures',(.89,.092,.252),.48,0,2.1)
cool=mat('Luminaire étanche opalin',(.62,.67,.55),.48,0,.8)
def p(x,y,z):return (x,y,z)
slabGrey=mat('Serre · béton gris lavé des dalles',(.16,.18,.183),.77)
def floor(x,z,w,d):
 box('Dalle continue en béton',x,-.116,z,w,.268,d,slabGrey,.012)
def arch(x):
 return 5.39+math.sqrt(max(0,1-((x-119.2)/9.0)**2))*4.40
def quad(name,a,b,c,d,m):
 return obj(name,list(map(lambda k:v(*k),[a,b,c,d])),[(0,1,2,3)],m)
floor(119.53,-29.97,17.90,23.44)
floor(112.37,-16.665,3.58,3.17)
floor(123.68,-16.665,10.0,3.17)
for x in [110.50,128.52]:
 box('Soubassement des façades latérales',x,1.30,-28.3,.46,2.6,26.8,cement,.028)
 for z in [-40.95,-36.95,-32.95,-28.95,-24.95,-20.95,-16.95]:
  box('Pied de poteau ancré sur le muret',x,2.65,z,.39,.19,.57,galv,.027)
  box('Montant porteur vertical',x,4.0,z,.20,3.8,.26,frame,.025)
  for zz in [-.19,.19]:bar('Goujon de fixation',(x,2.71,z+zz),(x,2.83,z+zz),.033,steel,6)
for x,w in [(113.23,7.89),(125.02,8.10)]:
 box('Mur de raccord à l’arrière',x,2.34,-41.51,w,4.68,.22,concrete,.021)
box('Linteau du passage des archives',119.15,4.18,-41.51,3.92,1.05,.34,frame,.031)
for x,m in [(113.49,cement),(124.75,cement)]:
 box('Mur terminal derrière les équipements',x,3.64,-15.08,6.9,7.28,.45,m,.045)
for n in range(7):
 z=-41.36+n*4.33
 for i in range(14):
  x=110.68+17.36*i/14;xx=110.68+17.36*(i+1)/14
  bar('Arc principal cintré',(x,arch(x),z),(xx,arch(xx),z),.144,frame,10)
  bar('Membrure intérieure',(x,arch(x)-.29,z),(xx,arch(xx)-.29,z),.053,galv,6)
  if n<6:
   z2=z+4.33
   bar('Longeron structurel',(x,arch(x),z),(x,arch(x),z2),.052,frame,7)
   if (n*7+i)%19 not in [0,1,3]:
    quad('Vitre encastrée en toiture',(x+.028,arch(x)+.024,z+.04),(xx-.028,arch(xx)+.024,z+.04),(xx-.028,arch(xx)+.024,z2-.04),(x+.028,arch(x)+.024,z2-.04),glaze)
   if i in (0,13):
    y=2.63
    quad('Façade vitrée dans sa feuillure',(x,y,z+.03),(x,y,z2-.03),(x,arch(x),z2-.03),(x,arch(x),z+.03),glaze)
# Slabs keep their original height and recess. End joints stagger from lane to lane.
for x,edges in [(114.7,[-40.26,-36.95,-32.84,-27.95,-23.48,-17.89]),
                (117.7,[-40.26,-38.16,-34.53,-29.65,-25.23,-21.05,-17.89]),
                (120.8,[-40.26,-36.42,-31.74,-28.19,-24.73,-19.94,-17.89])]:
 for lo,hi in zip(edges,edges[1:]):
  box('Dalle évasée de maintenance, joint creux',x,.021,(lo+hi)*.5,2.86,.015,hi-lo-.054,slabGrey,.007)
for x in [117.14,119.60]:
 for j in range(62):
  z=-40+j*.36
  box('Barreau du caniveau traversable',x,.029,z,.26,.025,.225,galv,.006)
 for side in (-1,1):
  box('Longeron du caniveau',x+side*.151,.028,-29.0,.030,.049,22.72,frame,.009)
for x,side in [(113.28,-1),(124.71,1)]:
 for j,z in enumerate([-38.1,-33.77,-29.44,-25.1]):
  w=3.08 if side>0 else 2.45
  box('Fond du bac de culture',x,.31,z,w,.61,3.15,pav,.07)
  box('Terre entre bordures',x,.635,z,w-.165,.13,2.98,soil,.05)
  for xx in [x-w/2,x+w/2]:
   box('Rebord de culture et support goutte-à-goutte',xx,.67,z,.11,.21,3.23,frame,.028)
   bar('Circuit capillaire apparent',(xx,.78,z-1.6),(xx,.78,z+1.6),.027,black)
  for k in range(21):
   bx=x+random.uniform(-w*.395,w*.395);bz=z+random.uniform(-1.33,1.33);h=random.uniform(.27,.83)
   for t in range(4):
    a=t*math.tau/4+random.random()*.55;r=h*random.uniform(.32,.68)
    tx=bx+math.cos(a)*r;tz=bz+math.sin(a)*r;ey=.70+h*random.uniform(.51,.89)
    qx=(bx+tx)*.5;qz=(bz+tz)*.5;qy=ey+.094
    vx=-math.sin(a)*r*.32;vz=math.cos(a)*r*.32
    # Raised midrib and curled tip give each blade two distinct planes in the skylight.
    m=random.choice(leaf)
    verts=[v(bx,.70,bz),v(qx+vx,qy,qz+vz),v(qx,qy+.045,qz),v(tx,ey-.032,tz),v(qx-vx,qy-.018,qz-vz)]
    obj('Limbe plié autour de sa nervure',verts,[(0,1,2),(1,3,2),(0,2,4),(2,3,4)],m)
   if (k+j)%5==0:
    bar('Tige de floraison',(bx,.69,bz),(bx,.70+h,bz),.012,leaf[1],5)
    for t in range(5):
     a=t*math.tau/5;dx=math.cos(a)*.12;dz=math.sin(a)*.12
     quad('Pétale en couronne',(bx,.70+h,bz),(bx+dx*.6-dz*.36,.76+h,bz+dz*.6+dx*.36),(bx+dx,.73+h,bz+dz),(bx+dx*.6+dz*.36,.76+h,bz+dz*.6-dx*.36),random.choice(petal))
# A valve with a real open handwheel feeds the capillary pipes of each bed.
for z in (-38.1,-33.77,-29.44,-25.1):
 x=114.505
 bar('Raccord d’irrigation',(x,.76,z),(x,1.013,z),.052,galv,10)
 prism('Presse-étoupe',x,.94,z,.085,.085,.054,rust,6)
 for j in range(3):
  a=j*math.tau/3
  bar('Volant · rayon',(x,1.018,z),(x+.133*math.cos(a),1.018,z+.133*math.sin(a)),.012,frame)
 rail('Volant · jante',[(x+.133*math.cos(j*math.tau/12),1.018,z+.133*math.sin(j*math.tau/12)) for j in range(13)],.017,frame)
# Laissées en place après l'abandon : fougères et rosettes volumétriques.
def frond(x,y,z,a,L,W,h,m):
 dx,dz=math.cos(a),math.sin(a);verts=[]
 for t in (0,.23,.49,.73,1):
  cy=y+L*(.8*math.sin(math.pi*t*.89)+h*t)
  w=W*max(.035,math.sin(math.pi*t)**.82)
  cx=x+dx*L*t;cz=z+dz*L*t
  for side in (-1,0,1):verts.append(v(cx-dz*w*side,cy-abs(side)*w*.3,cz+dx*w*side))
 fs=[]
 for j in range(4):
  for i in range(2):
   k=j*3+i;fs.append((k,k+1,k+4,k+3))
 obj('Frondes courbées et nervure centrale',verts,fs,m)
for x,side in [(113.28,-1),(124.71,1)]:
 for j,z in enumerate([-38.1,-33.77,-29.44,-25.1]):
  for k in range(23):
   xx=x+random.uniform(-.97,.97);zz=z+random.uniform(-1.27,1.27)
   for i in range(5):
    frond(xx,.707,zz,i*math.tau/5+random.random(),random.uniform(.26,.65),random.uniform(.055,.122),random.uniform(-.20,.46),random.choice(leaf))
  for side2 in [-1,1]:
   gx=x+side2*(1.55 if side>0 else 1.24)
   if side2==-side:
    for zz in [z-1.42,z,z+1.42]:
     bar('Montant de garde-corps du bac',(gx,.64,zz),(gx,1.02,zz),.027,galv,6)
    bar('Main courante sur bac',(gx,1.02,z-1.42),(gx,1.02,z+1.42),.038,frame,7)
# Passerelle d'entretien, structure ancrée contre le mur et panier technique surélevé.
for z in [-39,-36,-33,-30,-27,-24,-21,-18]:
 for x in [125.92,127.90]:
  box('Sommier ancré de la passerelle',x,3.0,z,.18,.22,.33,galv,.023)
 bar('Contreventement de passerelle',(127.88,2.1,z),(126.03,3.09,z),.066,frame,8)
 for x in [125.99,127.93]:
  box('Dalle gragée de la passerelle',x,3.13,z,.16,.12,3,frame,.022)
 for j in range(17):
  zz=z-1.38+j*.17
  box('Caillebotis de passerelle',126.97,3.18,zz,2.0,.068,.11,galv,.012)
 bar('Potelet de passerelle',(125.98,3.18,z),(125.98,4.23,z),.043,galv,7)
 for y in [3.69,4.23]:
  bar('Lisse de sécurité de passerelle',(125.98,y,z-1.5),(125.98,y,z+1.5),.034,frame,7)
 for j in range(11):
  zz=z+random.uniform(-1.46,1.46);h=random.uniform(.33,1.67)
  rail('Liane tombante depuis la passerelle',[(126.01,3.88,zz),(125.87,3.42,zz+.05),(125.68,3.7-h,zz-.17)],.018,greens,5)
  for k in range(4):
   frond(125.91-k*.065,3.61-k*h*.21,zz,random.random()*math.tau,.29,.059,-.69,random.choice(leaf))
for i in range(43):
 x=119.2+random.choice([-1,1])*random.uniform(4.0,7.88)
 z=random.uniform(-39.6,-21);y=arch(x)-.30;d=random.uniform(.70,1.90)
 rail('Vigne sur le treillis de la verrière',[(x,y,z),(x+.18,y-.55,z+.18),(x+.41,y-d,z-.14)],.015,greens,5)
 for j in range(5):
  frond(x+.06*j,y-j*d*.205,z,random.uniform(0,math.tau),.34,.075,-.73,random.choice(leaf))
# Water collection and return on the existing reservoir footprints.
serviceSteel=mat('Serre · acier inoxydable de service',(.245,.285,.289),.36,.74)
servicePaint=mat('Serre · émail vert graphite',(.055,.105,.087),.61,.21)
waterGauge=mat('Serre · jauge bleutée sous optique',(.085,.254,.245),.34,.12,.12)
for i,(x,z) in enumerate([(125.38,-28.76),(126.82,-17.9)]):
 prism('Cuve · anneau inférieur de renfort',x,.415,z,1.015,1.015,.082,serviceSteel,24)
 prism('Cuve · corps soudé et chemisé',x,.469,z,1.041,1.041,2.78,servicePaint,24)
 prism('Cuve · lèvre de l’épaulement',x,3.23,z,1.056,1.056,.059,serviceSteel,24)
 prism('Cuve · épaulement supérieur',x,3.285,z,1.041,1.041,.354,servicePaint,24,.72)
 prism('Cuve · trappe de visite ronde',x,3.640,z,.379,.379,.063,serviceSteel,16)
 prism('Cuve · pied scellé',x,.027,z,.815,.815,.452,concrete,16)
 for y in [.72,1.86,3.107]:
  prism('Cuve · bandeau boulonné',x,y,z,1.059,1.059,.063,serviceSteel,24)
  for ox,oz in [(-.984,-.316),(-.83,.629)]:
   bar('Cuve · fixation du bandeau',(x+ox,y+.028,z+oz),(x+ox-.018,y+.028,z+oz),.031,dark,7)
 # Service manifold faces the aisle without extending beyond the basin footprint.
 gx,gz=x-.948,z+.265
 box('Cuve · bride isolante de jauge',gx,1.66,gz,.144,1.141,.135,servicePaint,.015)
 box('Cuve · montant inox de jauge',gx-.077,1.66,gz,.047,1.081,.109,serviceSteel,.010)
 box('Cuve · fond gradué',gx-.105,1.69,gz,.013,.891,.081,black,.005)
 box('Cuve · indicateur de niveau',gx-.113,1.52+i*.104,gz,.013,.51+i*.208,.029,waterGauge,.004)
 for j in range(9):box('Cuve · trait de jauge',gx-.121,1.276+j*.100,gz+.026,.010,.008,.019,serviceSteel)
 for yy in [1.093,2.224]:
  rail('Cuve · raccord fermé de jauge',[(gx,yy,gz),(gx+.114,yy,gz),(gx+.119,yy,z+.124)],.029,serviceSteel,8)
 rail('Cuve · retour connecté',[(x,3.65,z),(x,4.25,z),(x,4.25,z+1.4),(128.1,4.25,z+1.4),(128.1,1.05,z+1.4)],.064,serviceSteel,8)
 for y in [1.26,2.32,3.58]:
  box('Cuve · platine de conduite au mur',128.14,y,z+1.4,.098,.134,.198,servicePaint,.012)
  bar('Cuve · collier sur le retour',(128.1,y-.042,z+1.4),(128.1,y+.042,z+1.4),.088,serviceSteel,10)
for x in [111.44,127.6]:
 for i in range(33):
  z=-40+i*.72+random.uniform(-.26,.26);y0=random.uniform(4.95,5.78)
  drop=random.uniform(.36,1.62);side=1 if x<119 else -1
  rail('Vigne suspendue',[(x,y0,z),(x+side*.09,y0-drop*.52,z+.11),(x+side*.22,y0-drop,z-.10)],.014,greens,5)
  for t in range(random.randint(3,8)):
   f=t*.12;y=y0-drop*f;a=random.uniform(-.4,.4)+(0 if side>0 else math.pi)
   frond(x+side*.20*f,y,z+math.sin(t*2.7)*.09,a,random.uniform(.13,.41),.064,-.6,random.choice(leaf))
for x in [113.42,124.70]:
 for z in [-36.50,-29.50,-22.75]:
  for off in [-.7,.7]:bar('Suspente de rampe',(x,4.17,z+off),(x,arch(x)-.17,z+off),.024,frame,6)
  box('Corps de luminaire étanche',x,4.16,z,.25,.19,2.24,frame,.035)
  box('Diffuseur industriel à feuillure',x,4.045,z,.18,.07,2.01,rose if x>120 else cool,.023)
# Monte-charge : tour à linteau, guidage, grilles et couronne d’entraînement.
X=116.48;D=-18.25;B=-15.18
for x in [X-2.37,X+2.37]:
 box('Pilastre béton du monte-charge',x,3.64,D,.64,7.25,1.11,cement,.067)
 box('Profil guide de cage',x+(.17 if x<X else -.17),.25,D+.38,.12,7.85,.29,galv,.023)
 for j in range(10):box('Patte mécanique de rail',x,6.36-j*.9,D+.12,.70,.08,.28,rust,.016)
 box('Voile latéral et fondation de fosse',x,-3.69,-16.45,.32,7.50,3.15,concrete,.037)
box('Poutre de levage',X,5.84,D,5.41,.84,.88,frame,.059)
box('Renfort maçonné derrière treuil',X,5.0,-15.86,5.95,6.42,.37,concrete,.033)
box('Voile de séparation avec le local technique',120.07,3.64,-15.08,2.60,7.28,.45,cement,.025)
for i in range(13):
 x=110.67+i*17.35/13;xx=110.67+(i+1)*17.35/13
 y=arch(x);yy=arch(xx)
 if min(y,yy)>6.40:
  quad('Tympan vitré avec montants incrustés',(x,6.34,-15.21),(xx,6.34,-15.21),(xx,yy,-15.21),(x,y,-15.21),glaze)
  bar('Montant du tympan de serre',(x,6.34,-15.24),(x,y,-15.24),.060,frame,7)
for z in [-38.3,-33.5,-28.7,-23.9,-19.1]:
 for x in [110.76,128.26]:
  box('Soubassement articulé · panneau de maintenance',x,1.31,z,.115,.88,2.1,frame,.025)
  for y in [1.01,1.18,1.35,1.52]:
   box('Persienne des vides techniques',x+(.065 if x<119 else -.065),y,z,.056,.073,1.8,galv,.012)

for x in [X-2.48,X+2.48]:
 bar('Ligne de service de la tour',(x,1.04,D-.59),(x,7.64,D-.59),.046,rust,8)
 for y in [1.73,3.63,5.2,6.79]:
  box('Collier ancré de la conduite',x,y,D-.62,.25,.08,.19,galv,.016)
for j in range(11):
 x=X-2.42+j*.484
 box('Lames de ventilation au-dessus de la porte',x,4.56,D+.015,.39,.39,.134,frame,.027)
 bar('Raidisseur de grille',(x-.15,4.41,D-.09),(x+.15,4.71,D-.09),.030,galv,6)
# Visible lifting assembly stays above the gate; it does not change the animation.
for x in [X-1.76,X+1.68]:
 box('Treuil · platine sur la poutre',x,6.295,D+.53,.62,.116,.673,serviceSteel,.025)
 box('Treuil · support trapézoïdal',x,6.487,D+.53,.24,.31,.562,servicePaint,.036)
 for dx in [-.212,.212]:
  for dz in [-.238,.238]:
   bar('Treuil · boulon de platine',(x+dx,6.349,D+.53+dz),(x+dx,6.387,D+.53+dz),.037,serviceSteel,6)
bar('Treuil · axe porté par les flasques',(X-1.73,6.665,D+.52),(X+1.77,6.665,D+.52),.104,serviceSteel,16)
bar('Treuil · tambour acier',(X-.74,6.665,D+.52),(X+1.19,6.665,D+.52),.361,servicePaint,24)
for x in [X-.755,X+1.197]:
 bar('Treuil · flasque renforcée',(x-.045,6.665,D+.52),(x+.045,6.665,D+.52),.439,serviceSteel,24)
for j in range(12):
 x=X-.691+j*.164
 bar('Treuil · spire apparente',(x,6.665,D+.52),(x+.044,6.665,D+.52),.391,galv,20)
box('Treuil · carter du réducteur',X-1.13,6.619,D+.53,.63,.663,.638,servicePaint,.063)
bar('Treuil · moteur coaxial',(X-1.81,6.662,D+.52),(X-1.42,6.662,D+.52),.234,servicePaint,18)
for j in range(5):
 x=X-1.80+j*.069
 bar('Treuil · ailette de refroidissement',(x,6.662,D+.52),(x+.024,6.662,D+.52),.255,serviceSteel,16)
for x in [X-1.57,X+.11,X+1.56]:
 bar('Treuil · patte anti-contact',(x,6.332,D+.14),(x,7.199,D+.14),.034,serviceSteel,8)
bar('Treuil · arête du protecteur',(X-1.62,7.198,D+.14),(X+1.63,7.198,D+.14),.037,serviceSteel,10)
for x in [X-.97,X+.97]:
 bar('Câble de traction',(x,6.63,D+.48),(x,-7.2,D+.48),.044,black)
box('Fond de cage et ancrages arrière',X,-.21,B,4.92,15.46,.38,cement,.049)
for x in [X-1.83,X+1.83]:
 box('Luminaire rose encastré dans jambage',x,3.01,D-.56,.14,.62,.077,rose,.021)
box('Commande extérieure avec protecteur',X+2.09,1.04,D-.62,.26,.43,.22,frame,.027)
box('Bouton extérieur matériel',X+2.09,1.10,D-.76,.109,.10,.043,cool,.015)
# Side curtains shield the push button while leaving it visible from the approach.
for dx in (-.147,.147):
 pts=[v(X+2.09+dx+s,y,D+z) for s in (-.013,.013) for y,z in [(.87,-.69),(.93,-.85),(1.30,-.85),(1.33,-.69)]]
 obj('Commande · joue pare-chocs',pts,[(0,1,2,3),(7,6,5,4)]+[(k,(k+1)%4,4+(k+1)%4,4+k) for k in range(4)],galv)
bar('Presse-étoupe du boîtier',(X+2.09,.81,D-.64),(X+2.09,.87,D-.64),.047,galv,8)
rail('Câble de commande protégé',[(X+2.09,.82,D-.64),(X+2.09,.59,D-.64),(X+2.31,.51,D-.62),(X+2.48,.54,D-.59),(X+2.48,1.04,D-.59)],.021,black)
for j in range(14):
 box('Bande de vigilance incrustée',X-1.91+j*.29,.034,D-.58,.15,.025,.21,amber,.007)
for side in [-1,1]:
 zone='Lift10G' if side<0 else 'Lift10D'
 x=X+side*1.04
 box('Porte monte-charge · caisson acier',x,1.79,D,2.05,3.56,.20,frame,.037)
 for y in [.30,1.89,3.34]:box('Porte monte-charge · raidisseur transversal',x,y,D-.13,2.01,.115,.118,galv,.020)
 for s in [-1,1]:bar('Porte monte-charge · croisillon',(x-.89,1.81+s*1.40,D-.14),(x+.89,1.81-s*1.40,D-.14),.071,galv,7)
zone='Cabine10'
box('Platelage du monte-charge',X,-.09,-16.71,4.36,.218,3.08,galv,.027)
for j in range(22):box('Profil antidérapant du platelage',X,.034,-18.04+j*.127,4.16,.031,.034,frame,.007)
for x in [X-2.05,X+2.05]:
 for z in [-17.96,-15.36]:bar('Montant de cabine',(x,.05,z),(x,1.13,z),.056,frame,7)
 bar('Garde-corps de cabine',(x,1.11,-17.99),(x,1.11,-15.36),.050,galv,8)
cx=X-1.54
box('Cabine · boîtier de descente à fixation arrière',cx,1.11,-15.685,.325,.473,.229,servicePaint,.024)
box('Cabine · panneau de commande en retrait',cx,1.122,-15.806,.277,.391,.019,serviceSteel,.010)
box('Cabine · fond d’optique',cx,1.233,-15.822,.189,.092,.017,black,.009)
for i in [-1,0,1]:
 box('Cabine · témoin de course',cx+.049*i,1.236,-15.834,.022,.027,.008,waterGauge,.003)
bar('Cabine · collerette du bouton',(cx,1.094,-15.819),(cx,1.094,-15.859),.058,servicePaint,12)
bar('Cabine · bouton de descente',(cx,1.094,-15.855),(cx,1.094,-15.879),.037,cool,12)
for dx in [-.106,.106]:
 for y in [.961,1.281]:
  bar('Cabine · vis du boîtier',(cx+dx,y,-15.824),(cx+dx,y,-15.833),.015,black,7)
rail('Cabine · câble jusqu’au rail de cabine',[(cx,.904,-15.681),(cx,.797,-15.641),(cx-.15,.673,-15.616),(cx-.366,.669,-15.616)],.014,black,8)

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
bpy.ops.export_scene.gltf(filepath=str(out/'grande-serre.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'grande-serre.blend'),compress=True)

