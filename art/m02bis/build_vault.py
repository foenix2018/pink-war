"""PINK WARS — Coffre de données du Directoire, dimensions canoniques."""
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
plate=mat('Acier thermolaqué · tôle charbon',(.066,.082,.094),.65,.43)
silver=mat('Acier brossé · racks blindés',(.19,.235,.261),.56,.64)
base=mat('Carrelage technique · dalles de salle serveur',(.195,.229,.237),.68,.22)
chill=mat('Verre optique froid',(.093,.62,.75),.36,.1,2.4)
heat=mat('Voyants circuits haut régime',(.88,.16,.09),.44,0,1.6)
rub=mat('Caoutchouc de gaine noire',(.014,.028,.031),.8)
zone='CoffreSocle02'
slab(-27,-89.04,26.24,14.18,base)
for x,z,w,h,d in [(-27,-96.1,26.2,5.75,.28),(-27,-81.97,26.2,5.75,.34),(-40.1,-89, .32,5.75,14.1)]:
 box('Mur coupe-feu en panneaux structuraux',x,h*.5,z,w,h,d,beton,.068)
box('Plafond des modules coupe-feu',-27,5.63,-89,26.2,.35,14.15,plate,.057)
for j in range(10):
 x=-39.0+j*2.7
 for z in [-95.8,-82.25]:
  box('Joint et pilastre des cloisonnements',x,2.41,z,.38,4.74,.34,steel,.037)
for x in [-37,-33,-29,-25,-21,-17]:
 box('Traverse et fixation de réseau',x,4.95,-89,.32,.52,13.50,plate,.045)
 for z in [-93.55,-88.9,-84.4]:lamp(x,4.68,z,chill)
 for z in [-92.5,-86.05]:
  box('Goulotte au plafond et raidisseurs',x,4.52,z,3.15,.22,.33,silver,.039)
  for n in range(4):box('Fixation de plateau perforé',x-.9+n*.58,4.40,z,.18,.054,.46,steel,.010)
for w in range(6):
 x=-36.2+w*3.51
 for j in range(6):
  z=-94.63+j*2.15
  box('Joint de sol léger',x,.006,z,3.45,.009,.019,silver,.002)
def rack(x,z,i):
 box('Baie serveur à quatre montants',x,1.43,z,.96,2.73,1.48,plate,.036)
 for s in [-1,1]:
  for side in [-1,1]:
   box('Montant incrusté de baie',x+s*.43,1.41,z+side*.685,.087,2.76,.114,silver,.015)
  for j in range(8):
   zz=z+s*.733;y=.43+j*.263
   box('Tiroir de stockage en feuillure',x,y,zz,.78,.197,.025,silver,.021)
   box('Prise de tiroir horizontale',x-.22,y,zz+s*.023,.19,.063,.032,plate,.015)
   box('Fente de ventilation latérale',x+.19,y,zz+s*.022,.27,.046,.026,rub,.007)
   if (i+j)%3!=0:
    box('Témoin encastré de canal',x+.299,y+.06,zz+s*.014,.041,.032,.016,chill if (i+j)%4 else heat,.005)
 for xx in [x-.28,x+.28]:
  bar('Colonne de câblage et raccord',(xx,2.83,z),(xx,3.93,z),.045,rub,7)
for n,x in enumerate([-34,-30,-26]):
 zone=f'CoffreBaies{n}'
 for i in range(5):rack(x,-93.14+i*1.56,i+n)
 for i in range(3):
  z=-93.35+i*2.1
  tube('Faisceau rouge descendant bien ancré',[(x-.31,4.53,z-.52),(x-.26,4.19,z-.36),(x-.24,3.57,z),(x-.05,3.06,z+.29),(x+.14,2.80,z+.35)],.059,rust,8)
  for y in [3.2,3.75]:
   box('Bride de routage de câble',x-.20,y,z,.22,.11,.08,silver,.013)
zone='CoffrePoste02'
box('Ligne de terminal sur table de maintenance',-18.6,1.02,-85.36,2.25,.126,.78,silver,.050)
for x in [-19.45,-17.74]:
 box('Piétement creux avec renfort de fixation',x,.48,-85.36,.22,.91,.65,plate,.043)
box('Boîtier blindé du terminal',-18.51,1.43,-85.25,.92,.78,.19,plate,.076)
box('Surface translucide terminal',-18.51,1.45,-85.365,.77,.62,.034,chill,.017)
for i in range(5):
 box('Lignes d’interface · déchiffrement',-18.56,1.26+i*.094,-85.387,.53-.066*(i%3),.015,.009,steel,.002)
box('Module déchiffrable amovible',-18.74,1.11,-85.62,.28,.078,.26,rust,.019)
# Side fixture beside the removable module, with a clamp and test probes.
x,z=-19.35,-85.35
box('Berceau de diagnostic · semelle',x,1.109,z,.46,.058,.36,plate,.025)
for dx in [-.151,.151]:
 box('Berceau · mors isolants',x+dx,1.19,z,.069,.118,.296,rub,.014)
bar('Berceau · axe de serrage',(x-.216,1.18,z),(x+.216,1.18,z),.024,silver,10)
bar('Berceau · molette',(x+.211,1.18,z),(x+.261,1.18,z),.057,rust,12)
for dx in [-.05,.05]:
 tube('Sonde · cordon',[(x+dx,1.19,z+.13),(x+dx,1.26,z+.18),(x+.18+dx,1.108,z+.21)],.009,rub)
box('Porte-instruments à joint',(x+.01),.815,z,.34,.19,.41,plate,.026)
bar('Poignée rabattable du tiroir',(x-.101,.815,z-.222),(x+.101,.815,z-.222),.019,silver)

for x in [-22,-19,-16.5]:
 box('Unité de climatisation suspendue',x,3.97,-82.76,1.32,.68,.78,plate,.069)
 for i in range(7):
  box('Grille de soufflage à lames',x-.43+i*.14,3.94,-83.172,.068,.37,.036,silver,.008)
for x in [-37.59,-24.29,-18.95]:
 lamp(x,3.82,-95.868,heat)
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
bpy.ops.export_scene.gltf(filepath=str(out/'coffre-de-donnees.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'coffre-de-donnees.blend'),compress=True)

