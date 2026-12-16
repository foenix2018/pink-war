"""Rue et poste de soins des Épars, dimensions en mètres."""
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
zone='Rue02'
asphalt=mat('Asphalte humide · Bas-Niveaux',(.054,.064,.071),.48)
brick=mat('Brique sombre · Vesper',(.152,.136,.131),.84)
cold=mat('Diffuseur blanchi de pharmacie',(.60,.78,.85),.50,0,1.8)
mauve=mat('Diffuseur rose de Vesper',(.73,.095,.24),.5,0,2.1)
night=mat('Vitrage fumé · atelier fermé',(.055,.105,.127),.44,.38)
litNight=mat('Vitrage intérieur éclairé, bleu poussiéreux',(.205,.31,.34),.51,.05,.54)
warmGlass=mat('Vitrage intérieur éclairé, ambre vieilli',(.33,.246,.136),.51,.06,.65)
trench=mat('Béton humide · trottoir',(.09,.117,.127),.68)
galv=mat('Rue · zinc satiné sur acier exposé',(.182,.206,.211),.56,.64)
post_dark=mat('Rue · acier patiné des mâts',(.077,.092,.098),.69,.55)
ivory=mat('Peinture écaillée boîte · marquage ivoire',(.475,.434,.369),.80)
leaf=[mat('Feuillage de rue '+str(i),c) for i,c in enumerate([(.078,.158,.092),(.159,.212,.102),(.103,.133,.071)])]
slab(0,18.55,27.5,122.4,asphalt)
for side in [-1,1]:
 x=side*10.51
 box('Trottoir relié à la voirie',x,-.021,18.55,5.62,.147,122.4,trench,.023)
 for j in range(84):
  z=78.77-j*1.448
  box('Bordure avec joint et accès de plain-pied',side*7.68,.044,z,.145,.116,1.414,beton,.021)
 for j in range(22):
  z=77-j*5.42
  box('Bouche d’égout à cadre acier',side*7.51,.012,z,.39,.027,.93,fer,.009)
  for k in range(7):
   box('Barreau d’égout',side*7.51,.030,z-.37+k*.111,.32,.034,.033,steel)
 if side<0:
  for j in range(6):
   z=71.4-j*16.75
   for k in range(4):box('Marquage usé d’ancienne traversée',-6.1+k*.77,.006,z, .51,.014,.32,ivory,.006)
# Build clean axial silhouettes, solid façades with windows genuinely recessed.
def facade(side,z,d,h,i):
 x=side*13.9;outside=side*19.75;inner=side*13.64
 box('Volume arrière porteur',outside,h*.49,z,11.02,h,d,brick if i%2 else beton,.062)
 box('Soubassement et dalle de façade',x,1.76,z,.59,3.54,d,beton,.067)
 box('Plinthe de façade',x,.36,z,.74,.66,d,trench,.056)
 for j in range(2+int(h>11)):
  y=4.37+j*2.52
  if y+1.1>h:break
  box('Nez de plancher à joint horizontal',x,y-.53,z,.68,.283,d,beton,.036)
  for q in range(4):
   zz=z-d*.41+q*d*.258
   box('Trumeau pleine épaisseur',x,y+.32,zz-d*.084,.52,1.43,d*.115,beton,.022)
   box('Dormant intégré à la maçonnerie',inner,y+.304,zz+d*.014,.102,1.26,d*.135,fer,.017)
   box('Verre dans le creux du dormant',inner+side*.047,y+.306,zz+d*.014,.075,1.13,d*.119,([night,litNight,warmGlass][1+(q%2)] if (i*3+j*5+q+side)%8==0 else night),.009)
   box('Goutte d’eau sous appui',inner-side*.113,y-.38,zz+d*.012,.37,.11,d*.153,steel,.018)
   for e in [-1,1]:box('Montant de fenêtre en feuillure',inner-side*.026,y+.29,zz+e*d*.066,.078,1.15,.095,steel,.015)
 box('Acrotère des toits à retours',x,h-.15,z,.76,.44,d,beton,.053)
 for j in [-1,1]:
  zz=z+j*d*.32
  box('Rideau métallique encastré de commerce',inner,1.34,zz,.134,2.53,d*.27,fer,.028)
  for n in range(8):
   box('Joint de lame du rideau',inner-side*.073,.29+n*.24,zz,.035,.027,d*.24,steel,.005)
 for j in [0]:
  zz=z+j*d*.31
  tube('Descente d’eau pluviale',[(inner-side*.12,h-.41,zz),(inner-side*.17,4.52,zz),(inner-side*.21,.48,zz+.09)],.069,rust,8)
 # Service balconies are attached to a proper beam, not a row of floating cubes.
 if i%2==0:
  xx=x-side*.80
  box('Petite galerie de maintenance',xx,5.91,z,1.85,.172,d*.65,fer,.045)
  for zz in [z-d*.31,z,z+d*.31]:
   tube('Console triangulée de galerie',[(x,5.01,zz),(xx-side*.7,5.91,zz),(x,5.91,zz)],.053,steel,8)
   bar('Potelet de rambarde',(xx-side*.84,6.00,zz),(xx-side*.84,7.0,zz),.041,steel,8)
  for yy in [6.45,7.0]:bar('Lisse de rambarde',(xx-side*.84,yy,z-d*.32),(xx-side*.84,yy,z+d*.32),.041,fer,8)
 for zz in [z-d*.41,z+d*.41]:pillar(inner,zz,3.49)
for side in [-1,1]:
 for i,z in enumerate([72,58.4,44.8,31.2,17.6,4.0,-9.6,-23.2,-36.8]):
  h=[11.5,13.6,9.7,12.5,15.1,10.8,13.5,11.1,15.0][(i+(2 if side>0 else 0))%9]
  zone='Facade%02d'%(i//3)
  facade(side,z,13.64,h,i)
  if i%3==1:
   x=side*13.47
   for zz in [z-3.98,z+1.36]:
    box('Panneau d’allège modulaire coté façade',x,3.81,zz,.42,.49,2.52,steel,.025)
  if i%3==2:
   x=side*13.15
   for zz in [z-3.96,z+.19,z+4.40]:
    tube('Conduite verticale de récupération',[(x,2.98,zz),(x,4.27,zz),(x+side*.61,4.53,zz),(x+side*.61,7.40,zz)],.073,rust,8)
    for yy in [3.28,4.04]:
     bar('Bride galvanisée de façade',(x,yy-.053,zz),(x,yy+.053,zz),.102,steel,8)
zone='Rue02'
# Back walls prevent an unfinished drop without closing the approved next sector.
zone='TransitBouchon02'
box('Fermeture de chantier avant raccord',0,2.82,-42.48,28,.26+5.25,.44,beton,.05)
zone='Rue02'
for x in [-12.66,12.66]:
 box('Joint vers le quartier non chargé',x,2.18,79.18,2.0,4.36,.41,beton,.049)
for z in [70,62,54,46,38,30,22,14,6,-2,-10,-18,-26,-34]:
 for dz in [-.23,.02,.28]:
  box('Trace du marquage de chaussée usé',.015,.009,z+dz,.052,.014,.195,ivory,.004)
for z in [71.4,53.0,36.8,20.8,5.4,-12.1,-28.3]:
 zone='RueLamp%03d'%int((z+46)/40)
 for side in [-1,1]:
  x=side*9.41
  box('Semelle boulonnée sur le trottoir',x,.067,z,.34,.038,.31,post_dark,.012)
  for dx,dz in [(-.112,-.107),(.112,-.107),(-.112,.107),(.112,.107)]:
   bar('Ancrage galvanisé du mât',(x+dx,.083,z+dz),(x+dx,.111,z+dz),.019,galv,6)
  bar('Fût renforcé à sa base',(x,.084,z),(x,.77,z),.107,post_dark,10)
  bar('Collier entre les deux tronçons',(x,.71,z),(x,.75,z),.112,galv,10)
  bar('Mât à embase sur trottoir',(x,.713,z),(x,4.83,z),.075,post_dark,9)
  box('Trappe de raccordement dans le fût',x-side*.091,.448,z,.022,.268,.121,post_dark,.007)
  tube('Console de réverbère à retour',[(x,4.57,z),(x-side*.29,4.81,z),(x-side*1.12,4.81,z)],.061,galv)
  box('Capot étanche de la tête LED',x-side*1.11,4.79,z,.91,.155,.265,post_dark,.029)
  box('Joint du bloc optique',x-side*1.13,4.71,z,.815,.027,.220,rubber,.009)
  box('Verre strié de la lampe',x-side*1.13,4.69,z,.752,.019,.184,amber if side>0 else cold,.008)
 # Cabling belongs to the underlying architecture; straight cable segment dips before pulling taut.
 if z not in (5.4,-12.1,-28.3):
  tube('Faisceau aérien soutenu',[(-13.89,6.93,z),(-8.1,6.29,z+.35),(0,5.97,z+.53),(8.2,6.40,z+.24),(13.89,6.95,z)],.032,rubber,7)
zone='PosteSoins02'
clinic_resin=mat('Résine minérale · sol continu des Épars',(.11,.15,.166),.88)
clinic_sheet=mat('Soins · tôle pliée gris froid',(.16,.196,.209),.53,.47)
clinic_shell=mat('Soins · acier émaillé gris ardoise',(.071,.117,.127),.62,.38)
clinic_glass=mat('Soins · vitre fumée transparente',(.271,.40,.45),.23,.14)
clinic_glass.surface_render_method='BLENDED'
clinic_glass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.21
top_steel=mat('Soins · inox satiné du comptoir',(.19,.225,.238),.49,.62)
# Keep the original medical floor height and emergency aisle; the front
# edge is the same walkable threshold, with a narrow non-slip insert.
box('Banquette de soins · sol antidérapant',-6.25,.015,53.0,11.7,.079,10.58,clinic_resin,.025)
for z in [49.20,52.07,56.04]:
 box('Joint de fractionnement en mastic',-6.25,.0564,z,11.51,.0026,.019,rubber)
box('Profil de seuil biseauté de la travée',-.457,.046,53,.081,.017,10.25,galv,.006)
for z in [47.85,58.15]:
 box('Retour du poste de soins',-8.28,1.76,z,9.43,3.53,.252,beton,.031)
box('Plafond ancien de la pharmacie',-7.82,3.49,53.0,10.55,.253,10.48,fer,.036)
# Exterior electrical feed visibly terminates inside the shelter overhead.
for xx in [-11.9,-9.6,-7.2,-4.8]:
 box('Joint de coffrage extérieur',xx,1.79,58.277,.016,3.29,.005,clinic_shell)
for x in [-10.92,-8.69]:
 box('Boîtier étanche de façade',x,2.52,58.321,.51,.47,.093,post_dark,.022)
 box('Capot démontable en zinc',x,2.52,58.375,.416,.358,.031,galv,.011)
 for dx in [-.159,.159]:
  for dy in [-.126,.126]:
   bar('Vis de capot extérieur',(x+dx,2.52+dy,58.384),(x+dx,2.52+dy,58.401),.015,top_steel,6)
tube('Gaine apparente vers la toiture',[(-11.15,2.70,58.334),(-11.15,3.03,58.334),(-10.91,3.16,58.334),(-4.27,3.16,58.334),(-4.16,3.16,58.01),(-4.16,3.16,57.87)],.041,clinic_sheet,8)
for x in [-10.76,-9.41,-8.06,-6.69,-5.30,-4.39]:
 box('Bride chevillée au béton',x,3.16,58.306,.095,.134,.110,clinic_shell,.008)
box('Rive de toiture repliée',-2.517,3.443,53,.074,.223,10.47,clinic_sheet,.010)

for j,(a,b) in enumerate([(-12.72,-10.51),(-10.44,-8.22),(-8.14,-5.88),(-5.81,-3.66)]):
 for k,(c,d) in enumerate([(48.13,50.31),(50.37,52.63),(52.69,55.22),(55.28,57.85)]):
  box('Cassette de plafond en tôle', (a+b)/2,3.337,(c+d)/2,b-a,.071,d-c,clinic_sheet if (j+k)%3 else clinic_shell,.008)
for z in [48.02,52.26,57.86]:
 pillar(-2.61,z,3.41)
 tube('Renfort d’auvent', [(-3.78,3.35,z),(-2.63,3.35,z),(-2.63,2.57,z)],.052,steel)
 lamp(-5.60,3.26,z,cold)
 tube('Conduite patient en plafond',[(-12.41,3.16,z),(-12.02,3.20,z),(-5.64,3.20,z)],.038,clinic_sheet,7)
 for xx in [-11.9,-8.65,-5.63]:box('Bride du chemin médical',xx,3.225,z,.09,.13,.112,clinic_shell,.008)
for x in [-10.80,-8.79,-6.78,-4.75]:
 z=55.54
 box('Brancard de secours · plateau',x,.462,z,.81,.116,1.85,clinic_shell,.028)
 wax(x,.565,z,.77,.13,1.74,cloth)
 wax(x,.654,z-.56,.6,.095,.37,linen)
 for dx in [-.336,.336]:
  tube('Cadre tubulaire de brancard',[(x+dx,.16,z-.83),(x+dx,.49,z-.83),(x+dx,.50,z+.84),(x+dx,.16,z+.84)],.034,steel)
  tube('Entretoise repliable du piètement',[(x+dx,.19,z-.58),(x+dx,.39,z),(x+dx,.19,z+.58)],.023,top_steel,7)
  for zz in [z-.82,z+.82]:
   bar('Roue à bandage du brancard',(x+dx-.034,.113,zz),(x+dx+.034,.113,zz),.063,rubber,10)
   bar('Moyeu du brancard',(x+dx-.040,.113,zz),(x+dx+.040,.113,zz),.027,top_steel,8)
   box('Fourche du support de roulette',x+dx,.181,zz,.064,.11,.08,clinic_sheet,.009)
  tube('Ridelle rabattable du brancard',[(x+dx,.515,z-.48),(x+dx,.709,z-.42),(x+dx,.709,z+.23),(x+dx,.515,z+.32)],.022,top_steel,7)
 box('Couverture pliée',x,.644,z+.53,.74,.08,.54,blankets[1],.023)
for z in [49.6,51.25,52.9]:
 box('Fond replié de l’armoire de soins',-12.756,1.09,z,.071,2.03,1.29,clinic_shell,.013)
 for dz in [-.606,.606]:box('Flanc en tôle de l’armoire',-12.385,1.09,z+dz,.75,2.03,.076,clinic_shell,.012)
 for y in [.10,.82,1.31,1.66,2.082]:
  box('Tablette et rive de l’armoire',-12.385,y,z,.75,.062,1.215,clinic_sheet,.009)
 for zz in [z-.31,z+.31]:
  for dy in [-.366,.366]:box('Traverse de la porte vitrée',-12.008,1.466+dy,zz,.040,.077,.575,clinic_sheet,.009)
  for dz in [-.279,.279]:box('Montant de la porte vitrée',-12.008,1.466,zz+dz,.040,.706,.050,clinic_sheet,.006)
  box('Vitrage transparent en retrait',-12.002,1.466,zz,.014,.657,.523,clinic_glass,.002)
  box('Panneau plein du battant inférieur',-12.01,.621,zz,.062,.77,.55,clinic_shell,.012)
  bar('Tirette verticale de porte',(-11.969,.869,zz),(-11.969,1.027,zz),.016,top_steel,8)
  for y in [1.32,1.66]:
   box('Boîte de pansements posée sur tablette',-12.312,y+.093,zz-.088,.26,.159,.178,greige,.011)
   box('Trousse souple en réserve',-12.287,y+.074,zz+.121,.32,.115,.141,blankets[1 if y<1.6 else 2],.013)
# Retain the same interaction point, same desk top height and footprint.
box('Comptoir du poste de soins',-1.89,.819,53.0,1.78,.11,.73,top_steel,.032)
box('Chant tombé du comptoir',-1.89,.781,52.641,1.68,.087,.038,clinic_sheet,.006)
box('Tiroir mince du registre',-1.90,.707,52.740,1.41,.108,.216,clinic_shell,.012)
bar('Tirette du tiroir',(-2.13,.710,52.611),(-1.68,.710,52.611),.016,top_steel,7)
for x in [-2.57,-1.19]:
 for z in [52.72,53.27]:
  bar('Pied métallique du comptoir',(x,.055,z),(x,.77,z),.043,clinic_sheet)
  box('Semelle du comptoir',x,.074,z,.115,.041,.105,clinic_shell,.009)
box('Planchette du registre de rue',-1.58,.899,52.99,.29,.035,.36,paper,.010)
bar('Arrêt de la planchette',(-1.734,.919,52.83),(-1.426,.919,52.83),.016,steel,7)
for j in range(6):
 box('Lignes du registre de rue',-1.58,.922,52.896+j*.030,.191,.003,.008,fer,.001)
for i,(x,z) in enumerate([(-4.48,44.5),(4.89,37.4),(-4.7,27.0),(4.61,18.5),(3.80,6.0),(-5.65,-11.2),(4.5,-21.5),(-3.9,-34.2)]):
 box('Barrière réemployée au sol',x,.475,z,1.65,.91,.68,beton,.095)
 for dx in [-.65,.65]:
  box('Zone de pose et talon de butée',x+dx,.09,z,.28,.18,.84,fer,.032)
  box('Étiquette retroréfléchissante',x+dx,.52,z+.372,.18,.122,.018,ochre,.006)
zone='Galerie02'
# Accessible HELIX terminal, under a fixed protective roof together with a power cabinet.
box('Galerie HELIX · fond en dalle béton',-11.95,1.85,14.4,.33,3.7,8.05,beton,.041)
box('Galerie HELIX · plafond du poste',-10.14,3.68,14.32,3.81,.23,7.94,fer,.048)
for z in [10.38,18.22]:pillar(-8.37,z,3.61)
lamp(-8.72,3.47,14.3,cold,'z')
# Keep the functional terminal at its canonical position, with a solid
# enclosure and recessed face facing +z. It isn't a sign pasted onto a cube.
frame=mat('HELIX · acier satiné bleui',(.128,.173,.190),.45,.63)
panel=mat('HELIX · laque graphite du coffret',(.049,.064,.071),.65,.43)
recess=mat('HELIX · façade sombre de l’écran',(.021,.055,.064),.51,.21)
screen_ink=mat('HELIX · affichage turquoise',(.155,.558,.623),.48,.08,1.14)
screen_standby=mat('HELIX · voyant ambre sous lentille',(.59,.236,.080),.44,0,1.35)
screen_glass=mat('HELIX · verre optique satiné',(.102,.242,.28),.24,.14)
screen_glass.surface_render_method='BLENDED'
screen_glass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.29
box('Embase boulonnée sur le béton',-8.43,.037,13.54,.755,.073,.64,frame,.025)
box('Fût arrière du terminal HELIX',-8.43,.636,13.47,.67,1.14,.525,panel,.061)
box('Coiffe rabattue de l’écran',-8.43,1.341,13.565,.788,.481,.588,frame,.048)
box('Lunette sombre de l’écran dans sa feuillure',-8.43,1.341,13.861,.676,.373,.046,panel,.018)
box('Matrice noire de l’interface',-8.43,1.343,13.888,.606,.303,.019,recess,.012)
# Abstract status display, deliberately not an extra waypoint or objective.
for j,(xx,hh) in enumerate([(-8.66,.044),(-8.595,.089),(-8.530,.057),(-8.465,.139),(-8.400,.099),(-8.335,.160),(-8.27,.116),(-8.205,.139)]):
 box('Canal affiché dans la matrice',xx,1.240+hh*.5,13.902,.022,hh,.003,screen_ink)
for y in [1.226,1.470]:box('Ligne de référence de l’interface',-8.43,y,13.902,.496,.008,.003,screen_ink)
box('Verre optique au-dessus de la matrice',-8.43,1.341,13.91,.612,.303,.009,screen_glass,.009)
box('Capot à bords rabattus du clavier',-8.43,1.103,13.887,.63,.084,.307,frame,.024)
box('Fond de clavier étanche',-8.43,1.151,13.929,.523,.020,.202,recess,.012)
for row in range(3):
 for col in range(10):
  box('Touche en résine capuchonnée',-8.66+col*.045,1.169,13.851+row*.051,.036,.018,.036,panel,.004)
box('Touche de validation',-8.194,1.170,13.955,.062,.025,.048,screen_standby,.005)
for dz in [-.127,.075]:
 for y in [.49,.75]:bar('Vis captive sur la trappe latérale',(-8.104,y,13.47+dz),(-8.077,y,13.47+dz),.016,frame,6)
for y in [.46,.52,.58,.64,.70]:
 box('Persienne d’évacuation thermique',-8.075,y,13.47,.021,.022,.265,frame,.004)
box('Coffret de dérivation fixé en sous-face',-8.61,3.239,13.56,.31,.217,.43,panel,.016)
tube('Raccord blindé de la tête du terminal',[(-8.61,3.18,13.55),(-8.61,1.82,13.55),(-8.61,1.59,13.49)],.026,panel,8)
for y in [1.83,2.38,2.96]:bar('Bride sertie du raccord terminal',(-8.61,y-.031,13.55),(-8.61,y+.031,13.55),.042,frame,7)
# Flush matte pads only over existing sidewalk; no raised obstacles at the threshold.
for z in [11.54,14.01,17.19]:
 box('Joint du trottoir le long de la galerie',-10.13,.0538,z,3.74,.005,.021,rubber)
for z in [12.13,15.29]:
 box('Armoire électrique de la galerie',-11.54,.77,z,.65,1.49,.62,clinic_shell,.035)
 box('Battant du tableau électrique',-11.196,.80,z,.051,1.29,.551,clinic_sheet,.019)
 for j in range(6):box('Fente emboutie du battant',-11.165,1.203-j*.058,z,.012,.019,.372,recess)
 bar('Poignée arrondie du battant',(-11.121,.74,z+.195),(-11.121,1.02,z+.195),.022,frame,8)
 tube('Câble du terminal fixé en conduite',[(-11.54,1.44,z),(-11.54,3.27,z),(-8.54,3.27,z),(-8.46,3.27,13.47),(-8.46,1.56,13.47)],.041,frame)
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
bpy.ops.export_scene.gltf(filepath=str(out/'rue-et-poste-de-soins.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'rue-et-poste-de-soins.blend'),compress=True)

