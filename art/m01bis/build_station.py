"""Fresh AEGIS 07 for 1 bis, glTF metres. No imported scene or external artwork."""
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
# Room volumes and large spans are deliberately not imported from the campaign.
box('Cour · couche roulante',0,-.17,14.48,37,.34,23.24,asphalt)
box('Station · dalle intérieure',0,-.17,-5.1,29,.34,16,tiles)
for x in (-18.1,18.1):
 box('Enceinte latérale · béton',x,1.52,10.1,.38,3.04,30.5,cement,.025)
 box('Enceinte · couvertine',x,3.08,10.1,.58,.16,30.7,dark,.018)
box('Enceinte sur rue',0,1.52,25.9,36.4,3.04,.45,cement,.025)
# The entry keeps its original footprint and 2.9 m clear opening. The former
# vehicle bays are real recessed masonry openings with closed, opaque shutters.
for sg in (-1,1):
 left,right=4.46,20.0
 spans=[(5.10,9.37),(10.05,14.23),(14.96,17.92)]
 def face(n,u,y,z,w,h,d,m,b=0):return box(n,sg*u,y,z,w,h,d,m,b)
 cursor=left
 for j,(a,b) in enumerate(spans):
  mid=(a+b)*.5;w=b-a;hh=3.12 if j<2 else 2.87
  face('Aile secours · trumeau porteur en brique',(cursor+a)*.5,2.25,2.84,a-cursor,4.50,.65,brick,.026)
  face('Aile secours · longue arrière du chambranle',mid,hh*.5,2.57,w,hh,.19,brick)
  face('Aile secours · tympan maçonné',mid,(hh+4.50)*.5,2.84,w,4.5-hh,.65,brick,.026)
  for s in (-1,1):
   face('Baie de remise · tableau béton et rail de guidage',mid+s*(w*.5-.088),hh*.5,3.019,.174,hh,.38,cement,.018)
   face('Baie de remise · coulisse galvanisée',mid+s*(w*.5-.201),hh*.5,2.93,.083,hh-.075,.069,steel)
  face('Baie de remise · linteau monolithe',mid,hh+.095,3.011,w+.04,.263,.43,cement,.027)
  face('Baie de remise · semelle de seuil',mid,.071,3.07,w+.045,.146,.49,cement,.019)
  if j==2:
   # One narrow personnel door and transom, distinct from vehicle access.
   face('Porte personnel · cadre dormant',mid,1.31,2.84,w-.29,2.47,.112,dark,.020)
   for s in (-1,1):
    face('Porte personnel · vantail peint et vissé',mid+s*.01+(w-.48)*s*.25,1.264,2.94,(w-.48)*.50-.017,2.29,.109,wine,.023)
    face('Porte personnel · plaque basse de protection',mid+(w-.48)*s*.25,.388,3.006,(w-.60)*.50,.27,.030,steel)
    face('Porte personnel · petite poignée',mid+s*.12,1.17,3.015,.082,.164,.063,steel,.010)
   face('Porte personnel · imposte dans le linteau',mid,2.67,2.89,w-.36,.28,.036,glass)
  else:
   face('Remise fermée · tablier d’acier peint',mid,hh*.5,2.86,w-.36,hh-.18,.13,wine if j==0 else dark,.020)
   for k in range(13):
    face('Remise fermée · lame et joint creux',mid,.23+k*.206,2.936,w-.405,.030,.037,steel if k in (0,12) else dark)
   face('Remise · boîtier de fin de course',mid+w*.38,hh+.21,3.25,.25,.16,.17,steel,.014)
  cursor=b
 face('Aile secours · pilastre terminal dans le volume',(cursor+right)*.5,2.25,2.84,right-cursor,4.50,.65,brick,.03)
# Unchanged portal; frame and canopy remain aligned with the walking opening.
for x in (-3.0,3.0):
 box('Jambe de l’entrée',x,1.43,2.75,3.1,2.87,.86,cement,.048)
 for y in (.22,2.65):
  box('Entrée · assise en pierre taillée',x,y,3.098,3.09,.15,.25,cement,.018)
box('Façade · linteau porteur',0,3.84,2.83,6.65,1.32,.81,cement,.055)
box('Façade · bandeau inférieur',0,4.55,3.14,36.1,.24,1.02,steel,.025)
# Upper floor: original exterior and real 46-cm-deep glazing recesses.
box('Étage · fond de la galerie vitrée',0,6.29,1.12,36.02,3.28,2.72,cement,.036)
box('Étage · allège de béton coffré',0,5.08,2.70,36.04,.91,.53,cement,.026)
box('Étage · linteau continu et joint d’ombre',0,7.44,2.70,36.04,.91,.53,cement,.028)
box('Façade · dalle de couronnement',0,8.07,1.27,36.7,.26,3.8,dark,.024)
cap=-18.02
for j,(x,w) in enumerate([(-15.27,2.66),(-11.82,2.58),(-8.39,2.68),(-4.99,2.22),(4.95,2.13),(8.44,2.68),(11.95,2.66),(15.29,2.65)]):
 a,b=x-w*.5,x+w*.5
 box('Étage · trumeau porteur',.5*(cap+a),6.23,2.71,a-cap,1.51,.53,cement,.021)
 cap=b
 box('Étage · linteau de parement avec larmier',x,6.99,2.98,w+.20,.16,.48,cement,.024)
 box('Étage · appui en pierre en deux ressauts',x,5.45,3.01,w+.17,.128,.43,cement,.019)
 box('Étage · goutte d’eau sous appui',x,5.38,3.08,w+.12,.034,.22,dark)
 for side in (-1,1):
  box('Étage · retour biais du tableau',x+side*(w*.5-.087),6.225,2.787,.157,1.53,.39,cement,.014)
  box('Étage · montant dormant',x+side*(w*.5-.20),6.225,2.68,.083,1.36,.083,steel)
 for s in (-1,1):
  box('Étage · feuille de vitrage dans la feuillure',x+s*(w-.38)*.25,6.225,2.625,(w-.38)*.5-.023,1.31,.031,glass)
 box('Étage · meneau central',x,6.225,2.679,.064,1.34,.075,steel)
 box('Étage · traverse à imposte',x,6.61,2.668,w-.36,.048,.077,steel)
 if j in (0,1,6,7):
  # Service awnings: sloping zinc quadrilateral and anchored console bars.
  pts=[v(x+dx,y,z) for dx in (-w*.52,w*.52) for y,z in ((7.127,3.00),(7.045,3.56),(7.007,3.56),(7.086,3.00))]
  obj('Brise-soleil d’atelier en zinc plié',pts,[(0,1,2,3),(7,6,5,4)]+[(i,(i+1)%4,4+(i+1)%4,i+4) for i in range(4)],dark)
  for u in (-w*.36,w*.36):
   bar('Console de brise-soleil scellée',(x+u,6.97,3.015),(x+u,7.03,3.515),.028,steel,6)
 elif j in (2,5):
  for k in range(4):box('Stores latéraux derrière le vitrage',x-w*.23,5.94+k*.137,2.563,w*.393,.033,.052,paper)
box('Étage · pièce de rive pour fermeture de la façade',(cap+18.02)*.5,6.23,2.71,18.02-cap,1.51,.53,cement,.025)
for x in (-17.65,-13.3,-9.9,-6.5,6.5,9.9,13.3,17.65):
 box('Contrefort · parement plié',x,2.18,3.32,.30,4.33,.25,dark,.03)
 for y in (.22,2.05,3.86):
  bar('Fixation de poteau',(x,y,3.45),(x,y,3.49),.056,steel,6)
for x in (-16.45,16.45):
 bar('Descentes pluviales',(x,7.99,3.27),(x,.46,3.36),.098,steel)
 bar('Coude de descente',(x,.46,3.36),(x+.13,.16,3.77),.097,steel)
 for y in (1.3,3.2,5.1,7.2):box('Collier de descente',x,y,3.34,.29,.105,.25,dark,.014)
box('Auvent · traverse',0,3.35,3.47,6.08,.29,1.11,dark,.045)
for x in (-2.82,2.82):
 bar('Auvent · tirant',(x,4.40,3.22),(x,3.42,4.94),.064,steel)
 box('Auvent · console',x,3.28,4.25,.25,.24,2.10,steel,.029)
box('Auvent · zinc nervuré',0,3.46,4.22,6.16,.145,2.45,dark,.02)
for u in (-2.41,-1.62,-.81,0,.81,1.62,2.41):
 box('Auvent · nervure pliée sur tôle',u,3.548,4.224,.032,.061,2.43,steel,.008)
box('Auvent · gouttière avant à retour',0,3.455,5.501,6.27,.152,.125,steel,.014)
box('Auvent · gouttière avant, ourlet',0,3.516,5.559,6.26,.035,.060,dark,.006)

for x in (-1.88,1.88):
 box('Boîtier de secours',x,3.295,4.45,1.04,.16,.28,dark,.019)
 box('Diffuseur de secours',x,3.199,4.45,.92,.035,.23,amber,.014)
box('Caisson de façade AEGIS',0,5.60,3.11,7.42,1.43,.30,dark,.039)
box('Bande peinte de la station',0,5.05,3.277,7.14,.28,.046,wine,.02)
text('Lettrage AEGIS','A E G I S',-.13,5.49,3.28,.69,steel)
text('Lettrage local','STATION DE SECOURS 07',0,4.97,3.314,.17,paper)
for x in (-10.2,10.2):
 box('Réglette blindée',x,4.68,3.28,1.69,.13,.21,dark,.02)
 box('Tube sous visière',x,4.619,3.41,1.47,.05,.058,rose,.009)
for i,x in enumerate([-16,-15.1,-13.35,-8,-6.55,7.8,9.45,13,16.75]):
 drop=1.5+random.random()*3
 pts=[(x+(random.random()-.5)*.49*t,8.03-drop*t,3.30+.13*t) for t in (0,.2,.4,.6,.8,1)]
 for a,b in zip(pts,pts[1:]):bar('Tige de vigne',a,b,.024,greens,5)
 for j in range(22):
  f=j/22;u=min(4,int(f*5));mix=f*5-u
  lx=pts[u][0]*(1-mix)+pts[u+1][0]*mix;ly=8.03-drop*f;lz=pts[u][2]+.025;s=.14+.095*random.random();side=-1 if j%2 else 1
  obj('Feuille de lierre',[v(lx,ly,lz),v(lx+side*s,ly+s*.25,lz+.031),v(lx+side*1.65*s,ly-.5*s,lz),v(lx+side*.6*s,ly-.63*s,lz+.041)],[(0,1,2),(0,2,3)],moss[i%3])
for c in [(-8.7,12.0,2.80,.75),(7.2,10.9,2.45,.58),(-5.3,6.5,1.41,.63),(3.8,18.1,2.25,.62),(8.2,5.8,2.98,.65),(-11.1,15.8,2.4,.74),(12.47,16.1,2.2,.35)]:
 x,z,w,d=c;coords=[v(x,.013,z)]
 for k in range(17):
  a=k/17*math.tau;t=.62+random.random()*.38;coords.append(v(x+w*math.cos(a)*t,.013,z+d*math.sin(a)*t))
 obj('Eau en creux',coords,[(0,1+(k+1)%17,k+1) for k in range(17)],wet)
for x in (-4.2,4.2):
 for z in (7.5,11.2,14.9,18.6):box('Ancienne bande de service',x,.006,z,.10,.009,1.84,wine)
for x,z,n in [(-12.2,5.8,3),(12.0,7.0,2)]:
 for j in range(n):
  X=x+(j-1)*1.48
  box('Caisson de secours · châssis',X,.28,z,1.26,.49,.82,wine if j==0 else dark,.055)
  box('Caisson · capot mouluré',X,.566,z,1.30,.158,.87,steel,.043)
  for sx in (-.43,.43):
   box('Caisson · fermeture',X+sx,.49,z+.435,.087,.15,.075,dark,.019)
   box('Caisson · patin',X+sx,.036,z,.14,.07,.63,steel,.018)
# Interior connected to the facade opening: service corridor, dispatch and lockers.
for x in (-14.4,14.4):box('Mur porteur arrière latéral',x,1.77,-4.95,.36,3.54,16.4,brick,.025)
for x in (-7.99,7.99):box('Mur de fond · jambage',x,1.77,-13.0,13.04,3.54,.37,brick)
box('Mur de fond · linteau',0,3.15,-13,2.94,.78,.39,steel,.033)
for x in (-1.97,1.97):
 for z,h in [(1.37,3.12),(-7.93,8.62)]:
  box('Couloir · cloison',x,1.72,z,.27,3.44,h,cement,.026)
 box('Couloir · linteau',x,3.11,-2.14,.31,.67,4.02,cement,.021)
 for z in (.19,-4.49):box('Couloir · réservation renforcée',x,1.47,z,.39,2.94,.17,steel,.022)
box('Station · plafond',0,3.50,-5.12,28.80,.23,16.0,plaster,.025)
for z in (1.2,-3.8,-8.7):
 box('Couloir · barrette protégée',0,3.21,z,1.14,.17,.27,dark,.019)
 box('Couloir · témoin de veille',0,3.101,z,1.01,.04,.16,rose,.01)
for y in (.57,2.51):box('Salle de veille · cimaise',-8.3,y,-12.78,10.3,.096,.10,steel,.012)
for x in (-12.15,-7.42,-3.83):
 box('Salle de veille · bureau en service',x,.79,-10.65,2.58,.15,1.18,tan,.029)
 for u in (-1.05,1.05):
  for z in (-11.06,-10.22):box('Bureau · pied d’acier',x+u,.39,z,.14,.78,.13,steel,.01)
 box('Radio · châssis incliné',x,.96,-10.97,.69,.24,.43,dark,.04)
 box('Radio · fenêtre ambrée',x+.08,1.02,-10.722,.34,.08,.037,amber,.012)
 for i in range(7):box('Radio · fente de convection',x-.28+i*.081,.99,-11.19,.022,.086,.051,steel)
 for i in range(4):box('Journal · pages',x+.7+i*.023,.877+i*.003,-10.48+i*.017,.43,.009,.31,paper,.003)
 bar('Radio · antenne brisée',(x-.24,1.07,-11.08),(x-.4,1.54,-11.16),.017,steel)
# The operator's desk has a gooseneck microphone and a corded push-to-talk handset.
x=-7.42
box('Micro · embase lestée',x-.69,.907,-10.28,.33,.082,.24,dark,.026)
for a,b in [((x-.69,.94,-10.32),(x-.69,1.21,-10.38)),((x-.69,1.21,-10.38),(x-.55,1.33,-10.33))]:
 bar('Micro · col de cygne',a,b,.019,steel)
bar('Capsule cardioïde',(x-.57,1.31,-10.34),(x-.47,1.39,-10.31),.052,dark,12)
for dx in (-.15,.15):
 bar('Combiné · écouteur',(x+dx,.93,-10.46),(x+dx,.99,-10.46),.077,dark,12)
bar('Combiné · prise cintrée',(x-.15,1.00,-10.46),(x+.15,1.00,-10.46),.037,wine,8)
points=[(x-.18-.29*i/38,.884+.008*math.cos(i*1.65),-10.46-.16*i/38+.025*math.sin(i*1.65)) for i in range(39)]
for a,b in zip(points,points[1:]):bar('Cordon spiralé',a,b,.009,dark,5)
box('Tableau mural veille',-8.12,2.34,-12.74,4.3,1.32,.15,tan,.022)
for x in (-9.79,-6.46):
 box('Plan punaisé',x,2.04,-12.643,.52,.33,.023,paper,.005)
 for r in (-.18,.18): bar('Punaise',(x+r,2.17,-12.631),(x+r,2.17,-12.602),.024,dark,6)
for x in (4.4,6.04,7.68,9.32,10.96,12.60):
 box('Vestiaires · corps galbé',x,1.03,-12.45,1.48,2.06,.86,dark,.052)
 for s in (-.365,.365):
  box('Vestiaires · battant',x+s,1.08,-11.98,.681,1.88,.141,wine,.029)
  for y in (.997,1.147):
   bar('Poignée · pied recourbé',(x+s+.19,y,-11.911),(x+s+.19,y,-11.821),.021,steel)
  bar('Poignée · étrier',(x+s+.19,.997,-11.821),(x+s+.19,1.147,-11.821),.024,steel)
  box('Porte-étiquette embouti',x+s,1.40,-11.896,.27,.11,.03,steel,.01)
  box('Fiche de casier',x+s,1.40,-11.877,.219,.062,.012,paper,.002)
  for dx in [-.29,.29]:
   for y in [.32,1.85]:bar('Rivet de battant',(x+s+dx,y,-11.911),(x+s+dx,y,-11.889),.019,steel,6)
  for y in [.46,.52,.58,1.70,1.76,1.82]:box('Vestiaires · fente de tôle',x+s,y,-11.898,.36,.027,.02,dark,.004)
for x in (6.2,10.4):
 box('Vestiaires · banc de départ',x,.51,-8.54,3.37,.11,.57,tan,.024)
 for dx in (-1.25,1.25):box('Banc · embase',x+dx,.23,-8.54,.14,.45,.43,steel,.016)
# Handrails return into the existing partitions before each doorway.
for side in (-1,1):
 x=side*1.76
 for a,b in [(-11.96,-4.76),(.25,2.69)]:
  bar('Couloir · main courante continue',(x,1.03,a),(x,1.03,b),.034,steel,12)
  for z in [a,(a+b)/2,b]:
   bar('Retour de main courante',(x,1.03,z),(side*1.86,.99,z),.026,dark)
   box('Rosace de fixation',side*1.836,.99,z,.023,.12,.12,steel,.013)
# Roof equipment and distant, original Vesper blocks beyond the playable enclosure.
for i,(x,z,h,w) in enumerate([(-38,-13,15,12),(-25,-33,22,10),(-13,-45,15,11),(0,-54,28,12),(15,-47,23,10),(28,-36,20,12),(42,-18,27,13)]):
 box('Ville · tour en arrière-plan',x,h*.5,z,w,h,7.8,dark if i%2 else cement,.10)
 box('Ville · noyau de toiture',x,h+.72,z,w*.53,1.44,4.0,steel,.065)
 for j in range(1,math.floor(h/2.5)):
  for k in (-1,0,1):
   box('Ville · bandeau vitré sombre',x+k*w*.265,j*2.50,z+3.94,w*.20,.69,.041,glass)
   if (i+j+k)%9==0:box('Ville · étage occupé',x+k*w*.265,j*2.50,z+3.976,w*.11,.30,.043,amber)
for x in (-30,-23,27,35):
 box('Viaduc distant · appui',x,3.8,-19,1.78,7.6,2.1,cement,.1)
box('Viaduc distant · tablier',0,8.0,-19,75,1.20,3.1,dark,.08)
for z in (-20.5,-17.5):box('Viaduc distant · corniche',0,8.56,z,75,.22,.25,steel,.021)
for x in (-10.9,10.6):
 box('Terrasse · socle ventilation',x,8.22,1.48,1.86,.22,1.67,dark,.048)
 box('Terrasse · capot ventilation',x,8.54,1.48,1.55,.62,1.42,steel,.05)
 for i in range(6):box('Terrasse · ouïe',x-.61+i*.25,8.48,2.204,.08,.32,.034,dark,.008)
bar('Terrasse · hampe',(-7.7,8.21,1.7),(-7.7,10.6,1.7),.059,steel)
for j in range(8):
 x0=-7.65+j*.226;x1=x0+.227
 f=lambda x:1.75+math.sin(x*5.6)*.18
 obj('Fanion AEGIS effiloché',[v(x0,10.28,f(x0)),v(x1,10.24,f(x1)),v(x1,9.43-random.random()*.15,f(x1)-.027),v(x0,9.51,f(x0)-.027)],[(0,1,2,3)],wine)
# Heavy canopy fixtures, wall-mounted conduits and usable radio desk furniture.
for x in (-10.6,-5.7):
 box('Veille · luminaire suspendu',x,2.95,-11.92,1.48,.21,.23,dark,.034)
 box('Veille · diffuseur du luminaire',x,2.823,-11.89,1.23,.035,.16,amber,.015)
 bar('Veille · suspente',(x,3.39,-11.92),(x,3.03,-11.92),.024,steel,6)
for x,z in [(-12.15,-11.77),(-7.42,-11.75),(-3.83,-11.77)]:
 box('Veille · assise rembourrée',x,.52,z,.47,.12,.43,wine,.038)
 box('Veille · dossier',x,.86,z-.20,.45,.56,.11,dark,.043)
 for dx in (-.17,.17):
  for dz in (-.16,.16):bar('Veille · pied de siège',(x+dx,.03,z+dz),(x+dx,.48,z+dz),.035,steel,6)
 for i in range(3):box('Veille · registre empilé',x-.77,.882+i*.047,-10.78,.41,.044,.29,wine if i==1 else tan,.012)
for x in (-11.6,-4.45,7.3,11.1):
 bar('Conduite cuivre brunie',(x,2.62,-12.72),(x,3.09,-12.72),.048,dark)
bar('Veille · ligne à attaches',(-13.9,3.09,-12.75),(-2.31,3.09,-12.75),.057,steel)
bar('Vestiaires · ligne à attaches',(2.30,3.09,-12.75),(13.85,3.09,-12.75),.057,steel)
for x in (4.8,8.75,12.7):
 box('Vestiaires · applique protégée',x,2.89,-11.93,.64,.18,.27,dark,.026)
 box('Vestiaires · verre prismatique',x,2.78,-11.93,.53,.06,.20,amber,.017)
# Surface details that explain use: drainage along the rescue yard, conduit clamps and locker plinth.
for x0 in (-11.6,11.6):
 for z in (4.38,4.78,5.18,5.58):
  box('Caniveau · empreinte noire',x0,.006,z,1.64,.011,.32,dark)
  for j in range(13):box('Caniveau · barrette acier',x0-.75+j*.124,.016,z,.035,.01,.254,steel)
  for t in (-.11,.11):box('Caniveau · longeron',x0,.018,z+t,1.56,.014,.028,steel)
for x in (-9.8,-6.8,-3.7,3.7,6.8,9.8):
 box('Canalisation · bride ancrée',x,3.09,-12.725,.08,.19,.09,steel,.012)
 box('Canalisation · plaque boulonnée',x,3.16,-12.773,.24,.13,.067,dark,.01)
for x in (-14.2,-2.14,2.14,14.2):
 z=-5.97
 box('Soubassement lavable · protection',x,.175,z,.071,.32,13.4,dark,.009)
for x in (4.4,6.04,7.68,9.32,10.96,12.60):
 box('Vestiaires · étiquette intégrée',x+.19,1.54,-11.893,.24,.057,.020,steel,.005)
 for x1 in (-.63,.63):
  box('Vestiaires · platine vissée',x+x1,.089,-11.95,.162,.09,.16,dark,.018)
# Sun and emergency wiring leave small scratches and wet marks, not uniform noise.
for i in range(38):
 x=-16.0+random.random()*32; y=.45+random.random()*2.58
 if abs(x)<3.4:continue
 pts=[v(x,y,3.168),v(x+.013+random.random()*.028,y,3.171),v(x+.21*random.random(),y-.12-random.random()*.41,3.17)]
 obj('Trace de ruissellement sous fixation',pts,[(0,1,2)],moss[i%3])
# Cour 01 : masse du viaduc à gauche, véhicule de secours en contrepoint,
# façade de trois-quarts à droite. Les objets ne chevauchent pas le trajet.
rubber=mat('Caoutchouc sec',(.025,.027,.027),.92)
olive=mat('Acier peint AEGIS · secours olive',(.159,.177,.104),.7,.21)
ivory=mat('Béton gris · marquage patiné',(.45,.44,.39),.84)
# Viaduc en biais, silhouette lisible au-dessus de l'enceinte latérale.
for z in (-16,-3,10):
 box('Viaduc ouest · pile à semelle',-26,5.6,z,2.1,11.2,2.6,cement,.17)
 box('Viaduc ouest · chevêtre',-26,11.1,z,6.6,1.05,3.8,cement,.13)
box('Viaduc ouest · tablier profond',-26,11.91,-8.4,6.45,1.30,42,cement,.16)
for x in (-29.17,-22.83):
 box('Viaduc ouest · corniche',x,12.58,-8.4,.31,.4,42,steel,.025)
# Le véhicule de secours Tevy CC0 est posé par le moteur, hors de cette scène.
# Façade : contraste des plaques patinées et câbles appuyés sur des traverses.
text('Numéro de caserne en façade','07',3.35,5.62,3.294,.94,ivory)
for x in (-13.3,-7.2,7.2,13.3):
 box('Applique de cour · boîtier',x,3.65,3.35,.35,.32,.28,dark,.023)
 box('Applique de cour · vitre ambrée',x,3.57,3.53,.22,.145,.041,amber,.012)
for x in (-14,-10,-6,4,8,12,16):
 for k in range(2):
  p=[(x+j*.92,4.32-k*.16-.24*math.sin(math.pi*j/4),3.49) for j in range(5)]
  for a,b in zip(p,p[1:]):bar('Façade · câble à flèche basse',a,b,.027,dark,5)
# Sol mouillé irrégulier plutôt que flaques géométriques isolées.
for i in range(26):
 x=random.uniform(-15,15);z=random.uniform(4.5,23);w=random.uniform(.38,1.88);d=random.uniform(.13,.41)
 pts=[v(x,.009,z)]
 for k in range(13):
  a=math.tau*k/13;r=random.uniform(.64,1)
  pts.append(v(x+w*r*math.cos(a),.009,z+d*r*math.sin(a)))
 obj('Asphalte · voile d’eau irrégulier',pts,[(0,1+(k+1)%13,k+1) for k in range(13)],wet)
station_objects=set(S.objects)
# Secteur 03 : pompe/groupe à gauche, aire de manœuvre et porte motorisée à droite.
ochre=mat('Jaune sécurité · groupe électrogène',(.47,.278,.047),.57,.29)
white=mat('Diffuseur atelier blanc',(.68,.75,.80),.37,0,2.4)
greenlamp=mat('Cabochon de contrôle',(.27,.48,.30),.49,0,.4)
baywall=mat('Brique sombre · gris charbon du hangar',(.08,.084,.093),.89)
polish=mat('Béton atelier poli humide',(.082,.083,.086),.24,.12)
box('Hangar · dalle porteuse',0,-.17,-25.1,26,.34,24.3,polish)
box('Avant-cour · dalle jusqu’au seuil',0,-.17,-41.3,26,.34,8.2,asphalt)
for x in (-12.95,12.95):
 box('Hangar · mur porteur',x,3.8,-25.1,.42,7.6,24.3,baywall)
 box('Hangar · soubassement lavable',x*.982,.46,-25.1,.105,.92,24.3,dark,.018)
 if x<0:box('Avant-cour · mur de retenue',x,1.8,-41.3,.42,3.6,8.2,cement,.035)
# La desserte conserve sa clôture de fond ; seul son passage latéral est ouvert.
for z,d in [(-38.58,2.38),(-44.60,1.60)]:
 box('Desserte · mur de part et d’autre du passage',12.95,1.8,z,.42,3.6,d,cement,.035)
box('Desserte · linteau du passage',12.95,3.5,-41.8,.57,.45,4.21,dark,.026)
box('Avant-cour · limite physique',0,1.8,-45.4,26,3.6,.38,brick)
box('Hangar · toiture nervurée',0,7.52,-25.1,26,.28,24.3,plaster)
for x,w in [(-6.9,12.2),(9.05,7.9)]:
 box('Hangar · mur de porte sectionnelle',x,3.5,-37.15,w,7,.42,baywall,.04)
box('Hangar · linteau porte',2.15,6.23,-37.15,5.9,1.55,.47,dark,.035)

for x in (-.81,5.11):
 box('Rail de la porte',x,2.72,-36.85,.19,5.44,.34,steel,.025)
 box('Arête de protection du rail',x,1.03,-36.62,.27,2.06,.23,ochre,.03)
for z in (-15,-20,-25,-30,-35):
 box('Hangar · poutre I âme',0,7.06,z,25.9,.51,.15,steel)
 for y in (6.81,7.31):box('Hangar · semelle de poutre',0,y,z,25.9,.07,.53,steel)
 for x in (-12.44,12.44):
  box('Hangar · poteau de portique',x,3.51,z,.44,7.02,.45,dark,.023)
  box('Hangar · platine ancrée',x,.10,z,.72,.20,.75,steel,.018)
for x in (-9.8,-3.6,4.6):
 for z in (-17.6,-25.2,-32.8):
  box('Luminaire suspendu · châssis',x,6.54,z,1.83,.21,.38,dark,.021)
  box('Luminaire suspendu · deux bandes',x,6.423,z,1.62,.035,.23,white,.01)
for z in (-18.0,-26.4,-35.0):
 for x in (-12.62,12.62):
  box('Réglette de secteur',x,4.44,z,.18,.17,1.67,dark,.024)
  box('Tube de secteur magenta',x*.991,4.39,z,.13,.052,1.48,rose,.01)
for x in (-9.7,-9.17,-8.84,-8.37):
 bar('Circuit suspendu · alimentation',(x,6.57,-13.1),(x,6.57,-36.68),.077,steel)
 for z in (-15,-20,-25,-30,-35):box('Support de circuit boulonné',x,6.58,z,.31,.23,.095,dark,.019)
gx,gz=-7,-23.25
def gen(n,x,y,z,w,h,d,m,b=0):return box(n,gx+x,y,gz+z,w,h,d,m,b)
gen('Groupe · socle de béton',0,.19,0,5.60,.38,3.14,cement,.05)
gen('Groupe · bâti acier',0,.51,0,4.89,.38,1.85,dark,.04)
gen('Groupe · carter moteur',-.42,1.16,0,2.41,1.05,1.37,ochre,.11)
gen('Groupe · couvre-culasse à deux bancs',-.41,1.83,0,2.26,.34,1.19,ochre,.055)
bar('Groupe · alternateur',(-6.29,1.24,gz),(-4.81,1.24,gz),.60,dark,14)
for i in range(10):
 x=-6.22+.133*i
 bar('Groupe · ailettes d’alternateur',(x,1.24,gz),(x+.043,1.24,gz),.641,steel,14)
for j in range(6):
 x=-8.51+j*.35
 bar('Groupe · descente de collecteur',(x,1.86,gz+.51),(x,1.20,gz+.82),.076,steel,8)
 gen('Groupe · bouchon d’inspection',x-gx,1.17,.73,.22,.21,.21,steel,.037)
# Separate high-pressure lines are clamped to each cylinder bank.
for j in range(6):
 x=-8.48+j*.35
 points=[(x,1.32,gz+.76),(x-.055,1.53,gz+.80),(x-.055,2.075,gz+.40),(x+.028,2.075,gz+.20)]
 for a,b in zip(points,points[1:]):bar('Canalisation rigide de culasse',a,b,.024,steel)
 bar('Ecrou de raccord',(x+.028,2.005,gz+.20),(x+.028,2.095,gz+.20),.044,dark,6)
for a,b,r in [((-8.1,1.71,gz),(-8.1,3.36,gz),.19),((-8.1,3.36,gz),(-8.6,3.91,gz),.19),((-8.6,3.91,gz),(-9.7,3.91,gz),.208),((-9.7,3.91,gz),(-9.7,6.60,gz),.203)]:
 bar('Groupe · échappement à brides',a,b,r,steel,12)
for x in (-9.62,-8.0,-5.7,-4.39):
 bar('Groupe · montant de garde-corps',(x,.39,-21.82),(x,1.55,-21.82),.049,ochre)
for x1,x2 in [(-9.62,-8.0),(-5.7,-4.39)]:
 for y in (1.03,1.55):bar('Groupe · lisse de protection',(x1,y,-21.82),(x2,y,-21.82),.049,ochre)
brushed=mat('Groupe · inox satiné',(.30,.34,.36),.34,.81)
instrument=mat('Groupe · vitrage de mesure',(.019,.052,.059),.21,.20)
cyan_g=mat('Groupe · luminescence instrument',(.19,.62,.65),.54,0,.66)
gen('Groupe · coffret sur platines',2.46,1.34,.74,.46,.91,.35,dark,.034)
gen('Groupe · cadre d’instrumentation',2.46,1.40,.923,.421,.674,.047,brushed,.011)
gen('Groupe · joint de service',2.46,1.408,.952,.366,.600,.018,dark,.006)
gen('Groupe · optique scellée',2.46,1.551,.963,.300,.185,.021,instrument,.009)
for i in range(9):
 h=.018+.009*((i*i+3*i)%9)
 gen('Groupe · charge sur afficheur',2.344+i*.027,1.50+h*.5,.976,.011,h,.003,cyan_g,.001)
for i in range(3):
 gen('Groupe · embase de commande',2.34+i*.12,1.335,.973,.081,.079,.039,dark,.016)
 gen('Groupe · bouton isolé',2.34+i*.12,1.335,.998,.054,.052,.027,greenlamp if i==0 else ochre if i==2 else brushed,.009)
for i in range(4):
 gen('Groupe · évent en retrait',2.46,1.17+i*.035,.970,.221,.012,.010,dark,.002)
for x in [2.28,2.64]:
 for y in [1.108,1.697]:
  bar('Groupe · boulon du capot',(gx+x,y,gz+.953),(gx+x,y,gz+.975),.018,brushed,6)
for dx in [-.167,0,.167]:
 xx=gx+2.46+dx
 bar('Groupe · presse-étoupe',(xx,.857,gz+.739),(xx,.912,gz+.739),.046,brushed,8)
 for a,b in zip([(xx,.856,gz+.739),(xx,.778,gz+.724),(xx-.08,.706,gz+.658)],[(xx,.778,gz+.724),(xx-.08,.706,gz+.658),(xx-.255,.693,gz+.464)]):
  bar('Groupe · câble raccordé',a,b,.021,dark,7)
bar('Réserve · cuve verticale',(-10.45,.16,-19.09),(-10.45,3.00,-19.09),.68,wine,16)
for y in (.22,.62,2.67,2.98):
 bar('Réserve · cerclage acier',(-10.45,y,-19.09),(-10.45,y+.085,-19.09),.704,steel,16)
bar('Réserve · conduite de gazole',(-9.77,1.19,-19.09),(-9.11,1.19,-19.09),.076,steel)
bar('Réserve · volant de vanne',(-9.35,1.34,-19.09),(-9.35,1.40,-19.09),.168,ochre,12)
bar('Réserve · ligne vers le groupe',(-9.11,1.19,-19.09),(-9.11,1.19,-22.46),.055,steel,7)
# Atelier praticable, commandes ancrées au mur/équipements.
box('Atelier · établi à tiroirs',8.4,.48,-21.0,2.92,.88,.86,dark,.046)
box('Atelier · plateau avec rebord',8.4,.95,-21.0,3.04,.115,.96,steel,.024)
for x in (7.39,8.42,9.43):
 for y in (.40,.61,.80):
  box('Atelier · poignée tirette',x,y,-20.54,.48,.038,.074,steel,.009)
for i,(x,z) in enumerate([(9.7,-27),(10.1,-28.3),(9.7,-29.4),(-10.4,-32.2)]):
 box('Hangar · malle outillage',x,.36,z,1.03,.72,.67,wine,.065)
 box('Hangar · couvercle nervuré',x,.75,z,1.07,.15,.71,steel,.043)
 for dx in (-.25,.25):box('Hangar · loquet de malle',x+dx,.65,z+.365,.11,.14,.08,dark,.01)
box('Commande porte · coffret sur montant',5.49,1.49,-36.79,.32,.52,.21,dark,.025)
for x in (-3.9,6.5):
 for z in (-16,-20,-24,-28,-32,-36):
  box('Caniveau de hangar · cadre',x,.008,z,.29,.012,3.65,dark)
  for j in range(15):box('Caniveau de hangar · grille',x,.018,z-1.72+j*.24,.25,.012,.048,steel)
for off in (-.26,-.04,.20):
 points=[(5.5+off+2.2*math.cos(math.pi*i/14),.037,-24.3+2.1*math.sin(math.pi*i/14)) for i in range(15)]
 for a,b in zip(points,points[1:]):bar('Flexible au sol · raccord atelier',a,b,.034,rubber,6)
for x,z,n in [(8.5,-42.25,1.9),(-8.1,-42.7,2.8),(-9.8,-43.1,1.65)]:
 box('Au-delà du rideau · caisson métallique',x,.56,z,n,1.12,1.5,dark,.07)
 for dx in (-.55,.53):box('Au-delà du rideau · cornière',x+dx,.59,z+.755,.09,1.17,.085,steel,.015)

# Relevé du concept 03 : accès technique au premier plan gauche,
# établi au premier plan droit, réseaux et portes secondaires au fond.
grime=mat('Joints bitumineux · atelier',(.026,.029,.031),.65)
zinc=mat('Acier brossé · pièces d’atelier',(.29,.295,.307),.42,.60)
# Trois marches ancrées à la plateforme, avec limons et marches ajourées.
for i in range(3):
 y=.085+.14*i;z=-21.04-.21*i
 box('Accès groupe · nez antidérapant',-8.48,y,z,1.10,.066,.235,steel,.01)
 for j in range(5):box('Accès groupe · denture',-8.92+j*.22,y+.038,z+.087,.14,.012,.042,dark)
for x in (-9.04,-7.92):
 bar('Accès groupe · limon incliné',(x,.045,-20.88),(x,.39,-21.75),.068,dark,7)
 for y in (.22,.77):
  bar('Accès groupe · rampe à deux lisses',(x,y,-20.89),(x,y+.39,-21.80),.042,ochre,8)
 for z,y in ((-20.92,0),(-21.75,.39)):
  bar('Accès groupe · montant ancré',(x,y,z),(x,y+.78,z),.041,ochre,8)
  box('Accès groupe · platine vissée',x,y+.02,z,.16,.04,.16,zinc,.012)
# Départs marqués, vannes, isolants et collecteur mural hors circulation.
for n in range(4):
 x=-12.52+n*.115;zz=-19.08+n*.84
 bar('Réseau gazole · colonne',(x,.49,zz),(x,4.92,zz),.064,zinc if n%2 else wine)
 bar('Réseau gazole · retour sous le plafond',(x,4.92,zz),(x,6.42,zz-.45),.074,steel)
 for y in (.78,1.83,3.54,4.79):
  box('Réseau gazole · collier sur platine',x,y,zz,.28,.13,.24,dark,.015)
 bar('Réseau gazole · corps de vanne',(x,1.39,zz),(x+.29,1.39,zz),.116,ochre,8)
 bar('Réseau gazole · volant de sectionnement',(x+.27,1.39,zz),(x+.31,1.39,zz),.154,wine,10)
for x in (-9.92,-9.41,-8.90,-8.39,-7.88):
 bar('Collecteur · branche de retour',(x,1.7,-23.69),(x,2.38,-23.69),.058,steel)
bar('Collecteur · nourrice',(-9.92,2.39,-23.71),(-7.85,2.39,-23.71),.084,steel)
for x in (-9.56,-8.84,-7.65,-6.84):
 gen('Groupe · fixation de capot',x-gx,1.63,.697,.19,.086,.061,zinc,.015)
for x in (-9.44,-4.76):
 for z in (-24.38,-22.01):box('Groupe · goujon d’ancrage',x,.414,z,.14,.09,.13,zinc,.018)
# Tableau électrique segmenté et chemins de câble en partie haute.
for x,w in [(-9.72,1.04),(-8.57,.96),(-7.48,.93)]:
 box('Distribution · armoire murale',x,2.12,-36.79,w,2.42,.28,dark,.04)
 box('Distribution · porte acier',x,2.12,-36.61,w*.92,2.24,.095,zinc,.024)
 for j in range(5):box('Distribution · grille basse',x,1.23+j*.096,-36.554,w*.61,.035,.024,dark,.008)
 box('Distribution · poignée serrure',x+w*.31,2.02,-36.537,.066,.24,.062,dark,.019)
 for j in range(4):box('Distribution · voyant encastré',x-.28+j*.15,2.82,-36.546,.072,.077,.022,amber if j==2 else greenlamp,.009)
 bar('Distribution · gaine montante',(x,3.31,-36.67),(x,5.91,-36.67),.076,steel,8)
box('Distribution · chemin de câbles',-6.1,5.88,-36.69,10.8,.26,.45,dark,.02)
for i in range(16):
 x=-11.2+i*.65
 box('Distribution · étrier de chemin',x,5.88,-36.43,.052,.39,.11,zinc,.009)
for x in (-4.65,-2.61):
 box('Local arrière · porte encastrée',x,1.64,-36.90,1.60,3.28,.17,dark,.027)
 box('Local arrière · vitrage de contrôle',x,2.22,-36.79,.61,.41,.031,glass,.012)
 box('Local arrière · barre de poussée',x,1.19,-36.76,1.11,.055,.07,zinc,.015)
 for dx in (-.79,.79):box('Local arrière · huisserie',x+dx,1.70,-36.81,.10,3.36,.15,steel,.016)
# Atelier à droite de la composition : panneaux d'outils, étau et pièces.
box('Atelier · panneau perforé',8.4,1.65,-21.44,2.91,1.28,.075,dark,.025)
for j in range(8):
 x=7.20+j*.32
 bar('Atelier · douille et crochet',(x,1.75,-21.378),(x,1.81,-21.378),.055,zinc,8)
 if j%2==0:
  bar('Atelier · levier suspendu',(x,1.20,-21.33),(x,1.69,-21.33),.029,zinc,8)
  bar('Atelier · manche caoutchouc',(x,1.20,-21.33),(x,1.38,-21.33),.048,rubber,8)
# Cast swivel vice with one sliding jaw; the spindle clears the bench lip.
vx,vz=8.58,-20.67
bar('Étau · couronne pivotante',(vx,1.008,vz),(vx,1.111,vz),.22,wine,20)
for side in (-1,1):
 bar('Étau · écrou de blocage',(vx+side*.158,1.106,vz),(vx+side*.158,1.14,vz),.040,zinc,6)
bar('Étau · fût usiné',(vx,1.22,vz-.18),(vx,1.22,vz+.22),.122,wine,12)
for dz in (-.145,.137):
 box('Étau · épaulement de mors',vx,1.33,vz+dz,.34,.24,.134,wine,.039)
 box('Mors rapporté',vx,1.448,vz+dz,.355,.056,.14,zinc,.008)
bar('Vis de serrage',(vx,1.22,vz+.20),(vx,1.22,vz+.36),.039,zinc,12)
bar('Étau · tête du moyeu',(vx,1.22,vz+.33),(vx,1.22,vz+.40),.073,wine,12)
bar('Manivelle polie',(vx-.11,1.04,vz+.365),(vx+.135,1.43,vz+.365),.018,zinc)
for xx,yy in [(-.11,1.04),(.135,1.43)]:
 bar('Manivelle · butée',(vx+xx,yy-.016,vz+.365),(vx+xx,yy+.016,vz+.365),.033,zinc)
for j in range(5):
 x=8.05+.095*j;z=-20.84
 bar('Atelier · clé posée',(x,1.019,z),(x+.10,1.019,z-.20),.034,zinc,6)
for x,i in [(11.48,0),(10.81,1)]:
 for y in (.22,1.05,1.87):
  box('Stockage · tablette rebordée',x,y,-25.15,.62,.082,2.52,steel,.02)
  for j in range(3):
   box('Stockage · bac à bec',x,y+.17,-26.02+j*.81,.61,.26,.63,wine if (i+j)%3==0 else dark,.025)
 for z in (-26.43,-23.88):bar('Stockage · montant boulonné',(x,.02,z),(x,2.35,z),.051,zinc)
# Trame du dallage continu : joints mats peu profonds et raccords de caniveaux.
for z in (-16.4,-20.3,-24.2,-28.1,-32,-35.9):
 box('Dalle · joint transversal',.02,.002,z,25.17,.003,.022,grime)
for x in (-10.9,-6.4,-1.7,3.0,7.8,11.76):
 box('Dalle · joint longitudinal',x,.002,-25.1,.022,.003,23.41,grime)

# Grande porte : linteau, coffre d’enroulement, logement moteur et rails
# restent fixes ; le tablier mobile, son joint et sa traverse sont pilotés en jeu.
iron=mat('Acier thermolaqué · quincaillerie lourde',(.06,.069,.076),.73,.47)
gal=mat('Acier brossé · rail galvanisé',(.24,.254,.268),.56,.54)
worn=mat('Jaune sécurité · marquage patiné',(.34,.235,.079),.72,.24)
for x in (-.87,5.17):
 box('Baie principale · jambe béton rayée',x,2.77,-37.055,.29,5.54,.41,cement,.025)
 box('Baie principale · flasque de rail',x,2.73,-36.79,.139,5.46,.136,iron,.022)
 box('Baie principale · lèvre de guidage',x,2.73,-36.714,.054,5.46,.047,gal,.013)
 for y in (.31,1.30,2.31,3.32,4.27,5.09):
  box('Baie principale · platine d’ancrage',x,y,-36.672,.23,.106,.08,iron,.014)
  for dx in (-.072,.072):bar('Baie principale · têtes hexagonales',(x+dx,y,-36.629),(x+dx,y,-36.596),.024,gal,6)
 box('Baie principale · butoir renforcé',x,1.00,-36.543,.235,2.0,.22,iron,.028)
 for y in (.39,.73,1.07,1.42,1.78):
  p=box('Baie principale · bandes rabattues',x,y,-36.424,.223,.126,.024,worn,.007)
# Diagonal gussets carry the roller housing onto the jambs.
for x in (-.82,5.13):
 for xx in (x-.07,x+.07):
  vs=[v(xx+dx,y,z) for dx in (-.02,.02) for y,z in [(4.77,-36.78),(5.46,-36.78),(5.46,-36.29)]]
  obj('Gousset triangulé du coffre',vs,[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],gal)
box('Baie principale · coffre d’enroulement',2.15,5.72,-36.86,6.12,.66,.61,iron,.078)
for y in (5.49,5.95):box('Baie principale · plis du coffre',2.15,y,-36.531,6.00,.046,.048,gal,.008)
for x in (-.70,.47,1.61,2.74,3.90,5.03):
 bar('Baie principale · vis du capot',(x,5.5,-36.516),(x,5.5,-36.489),.027,gal,6)
bar('Baie principale · axe motorisé',(4.87,5.72,-36.73),(5.84,5.72,-36.73),.232,iron,14)
for i in range(6):
 x=5.28+i*.084;bar('Baie principale · ailettes du motoréducteur',(x,5.72,-36.73),(x+.032,5.72,-36.73),.261,gal,12)
box('Baie principale · boîtier de fin de course',-.95,5.18,-36.53,.28,.24,.14,iron,.027)
bar('Baie principale · alimentation du moteur',(5.78,5.71,-36.68),(5.78,2.01,-36.68),.040,gal,7)
# Fronton porteur de la grande baie : signalétique moulée et contreforts fixes,
# au-delà de la largeur utile du rideau et de ses deux montants.
box('Baie principale · fronton habillé',2.15,6.51,-36.79,7.23,1.10,.29,iron,.052)
for y in (6.047,6.963):
 box('Baie principale · bord replié du fronton',2.15,y,-36.628,7.04,.052,.09,gal,.013)
for x in (-1.35,5.65):
 box('Baie principale · oreille de liaison',x,6.47,-36.615,.21,.76,.10,iron,.028)
 for y in (6.14,6.79):
  bar('Baie principale · rivet du fronton',(x,y,-36.565),(x,y,-36.531),.032,gal,6)
text('Lettrage intégré caserne 07','AEGIS 07',2.59,6.24,-36.630,.94,ivory)
logo=[(-.36,6.24),(-.19,6.24),(.08,6.76),(.34,6.24),(.51,6.24),(.08,6.94)]
obj('Baie principale · emblème AEGIS en acier émaillé',[v(x,y,-36.631) for x,y in logo],[(0,1,2,5),(5,2,3,4)],ivory)
box('Baie principale · traverse de l’emblème',.08,6.345,-36.617,.33,.06,.021,ivory,.011)
for x in (-1.23,5.53):
 box('Baie principale · reprise de charge béton',x,4.24,-37.055,.43,3.98,.49,baywall,.044)
 box('Baie principale · capot du contrefort',x,4.38,-36.78,.31,3.59,.094,iron,.032)
 for y in (3.17,4.38,5.65):
  box('Baie principale · agrafe du capot',x,y,-36.716,.37,.09,.07,gal,.013)
box('Repère secteur 3 · réserve peinte',6.26,3.86,-36.903,.79,1.40,.065,wine,.023)
text('Repère secteur 3','3',6.26,3.48,-36.865,.89,ivory)
# Boîtier sous carter, côté droit : même centre d’interaction 5,49 / -36,30.
box('Pupitre de porte · capot plié étanche',5.49,1.66,-36.662,.402,.138,.365,iron,.023)
box('Pupitre de porte · plastron',5.49,1.462,-36.618,.30,.428,.071,gal,.019)
for x in (5.382,5.598):
 for y in (1.284,1.645):
  bar('Pupitre de porte · vis captive',(x,y,-36.576),(x,y,-36.554),.017,iron,6)
for x,y,m in [(5.43,1.516,greenlamp),(5.55,1.516,amber),(5.49,1.38,wine)]:
 bar('Pupitre de porte · bague',(x,y,-36.59),(x,y,-36.538),.043,iron,10)
 bar('Pupitre de porte · bouton protégé',(x,y,-36.538),(x,y,-36.513),.033,m,10)
for x in (5.41,5.57):
 bar('Pupitre de porte · entrée de câble',(x,1.265,-36.765),(x,1.152,-36.765),.049,iron,8)
 bar('Pupitre de porte · descente',(x,1.15,-36.765),(x,.42,-36.79),.025,rubber,7)

# Trames navales : gaines carrées suspendues, raccords boulonnés et kits de lumière.
for x in (-10.75,8.28):
 box('Plafond · gaine rectangulaire',x,6.19,-24.76,.81,.54,22.03,iron,.045)
 for z in (-15.0,-18.45,-22,-25.5,-29,-32.55,-35.71):
  box('Plafond · bride de jonction',x,6.19,z,.91,.65,.092,gal,.014)
  for dx in (-.52,.52):bar('Plafond · tige filetée',(x+dx,6.01,z),(x+dx,7.05,z),.023,gal,6)
  box('Plafond · berceau de gaine',x,5.888,z,1.18,.065,.09,iron,.01)
for z in (-17.93,-24.1,-30.68,-35.13):
 for x in (-8.05,9.73):
  bar('Plafond · tresse en descente',(x,6.90,z),(x,6.00,z-.38),.044,dark,7)
  bar('Plafond · tresse en descente',(x,6.00,z-.38),(x+.49,6.25,z-.56),.044,dark,7)
# Rejet d’air au-dessus de l’établi, arêtes et grille plus sombres.
box('Ventilation atelier · caisson',10.87,4.31,-35.66,1.78,1.26,.59,iron,.048)
for i in range(9):box('Ventilation atelier · lamelle inclinée',10.87,3.82+i*.119,-35.31,1.47,.051,.069,gal,.012)

# Outils de service près du premier plan, arrimés côté atelier.
# Les bacs n'empiètent pas sur l'axe central et restent côté établi.
cx,cz=5.91,-18.48
box('Servante d’atelier · châssis plié',cx,.61,cz,1.14,.91,.7,wine,.065)
box('Servante · plateau caoutchouc',cx,1.089,cz,1.20,.083,.75,rubber,.018)
for x in (-.43,.43):
 for z in (-.25,.25):
  bar('Servante · galet pivotant',(cx+x-.045,.125,cz+z),(cx+x+.045,.125,cz+z),.104,rubber,10)
  bar('Servante · pivot de roulette',(cx+x,.18,cz+z),(cx+x,.264,cz+z),.051,steel,8)
for y in (.39,.57,.75,.93):
 box('Servante · façade de tiroir',cx,y,cz+.36,1.017,.142,.054,wine,.016)
 box('Servante · poignée repliée',cx,y+.036,cz+.409,.44,.028,.052,steel,.008)
for x in (-.46,.46):
 box('Servante · montant de poignée',cx+x,1.136,cz-.32,.047,.165,.053,steel,.008)
bar('Servante · poignée tubulaire',(cx-.47,1.222,cz-.32),(cx+.47,1.222,cz-.32),.036,steel,8)
# Lampe portative magnétique et cordon revenant au dévidoir.
box('Lampe d’intervention · corps',cx+.22,1.215,cz+.10,.52,.161,.218,iron,.037)
box('Lampe d’intervention · diffuseur',cx+.22,1.223,cz+.227,.398,.085,.043,rose,.015)
for x in (-.255,.256):
 box('Lampe d’intervention · butée',cx+.22+x,1.215,cz+.095,.034,.166,.228,rubber,.01)
for j in range(3):
 x=cx-.38+j*.13;z=cz+.128-.075*j
 bar('Servante · clé à douille',(x,1.136,z),(x+.19,1.136,z-.15),.026,steel,6)
for x in (4.72,4.90):
 bar('Dévidoir · flasque',(x,.39,-18.71),(x+.042,.39,-18.71),.285,wine,16)
bar('Dévidoir · enroulement',(4.76,.39,-18.71),(4.90,.39,-18.71),.213,rubber,14)
for x in (4.64,4.99):box('Dévidoir · support en acier',x,.13,-18.71,.095,.258,.49,steel,.019)
points=[(4.79,.16,-18.60),(4.71,.042,-18.18),(5.15,.040,-17.94),(5.54,.047,-18.12),(5.79,.040,-18.25),(6.12,.15,-18.58),(6.15,.62,-18.77),(6.14,1.13,-18.62)]
for a,b in zip(points,points[1:]):bar('Lampe · câble de la lampe au dévidoir',a,b,.024,rubber,7)
# Oculus fixe : le fond aperçu derrière le rideau reste la même aire de remise.
# Aucun nouveau secteur ou changement d'objectif.
for x in (-3.95,6.51):
 box('Avant-cour · borne de protection',x,.57,-39.55,.14,1.14,.13,iron,.027)
 box('Avant-cour · réflecteur',x,.92,-39.474,.084,.132,.029,ochre,.01)
box('Avant-cour · travée basse de soubassement',1.45,.43,-45.14,8.9,.86,.27,cement,.033)
for x in (-2.60,.14,2.88,5.62):
 box('Avant-cour · traverse verticale',x,1.3,-45.15,.22,2.6,.23,iron,.02)
for y in (1.17,2.23):box('Avant-cour · lisse de claire-voie',1.46,y,-45.12,8.75,.10,.10,iron,.013)
for i in range(29):box('Avant-cour · claire-voie métallique',-2.83+i*.302,1.69,-45.10,.044,1.12,.059,gal)

# Le chariot Tevy CC0 est un modèle séparé, chargé à l’ouverture du rideau.
for x in (-5.2,1.2,7.3):
 box('Avant-cour · applique de manœuvre',x,2.71,-44.71,.58,.23,.36,iron,.026)
 box('Avant-cour · diffuseur du luminaire',x,2.565,-44.64,.42,.056,.213,white,.014)
for z in (-38.3,-40.0,-41.7,-43.4):
 for x in (-.46,4.52):
  box('Avant-cour · guide de voie',x,.006,z,.107,.008,1.16,worn)
# Ombres structurelles du seuil : profondeur réelle dans la feuillure.
for x in (-.925,5.225):
 box('Seuil · doublure zinguée',x,2.62,-37.32,.19,5.24,.42,gal,.019)
 for y in (.63,1.65,3.05,4.55):
  box('Seuil · cornière rapportée',x,y,-37.566,.25,.115,.085,iron,.014)
box('Seuil · traverse à goutte d’eau',2.15,5.31,-37.48,5.85,.13,.38,iron,.026)


# Concept 03 : plafond en strates, maintenance au premier plan droit.
# Les diagonales reprennent leurs charges sur les poteaux existants.
for z in (-15,-20,-25,-30,-35):
 for s in (-1,1):
  bar('Portique · jambe de force', (s*12.39,5.48,z),(s*10.48,6.83,z),.097,iron,6)
  box('Portique · gousset riveté',s*12.38,5.51,z,.44,.28,.13,gal,.021)
  box('Portique · gousset sous membrure',s*10.52,6.84,z,.48,.11,.34,gal,.018)
# Une artère électrique descend vers les armoires du fond ; l’autre
# distribue les luminaires, avec séparateurs et suspentes aux portiques.
for tx,ty,sz,ez in [(-6.87,5.94,-14.5,-35.92),(4.78,6.06,-14.3,-35.76)]:
 for dx in (-.24,.24):
  box('Échelle électrique · longeron plié',tx+dx,ty,(sz+ez)/2,.049,.18,abs(sz-ez),iron,.009)
 for j in range(31):
  box('Échelle électrique · traverse',tx,ty-.066,sz-.695*j,.50,.037,.056,gal)
 for j in range(3):
  x=tx-.128+.125*j
  bar('Échelle électrique · câble noir', (x,ty-.011,sz),(x,ty-.011,ez),.036,rubber,7)
 for z in (-15,-20,-25,-30,-35):
  box('Échelle électrique · console',tx,ty-.118,z,.81,.065,.16,iron,.012)
  for s in (-1,1):bar('Échelle électrique · tirant',(tx+s*.35,ty-.11,z),(tx+s*.35,6.8,z),.019,gal,6)
for i in range(3):
 x=-6.998+.125*i
 route=[(x,5.929,-35.92),(x,5.78,-36.24),(x,5.73,-36.55),(x,5.62,-36.67)]
 for a,b in zip(route,route[1:]):bar('Distribution · raccord aux armoires',a,b,.036,rubber,7)
# Alimentations du groupe : sa sortie chaude rejoint les gaines hautes,
# distincte de l’arrivée de gazole déjà interactive.
for a,b,r in [((-8.6,3.91,-23.25),(-8.6,4.35,-23.26),.226),
             ((-9.42,3.91,-23.25),(-9.57,3.91,-23.25),.249),
             ((-9.70,5.20,-23.25),(-9.70,5.32,-23.25),.257)]:
 bar('Échappement · collier à coquilles',a,b,r,gal,11)
for z in (-22.44,-24.12):
 bar('Échappement · traverse de suspension',(-10.23,5.36,z),(-9.25,5.36,z),.046,iron,7)
# Coffret mobile de réparation hydraulique : poignée d'arrêt, manomètres,
# raccords et berceau, assemblés sur la tablette de la servante existante.
box('Pompe de réparation · semelle',cx-.225,1.165,cz-.13,.49,.068,.28,iron,.02)
bar('Pompe · corps tubulaire',(cx-.42,1.27,cz-.14),(cx-.06,1.27,cz-.14),.075,gal,12)
bar('Pompe · bras replié',(cx-.4,1.27,cz-.14),(cx-.19,1.40,cz-.15),.026,iron,8)
bar('Pompe · poignée',(cx-.21,1.385,cz-.15),(cx-.085,1.455,cz-.15),.04,rubber,8)
for x in (cx-.4,cx-.275):
 bar('Pompe · cadran cerclé',(x,1.374,cz-.13),(x,1.438,cz-.13),.058,iron,12)
 bar('Pompe · fond de cadran',(x,1.438,cz-.13),(x,1.443,cz-.13),.048,ivory,12)
 bar('Pompe · aiguille',(x,1.445,cz-.13),(x+.028,1.445,cz-.115),.005,wine,5)
# Point de secours au bord de la baie, hors dégagement du rideau.
for x in (6.99,7.53):
 box('Baie · niche de secours sur mural',x,1.05,-36.864,.48,.59,.19,wine,.035)
 box('Baie · cadre de niche',x,1.04,-36.757,.42,.49,.059,iron,.021)
 box('Baie · vitre du secours',x,1.07,-36.722,.32,.31,.023,glass,.014)
 box('Baie · poignée de niche',x+.14,.88,-36.686,.057,.091,.052,gal,.011)
for z in (-33.54,-34.54):
 for x in (7.52,8.52):
  box('Baie · platine du râtelier',x,.031,z,.21,.062,.18,gal,.012)
  bar('Baie · montant cintré du râtelier',(x,.032,z),(x,1.07,z),.046,ochre,8)
for x in (7.52,8.52):
 bar('Baie · arceau du râtelier',(x,1.07,-33.54),(x,1.07,-34.54),.046,ochre,8)
for z in (-33.82,-34.25):
 box('Rechange · valise à coins moulés',8.02,.475,z,.73,.60,.38,iron,.061)
 box('Rechange · plan de joint',8.02,.62,z,.735,.025,.386,gal,.009)
 for dx in (-.26,.26):
  box('Rechange · fermoir encastré',8.02+dx,.623,z+.201,.092,.10,.045,gal,.01)
for z in (-33.55,-34.54):
 bar('Baie · barre de retenue basse',(7.52,.149,z),(8.52,.149,z),.035,iron,7)

# Sous-face de la remise : tôle nervurée et pannes fixées aux portiques.
# La dalle reste au-dessus du bardage ; pas de décors flottants.
roof=mat('Acier thermolaqué · tôle charbon du hangar',(.072,.081,.090),.84,.32)
for x in (-9.72,-3.24,3.24,9.72):
 box('Sous-face · peau de bac acier',x,7.355,-25.1,6.45,.045,24.22,roof)
for i in range(34):
 x=-12.57+i*.76
 verts=[v(x+dx,y,z) for z in (-13.01,-37.18)
        for dx,y in [(-.16,7.335),(-.097,7.266),(.097,7.266),(.16,7.335)]]
 obj('Sous-face · onde trapézoïdale',verts,[(4,5,1,0),(5,6,2,1),(6,7,3,2)],roof)
for z in (-17.52,-22.54,-27.53,-32.55):
 box('Sous-face · panne secondaire',0,7.151,z,25.85,.21,.115,iron,.013)
 for x in (-10.5,-4.2,3.8,9.6):
  box('Sous-face · sabot de panne',x,7.202,z,.16,.21,.235,gal,.013)
# Éclairage de service au-dessus du plan de travail, autonome et protégé.
for x in (6.59,8.35):
 bar('Établi · suspension au portique',(x,6.86,-20),(x,3.21,-20.4),.026,iron,7)
 box('Établi · patte d’ancrage',x,6.86,-20,.20,.09,.19,gal,.01)
box('Établi · corps du luminaire',7.47,3.19,-20.40,2.2,.15,.46,iron,.039)
box('Établi · verre dépoli',7.47,3.101,-20.40,1.98,.043,.335,white,.019)
for x in (6.43,8.51):
 box('Établi · embout à vis',x,3.159,-20.40,.11,.21,.469,gal,.026)
for x in (6.66,6.93,7.20,7.47,7.74,8.01,8.28):
 bar('Établi · grille de protection',(x,3.054,-20.64),(x,3.054,-20.16),.014,iron,6)
for z in (-20.63,-20.17):
 bar('Établi · bordure de protection',(6.43,3.055,z),(8.51,3.055,z),.023,iron,7)

# Apron inspection point above the sealed rear wall. Keep the side exit clear.
for x in (-7.2,7.2):
 box('Quai · crapaudine du projecteur',x,3.51,-45.16,.28,.32,.11,gal,.018)
 for dx in (-.22,.22):
  bar('Projecteur · lyre tubulaire',(x,3.52,-45.12),(x+dx,3.52,-44.87),.030,iron)
 bar('Projecteur · fût',(x,3.53,-44.95),(x,3.43,-44.66),.19,iron,12)
 bar('Projecteur · verre cerclé',(x,3.43,-44.66),(x,3.42,-44.635),.159,white,12)
 for dx in (-.091,0,.091):
  bar('Projecteur · grille de lentille',(x+dx,3.31,-44.666),(x+dx,3.54,-44.59),.012,gal,6)
before_apron_dressing=set(S.objects)
# Fond de la desserte vu depuis le hangar. Toutes les constructions hautes
# sont derrière le mur infranchissable à z=-45,4 : aucune voie ni nouvelle zone.
office=mat('Béton gris · immeuble technique',(.105,.118,.121),.89)
window_cold=mat('Fenêtre · réflexion diffuse de Vesper',(.23,.36,.48),.43,.28,.26)
shadowglass=mat('Fenêtre · verre bleu éteint',(.043,.079,.117),.40,.27,.11)
for x,z,w,h in [(-6.3,-50.5,8.0,12.4),(1.2,-49.3,7.3,15.2),(8.3,-47.6,6.4,9.3)]:
 f=z+1.50
 box('Desserte · façade de fond',x,h*.5,z,w,h,3,office,.081)
 box('Desserte · corniche à couvertine',x,h+.07,z,w+.16,.20,3.10,iron,.037)
 for side in (-1,1):
  u=x+side*(w*.5-.16)
  box('Desserte · montant de structure',u,h*.5,f+.055,.27,h,.19,iron)
 for row,yy in enumerate([i*2.35 for i in range(2,7) if i*2.35<h-.7]):
  box('Desserte · rive de plancher',x,yy-.80,f+.074,w-.15,.19,.179,gal)
  for col in (-1,0,1):
   u=x+col*w*.27
   box('Desserte · tableau de fenêtre',u,yy,f+.023,w*.214,.94,.055,iron)
   box('Desserte · vitrage dans son tableau',u,yy,f+.055,w*.180,.754,.033,
       window_cold if (row+col+int(x))%6 in (0,1) else shadowglass)
   box('Desserte · appui incliné',u,yy-.43,f+.08,w*.225,.071,.179,gal)
   box('Desserte · montant intermédiaire',u,yy,f+.076,.044,.76,.035,iron)
for x in (-5.9,-2.14,1.56,5.25,8.89):
 box('Desserte · pile du mur de retenue',x,1.83,-45.14,.36,3.66,.35,cement,.031)
 box('Desserte · chaperon de la pile',x,3.67,-45.13,.53,.17,.49,gal,.026)
box('Desserte · larmier du mur',1.45,3.59,-45.15,15.0,.142,.402,iron,.025)
# Équipements réels de la desserte : boîtier de ventilation, fixations et
# coffres sans saillie dans l’axe de passage ; l’applique réutilise la lumière du jeu.
for x in (-3.95,6.96):
 box('Desserte · évent de sous-face',x,2.52,-45.105,1.16,.65,.16,iron,.033)
 for j in range(5):box('Desserte · lamelle inclinée',x,2.30+j*.107,-45.011,1.03,.045,.086,gal,.01)
box('Desserte · rail d’éclairage du mur',1.2,3.25,-44.78,1.48,.142,.334,iron,.031)
for x in (.60,1.80):
 box('Desserte · luminaire sous capot',x,3.15,-44.63,.43,.12,.348,iron,.028)
 box('Desserte · diffuseur déporté',x,3.069,-44.61,.34,.047,.29,white,.01)

# World UVs and batches: compact deterministic equal-material buckets.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get();buckets={}
for o in sorted(list(S.objects),key=lambda p:p.name):
 e=o.evaluated_get(deps);m=bpy.data.meshes.new_from_object(e)
 if not m.polygons or not m.materials:continue
 m.transform(o.matrix_world);m.calc_loop_triangles()
 material=m.materials[0];chunk=('Station' if o in station_objects else 'Hangar03' if o in before_apron_dressing else 'Desserte03',material)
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
bpy.ops.export_scene.gltf(filepath=str(out/'aegis07-initial.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'aegis07-initial.blend'),compress=True)
