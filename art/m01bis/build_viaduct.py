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
zone='Viaduc07'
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
box('Raccord routier au portail, sans ressaut',54.1,-.114,-87.32,3.02,.246,3.43,road,.018)
box('Carrefour · chaussée continue et raccordée',70.25,-.174,-86.05,31.25,.366,24.5,road)
for x,z,n in [(55.72,-96.62,13),(55.72,-76.05,13)]:
 for i in range(n):
  xx=x+i*2.35
  box('Trottoir · granit à joints décalés',xx,.045,z,2.32,.093,1.51,concrete,.021)
  box('Trottoir · bordure de sécurité',xx,.06,z+(1 if z<-80 else -1)*.73,2.35,.116,.159,cement,.013)
for x in [57.35,58.17,58.99,59.81,60.63,61.45]:
 box('Bandes du passage piéton interrompu',x,.011,-86.21,.38,.007,4.35,ivory,.012)
for x,z in [(57.35,-89.84),(60.92,-92.63),(78.35,-76.91),(73.31,-94.44),(82.9,-80.19)]:
 box('Avaloir · cadre chanfreiné',x,.024,z,.63,.043,.34,dark,.014)
 for i in range(8):box('Avaloir · lame de fonte',x-.25+i*.072,.049,z,.035,.019,.28,steel,.006)
# Two separate decks on sculpted flared piles, bearing pads and staggered concrete joinery.
for j,pts in enumerate([
 [(37.5,8.05,-101.4),(53.5,8.48,-96.7),(60.3,8.65,-94.8),(68.5,8.86,-93.32),(76.7,9.24,-91.76),(85.86,9.67,-97.39),(101.3,10.05,-104.05),(117,10.58,-111.1)],
 [(45.2,5.94,-71.7),(58.4,6.42,-75.1),(67.8,6.73,-76.83),(76.7,7.12,-79.01),(86.5,7.53,-80.72),(99.3,7.84,-78.18),(116.4,7.92,-75.83)]
]):
 for i,(a,b) in enumerate(zip(pts,pts[1:])):
  ac('Tablier · dalle précontrainte',a,b,3.85,.66,neutral)
  for sign in [-1,1]:
   A=(a[0],a[1]-.57,a[2]+sign*1.27);B=(b[0],b[1]-.57,b[2]+sign*1.27)
   ac('Tablier · poutre longitudinale',A,B,.49,.79,joint)
   C=(a[0],a[1]+.88,a[2]+sign*1.98);D=(b[0],b[1]+.88,b[2]+sign*1.98)
   rail('Tablier · main courante en acier oxydé',[C,D],.046,steel)
   for k in range(6):
    t=k/6;x,y,z=[u+(v-u)*t for u,v in zip(C,D)]
    bar('Tablier · montant ancré',(x,y-.55,z),(x,y,z),.032,steel)
  # Local cable saddles and red sheaths hang underneath the bridge, not in the traversal.
  for u in [-.16,0,.16]:
   q=[(a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6-1.11-.18*math.sin(math.pi*k/6),a[2]+(b[2]-a[2])*k/6+1.36+u) for k in range(7)]
   rail('Gaine de réseau avec flèche et raccords',q,.039,pinkoff if u==0 else black)
 for i,(x,y,z) in enumerate(pts[1:-1]):
  # Thin pour-line stains and hanging caution bands break up the large concrete forms.
  for h in [1.01,2.38,4.27]:
   box('Pile · reprise de bétonnage et joint',x,h,z+.665,1.34,.026,.027,joint,.003)
  if i%2==1:
   pts2=[v(x+(k-4)*.109,2.24+h*.28-.024*math.cos(k*1.14+h),z+.762+.024*math.sin(k*1.4+h*.6)) for h in range(10) for k in range(9)]
   faces=[]
   for h in range(9):
    for k in range(8):
     if h==0 and (k==3 or k==7):continue
     a=h*9+k;f=(a,a+1,a+10,a+9);faces.extend([f,tuple(reversed(f))])
   obj('Repère textile d’un tablier, toile effrangée',pts2,faces,pinkoff)
  
  prism('Pile · fondation visible et chanfreinée',x,.01,z,1.38,1.0,.37,joint,8,.95)
  prism('Pile · fût de béton',x,.38,z,.96,.78,y-2.02,neutral,8,.87)
  prism('Pile · console évasée',x,y-1.64,z,.83,.68,.88,joint,8,1.65)
  box('Pile · appui caoutchouc et platine',x,y-.63,z,1.97,.115,1.38,black,.012)
  for s in [-1,1]:
   box('Coffret fixé sur pile',x+s*.79,1.51,z+.49,.18,.51,.34,dark,.031)
   rail('Gaine remontant vers le tablier',[(x+s*.78,1.29,z+.52),(x+s*.78,4.21,z+.52),(x+s*.38,y-1.26,z+.52)],.052,pinkoff)
# Out-of-collision architectural centrepiece, with distinct cooling facets and bolted framing.
tx,tz=74.4,-86.12
prism('Relais optique · embase minérale',tx,.016,tz,3.78,3.37,.35,joint,10,.94)
prism('Relais optique · soubassement lourd',tx,.36,tz,3.19,2.89,2.48,neutral,10,.80)
prism('Relais optique · corps conique blindé',tx,2.84,tz,2.51,2.20,7.83,steelcore,10,.39)
prism('Relais optique · tête à facettes',tx,10.67,tz,1.04,.92,1.45,dark,10,.80)
for k in range(10):
 a=(k+.5)*math.tau/10;c=math.cos(a);s=math.sin(a)
 ac('Tour · raidisseur et sabot', (tx+c*2.77,.42,tz+s*2.42),(tx+c*2.44,.42,tz+s*2.26),.37,.45,steel)
 rail('Tour · nervure inclinée',[(tx+c*2.86,1.19,tz+s*2.58),(tx+c*2.15,3.69,tz+s*1.85),(tx+c*1.21,8.82,tz+s*.99),(tx+c*.99,10.97,tz+s*.84)],.128,steel,8)
 if k%2==0:
  rail('Tour · conduite de puissance magenta',[(tx+c*2.45,3.21,tz+s*2.17),(tx+c*1.53,8.80,tz+s*1.34),(tx+c*1.16,10.7,tz+s*1.04)],.068,pink,8)
 for y in [2.4,3.42,4.65]:
  r=2.61-y*.127
  bar('Tour · patte d’attache du conduit',(tx+c*r,y,tz+s*r*.88),(tx+c*r,y+.123,tz+s*r*.88),.14,dark,8)
 # Inner plates around the luminous core leave cooling gaps instead of covering the stack.
 if k%2==0:
  ac('Tour · carter ajouré sur saillie',(tx+c*2.37,2.58,tz+s*2.06),(tx+c*1.76,5.58,tz+s*1.53),.31,.10,dark)
  for yy in [1.22,1.48,1.74,2.0]:
   r=2.94-yy*.23;cx=tx+c*r;cz=tz+s*r*.89
   bar('Tour · volet de ventilation',(cx-s*.29,yy,cz+c*.29),(cx+s*.29,yy,cz-c*.29),.032,black)
# Louvered heat-exchanger cassettes follow the battered plinth, between structural ribs.
for side in range(10):
 angle=(side+.5)*math.tau/10
 cx,sz=math.cos(angle),math.sin(angle)
 def radiator(d,y,across):
  return (tx+cx*d-sz*across,y,tz+sz*d*.90+cx*across)
 for t in (-.46,.46):bar('Cassette · montant',radiator(3.02,.91,t),radiator(2.81,2.03,t),.040,steel)
 for j in range(7):
  h=.92+j*.16
  d=3.02-.030*j
  ac('Échangeur · lame de déflexion',radiator(d,h,-.43),radiator(d,h,.43),.155,.037,dark)
for y,r,m,sz in [(9.19,1.44,steel,.055),(10.02,1.67,steel,.067),(10.70,2.16,dark,.106),(10.83,2.19,pink,.042),(11.55,2.16,steel,.056)]:
 pts=[(tx+r*math.cos(k*math.tau/22),y,tz+r*math.sin(k*math.tau/22))for k in range(23)]
 rail('Anneau de maintenance · segment de ceinture',pts,sz,m)
for i in range(0,22,2):
 a=i*math.tau/22;x=tx+2.16*math.cos(a);z=tz+2.16*math.sin(a)
 bar('Anneau · chandelle entre les lisses',(x,10.70,z),(x,11.55,z),.038,steel)
bar('Antenne du carrefour · âme lumineuse',(tx,10.1,tz),(tx,18.3,tz),.135,pink,12)
for i in range(3):
 a=i*math.tau/3;x=tx+1.73*math.cos(a);z=tz+1.73*math.sin(a)
 bar('Antenne secondaire arrimée à l’anneau',(x,10.73,z),(x,15.38+i*.29,z),.036,dark)
 for h in [12.9,13.43,14.4]:
  bar('Antenne secondaire · ailette',(x-.22,h,z),(x+.22,h,z),.028,steel)
# Service-area fence outside the lone reachable east route; two lisses and real diagonals.
for x0,x1,z in [(70.7,78.4,-89.9),(70.7,78.4,-82.33)]:
 for j in range(5):
  x=x0+(x1-x0)*j/4
  box('Grillage · poteau noyé dans semelle',x,.86,z,.095,1.72,.108,steel,.014)
  box('Grillage · semelle de pied',x,.073,z,.32,.14,.26,concrete,.016)
 for h in [.22,1.14,1.62]:
  bar('Grillage · lisse de grillage',(x0,h,z),(x1,h,z),.029,dark)
 for j in range(23):
  x=x0+.34*j
  for s in [-1,1]:
   end=min(x1,max(x0,x+s*.56))
   bar('Grillage · fil diagonal tendu',(x,.23,z+.014*s),(end,1.58,z+.014*s),.007,steel,5)
# Original accessories mounted to the existing footprints and mast anchors.
viaInox=mat('Viaduc · inox satiné',(.224,.286,.303),.34,.78)
viaPaint=mat('Viaduc · émail graphite',(.056,.085,.092),.54,.20)
viaOptic=mat('Viaduc · verre fumé technique',(.032,.077,.085),.23,.12)
for x,z,s in [(58.19,-89.61,1),(66.89,-93.38,-1),(78.54,-94.2,-1),(82.32,-78.61,1)]:
 prism('Pied scellé d’un lampadaire',x,.07,z,.29,.28,.21,concrete,8,.87)
 bar('Lampadaire · mât et croix d’ancrage',(x,.20,z),(x,4.87,z),.074,dark,10)
 for dx in [-.10,.10]:
  for dz in [-.10,.10]:
   bar('Lampadaire · boulon sur platine',(x+dx,.262,z+dz),(x+dx,.282,z+dz),.019,viaInox,6)
 box('Lampadaire · trappe de maintenance',x,.557,z+.073,.104,.315,.026,viaPaint,.011)
 for y in [.447,.671]:
  bar('Lampadaire · vis de trappe',(x,y,z+.089),(x,y,z+.096),.015,viaInox,7)
 rail('Lampadaire · potence tubulaire',[(x,4.84,z),(x,4.84,z+.63*s),(x,4.74,z+.95*s)],.057,steel)
 box('Lampadaire · coque supérieure',x,4.731,z+.93*s,.45,.112,.48,viaPaint,.027)
 box('Lampadaire · rebord moulé',x,4.665,z+.93*s,.465,.041,.488,viaInox,.010)
 box('Lampadaire · joint et optique',x,4.635,z+.96*s,.347,.025,.355,viaOptic,.008)
 for i in [-1,0,1]:
  box('Lampadaire · optique segmentée',x,4.618,z+(.96+i*.109)*s,.283,.018,.087,pink if s>0 else amber,.008)
for x,z in [(59.2,-90.43),(64.22,-91.99),(70.33,-86.1),(72.08,-88.65),(79.40,-88.33),(81.52,-80.5)]:
 box('Coffret · pied boulonné',x,.074,z,.418,.111,.361,viaInox,.012)
 box('Coffret · coque thermolaquée',x,.483,z,.421,.77,.420,viaPaint,.025)
 box('Coffret · couvre-joint supérieur',x,.866,z+.013,.437,.071,.456,viaInox,.014)
 box('Coffret · joint de capot',x,.478,z+.211,.367,.673,.013,black,.009)
 box('Coffret · panneau encastré',x,.477,z+.226,.334,.64,.027,viaPaint,.009)
 for y in [.31,.65]:
  bar('Coffret · canon de charnière',(x-.169,y-.037,z+.244),(x-.169,y+.037,z+.244),.018,viaInox,9)
 for y in [.31,.349,.388]:
  box('Coffret · fente de convection',x,y,z+.241,.214,.016,.009,black,.003)
 box('Coffret · joint de la balise',x,.612,z+.246,.239,.133,.026,viaInox,.005)
 box('Coffret · verre fumé encastré',x,.612,z+.262,.198,.095,.013,viaOptic,.006)
 for i in [-1,0,1]:
  box('Coffret · cellule lumineuse derrière le verre',x+i*.06,.612,z+.270,.039,.037,.005,pink,.004)
 bar('Coffret · serrure',(x+.106,.482,z+.243),(x+.106,.482,z+.258),.024,viaInox,10)
 for d in [-.07,.070]:
  bar('Coffret · presse-étoupe',(x+d,.108,z+.039),(x+d,.153,z+.039),.021,viaInox,8)
  rail('Coffret · alimentation attachée',[(x+d,.112,z+.039),(x+d,.070,z+.005),(x+d,.034,z-.113)],.013,black,7)
for x,z in [(61.25,-92.86),(61.98,-92.18),(60.0,-93.3),(80.37,-79.95),(82,-80.23),(84.1,-80.36)]:
 p=[(x-.85,.09),(x+.83,.09),(x+.56,.91),(x+.40,1.03),(x-.47,1.03),(x-.64,.63)]
 obj('Barrage · profils et plats d’un séparateur', [v(a,b,z+d) for d in [-.31,.31] for a,b in p],[(5,4,3,2,1,0),(6,7,8,9,10,11)]+[(j,(j+1)%6,(j+1)%6+6,j+6)for j in range(6)],concrete)
 for i in [-1,1]:
  xx=x+i*.31
  obj('Barrage · marquage signalétique écaillé',[v(xx-.105,.24,z+.32),v(xx+.07,.24,z+.32),v(xx+.25,.79,z+.32),v(xx+.075,.79,z+.32)],[(3,2,1,0),(0,1,2,3)],paint)
# Close-detail wiring lies along gutters and does not obstruct the walkable strip.
for i in range(4):
 rail('Faisceau noir et rouge déposé dans le caniveau',[(55+k*.79,.04+.066*math.sin(k*2),-95.51+i*.13+.24*math.sin(k*.47)) for k in range(22)],.028,pinkoff if i==1 else black)
for i in range(24):
 x=56.2+random.random()*27;z=-95.85+random.random()*19
 if -88.6<z<-84.3:continue
 r=.12+random.random()*.32
 prism('Éclat de béton de rive',x,.022,z,r,r*.49,r*.33,cement,5,.73)
# The viaduct frontage is a row of real buildings, not one repeat per window.
# Separate plan widths, storey rhythms and door frames identify each former use.
facade_materials=[
 mat('Brique sombre · ancienne messagerie',(.22,.131,.098),.88),
 mat('Béton gris · immeuble sur le carrefour',(.23,.222,.204),.91),
 mat('Brique sombre · atelier sombre',(.118,.108,.103),.92),
 mat('Béton gris · revêtement de la conciergerie',(.168,.185,.194),.9),
]
galv=mat('Acier thermolaqué · serrurerie des baies',(.110,.133,.137),.49,.46)
glasses=[mat('Vitrage fumé · carreau ancien '+str(i),c,r,.05) for i,(c,r) in enumerate([
 ((.085,.129,.15),.29),((.055,.084,.093),.44),((.114,.133,.12),.36)
])]
board=mat('Bois · contreplaqué ruiné',(.235,.171,.105),.91)
def frontage(x,z,w,h,face,kind):
 skin=facade_materials[kind]
 f=z+.81*face
 # Wall returns and landings enclose the 28 cm depth of the reveals.
 def P(n,u,y,proj,a,b,d,material,bevel=0):
  return box('Façade viaduc · '+n,x+u,y,f+proj*face,a,b,d,material,bevel if any(i in n for i in ('larmier','corniche','linteau','couvertine')) else 0)
 P('masse arrière dans la parcelle',0,h*.5,-1.01,w,h,.99,skin,.03)
 for s in (-1,1):
  P('chaîne d’angle et retour porteur',s*(w*.5-.16),h*.5,-.29,.31,h,.94,skin,.025)
 P('socle maçonné continu',0,.30,-.24,w,.60,.71,joint,.021)
 P('acrotère sur couvertine',0,h-.10,-.18,w+.08,.28,.94,skin,.023)
 P('rive de toiture en zinc',0,h+.062,-.14,w+.13,.045,1.03,galv,.011)
 # Some little warehouses are read horizontally, while housing has stacked openings.
 levels=([1.76,4.0,6.17] if kind in (0,3) else [1.71,4.32,7.02,9.46])
 for row,y in enumerate(i for i in levels if i+1.00<h):
  low=row==0
  if low:
   qty=[2,2,1,2][kind];opening=[1.93,1.05,2.38,1.26][kind]
   if qty==1:opening=min(w-1.10,opening)
   bh=[2.19,2.19,2.16,2.35][kind]
  else:
   qty=3 if kind==1 else 2
   opening=min((w-.9)/qty-.31,[1.72,1.08,1.37,1.31][kind])
   bh=[1.19,1.59,1.42,1.65][kind]
  left=-w*.5+.30;right=w*.5-.30;span=(right-left)/qty
  for j in range(qty+1):
   u=left+j*span
   ww=span-opening if j not in (0,qty) else (span-opening)*.5
   offset=ww*.5 if j==0 else -ww*.5 if j==qty else 0
   P('trumeau en pleine épaisseur',u+offset,y,-.29,ww+.014,bh,.65,skin,.013)
  for j in range(qty):
   u=left+(j+.5)*span
   for side in (-1,1):
    P('ébrasement biais de baie',u+side*(opening*.5-.061),y,-.18,.109,bh,.47,cement,.015)
   P('appui massif avec goutte d’eau',u,y-bh*.5-.049,-.027,opening+.10,.113,.43,cement,.015)
   P('linteau et joint creux',u,y+bh*.5+.073,-.055,opening+.11,.139,.41,skin,.019)
   if low and kind in (0,2):
    P('rideau d’atelier au fond du tableau',u,y,-.34,opening-.18,bh-.14,.063,dark,.012)
    for k in range(7):
     P('lame de rideau repliée',u,y-bh*.40+k*.133,-.301,opening-.23,.035,.041,galv)
    P('seuil ciment du quai',u,.61,-.025,opening+.17,.20,.53,joint,.014)
   elif low and j==0:
    P('vantail de service rentré',u,y-.16,-.33,opening-.20,bh-.42,.092,board if kind==1 else galv,.014)
    P('imposte du vestibule',u,y+bh*.39,-.32,opening-.24,.26,.033,glasses[0])
    P('poignée sur rosace',u+opening*.30,y-.26,-.266,.055,.17,.061,steel,.009)
   else:
    # Pane sits behind the projecting masonry; separate leaves catch different reflections.
    for q in (-1,1):
     P('vitrage double feuillure',u+q*(opening-.22)*.25,y,-.35,(opening-.22)*.50-.03,bh-.22,.028,glasses[(kind+j+row+(q==1))%3])
    P('meneau central de serrurerie',u,y,-.313,.060,bh-.18,.079,galv,.007)
    P('traverse horizontale de vitrage',u,y+bh*.22,-.308,opening-.20,.045,.080,galv)
    if (kind+j+row)%6==0:
     P('contreplaqué de condamnation derrière cadre',u-opening*.20,y-bh*.13,-.306,opening*.44,bh*.66,.034,board,.008)
  a=y+bh*.5+.14
  upcoming=[k for k in levels if k>y and k+1.00<h]
  b=(upcoming[0]-(1.14 if kind==3 else .85)) if upcoming else h-.14
  if b>a+.035:P('allège liaisonnée au plancher',0,(a+b)*.5,-.28,w,b-a,.65,skin,.011)
  if row:
   P('bandeau de plancher sous les baies',0,y-bh*.5-.18,-.045,w+.03,.101,.35,cement,.009)
 # Sculpt the skyline with anchored roof volumes and use different secondary details.
 P('naissance de descente zinc',w*.44,h-.39,-.145,.28,.40,.34,galv,.016)
 P('descente zinc et collier',w*.44,(h-.66)*.5,-.108,.081,h-.66,.10,galv,.010)
 for yy in (1.34,3.54,h-.70):P('agrafe vissée dans trumeau',w*.44,yy,-.10,.178,.044,.13,joint,.008)
 if kind==0 or kind==2:
  P('lanterneau industriel fixé sur la toiture',-w*.14,h+.27,-.78,w*.44,.54,.67,skin,.032)
  P('couvertine du lanterneau',-w*.14,h+.57,-.78,w*.47,.11,.80,galv,.018)
 else:
  P('mitron carré sur souche',w*.28,h+.24,-.63,.43,.48,.45,skin,.027)
  P('plaque de souche débordante',w*.28,h+.50,-.63,.53,.069,.57,cement,.012)
for z,face,fronts in [
 (-98.64,1,[(55.98,3.62,5.87,2),(61.03,6.23,7.17,0),(67.55,6.58,10.08,1),(74.30,6.54,8.35,3),(81.10,6.48,6.42,2)]),
 (-73.66,-1,[(57.22,4.08,6.88,3),(62.46,6.15,8.15,0),(69.44,7.42,10.82,1),(76.76,6.74,7.46,3),(82.66,4.88,6.06,2)])]:
 for x,w,h,kind in fronts:frontage(x,z,w,h,face,kind)
# Dense roadside clutter, anchored to the shoulder rather than the walkable strip.
for x,z,n in [(56.29,-91.80,2),(61.03,-94.62,2),(79.56,-81.48,2),(80.55,-76.95,2)]:
 for j in range(n):
  X=x+.63*j
  box('Armoires de garde · châssis de maintenance',X,.481,z,.58,.91,.50,pinkoff,.036)
  box('Armoires de garde · capot nervuré',X,.93,z,.61,.09,.55,steel,.025)
  for d in [-.165,.165]:
   box('Armoires de garde · raidisseur de flanc',X+d,.47,z+.258,.058,.81,.065,dark,.012)
  box('Armoires de garde · tiroir et poignée',X,.61,z+.29,.115,.07,.07,steel,.019)
for x,z in [(57.1,-92.85),(59.42,-94.37),(72.3,-96.18),(80.3,-75.87)]:
 for j in range(3):
  a=(x+.11*j,.06,z+.084*j);b=(x+.54+.11*j,.11,z+.53+j*.08);d=(x+.81+j*.11,.18,z+.92+j*.09)
  rail('Câble sectionné · goulotte en surplomb',[a,b,d],.028,pinkoff if j==1 else black)
  box('Caniveau · bride en acier',x+.6+j*.11,.16,z+.6+.081*j,.064,.043,.12,steel,.007)
# End of current scope: real retaining structure. The relay A3 will connect uphill on the next pass.
for z in [-96.86,-86.54,-83.10,-79.66,-76.22]:
 box('Lisière A3 · mur de soutènement épaissi',85.73,2.04,z,.59,4.13,3.39,cement,.04)
 box('Lisière A3 · semelle et corniche',85.71,4.16,z,.77,.24,3.40,steel,.023)
 for y in [.41,2.85]:
  box('Lisière A3 · fixation d’un ancien chemin câble',85.37,y,z,.17,.23,.49,dark,.021)

# Door aperture through the east retaining wall. Same concrete as the rest of the wall.
for z,w in [(-94.46,2.13),(-90.56,1.98)]:
 box('Lisière A3 · muret de reprise',85.73,2.05,z,.59,4.10,w,cement,.036)
box('Lisière A3 · linteau au-dessus de la rampe',85.73,3.98,-92.47,.73,.60,3.47,cement,.039)
for z in [-93.82,-90.88]:
 box('Issue A3 · jambage et semelle',85.78,1.85,z,.65,3.64,.20,steel,.026)
zone='Sas08'
box('Issue A3 · tablier d’acier nervuré',85.78,1.63,-92.35,.17,3.26,2.79,dark,.026)
for y in [.18,.52,.86,1.20,1.54,1.88,2.22,2.56,2.90,3.23]:
 box('Issue A3 · lame bridée',85.674,y,-92.35,.058,.068,2.76,steel,.013)
box('Issue A3 · joint bas de tablier',85.64,.094,-92.35,.093,.162,2.84,pinkoff,.015)
# Keep a continuation beyond the retaining wall and let weather separate it in depth.
zone='Horizon07'
far=[mat('Silhouette carrefour '+str(i),c,.96) for i,c in enumerate([(.072,.086,.102),(.092,.096,.117),(.101,.118,.145)])]
for i in range(20):
 x=98+(i%3)*7.5+random.random()*5.4;z=-117+i*3.23
 w=3.0+random.random()*3.24;h=7.6+random.random()*17.3
 box('Vesper · bâtiment à étages en retrait',x,h*.46,z,w,h*.92,2.83,far[i%3],.099)
 box('Vesper · couronne irrégulière sur le toit',x-.39,h*.96,z,w*.65,h*.15,2.24,far[i%3],.077)
 for j in range(2):
  zz=z+(-1 if j==0 else 1)*.84
  box('Vesper · montant de structure visible à distance',x-w*.50,h*.44,zz,.13,h*.87,.18,far[(i+1)%3],.018)
box('Trame minérale au sol, derrière le carrefour',99,-.72,-87.1,43,.38,59,far[0])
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
bpy.ops.export_scene.gltf(filepath=str(out/'carrefour-viaduc.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'carrefour-viaduc.blend'),compress=True)
