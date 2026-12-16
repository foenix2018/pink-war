"""Poste radio des Épars, dimensions en mètres."""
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
radio_signal=mat('Radio · affichage ambre',(.85,.51,.16),.52,0,1.56)
radio_work=mat('Radio · diffuseur du plan de travail',(.82,.88,.86),.51,0,1.95)
wire=mat('Gaine rouge oxyde · alimentation',(.32,.048,.035),.74)
wire_return=mat('Gaine bleue pétrole · retour',(.052,.15,.23),.74)
steel_top=mat('Radio · acier brossé établi',(.155,.185,.187),.49,.62)
seam=mat('Radio · joint graphite',(.032,.039,.043),.93)
slab_trim=mat('Radio · profil gris de service',(.124,.139,.149),.52,.62)
enamel=mat('Tôle de maintenance vert ardoise',(.135,.21,.205),.62,.26)
linen_dark=mat('Feutre absorbant du poste radio',(.122,.159,.148),.97)
wire_braid=mat('Tressage de casque',(.035,.047,.045),.92)
meter_back=mat('Fond mat de cadran électrique',(.62,.54,.35),.78)
meter_needle=mat('Aiguille oxydée du cadran',(.32,.058,.037),.63)
charge_light=mat('Radio · voyant de banc',(.28,.61,.41),.47,0,1.20)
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
zone='Radio02'
slab(34,85,12,10,seuil)
# Flush cut lines in the slab surface. Each aisle is paved in a distinct
# running bond; no raised plate or collision change at the sas.
for z,stops in [(81.87,[31.95,35.88]),(84.33,[30.12,33.96,37.88]),(87.16,[32.72,36.69]),(89.13,[30.89,34.61,38.01])]:
 box('Joint scié transversal',34,.0028,z,11.73,.0034,.018,seam)
 prev={81.87:80.15,84.33:81.87,87.16:84.33,89.13:87.16}[z]
 for x in stops:box('Joint scié décalé',x,.0028,(prev+z)/2,.015,.0034,z-prev,seam)
for x in [28.18,39.82]:
 box('Plinthe métallique de protection contre le voile',x,.119,84.98,.067,.232,9.71,slab_trim,.009)
 box('Gorge sombre de plinthe',x,.236,84.98,.074,.018,9.71,fer,.004)

box('Voile côté dispensaire',28.0,1.63,85,.26,3.26,10.22,beton,.022)
box('Voile côté monte-charge',40,1.63,85,.26,3.26,10.22,beton,.022)
box('Mur de fond du poste',34,1.63,80,12.08,3.26,.27,beton,.024)
box('Plafond raidisseur',34,3.28,85,12.11,.22,10.05,beton,.024)
for x,z in [(28.21,81.1),(28.21,87.46),(39.8,81.1),(39.8,87.46)]:
 pillar(x,z,3.10)
for x in [29.38,34.14,37.99]:
 lamp(x,3.01,85,amber,'z')
for x in [28.26,39.73]:
 for z in [80.52,84.63,89.07]:
  box('Panneau d’absorption acoustique à cadre',x,1.80,z,.12,1.62,1.08,fer,.032)
  for n in range(10):
   box('Lamelle acoustique',x+(.07 if x<30 else -.07),1.08+n*.158,z,.037,.057,.96,plast,.005)
 for y in [2.67,2.88]:
  tube('Chemin de câble de service',[(x,y,89.72),(x,y,81.25),(x+(.23 if x<30 else -.23),y-.20,80.67)],.050,rust)
for x in [30.07,36.64]:
 box('Renfort traversant du plafond',x,3.04,85,.28,.22,9.64,fer,.016)
 for z in [82,86.40,89.25]:box('Boulonnage de traverse',x,2.921,z,.19,.07,.29,steel,.012)
# Acoustic metal deck inserts stop short of the lights and cable runs.
for a,b in [(28.58,29.91),(30.29,32.36),(32.42,33.95),(34.31,36.48),(36.83,37.78),(38.17,39.42)]:
 for j,(c,d) in enumerate([(80.57,82.61),(82.66,84.83),(84.88,87.04),(87.09,89.44)]):
  box('Cassette métallique de plafond', (a+b)/2,3.126,(c+d)/2,b-a,.086,d-c,enamel if j%3==2 else slab_trim,.016)
  if b-a>1.45:
   for zz in [c+.075,d-.075]:
    box('Rive pliée fixée à la cassette',(a+b)/2,3.074,zz,b-a-.13,.022,.035,slab_trim,.005)
for x,z in [(31.33,83.62),(35.36,88.19)]:
 box('Cadre de trappe de visite',x,3.071,z,.83,.078,.69,slab_trim,.015)
 box('Panneau de visite démontable',x,3.029,z,.731,.030,.588,enamel,.008)
 for dx in [-.341,.341]:
  for dz in [-.271,.271]:bar('Vis captive de trappe',(x+dx,3.019,z+dz),(x+dx,3.002,z+dz),.019,steel,6)
# Lamp seated in two corbels into the service wall, above the battery bank.
for z in [87.06,87.82]:
 bar('Bras mural du luminaire du banc',(28.139,2.407,z),(29.25,2.407,z),.032,steel,7)
 box('Platine du luminaire contre le mur',28.14,2.405,z,.109,.173,.181,fer,.018)
box('Capot étanche du luminaire de maintenance',29.25,2.37,87.44,.24,1.0*.129,1.13,fer,.025)
box('Diffuseur de maintenance du banc',29.25,2.299,87.44,.183,.017,.94,radio_work,.01)
# Recharge manuelle : cartouches prises en série, câbles fixés et isolés.
for x in [29.63,30.85]:
 for z in [86.85,87.99]:
  bar('Jambe réglable du banc',(x,.02,z),(x,.77,z),.054,fer,8)
for x in [29.63,30.85]:
 for z in [86.85,87.99]:
  box('Patin sous le pied',x,.009,z,.16,.017,.14,rubber,.006)
box('Banc de batteries · plateau isolant',30.23,.816,87.42,1.49,.132,1.38,fer,.037)
for j in range(4):
 x=29.90+(j%2)*.61;z=87.06+(j//2)*.69
 box('Cartouche de secours à poignées',x,1.014,z,.48,.27,.39,plast,.035)
 box('Joint périphérique du couvercle',x,1.112,z,.468,.025,.378,rubber,.015)
 for dx in [-.15,.15]:
  box('Bride rabattable de cartouche',x+dx,1.10,z+.196,.052,.082,.026,steel,.008)
  bar('Goupille de bride',(x+dx-.034,1.139,z+.193),(x+dx+.034,1.139,z+.193),.012,fer,8)
 for dx in [-.18,.18]:
  bar('Borne de batterie',(x+dx,1.16,z),(x+dx,1.227,z),.036,brass)
  bar('Poignée de cartouche',(x+dx,1.171,z+.068),(x+dx,1.171,z+.169),.025,rubber)
 box('Étiquette papier d’entretien',x,1.03,z+.203,.233,.123,.014,paper,.003)
 if j:
  tube('Pont de batterie posé',[(x-.18,1.226,z),(x-.42,1.31,z+.1),(x-.55,1.23,z+.12)],.026,rubber)
# The backup batteries are held in a welded cradle with a protected meter.
for x in [29.59,30.88]:
 for z in [86.87,87.97]:
  box('Pied ancré du banc',x,.031,z,.209,.061,.17,steel,.016)
 for y in [.21,.43]:
  bar('Entretoise du berceau batterie',(x,y,86.81),(x,y,88.02),.034,enamel,6)
for z in [86.82,87.97]:
 for y in [.29,.50]:
  bar('Renfort transversal du banc',(29.57,y,z),(30.89,y,z),.029,enamel,6)
box('Coffret de protection sous la borne',30.42,.563,87.42,.65,.345,.57,enamel,.026)
for x in [29.86,30.48]:
 box('Étrier supérieur des deux batteries',x,1.167,87.37,.157,.052,1.20,steel,.012)
for z in [86.97,87.87]:
 bar('Passe-câble protégé du berceau',(29.60,.91,z),(30.34,.91,z),.030,rubber,8)
box('Cadran protégé sur la rive du banc',31.02,.985,87.87,.151,.239,.279,enamel,.023)
box('Joint du cadran',31.101,.985,87.87,.027,.161,.218,rubber,.012)
box('Cadran ambré en retrait',31.118,.985,87.87,.012,.123,.179,meter_back,.009)
for j in range(7):
 ang=math.pi*(.18+j*.105)
 a=(31.126,.95+.064*math.sin(ang),87.87+.074*math.cos(ang))
 b=(31.126,.95+.079*math.sin(ang),87.87+.089*math.cos(ang))
 bar('Graduation du cadran',a,b,.0025,fer,5)
bar('Aiguille du cadran fixe',(31.128,.951,87.867),(31.128,.986,87.929),.004,meter_needle,6)
zone='RadioCharge02'
box('Voyant protégé · branchement assis',31.109,.852,87.86,.022,.035,.067,charge_light,.008)
zone='Radio02'
box('Prise accessible près du banc',31.041,1.013,87.44,.15,.23,.27,steel,.023)
box('Manchon de prise',31.119,1.013,87.44,.041,.087,.094,fer,.012)
zone='Plug02'
box('Fiche isolante sur son câblage',31.38,1.013,87.44,.25,.115,.121,rubber,.025)
bar('Fiche · embout laiton',(31.25,1.013,87.44),(31.165,1.013,87.44),.032,brass,10)
zone='Radio02'
# Two coded runs follow the perimeter; the flexible tip from the inlet is
# rendered separately and moves with the plug inside its original footprint.
for i, m in enumerate([wire,wire_return]):
 shift=.087*i
 tube('Gaine murale jusqu’à l’émetteur',[(31.17,.77,87.68+shift),(30.64,.56,87.98+shift),
  (30.21,.52,88.10+shift),(28.36+shift,.52,88.10+shift),(28.36+shift,.52,80.44+shift),
  (28.61+shift,.52,80.33+shift),(31.20+shift,.52,80.33+shift),(31.61+shift,.96,81.06+shift)],.021,m,8)
for z in [80.83,82.25,83.62,85.0,86.37,87.71]:
 box('Crampon de la paire de gaines',28.39,.52,z,.17,.072,.089,steel,.009)
for x in [29.12,30.50,31.12]:
 box('Bride de fond pour les conduites',x,.52,80.403,.092,.072,.188,steel,.009)
box('Boîtier électrique étanche',28.30,1.17,87.89,.27,.54,.67,fer,.036)
box('Platine démontable',28.453,1.16,87.89,.056,.44,.53,steel,.022)
for z in [87.75,88.00]:
 bar('Presse-étoupe à la sortie du coffret',(28.45,.95,z),(28.45,.83,z),.047,rust,8)
 tube('Dérivation vers les conduites',[(28.45,.87,z),(28.47,.74,z),(28.40,.53,z)],.021,wire if z<87.8 else wire_return,8)
# Poste opérateur, micro orientable, émetteur accordable et casques.
box('Établi à bords arrondis',32, .91,81.59,3.36,.129,1.30,steel_top,.041)
box('Chant métallique rapporté',32,.875,82.23,3.196,.047,.039,slab_trim,.009)
box('Passe-câbles horizontal sous établi',32,.745,81.89,3.06,.104,.179,fer,.011)
for x in [30.48,33.52]:
 for z in [81.12,82.08]:
  bar('Pied renforcé de console',(x,.025,z),(x,.876,z),.049,fer)
  box('Semelle réglable',x,.067,z,.115,.081,.14,steel,.019)
 bar('Traverse latérale de table',(x,.45,81.11),(x,.45,82.04),.037,steel)
for x in [31.16,32.06,32.87]:
 box('Face avant du récepteur',x,1.20,81.71,.78,.415,.72,fer,.042)
 box('Capot d’accès radio',x,1.428,81.69,.75,.052,.64,steel,.018)
 for j in range(7):
  box('Aération du récepteur',x+.28,1.456,81.42+j*.080,.128,.018,.024,rubber,.005)
 for dx in [-.323,.323]:
  box('Oreille déportée du châssis',x+dx,1.203,82.075,.074,.28,.036,fer,.009)
  for y in [1.102,1.306]:
   bar('Vis captive de façade',(x+dx,y,82.083),(x+dx,y,82.103),.014,steel,6)
 for dx in [-.245,.23]:
  bar('Molette striée du récepteur',(x+dx,1.17,82.06),(x+dx,1.17,82.142),.049,steel,12)
 for i in range(4):
  box('Touche en résine',x-.09+i*.071,1.125,82.082,.041,.047,.033,plast,.009)
 box('Cadre de fenêtre analogique',x,1.306,82.075,.445,.113,.048,steel,.013)
zone='RadioEcrans02'
for x in [31.16,32.06,32.87]:
 box('Fenêtre analogique rétroéclairée',x,1.306,82.107,.419,.089,.015,green,.009)
 for j in range(9):box('Repère d’accord',x-.16+j*.04,1.293,82.117,.009,.021,.005,paper,.001)
zone='Radio02'
bar('Base du microphone',(33.40,.976,81.92),(33.40,1.028,81.92),.119,steel,16)
tube('Col orientable du microphone',[(33.40,1.028,81.92),(33.40,1.27,81.86),(33.44,1.424,81.96)],.022,steel)
bar('Capsule micro gainée',(33.44,1.424,81.96),(33.44,1.422,82.10),.063,rubber,14)
# Keep operational accessories on the tabletop and wall; no blocker across the approach.
box('Coffret de fréquence sous pare-soleil',32.06,1.553,81.70,.82,.162,.52,fer,.026)
box('Verre fumé encastré du fréquencemètre',32.06,1.554,81.964,.643,.101,.023,rubber,.009)
for x,z,angle in [(30.68,82.004,-.18),(33.29,82.035,.13)]:
 for j in range(3):
  box('Page en carton du carnet de trafic',x,.986+j*.010,z,.36,.011,.217,paper,.003)
 bar('Reliure tressée du carnet',(x-.15,1.017,z-.114),(x+.15,1.017,z-.114),.016,cloth,8)
# Closed headset resting on a low stand and held by the shape, not floating.
xx,zz=30.56,81.89
box('Socle du support de casque',xx,.988,zz,.301,.02,.276,enamel,.011)
bar('Montant du support de casque',(xx,1.0,zz),(xx,1.225,zz),.027,steel,8)
tube('Arceau souple du casque',[(xx+.119*math.cos(j*math.pi/12),1.132+.126*math.sin(j*math.pi/12),zz) for j in range(13)],.018,wire_braid,7)
for dx in [-.12,.12]:
 bar('Coque et coussinet du casque',(xx+dx-.032,1.113,zz),(xx+dx+.032,1.113,zz),.063,rubber,12)
 bar('Garniture externe du casque',(xx+dx-.041,1.114,zz),(xx+dx+.041,1.114,zz),.045,enamel,12)
tube('Cordon de casque vers le poste',[(xx+.12,1.065,zz),(xx+.13,1.010,zz+.066),(xx+.26,.993,zz+.19),(xx+.39,.993,zz+.22),(31.04,1.102,82.066)],.010,wire_braid,6)
# Main anti-vibration spine clips into the wall and supports the rear fixtures.
box('Dosseret de distribution câblée',32.15,1.34,80.196,3.94,.83,.143,enamel,.024)
for x in [30.61,31.43,32.15,32.95,33.66]:
 box('Trappe vissée de dosseret',x,1.362,80.283,.623,.64,.055,linen_dark,.017)
 for y in [1.12,1.60]:
  bar('Fixation de dosseret',(x-.234,y,80.306),(x-.234,y,80.324),.019,steel,7)
 tube('Boucle raccordée au rail',[(x,1.18,80.326),(x,1.036,80.354),(x+.063,.986,80.57),(x+.063,.986,81.23)],.019,wire_return,7)
# Plan de travail : source identifiée, abat-jour et deux entretoises.
box('Capot rigide de l’éclairage d’établi',32.07,2.528,80.91,2.18,.136,.292,fer,.025)
for x in [31.202,32.938]:
 bar('Bras ancré de la rampe',(x,2.55,80.146),(x,2.55,80.83),.046,steel,8)
zone='RadioTravail02'
box('Diffuseur laiteux de l’éclairage de radio',32.07,2.450,80.947,2.021,.032,.21,radio_work,.008)
zone='RadioSignal02'
shapes=[(0,.039,.037,.006),(.019,.020,.006,.029),(.019,-.020,.006,.029),(0,-.039,.037,.006),(-.019,-.020,.006,.029),(-.019,.020,.006,.029),(0,0,.037,.006)]
glyphs={'1':(1,2),'4':(1,2,5,6),'7':(0,1,2),'3':(0,1,2,3,6)}
for j,ch in enumerate('147.3'):
 x=31.946+j*.056
 if ch=='.':box('Point décimal',x-.016,1.515,81.978,.008,.007,.005,radio_signal,.0009)
 else:
  for k in glyphs[ch]:
   dx,dy,w,h=shapes[k];box('Segment fréquence de secours',x+dx,1.551+dy,81.976,w,h,.006,radio_signal,.0008)
zone='Radio02'
for x in [32,34.35,36.70]:
 for y in [1.73,2.17]:
  box('Étagère au fond du poste',x,y,80.38,2.05,.076,.57,steel,.014)
  for xx in [x-.74,x+.74]:
   box('Équerre plaquée au voile',xx,y-.125,80.164,.092,.243,.058,fer,.010)
   bar('Contreventement d’étagère',(xx,y-.235,80.184),(xx,y-.040,80.618),.023,fer,7)
  for k in range(4):
   xx=x-.69+k*.44
   box('Boîtier de pièces de rechange',xx,y+.138,80.33,.34,.188,.31,plast if k%2 else rust,.022)
   box('Repère papier de boîtier',xx,y+.149,80.495,.173,.066,.015,paper,.005)
for i in range(3):
 x=38.67;z=82.02+i*1.29
 box('Rack de pièces, casier profond',x,1.03,z,1.14,2.02,.87,fer,.034)
 for y in [.44,.94,1.47]:
  box('Caisson de récupération',x-.065,y,z,1.05,.37,.73,rust,.038)
  box('Joint et réserve du tiroir',x-.60,y,z,.021,.321,.665,rubber,.011)
  box('Façade pliée du tiroir',x-.619,y+.024,z,.035,.262,.63,enamel,.014)
  for zz in [z-.174,z+.174]:bar('Ancrage de tirette',(x-.624,y,zz),(x-.680,y,zz),.017,steel,8)
  bar('Tirette latérale',(x-.680,y,z-.174),(x-.680,y,z+.174),.017,steel,8)
  box('Plaquette mate de repérage',x-.641,y+.095,z-.165,.012,.034,.139,linen_dark,.004)
# Ventilation : cadre, volets à 45° et deux brides au plafond.
for z in [82.45,87.39]:
 box('Caison de reprise d’air',39.54,2.74,z,.73,.47,1.51,fer,.037)
 for k in range(9):box('Persienne de retour',39.126,2.735,z-.59+k*.147,.087,.32,.067,steel,.012)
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
bpy.ops.export_scene.gltf(filepath=str(out/'poste-radio.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'poste-radio.blend'),compress=True)

