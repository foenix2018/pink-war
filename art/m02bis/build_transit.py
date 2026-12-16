"""Passerelles de maintenance et sas de la tour du Transit, aux cotes du parcours."""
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
asphalt=mat('Asphalte humide · Bas-Niveaux',(.054,.064,.071),.48)
cold=mat('Diffuseur industriel froid',(.60,.78,.85),.50,0,1.8)
wrought=mat('Acier thermolaqué · tôle charbon',(.052,.073,.080),.65,.43)
treads=mat('Acier brossé · plancher antidérapant',(.151,.178,.174),.58,.65)
gateplate=mat('Acier peint · accès du Directoire',(.204,.088,.054),.57,.54)
vent=mat('Caoutchouc des joints',(.025,.027,.026),.87)
zone='RouteTransit02'
slab(0,-56.17,27.5,27.04,asphalt)
for s in [-1,1]:
 for z in [-44,-47,-50,-53,-56,-59]:
  box('Dalle de trottoir jointoyée',s*10.51,-.029,z,5.62,.145,2.96,beton,.020)
 for z in [-48.15,-56.4]:
  box('Retour de soutènement à assise',s*13.70,2.7,z,.65,5.4,8.35,beton,.075)
  box('Console appareillée du soutènement',s*13.37,2.80,z,.32,4.87,.68,wrought,.060)
  lamp(s*12.98,3.8,z,amber)
 box('Jambage du passage sous la ligne',s*11.88,2.81,-42.48,3.76,5.62,.52,beton,.066)
for x,z,w,d in [(9.63,-54.1,2.2,4.2),(-10.28,-50.75,2.3,5.10)]:
 box('Îlot technique arrêté par un socle',x,.13,z,w,.26,d,beton,.065)
 box('Capot de distribution compartimenté',x,1.10,z,w*.88,1.68,d*.92,wrought,.095)
 for zz in [-.25,.25]:
  for n in range(7):box('Persienne de refroidissement repliée',x-w*.46,1.06+n*.075,z+zz*d,.07,.040,d*.33,treads,.010)
 for j in [-1,1]:
  bar('Poignée des trappes',(x+w*.457,1.36,z+j*d*.27),(x+w*.457,1.66,z+j*d*.27),.032,steel)
for i in range(5):
 for z in [-47.26,-57.21]:
  box('Marquage au sol usé',-.52+i*.24,.008,z,.128,.008,.28,ochre,.006)
# Side rails, post shoes and steel channel. Use the same dimensions as m02bis-transit.js.
def rail(x,z1,y1,z2,y2,side):
 for h in (.48,1.115):bar('Lisse continue avec about fermé',(x,y1+h,z1),(x,y2+h,z2),.045 if h>1 else .027,steel,8)
 count=math.ceil(abs(z2-z1)/1.62)
 for i in range(count+1):
  t=i/count;z=z1+t*(z2-z1);y=y1+t*(y2-y1)
  bar('Montant du garde-corps',(x,y-.025,z),(x,y+1.12,z),.038,wrought,8)
  box('Plat de fixation au limon',x,y+.032,z,.139,.072,.163,steel,.016)
 bar('Goulotte de câblage sous limon',(x+side*.063,y1-.22,z1),(x+side*.063,y2-.22,z2),.042,rust,8)
def beam(x,z1,y1,z2,y2):
 # Real channel section with two flanges following the incline.
 for h,w in ((-.08,.15),(-.32,.19),(-.20,.10)):
  a=Vector(v(x,y1+h,z1));b=Vector(v(x,y2+h,z2));length=(b-a).length
  ob=box('Limon acier à ailes rapportées',0,0,0,w,length,.093 if w>.10 else .24,wrought)
  ob.location=(a+b)*.5;ob.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
def flight(section,x,start,finish,up):
 global zone
 zone=section;z=start;y=0 if up else 12;dy=.2 if up else -.2;run=(start-finish-1.88)/3
 for n in range(3):
  dz=run/20
  for i in range(20):
   yy=y+(i+(1 if up else 0))*dy;zz=z-dz*(i+.5)
   box('Marche pliée avec contremarche compacte',x,yy-.104,zz,2.58,.208,dz+.004,wrought,.012)
   box('Bordure de marche antidérapante',x,yy-.014,zz+(dz*.445 if up else -dz*.445),2.52,.027,.062,treads,.007)
   if i in (0,19):box('Bande de vigilance incorporée',x,yy+.003,zz,2.39,.012,.052,ochre,.004)
  for s in [-1,1]:rail(x+s*1.283,z,y,z-run,y+20*dy,s);beam(x+s*1.075,z,y,z-run,y+20*dy)
  z-=run;y+=20*dy
  if n<2:
   box('Palier en tôle nervurée',x,y-.116,z-.47,2.60,.236,.95,treads,.026)
   for s in [-1,1]:rail(x+s*1.283,z,y,z-.94,y,s)
   for k in range(4):box('Raidisseur inférieur de palier',x,y-.28,z-.14-k*.22,2.58,.104,.11,wrought,.010)
   z-=.94
flight('Montee02',7.45,9,-15.95,True)
flight('Descente02',-7.45,-20.05,-46.55,False)
# Dress only the entry to the stair. The original clinched treads and
# movement dimensions remain unchanged, so there is no clipping across the width.
zone='Montee02'
zinc=mat('HELIX · acier galvanisé des semelles',(.234,.266,.277),.58,.65)
slate=mat('HELIX · acier patiné des longerons',(.080,.112,.127),.63,.53)
for x in [6.16,8.74]:
 box('Semelle du garde-corps au pied d’escalier',x,.031,8.866,.269,.060,.403,slate,.012)
 for dx in [-.097,.097]:
  for dz in [-.140,.140]:bar('Goujon de semelle avec tête acier',(x+dx,.055,8.866+dz),(x+dx,.079,8.866+dz),.021,zinc,6)
 shifted=x+(-.055 if x<7 else .055)
 box('Platine verticale repliée de pied de limon',x,.148,8.664,.261,.20,.16,zinc,.016)
 tube('Fourreau d’arrivée sous le limon',[(shifted,.063,9.023),(shifted,.063,8.829),(shifted,.147,8.657),(shifted,.492,7.925)],.032,slate,8)
 for y,z in [(.194,8.48),(.524,7.82),(.913,7.056), (1.30,6.31)]:
  box('Gousset plat riveté du garde-corps',x,y,z,.135,.188,.095,slate,.012)
  for dy in [-.055,.052]:bar('Rivet de gousset',(x-.06,y+dy,z),(x+.063,y+dy,z),.015,zinc,6)
zone='PontTransit02'
deck=mat('Transit · tôle galvanisée grenaillée',(.136,.172,.184),.62,.59)
deck_edge=mat('Transit · acier carbone des traverses',(.074,.096,.106),.66,.57)
deck_seal=mat('Transit · graphite des joints',(.025,.033,.039),.93)
indicator=mat('Transit · diode de balisage opale',(.40,.64,.70),.50,0,1.08)
panel=mat('Transit · écran graphite',(.028,.062,.071),.42,.19)
ink=mat('Transit · affichage bleuté',(.151,.493,.553),.48,0,1.28)
lens=mat('Transit · verre optique',(.204,.349,.385),.23,.12)
lens.surface_render_method='BLENDED'
lens.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.28
# The deck is a structural truss with egress openings at the two stair landings.
box('Tablier porteur nervuré',0,11.82,-18,17.50,.344,4.10,wrought,.025)
for i in range(23):
 x=-8.36+i*.76
 box('Dalle métallique de marche à joint affleurant',x,11.987,-18,.747,.026,4.03,deck,.006)
 if i%2==0:
  for z in [-19.75,-16.25]:
   for dx in [-.27,.27]:
    bar('Vis de platelage affleurante',(x+dx,11.994,z),(x+dx,12.004,z),.019,zinc,6)
 if i in (0,22):box('Plaque de raccord en bout de tablier',x,12.001,-18,.087,.007,3.98,deck_edge,.003)
 box('Entretoise de pont',x,11.38,-18,.133,.244,4.16,wrought,.026)
for z in [-20.05,-15.95]:
 for y in [10.47,11.56]:
  bar('Membrure longitudinale du treillis',(-8.78,y,z),(8.78,y,z),.130,wrought,8)
 for i in range(12):
  x=-8.78+i*1.46
  bar('Diagonale assemblée à gousset',(x,10.47+(i%2)*1.09,z),(x+1.46,10.47+((i+1)%2)*1.09,z),.092,steel,7)
 for a,b in ([(-8.75,6.15)] if z==-15.95 else [(-6.15,8.75)]):
  for h in (.50,1.12):bar('Barrière du tablier avec passage aux escaliers',(a,12+h,z),(b,12+h,z),.044,steel,8)
  for i in range(10):
   x=a+(b-a)*i/9
   bar('Poteau de platine du pont',(x,12,z),(x,13.13,z),.041,wrought,8)
   box('Selle soudée du poteau de rambarde',x,12.022,z,.136,.053,.133,deck_edge,.010)
   if i%2==0:
    for dx in [-.041,.041]:bar('Goujon de selle',(x+dx,12.043,z),(x+dx,12.061,z),.015,zinc,6)
 for i in [1,4,7,10]:
  x=-8.78+i*1.46
  box('Gousset de liaison du treillis',x,11.525,z,.48,.29,.135,deck_edge,.012)
  for dx in [-.146,.146]:
   for y in [11.448,11.582]:
    zz=z+(-.073 if z<-18 else .073)
    bar('Tête de rivet du gousset',(x+dx,y,zz-.015),(x+dx,y,zz+.015),.018,zinc,6)
for x in [-8.75,8.75]:rail(x,-20.05,12,-15.95,12,1 if x>0 else -1)
for x,z,h in [(-7.45,5.2,7.20),(7.45,-10.3,9.05),(-7.45,-29.36,7.31),(-7.45,-39.25,2.96)]:
 # First pair are street columns, visually distinct from staircase underside.
 yy=h if not (x<0 and z>0) else 6.9
 box('Massif de fondation chanfreiné',x,.20,z,.98,.40,.98,beton,.070)
 box('Fût boulonné et épaulement',x,(yy+.35)/2,z,.49,yy-.35,.51,wrought,.042)
 box('Tête de poteau et pièce d’appui',x,yy-.14,z,.84,.25,.85,steel,.049)
 if x<0 and z>0:
  lamp(x,yy-.38,z,cold)
# Two main bridge supports behind decorative tall columns, never in the walkable stair face.
for x in [-11.9,11.9]:
 box('Ancrage du treillis à la façade',x,10.69,-18,4.6,1.14,2.2,beton,.13)
 bar('Contrefiche du pont à la façade',(x,7.3,-18),(x*.70,10.68,-18),.18,wrought,8)
for x in [-4.3,4.3]:
 for z in [-19.80,-16.2]:
  lamp(x,10.54,z,cold)
box('Console de passerelle · socle fixé au tablier',0,12.052,-19.67,1.19,.103,.621,deck_edge,.013)
box('Console de passerelle · étai replié',0,12.412,-19.69,1.10,.691,.545,deck_edge,.032)
box('Cadre inox de la console du pont',0,12.835,-19.64,1.19,.329,.557,deck,.032)
box('Matrice encastrée de la console du pont',0,12.839,-19.355,.963,.240,.023,panel,.013)
for j in range(8):
 x=-.40+j*.109
 box('Segment de l’état du réseau',x,12.816+(.025 if j%2 else 0),-19.340,.059,.089+.021*(j%3),.007,ink,.003)
box('Verre satiné de la console du pont',0,12.837,-19.331,.952,.230,.010,lens,.006)
tube('Raccord de la console dans la rive',[(0,12.37,-19.89),(0,12.17,-19.98),(0,11.92,-20.01)],.043,slate,8)
zone='Descente02'
# Subtle markers bolted to the outside of the stringer at deck and landings.
for z,y in [(-20.36,11.82),(-28.19,8.04),(-36.79,4.08),(-45.92,.56)]:
 for x,side in [(-8.75,-1),(-6.15,1)]:
  box('Collier sur limon de descente',x,y-.046,z,.198,.130,.166,deck_edge,.014)
  box('Balisage encastré au bout du palier',x,y+.065,z,.151,.093,.233,deck_edge,.019)
  box('Verre opale du balisage latéral',x-side*.075,y+.070,z,.019,.042,.137,indicator,.006)
zone='SasTransit02'
# Plinth, rebates, ribs and an actual aperture to the vestibule.
for x,w in [(-10.52,6.42),(5.47,16.56)]:
 box('Massif latéral de la tour entrouvrable',x,3.86,-61.34,w,7.72,1.15,beton,.095)
 for i in range(3):
  xx=x+(i-1)*w*.29
  box('Contrefort avec semelle',xx,3.5,-60.72,.47,7.0,.38,steel,.046)
box('Linteau d’acier sur l’ouverture',-5,4.24,-61.00,4.43,1.15,.88,wrought,.079)
box('Façade supérieure à retrait',-5,6.21,-61.41,4.55,3.42,.96,beton,.091)
for x in [-7.19,-2.81]:
 box('Montant à glissière et butée',x,2.09,-61.0,.26,4.18,.71,wrought,.035)
 box('Rail de service du vantail',x,2.03,-60.635,.076,4.03,.026,steel,.009)
 box('Paroi du vestibule',x,2.18,-64.62,.15,4.36,7.7,beton,.026)
 lamp(x,3.08,-60.34,amber,'z')
box('Plafond armé du vestibule',-5,4.27,-64.8,4.56,.36,7.25,wrought,.043)
zone='TransitFond02'
box('Panneau intérieur vers le prochain secteur',-5,1.99,-68.72,4.57,3.98,.38,wrought,.055)
zone='SasTransit02'
lamp(-5,3.97,-65.29,white)
# Sas: mount the reader directly on the left concrete pier, facing the
# approaching player. No floor pedestal or cables remain across the opening.
cx,front=-7.90,-60.59
box('Platine du lecteur chevillée au massif',cx,1.235,-60.759,.665,.575,.087,deck_edge,.032)
for x in [cx-.269,cx+.269]:
 for y in [1.029,1.442]:bar('Vis captive sur la platine murale',(x,y,-60.718),(x,y,-60.688),.026,zinc,6)
box('Boîtier du pupitre mural',cx,1.242,-60.662,.583,.419,.173,deck,.025)
box('Matrice protégée du pupitre',cx,1.291,front,.489,.194,.026,panel,.010)
for j in range(4):
 box('État des verrous sur le pupitre',cx-.145+j*.096,1.282,front+.015,.061,.041,.007,ink,.004)
box('Verre optique encastré du pupitre',cx,1.290,front+.023,.486,.186,.012,lens,.008)
for dx in [-.201,-.072,.061,.192]:
 box('Touche physique de la commande de sas',cx+dx,1.089,front+.015,.068,.041,.035,zinc,.006)
# Cable enters above the reader and follows the facade into the side rail.
tube('Montée de gaine vers le vantail',[(cx,1.443,-60.697),(cx,2.01,-60.711),(cx,3.54,-60.711),(-7.74,3.76,-60.708),(-6.87,3.76,-60.708),(-6.87,3.76,-60.93)],.041,zinc,8)
for y in [1.87,2.57,3.32]:box('Collier de fixation sur le massif',cx,y,-60.744,.133,.079,.102,deck_edge,.009)
box('Collier sur départ du rail',-6.859,3.76,-60.71,.133,.079,.102,deck_edge,.009)
for z in [-61.77,-63.54,-65.94,-67.64]:
 for x in [-6.83,-3.17]:box('Plinthe de protection dans le vestibule',x,.12,z,.086,.164,1.53,deck_edge,.009)
for z in [-62.44,-64.15,-66.53,-68.11]:
 box('Joint transversal du sas',-5,.0031,z,3.58,.004,.021,deck_seal)
zone='TransitVantail02'
box('Vantail mobile à doubles nervures',-5,1.89,-61.035,4.31,3.78,.24,wrought,.048)
for i in range(7):
 box('Panneau blindé et pli de raidissement',-5,.23+i*.51,-60.902,4.03,.454,.095,gateplate,.037)
for x in [-6.83,-3.17]:
 bar('Arêtier extérieur du vantail',(x,.11,-60.83),(x,3.65,-60.83),.065,steel)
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
bpy.ops.export_scene.gltf(filepath=str(out/'passerelles-et-transit.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'passerelles-et-transit.blend'),compress=True)

