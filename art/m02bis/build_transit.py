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
zone='PontTransit02'
# The deck is a structural truss with egress openings at the two stair landings.
box('Tablier porteur nervuré',0,11.82,-18,17.50,.36,4.10,wrought,.025)
for i in range(23):
 x=-8.36+i*.76
 box('Dalle métallique de marche à joint affleurant',x,11.988,-18,.747,.03,4.03,treads,.008)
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
box('Appareil de transit au centre du pont',0,12.41,-19.67,1.18,.79,.63,wrought,.073)
box('Écran du pont sous parement',0,12.88,-19.337,.83,.31,.05,green,.018)
bar('Conduit raccordé à la boîte',(0,12.26,-19.38),(0,12.26,-19.92),.078,rust,8)
# The rail accepts bolt-on route lanterns above the handrail, clear of the stair exits.
for x in [-4.7,3.8]:
 z=-20.05
 tube('Lanterne de tablier · bras recourbé',[(x,12.25,z),(x,13.43,z),(x,13.57,z+.14),(x,13.57,z+.24)],.030,steel)
 box('Lanterne · capot étanche',x,13.54,z+.28,.37,.14,.30,wrought,.025)
 box('Lanterne · diffuseur',x,13.459,z+.28,.27,.030,.20,white,.010)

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
box('Console sur son piétement et fourreau',-5,.64,-58.59,.66,1.22,.58,wrought,.056)
box('Écran rentrant de l’accès de transit',-5,1.15,-58.27,.48,.262,.074,cold,.019)
bar('Câble principal au sol, protégé',(-5,.060,-58.7),(-5,.060,-60.7),.048,rust,8)
# Service intercom mounted beside the gate, with a folded hinge and cable gland.
x,z=-7.085,-63.17
box('Interphone · platine contre le mur',x,1.53,z,.075,.52,.33,wrought,.019)
box('Interphone · face vissée',x+.047,1.53,z,.046,.446,.264,steel,.016)
for row in range(5):
 box('Interphone · fente de haut-parleur',x+.073,1.563+row*.026,z,.010,.009,.169,wrought,.002)
bar('Interphone · bouton protégé',(x+.068,1.399,z),(x+.10,1.399,z),.038,ochre,10)
tube('Interphone · conduite',[(x,1.25,z),(x,1.05,z),(x,.99,z-.17),(x,.99,z-.52)],.021,steel)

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

