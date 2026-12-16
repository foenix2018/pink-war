"""Terrasse du relais A3, décor Blender autonome, dimensions en mètres."""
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
zone='Terrasse08'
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
# Walk plane is y=0.018 up to x=86.4, rises linearly to 4.8 by x=106.4.
# Keep these dimensions in sync with terraceHeight() and the route ray tests.
neutral=mat('Patine du béton fracassé · béton humide de terrasse',(.215,.217,.227),.54)
wall=mat('Patine du béton fracassé · parapet de terrasse',(.198,.211,.228),.88)
iron=mat('Patine du béton fracassé · poutre grise',(.107,.111,.122),.79,.33)
torn=mat('Tissu effiloché · toile de relais prune',(.20,.042,.093),.98)
torn2=mat('Tissu effiloché · rapiéçage textile',(.095,.035,.057),.97)
oxide=mat('Métal nu rouille · fer et lisse',(.188,.124,.088),.84,.22)
wood=mat('Bois · emballage humide',(.21,.158,.118),.88)
moss=[mat('Mousse d’acrotère '+str(i),c,.95) for i,c in enumerate([(.095,.101,.054),(.107,.117,.072),(.067,.093,.052)])]
cold=mat('Verre de poste · blanc',(.68,.77,.91),.49,0,2.4)
glass=mat('Vitrage de console · bleu sombre',(.054,.092,.119),.48,.21,.27)
bare=mat('Papier jauni · journal de trafic',(.53,.48,.36),.88)
def hx(x):return .018+min(1,max(0,(x-86.4)/20))*4.782
# Sloped actual deck and supporting underside. The lateral width does not grow until the landing.
z0=-93.64;z1=-91.07
for a,b in [(84.8,86.4),(86.4,91.4),(91.4,96.4),(96.4,101.4),(101.4,106.4),(106.4,107.32)]:
 pts=[v(x,hx(x)+dy,z) for dy in [-.355,0] for x,z in [(a,z0),(b,z0),(b,z1),(a,z1)]]
 obj('Rampe · dalle monolithique inclinée et sans marche',pts,[(0,1,2,3),(7,6,5,4),(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3)],neutral)
 for z in [z0+.09,z1-.09]:
  ac('Rampe · profil d’arrêt de roue',(a,hx(a)+.11,z),(b,hx(b)+.11,z),.17,.23,iron)
  for dy in [.48,1.10]:
   rail('Rampe · lisse continue',( (a,hx(a)+dy,z),(b,hx(b)+dy,z)),.049,oxide,8)
  for k in range(3):
   x=a+(b-a)*k/3
   box('Rampe · platine boulonnée',x,hx(x)+.10,z,.20,.076,.23,iron,.014)
   bar('Rampe · montant de garde-corps',(x,hx(x)+.13,z),(x,hx(x)+1.10,z),.037,steel)
for x in [89.72,94.82,99.91,104.98]:
 y=hx(x)-.27
 box('Rampe · pile adossée sur le remblai',x,y*.5,-92.35,.67,y,.90,wall,.034)
 box('Rampe · chapiteau et appui',x,y-.11,-92.35,.89,.24,1.87,iron,.026)
# Expansion straps and protective rub rails run outside the clear ramp width.
for z in (z0+.09,z1-.09):
 for start,end in [(86.55,93.0),(93.06,99.53),(99.59,106.25)]:
  ac('Rampe · glissière de protection',(start,hx(start)+.69,z),(end,hx(end)+.69,z),.075,.145,steel)
  for x in (start+.20,end-.20):
   bar('Glissière · boulon de liaison',(x,hx(x)+.69,z-.054),(x,hx(x)+.69,z+.054),.035,iron,6)
# Landing slab, a service cabin to the left, exposed skyline to the right.
box('Terrasse · dalle bordée et jointée',116.13,4.59,-92.27,19.51,.42,12.76,neutral,.029)
for z in [-98.62,-86.01]:
 box('Terrasse · longrine sous nez de dalle',115.77,4.16,z,19.81,.59,.56,wall,.044)
for x in [107.2,110.8,114.4,118.0,121.6,125.0]:
 for z in [-98.53,-86.08]:
  box('Terrasse · contrefort ancré à la falaise',x,2.01,z,.56,4.26,.79,wall,.062)
 for z in [-91.25,-89.35,-87.5]:
  box('Terrasse · joint mastiqué',x,4.801,z,.018,.009,1.71,iron,.002)
for z in [-98.42,-86.11]:
 for h in [5.26,5.91]:
  for a,b in ([(106.58,116.99),(120.11,125.83)] if z>-90 else [(106.58,125.83)]):
   bar('Garde-corps · lisse de profil arrondi',(a,h,z),(b,h,z),.050,oxide,10)
 for j in range(11):
  x=106.82+j*1.86
  if z>-90 and 116.99<x<120.11:continue
  box('Garde-corps · embase à chevilles',x,4.844,z,.20,.086,.25,iron,.018)
  bar('Garde-corps · montant chanfreiné',(x,4.88,z),(x,5.91,z),.046,steel)
  for k in [-.069,.069]:
   bar('Garde-corps · écrou',(x+k,4.878,z),(x+k,4.902,z),.015,oxide,6)
for x in [125.63]:
 for h in [5.26,5.91]:
  bar('Garde-corps de bout',(x,h,-98.51),(x,h,-86.13),.052,steel)
 for z in [-98.45,-96.11,-93.79,-91.46,-89.14,-86.52]:
  bar('Garde-corps de bout · potelet',(x,4.87,z),(x,5.92,z),.045,steel)
zone='Sas09'
for y in [4.96,5.47,5.98,6.49,7.00]:
 box('Bandeau de la grille de descente',118.55,y,-86.072,2.88,.078,.147,iron,.012)
for x in [117.14,119.96]:
 box('Cadre de la grille de descente',x,6.01,-86.072,.107,2.48,.21,steel,.016)
for j in range(13):
 bar('Barreau d’arrêt de la grille',(117.20+j*.225,4.87,-86.07),(117.20+j*.225,7.10,-86.07),.022,oxide,6)
zone='Terrasse08'
# Cabin front: authentic clearance, only the front and back lintels span the door.
for x,w in [(111.88,4.39),(118.97,4.28)]:
 box('Cabine A3 · béton de façade',x,6.35,-95.31,w,3.10,.34,wall,.037)
box('Cabine A3 · linteau de porte',115.60,7.66,-95.35,3.17,.48,.47,wall,.037)
box('Cabine A3 · toit en débord très court',115.3,8.05,-97.40,11.44,.45,4.80,wall,.061)
box('Cabine A3 · chéneau frontal',115.3,7.92,-94.89,11.49,.16,.14,iron,.026)
for x in [109.73,120.93]:
 box('Cabine A3 · mur de retour',x,6.37,-97.46,.29,3.14,4.23,wall,.022)
 box('Cabine A3 · joint caoutchouc de l’acrotère',x,7.74,-97.45,.36,.076,4.23,iron,.01)
box('Cabine A3 · mur de fond',115.3,6.36,-99.49,11.35,3.12,.326,wall,.028)
box('Cabine A3 · sol technique',115.32,4.654,-97.47,11.50,.292,4.40,neutral,.02)
for x in [114.20,117.02]:
 box('Porte A3 · dormant et joint',x,6.14,-95.10,.124,2.66,.25,iron,.019)
 for y in [4.96,6.72,7.31]:
  bar('Porte A3 · fixation du dormant',(x,y,-94.97),(x,y,-94.934),.023,oxide,7)
box('Porte A3 · rail de tête',115.61,7.38,-95.12,2.9,.14,.23,iron,.023)
# Diegetic A3 identity, flush paint and secured fixtures above the entry.
letter=mat('Ivoire du marquage A3',(.41,.38,.35),.96)
t=bpy.data.curves.new('Lettrage A3 peint','FONT');t.body='A3';t.size=1.32;t.align_x='CENTER';t.materials.append(letter)
o=bpy.data.objects.new(zone+'|Lettrage A3 peint',t);S.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0);o.location=v(111.9,5.96,-95.13)
for x in [110.89,111.38,111.87,112.36,112.85]:
 p=[v(x,5.52,-95.13),v(x+.245,5.52,-95.13),v(x+.423,5.80,-95.13),v(x+.187,5.8,-95.13)]
 obj('Trace de l’ancien repère peint',p,[(0,1,2,3),(3,2,1,0)],letter)
for x,z,m in [(110.5,-95.07,pink),(115.57,-95.06,pink),(116.05,-97.88,cold)]:
 box('Luminaire de cabinet · grille et coque',x,7.43,z,.65,.153,.236,iron,.027)
 box('Luminaire de cabinet · vitre',x,7.33,z,.56,.056,.177,m,.012)
 for i in [-1,0,1]:box('Luminaire de cabinet · lame anti-choc',x+i*.167,7.308,z,.024,.016,.211,steel,.003)
# Transmission terminal inside the real cabin. Do not place a hall switch outside.
x,z=115.72,-98.01
box('Table de transmission · dessous renforcé',x,5.74,z,2.15,.122,.87,iron,.036)
for dx in [-.90,.90]:
 for dz in [-.302,.302]:
  bar('Table de transmission · pied tubulaire',(x+dx,4.81,z+dz),(x+dx,5.74,z+dz),.050,steel)
 box('Table · plaque latérale ajourée',x+dx,5.21,z,.065,.51,.51,wall,.019)
box('Tiroir · verrou et guides',x+.49,5.57,z+.29,.61,.163,.53,dark,.028)
for j in range(4):
 box('Transmission · carnet annoté',x+.42+j*.16,5.815+j*.005,z+.08,.28,.013,.21,bare,.006)
radio_enamel=mat('A3 · émail graphite',(.075,.106,.114),.50,.19)
radio_alloy=mat('A3 · aluminium satiné',(.34,.37,.38),.33,.79)
radio_screen=mat('A3 · écran verre fumé',(.018,.056,.063),.24,.15,.25)
radio_cyan=mat('A3 · électroluminescence froide',(.22,.68,.76),.44,0,1.08)
cx=x-.61
box('A3 · châssis radio en deux flasques',cx,5.992,z,.686,.340,.464,radio_enamel,.030)
box('A3 · face d’instrument usinée',cx,5.989,z+.234,.638,.302,.028,radio_alloy,.012)
box('A3 · joint de l’optique',cx,6.042,z+.251,.488,.134,.010,black,.007)
box('A3 · optique fumée',cx,6.044,z+.258,.462,.113,.008,radio_screen,.006)
for u,h in enumerate([.010,.018,.022,.015,.029,.041,.066,.029,.019,.016,.023,.011,.029,.018,.011,.024]):
 box('A3 · tracé de la porteuse',cx-.190+u*.0255,6.013+h/2,z+.263,.011,h,.002,radio_cyan if u in range(3,10) else glass)
for i in range(7):
 box('A3 · ouïe profonde du dissipateur',cx-.24+i*.08,6.167,z-.019,.038,.009,.239,black,.004)
 box('A3 · lèvre de refroidissement',cx-.24+i*.08,6.169,z-.143,.039,.017,.021,radio_alloy,.004)
for a in (-1,1):
 for y in (5.874,6.103):
  bar('A3 · tête de vis hexagonale',(cx+a*.279,y,z+.249),(cx+a*.279,y,z+.254),.013,black,6)
 for zz in [-.146,.146]:
  box('A3 · patin antichoc',cx+a*.276,5.825,z+zz,.12,.028,.075,black,.010)
for a in (.119,.209):
 bar('A3 · embase d’encodeur',(cx+a,5.924,z+.25),(cx+a,5.924,z+.266),.038,black,12)
 bar('A3 · molette en alliage',(cx+a,5.924,z+.266),(cx+a,5.924,z+.291),.029,radio_alloy,14)
 box('A3 · trait de position',cx+a,5.939,z+.294,.004,.014,.003,black)
for i in range(5):
 box('A3 · touche en retrait',cx-.235+i*.051,5.925,z+.258,.032,.024,.014,radio_enamel,.004)
box('A3 · repère de voie',cx-.221,6.103,z+.264,.065,.012,.003,radio_cyan,.002)
rail('Radio · conduite branchée sur l’antenne',[(x-.92,5.99,z-.23),(x-1.11,5.76,z-.24),(x-1.33,5.2,z-.66),(x-1.54,4.90,z-.85)],.031,black)
# Dispatch headphones hang on a folded hook at the side of the set.
cx,cy,cz=116.30,6.19,-98.27
bar('Support casque · patère',(cx,5.81,cz),(cx,6.36,cz),.023,steel)
bar('Support casque · retour',(cx,6.36,cz),(cx,6.36,cz+.12),.026,steel)
rail('Arceau de casque',[(cx+.183*math.cos(k*math.pi/12),cy+.19*math.sin(k*math.pi/12),cz+.08) for k in range(13)],.024,black)
for side in (-1,1):
 xx=cx+side*.182
 bar('Écouteur · coque',(xx-side*.045,cy-.037,cz+.08),(xx+side*.032,cy-.037,cz+.08),.092,iron,14)
 bar('Écouteur · coussinet',(xx-side*.065,cy-.037,cz+.08),(xx-side*.044,cy-.037,cz+.08),.088,black,14)
rail('Cordon du casque',[(cx-.182,cy-.11,cz+.08),(cx-.20,5.84,cz+.20),(115.77,5.816,-98.18),(115.42,5.91,-98.02)],.011,black)
# Cabinet instruments and wiring remain on the wall, clear of the doorway.
for x in [110.53,111.25,119.27,120.1]:
 box('Boîtier répartiteur · capot replié',x,5.79,-95.11,.57,.79,.24,iron,.036)
 box('Boîtier répartiteur · panneau rainuré',x,5.79,-94.982,.52,.72,.045,wall,.018)
 for y in [5.48,6.05]:
  box('Boîtier répartiteur · charnière et attache',x-.253,y,-94.944,.074,.075,.062,steel,.013)
 rail('Câble conduit le long de la façade',[(x,5.37,-94.96),(x,4.87,-94.96),(x-.39,4.86,-94.48),(x-1.08,4.84,-94.42)],.051,black)
# Radio pylon with real bracing, ring service platform and parabolic dish.
px,pz=121.55,-95.25
prism('Antenne A3 · pied en béton',px,4.8,pz,.80,.77,.24,wall,8,.95)
for dx in [-.49,.49]:
 for dz in [-.43,.43]:
  bar('Antenne A3 · poteau porteur',(px+dx,5.04,pz+dz),(px+dx*.61,15.25,pz+dz*.61),.065,iron,9)
for i in range(7):
 a=5.28+i*1.40;b=a+1.32;s=1-i*.060
 for k in [-1,1]:
  rail('Antenne A3 · croix de contreventement',[(px-.47*s,a,pz+k*.42*s),(px+.47*s,b,pz+k*.42*s)],.040,oxide)
  rail('Antenne A3 · croix de contreventement',[(px+.47*s,a,pz+k*.42*s),(px-.47*s,b,pz+k*.42*s)],.040,iron)
  rail('Antenne A3 · liaison côté',[(px+k*.49*s,a,pz-.42*s),(px+k*.49*s,b,pz+.42*s)],.039,oxide)
box('Antenne A3 · plancher de maintenance',px,10.43,pz,2.26,.127,1.92,iron,.025)
for x in [px-1.06,px+1.06]:
 for z in [pz-.91,pz+.91]:
  bar('Antenne A3 · montant de plateforme',(x,10.49,z),(x,11.36,z),.033,steel)
for y in [10.81,11.36]:
 rail('Antenne A3 · garde-corps de plateforme',[(px-1.06,y,pz-.91),(px+1.06,y,pz-.91),(px+1.06,y,pz+.91),(px-1.06,y,pz+.91),(px-1.06,y,pz-.91)],.040,steel)
for x,z in [(px-.49,pz-.57),(px+.49,pz+.57)]:
 box('Antenne A3 · panneau directionnel replié',x,13.39,z,.27,2.21,.19,wall,.035)
 for y in [12.73,14.07]:bar('Antenne A3 · bras d’ancrage',(x,y,z),(px,y,pz),.047,steel)
bar('Antenne A3 · feu de balisage couvert',(px,15.20,pz),(px,15.46,pz),.079,pink,10)
# Dish aperture faces the city to the south; a toroidal rolled rim has visible thickness.
dx,dy,dz=120.78,10.82,-94.28
pts=[]
for r in [.04,.27,.54,.73,.77]:
 for i in range(20):
  a=i*math.tau/20;pts.append(v(dx+r*math.cos(a),dy+r*math.sin(a),dz+.32*(r/.77)**2+.13*r*math.cos(a)))
faces=[]
for j in range(4):
 for k in range(20):
  op=(k+1)%20;f=(j*20+k,j*20+op,(j+1)*20+op,(j+1)*20+k);faces.extend([f,tuple(reversed(f))])
obj('Parabole · réflecteur réellement creusé',pts,faces,steel)
rail('Parabole · jante roulée',[(dx+.77*math.cos(i*math.tau/20),dy+.77*math.sin(i*math.tau/20),dz+.32+.10*math.cos(i*math.tau/20)) for i in range(21)],.024,iron)
bar('Parabole · tirant arrière',(dx,dy,dz),(px,dy-.22,pz),.062,iron)
for i in [-1,1]:bar('Parabole · bras de tête',(dx+i*.51,dy-.43,dz+.21),(dx,dy,dz+.63),.025,oxide,7)
bar('Parabole · tête de réception',(dx,dy,dz+.58),(dx,dy,dz+.71),.072,iron,10)
# Cabin canopy: frayed textile has a sag and a torn edge, supported by two physical pipes.
for x in [109.84,113.68]:
 bar('Toile de protection · potelet porteur',(x,4.82,-92.96),(x,8.34,-92.96),.047,steel)
 rail('Toile de protection · corde d’ancrage',[(x,8.29,-92.96),(x+.07,8.03,-94.18),(x+.10,8.20,-95.02)],.018,oxide)
nx,nz=24,12
pts=[v(109.60+4.37*i/(nx-1),8.36-.38*math.sin(j*math.pi/(nz-1))+.12*math.sin(i*.89+j*.43),-95.01+2.35*j/(nz-1)+.15*math.sin(i*.70)) for j in range(nz) for i in range(nx)]
for m in [torn,torn2]:
 f=[]
 for j in range(nz-1):
  for i in range(nx-1):
   if j>=9 and (i+2*j)%7 in [1,2]:continue
   if ((2*i+j)%11<2)!=(m==torn2):continue
   k=j*nx+i;face=(k,k+1,k+nx+1,k+nx);f.extend([face,tuple(reversed(face))])
 obj('Toile tendue de cabine, bords déchirés',pts,f,m)
# Cases and cable runs by the wall, away from the visitor lane.
for x,z,w in [(109.34,-94.10,.75),(110.26,-94.34,.83),(112.51,-94.59,.67),(123.01,-95.6,.81),(123.98,-96.38,.67)]:
 box('Coffre de relais · coffre chanfreiné',x,5.094,z,w,.568,.51,iron,.044)
 box('Coffre de relais · couvercle à joint',x,5.406,z,w*1.04,.10,.55,wall,.020)
 for s in [-1,1]:
  box('Coffre de relais · raidisseur embouti',x+s*w*.31,5.13,z+.274,.069,.48,.032,steel,.009)
  box('Coffre de relais · verrou rabattable',x+s*w*.28,5.344,z+.30,.12,.077,.049,oxide,.011)
for x in [109.62,114.42,118.13,123.65]:
 for z in [-86.22]:
  box('Balisage périmétrique · tête à vis',x,5.99,z,.174,.159,.178,iron,.028)
  bar('Balisage périmétrique · verre magenta',(x,5.913,z),(x,6.02,z),.064,pink,9)
for i in range(22):
 x=107.25+i*.82
 for z in [-98.40,-86.28]:
  if random.random()<.30:continue
  prism('Végétation au joint de l’acrotère',x,4.802,z,.123+random.random()*.23,.08,.063,moss[i%3],6,.4)
# Real metal trench covers and repair plates in the foreground, not generic clutter.
for x,z,n in [(109.39,-91.66,6),(117.75,-88.47,7),(122.31,-89.77,7)]:
 box('Terrasse · cadre de caniveau et joint',x,4.818,z,1.15,.038,.483,iron,.016)
 for j in range(n):
  box('Terrasse · lame du caniveau',x-.47+j*(.94/(n-1)),4.840,z,.062,.021,.41,steel,.007)
for x,z in [(108.87,-96.21),(116.45,-87.29),(122.63,-88.90)]:
 pts=[v(x-.24,4.805,z-.12),v(x+.23,4.819,z-.19),v(x+.27,4.816,z+.18),v(x-.19,4.803,z+.23)]
 obj('Patch de réparation irrégulier sur dalle',pts,[(3,2,1,0),(0,1,2,3)],wall)
# Seal breaks, conduit fasteners and real tray lids break the wall scale.
for x in [110.56,111.26,119.33,120.04]:
 for y in [4.966,5.284,5.607]:
  box('Cabine · collier de conduite inox',x,y,-94.962,.121,.054,.096,oxide,.009)
for i in range(25):
 x=109.93+random.random()*3.92;y=4.83+random.random()*.68
 prism('Fragments de mousse au pied du béton',x,y,-95.125,.079+random.random()*.08,.025,.038,moss[i%3],6,.6)
for x,z,n in [(111.73,-98.70,3),(118.97,-98.73,2)]:
 for j in range(n):
  X=x+.47*j
  box('Cabine · casier de contrôle autonome',X,5.62,z,.41,1.56,.52,iron,.033)
  box('Cabine · afficheur intégré',X,6.18,z+.272,.30,.24,.036,glass,.018)
  for y in [5.26,5.42,5.58]:
   box('Cabine · ouïe de ventilation',X,y,z+.272,.294,.041,.018,steel,.006)
  bar('Cabine · câble de casier vers le sol',(X+.11,4.92,z+.21),(X+.07,5.58,z+.29),.021,black,7)
# Deep city in layers on the far side of the exposed south balustrade.
zone='Horizon08'
sil=[mat('Aube · silhouette de Vesper '+str(i),c,.95) for i,c in enumerate([(.089,.092,.119),(.111,.104,.128),(.085,.108,.128),(.14,.125,.148)])]
for i in range(34):
 x=98+(i%11)*5.92;z=-69.7+(i//11)*19.31+random.random()*4.8
 y=[-15,-20,-25,-29][i//11];h=[6.5,9.4,16.3,19.5][i//11]+random.random()*[5.2,7.7,15.3,17.1][i//11];w=2.2+random.random()*3.9
 box('Vesper sous la terrasse · étages en retraits',x,y+h*.45,z,w,h*.90,4.13,sil[i%4],.11)
 box('Vesper sous la terrasse · couronne architecturée',x-.32,y+h*.96,z,w*.67,h*.15,3.26,sil[i%4],.064)
 for j in [-1,1]:
  box('Vesper sous la terrasse · pilastre visible',x+j*w*.31,y+h*.41,z-2.09,.16,h*.81,.38,sil[(i+1)%4],.017)
for i in range(8):
 x=116+i*6.2;z=-58.6-.61*i;y=-5.4+.22*i
 box('Infrastructure de fond · tablier continu',x,y,z,6.46,.36,2.4,sil[0],.035)
 box('Infrastructure de fond · pile sur socle encaissé',x,y-5.8,z,.74,11.0,.82,sil[2],.062)
for z,y in [(-72,-15.08),(-57,-20.08),(-39,-25.08),(-19,-29.08)]:
 box('Plan continu de vallée, sous les silhouettes',131,y,z,109,.42,19.05,sil[2])
for i in range(7):
 x=137.1+i*3.86;z=-74.3+i*8.6
 h=16.1+i*.7
 box('Vesper lointain · tour étagée à la crête',x,-17.61+h*.47,z,2.7,h*.94,3.8,sil[i%4],.13)
 box('Vesper lointain · couronne aérienne en retrait',x-.28,-17.61+h*.98,z,1.9,h*.16,3.0,sil[i%4],.071)

# Extra silhouettes face the actual walking direction beyond the railing, not a flat screen.
for j in range(3):
 x=134+j*15.3
 for i in range(9):
  z=-107.5+i*6.37+random.random()*2.2;y=-12.3-j*3.1
  h=4.6+random.random()*8.8+(j*1.05);w=2.8+random.random()*2.75
  if (i+j)%3==0:
   prism('Vesper · crête d’atelier ruinée',x,y,z,1.82,w*.53,h,sil[(i+j)%4],6,.82)
   box('Vesper · volume bas du noyau',x+.94,y+h*.32,z,2.38,h*.64,w+1.24,sil[(i+j+1)%4],.08)
  else:
   box('Vesper · corps civil lointain',x,y+h*.41,z,w,h*.82,3.98,sil[(i+j)%4],.07)
   for k in range(2):
    box('Vesper · shed ou édicule décalé',x+k*.6-.43,y+h*(.86+k*.07),z+.56*(k-.5),w*.63-k*.42,h*.17,2.31-k*.49,sil[(i+j)%4],.041)
  if (j*9+i)%7==0:
   bar('Vesper · ancienne antenne de crête',(x,y+h,z),(x+.23,y+h+2.6,z-.16),.051,sil[0],6)
for i in range(6):
 x=134.9+i*5.79;y=-8.2+i*.45;z=-76.65-i*.47
 box('Vesper · traversée de vallée en béton',x,y,z,6.08,.46,2.78,sil[0],.035)
 box('Vesper · pile évasée de traversée',x,y-3.68,z,.82,7.36,1.18,sil[1],.084)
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
bpy.ops.export_scene.gltf(filepath=str(out/'terrasse-a3.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'terrasse-a3.blend'),compress=True)
