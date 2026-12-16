"""Marché couvert des Épars, dimensions en mètres."""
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
zone='Marche02'
market_deck=mat('Marché · acier patiné des comptoirs',(.105,.131,.137),.49,.62)
market_rail=mat('Marché · acier galvanisé des armatures',(.211,.236,.241),.51,.64)
market_joint=mat('Marché · joint fin en graphite',(.036,.042,.047),.94)
market_stock=mat('Marché · composite gris ardoise',(.135,.167,.171),.74,.19)
slab(-9,89,42,18,seuil)
# Recessed-looking expansion cuts trace the two banks of stalls. Stop at
# the service drains, the central gate threshold and the existing walls.
for z in [83.94,88.62,94.08]:
 box('Joint longitudinal de dalle',-9,.0025,z,41.28,.0026,.020,market_joint)
for a,b,stops in [(80.34,83.94,[-24.32,-16.13,-9.41,1.34,7.86]),
 (84.59,88.62,[-27.19,-21.42,-14.15,-7.01,1.22,8.4]),
 (88.62,93.31,[-23.66,-17.07,-10.65,-4.18,3.54,10.48]),
 (94.08,97.68,[-26.91,-20.71,-14.12,-6.47,1.91,8.51])]:
 for x in stops:box('Coupe transversale décalée',x,.0025,(a+b)/2,.019,.0026,b-a-.026,market_joint)

slab(0,79.18,6.12,1.66,seuil)
for x in [-3.02,3.02]:box("Parapet du seuil de l’enclave",x,.68,79.12,.30,1.37,1.87,beton,.029)
canvas=[mat('Toile de stand · '+str(i),c) for i,c in enumerate([(.30,.099,.085),(.23,.298,.256),(.32,.260,.141),(.182,.225,.278)])]
blackglass=mat('Vitrage armé · verrière bleue',(.34,.55,.65),.37,.11)
blackglass.surface_render_method='BLENDED'
blackglass.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.21
def arch(z):return 7.30+1.93*math.sqrt(max(0,1-((z-89)/9.0)**2))
def quad(name,world,m):
 obj(name,[v(*p) for p in world],[(0,1,2,3)],m)
for z in [80,98]:
 if z==80:
  for x,w in [(-16.5,27),(7.5,9)]:
   box('Voile nord avec quai de sortie',x,3.36,z,w,6.72,.45,beton,.047)
  box('Linteau porteur côté rue',0,5.58,z,6.58,2.24,.63,beton,.045)
 else:
  box('Voile sud du marché',-9,3.43,z,42.33,6.86,.48,beton,.039)
box('Fond de halle et appui de verrière',-30,4.21,89,.42,8.44,18.3,beton,.045)
for z,d in [(84.8,9.6),(95.9,4.2)]:box('Mur est de séparation des réseaux',12,3.63,z,.36,7.23,d,beton,.034)
box('Poutre à l’entrée du couloir',12,4.63,92,.51,3.54,4.04,beton,.045)
for x in [-28.8,-23.25,-17.7,-12.15,-6.6,-1.05,4.5,10.05]:
 for z in [80.29,97.71]:
  pillar(x,z,7.39)
  for y in [2.28,5.28,7.49]:box('Renfort de pied de portique',x,y,z,.42,.15,.41,steel,.026)
 for j in range(12):
  z=80.07+j*17.86/12;zz=80.07+(j+1)*17.86/12
  bar('Arc principal en profilé cintré',(x,arch(z),z),(x,arch(zz),zz),.11,fer,9)
  bar('Sous-face treillis de la verrière',(x,arch(z)-.31,z),(x,arch(zz)-.31,zz),.063,steel,7)
  if j%2==0:bar('Raidisseur diagonal du portique',(x,arch(z)-.31,z),(x,arch(zz),zz),.046,steel,7)
# Le bandeau vitré ferme les vides sous les arcs du marché.
for z in [80.17,97.83]:
 for i in range(14):
  x=-29.98+i*3;xx=x+2.99
  quad('Imposte armée étanche entre portiques',[(x,6.70,z),(xx,6.70,z),(xx,arch(z)+.018,z),(x,arch(z)+.018,z)],blackglass)
  for y in [6.82,7.36]:
   bar('Longeron au droit de la jonction toiture',(x,y,z),(xx,y,z),.063,fer,8)
# Retour du pignon frontal, au-dessus du linteau, jusqu’aux rails cintrés.
for q,x in enumerate([-28,-25.1,-19.4,-12.84,-5.51,8.0]):
 for j in range(2):
  y=2.8+j*.8
  z=80.29 if q%2 else 97.68
  box('Caisson de ventilation intégré au mur',x,y,z,1.97,.59,.19,fer,.029)
  for k in range(8):
   box('Lamelle inclinée du ventilateur',x-.78+k*.22,y,z+(.12 if q%2 else -.12),.109,.43,.037,steel,.009)
for n in range(15):
 x=-29.8+n*2.75;xx=x+2.75
 for j in range(10):
  z=80.1+j*1.78;zz=z+1.78
  bar('Glissière de vitrage',(x,arch(z),z),(xx,arch(z),z),.044,fer,7)
  if n in [7,8] and 3<=j<=7 and (n+j)%4==0:continue
  matl=blackglass if 1<j<8 and n in [2,3,7,8,11,12] else fer
  quad('Verre en feuillure' if matl==blackglass else 'Couverture à joints debout',
   [(x,arch(z)+.017,z),(xx,arch(z)+.017,z),(xx,arch(zz)+.017,zz),(x,arch(zz)+.017,zz)],matl)
for x,z in [(-27,84.8),(-22,94.9),(-16,84.8),(-10,95.3),(-4.3,84.7),(1.6,94.7),(7.8,97.3)]:
 for dx in [-.54,.54]:
  bar('Suspente de diffuseur',(x+dx,4.65,z),(x+dx,arch(z)-.21,z),.032,steel,7)
 lamp(x,4.65,z,pink if z>90 else amber)
for x in [-26,-19.7,-13.1,-6.3,3.8,9.2]:
 for z in [84.46,93.43]:
  box('Rigole technique avec cadre',x,.006,z,3.73,.021,.190,fer,.009)
  for j in range(22):box('Barre de caniveau',x-1.74+j*.165,.009,z,.041,.031,.173,steel)
def stall(x,z,i):
 sign=1 if z<89 else -1
 for dx in [-1.25,1.25]:
  for dz in [-.56,.60]:bar('Montant vissé de stand',(x+dx,.025,z+dz),(x+dx,2.53,z+dz),.05,fer,8)
 box('Plateau ancien en acier satiné',x,.96,z,2.64,.15,1.21,market_deck,.037)
 box('Chant plié du comptoir',x,.958,z+sign*.596,2.54,.069,.043,market_rail,.009)
 box('Tablier déposé sur le châssis',x,.808,z+sign*.488,2.26,.162,.061,market_deck,.012)
 for dx in [-1.18,1.18]:
  for dz in [-.53,.54]:box('Semelle du pied de l’étal',x+dx,.015,z+dz,.124,.027,.093,market_rail)
 for dx in [-1.16,1.16]:
  box('Flanc en panneau avec zone pied',x+dx,.48,z,.10,.85,1.13,fer,.023)
 box('Arrière étal et casiers',x,.44,z-sign*.51,2.28,.71,.12,plast,.029)
 for j in range(5):
  xx=x-1.11+j*.48
  box('Casier avec poignée de récupération',xx,.67,z-sign*.30,.37,.31,.34,steel,.035)
  bar('Tirette vissée',(xx-.106,.71,z-sign*.08),(xx+.106,.71,z-sign*.08),.018,fer)
 # Tubular awning frame and tensioned, naturally bowed canvas rather
 # than disconnected flags. Cloth settles between tied front uprights.
 for dx in [-1.25,1.25]:
  a=(x+dx,2.48,z-sign*.64);b=(x+dx,2.22,z+sign*.87)
  bar('Bras incliné de l’auvent',a,b,.034,market_rail,7)
  tube('Fixation de l’auvent au montant avant',[b,(x+dx,2.27,z+sign*.57)],.023,market_rail,7)
  bar('Jambe de force intérieure',(x+dx,2.22,z-sign*.59),(x+dx*.79,2.45,z-sign*.59),.022,market_rail,6)
 for t,h in [(-.646,2.48),(.877,2.22)]:
  bar('Barre transversale de mise en tension',(x-1.29,h,z+sign*t),(x+1.29,h,z+sign*t),.027,market_rail,7)
 def cloth_point(n,j):
  u=n/12;v=j/4
  cx=x+(u-.5)*2.73
  duck=.105*math.sin(math.pi*v)*math.sin(math.pi*u)**1.4
  wave=.021*math.sin(5.5*math.pi*u+i)*math.sin(math.pi*v)
  return (cx,2.508-.257*v-duck+wave,z+sign*(-.669+1.571*v))
 for n in range(12):
  for j in range(4):
   quad('Toile tendue de récupération',[cloth_point(n,j),cloth_point(n+1,j),cloth_point(n+1,j+1),cloth_point(n,j+1)],canvas[i%4])
  def edge(k):
   px,py,pz=cloth_point(k,4)
   return (px,py-(.111+.032*math.sin(k*math.pi/12)),pz+sign*.022)
  quad('Ourlet de l’auvent',[cloth_point(n,4),cloth_point(n+1,4),edge(n+1),edge(n)],canvas[i%4])
 for n in [2,10]:
  tube('Cordage de la rive d’auvent',[cloth_point(n,j) for j in range(5)],.007,cloth,5)
 for j in range(3):
  xx=x-.83+j*.79
  box('Plateau de récupération',xx,1.072,z-sign*.19,.68,.069,.51,steel,.021)
  for k in range(3):
   cx=xx-.20+k*.19;cz=z-sign*.18
   if i in (0,3,7):
    # Refilled canteens, an identifiable shoulder and recoverable screw cap.
    h=.22+.025*((k+j)%3);r=.062
    bar('Gourde reconditionnée',(cx,1.106,cz),(cx,1.085+h,cz),r,blankets[(j+k)%3],8)
    bar('Épaulement biseauté de la gourde',(cx,1.085+h,cz),(cx,1.117+h,cz),.044,blankets[(j+k)%3],8)
    bar('Bouchon cannelé',(cx,1.116+h,cz),(cx,1.144+h,cz),.028,steel,8)
   elif i in (2,4,8):
    h=.090+.035*(k%2)
    bar('Boîte de ration sertie',(cx,1.106,cz),(cx,1.10+h,cz),.063,steel,8)
    bar('Étiquette ocre de ration',(cx,1.12,cz),(cx,1.083+h,cz),.0635,ochre,8)
    bar('Couvercle rebordé',(cx,1.10+h,cz),(cx,1.121+h,cz),.065,steel,8)
   else:
    # Textile de récupération, tenu par une sangle, pas un volume de rangement générique.
    wax(cx,1.151,cz,.148,.073,.15,blankets[(j+k)%3])
    box('Sangle du paquet',cx,1.185,cz,.031,.014,.15,cloth,.004)
# All stalls sit out of the traversable middle aisle.
for i,(x,z) in enumerate([(-26.4,82.51),(-20.1,82.51),(-13.81,82.51),(-7.3,82.51),(-25.5,95.43),(-18.9,95.43),(-12.2,95.43),(-5.3,95.43),(4.1,95.43)]):stall(x,z,i)
for x,z in [(-27.03,81.48),(-20.24,81.48),(-13.49,81.48),(-7.3,81.48),(-18.7,96.44),(-12.12,96.44),(-5.3,96.44)]:
 for y in [1.01,1.73]:
  box('Rayonnage du fond de stand',x,y,z,2.38,.085,.38,steel,.015)
  for j in range(5):
   xx=x-1.0+j*.49
   box('Boîte de rations',xx,y+.146,z,.34,.199,.29,blankets[j%3],.019)
   box('Marquage de stock',xx,y+.175,z+(.155 if z<89 else -.155),.151,.053,.015,paper,.003)
 for dx in [-1.04,1.04]:
  bar('Équerre de rayonnage',(x+dx,.41,z),(x+dx,1.75,z),.037,fer,7)
# Bulk stock as waist-height playable cover and a narrow survivor worktable.
for x,z in [(-25.4,88.95),(-19.1,87.82),(-12.55,91.89),(-6.60,87.61),(2.81,89.41),(-23.19,85.04),(-15.27,94.08),(-4.37,93.59),(6.09,96.34)]:
 for y in [.19,.61]:
  box('Caisse rigide de récupération',x,y,z,1.19,.367,.746,market_stock,.041)
  for zz in [-.355,.355]:
   for yy in [-.138,.118]:box('Nervure du coffre empilable',x,y+yy,z+zz,1.12,.042,.033,market_deck)
  for d in [-.30,.30]:
   box('Verrou affleurant du couvercle',x+d,y+.103,z+.371,.101,.099,.037,market_rail)
  box('Rebord rigide d’empilage',x,y+.17,z,1.198,.055,.774,market_deck)
  for dx in [-.47,.47]:box('Collier acier de la caisse',x+dx,y,z, .092,.406,.80,steel,.015)
 for y in [.51,.70]:bar('Poignée des caisses',(x-.14,y,z+.395),(x+.14,y,z+.395),.021,fer)
for x,z in [(7.80,84.27),(-27.45,85.45)]:
 box('Table commune · plateau à chants',x,.87,z,1.70,.124,.74,wood,.035)
 for dx in [-.74,.74]:
  for dz in [-.29,.29]:bar('Jambe de table',(x+dx,.02,z+dz),(x+dx,.82,z+dz),.046,fer,7)
 for j in range(3):
  box('Cahier de rations',x-.46+j*.41,.956,z,.27,.030,.24,paper,.011)
# Work against the shell, never inside the collision envelope of the aisle.
for z in [83.62,89.07,94.43]:
 box('Encadrement industriel du comptoir fermé',-29.820,2.38,z,.18,4.52,4.76,fer,.027)
 box('Seuil haut du contrevent',-29.690,.31,z,.25,.23,4.75,beton,.024)
 for face in [-1,1]:
  zz=z+face*2.00
  box('Guide latéral avec tôle repliée',-29.660,1.89,zz,.101,3.05,.14,steel,.016)
 for j in range(16):
  y=.55+j*.171
  # Cap profile catches the cold leak from the clerestory.
  box('Lame à nervure du contrevent',-29.675,y,z,.082,.151,3.81,rust if j%7==3 else steel,.012)
 box('Traverse et poignée fermée',-29.610,.67,z,.09,.13,3.76,fer,.023)
 bar('Poignée provisoire de l’étal',(-29.568,.68,z-.20),(-29.568,.68,z+.20),.026,steel,7)
 box('Verre dépoli encastré au-dessus du comptoir',-29.700,3.74,z,.075,.64,3.88,blackglass,.014)
 for zed in [z-.96,z,z+.96]:
  box('Petit-bois du verre dépoli',-29.640,3.75,zed,.085,.67,.041,fer,.007)
for z in [81.38,86.33,91.86,96.79]:
 bar('Descente d’eau pluviale',(-29.790,6.51,z),(-29.790,.47,z),.072,steel,8)
 tube('Coude vers la rigole de la façade', [(-29.790,.47,z),(-29.790,.24,z),(-29.790,.094,z+.14)], .072,steel,8)
 for y in [1.32,3.43,5.69]:box('Collier scellé dans la façade',-29.850,y,z,.20,.079,.186,fer,.012)
# Pendant low-voltage trunk and visible branch to the gate. Keep all sections above head clearance.
tube('Chemin de câbles du marché', [(-21.0,4.48,80.39),(-8.0,4.48,80.39),(2.8,4.48,80.39),(4.5,4.48,80.39),(4.5,3.28,80.39)],.071,fer,8)
for x in [-20.6,-16.2,-11.8,-7.3,-1.7,4.42]:
 box('Console murale du réseau apparent',x,4.48,80.41,.24,.14,.29,steel,.012)
# Local work lamp and physical service plate. No destination sign or floor aid.
lamp(4.66,3.07,80.65,amber)
box('Appui de luminaire sur mur',4.66,3.14,80.34,.66,.20,.30,fer,.019)
for x in [-3.15,3.15]:
 box('Jambage ancré de la grille',x,2.38,80.03,.31,4.81,.49,fer,.031)
 box('Renfort (grille)',x,.9,80.14,.47,1.78,.44,steel,.027)
box('Capot d’entraînement de la grille',0,4.55,80.04,6.27,.79,.64,fer,.043)
zone='MarketExit'
for x in range(-28,29,2):
 xx=x*.10;bar('Barreau vertical de la grille',(xx,.008,80.04),(xx,4.2,80.04),.038,steel,7)
for y in [.091,.62,1.89,3.27,4.18]:box('Traverse renforcée de sortie',0,y,80.038,5.99,.148,.13,fer,.023)
zone='MarketCrank'
box('Support chevillé de manivelle',4.6,.59,81.29,.41,1.16,.41,fer,.040)
bar('Pivot graisseux',(4.60,1.18,81.28),(4.60,1.18,81.52),.145,steel,14)
box('Coffret de renvoi moulé',4.60,.91,81.29,.49,.59,.43,rust,.052)
box('Plaque de visite en retrait',4.60,.91,81.511,.367,.405,.047,fer,.029)
for dx in [-.143,.143]:
 for dy in [-.166,.166]:
  bar('Tête de fixation du renvoi',(4.6+dx,.91+dy,81.532),(4.6+dx,.91+dy,81.552),.024,steel,6)
box('Plaque de raccordement de levage',4.85,1.64,80.36,.40,.52,.15,fer,.032)
box('Voyant de position de la grille',4.85,1.78,80.439,.150,.071,.029,amber,.010)
zone='MarketWheel'
for j in range(16):
 a=j*math.tau/16;b=(j+1)*math.tau/16
 bar('Volant de levage',(4.60+.261*math.cos(a),1.18+.261*math.sin(a),81.54),(4.60+.261*math.cos(b),1.18+.261*math.sin(b),81.54),.038,steel,7)
for dx,dy in [(0,.18),(.16,-.09),(-.16,-.09)]:
 bar('Rayon du volant',(4.6,1.18,81.544),(4.6+dx,1.18+dy,81.544),.036,fer,7)
bar('Poignée tournante du volant',(4.857,1.18,81.526),(4.857,1.18,81.693),.047,rubber,10)
zone='Marche02'
tube('Arbre de transmission de grille',[(4.6,1.18,81.36),(4.6,1.66,80.44),(3.70,2.5,80.24),(3.44,4.44,80.19),(2.88,4.51,80.19)],.045,steel,8)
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
bpy.ops.export_scene.gltf(filepath=str(out/'marche-couvert.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'marche-couvert.blend'),compress=True)

