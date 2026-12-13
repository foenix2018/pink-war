"""Porche et pignon vitré des Archives végétales (complément Blender, repère monde, mètres)."""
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
zone='Archives09'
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
# Metre-scale cross-section. Walkable ramp is paired exactly with archiveGround().
slab=mat('Patine du béton fracassé · dalles humides d’archives',(.171,.176,.154),.42)
ash=mat('Patine du béton fracassé · pierre calcaire aux joints ouverts',(.335,.315,.248),.87)
wall=mat('Patine du béton fracassé · maçonnerie des archives',(.245,.251,.210),.87)
iron=mat('Acier thermolaqué · tôle charbon',(.096,.132,.122),.76,.39)
bronze=mat('Métal nu rouille · laiton patiné',(.335,.239,.123),.59,.43)
brown=mat('Bois · chêne assombri',(.252,.159,.097),.73)
brown2=mat('Bois · noyer de meuble d’herbier',(.174,.089,.056),.67)
sedge=mat('Habitat sec · terre et écorce',(.097,.066,.047),.94)
ivory=mat('Papier jauni · planches botaniques',(.61,.525,.366),.87)
white=mat('Diffusion froide des verrières',(.72,.79,.69),.59,0,1.3)
lamp=mat('Cristal ambre du bureau',(.90,.52,.163),.44,0,3.8)
violet=mat('Balise de porte ancienne',(.61,.14,.27),.55,0,1.8)
leaves=[mat('Feuillage travaillant '+str(i),c,.86) for i,c in enumerate([(.079,.157,.058),(.147,.242,.067),(.126,.190,.075),(.226,.269,.094),(.184,.135,.071)])]
petals=[mat('Corolle '+str(i),c,.82) for i,c in enumerate([(.61,.24,.31),(.44,.15,.25),(.68,.40,.45),(.34,.127,.236)])]
books=[mat('Reliure de registre '+str(i),c,.84) for i,c in enumerate([(.20,.109,.066),(.126,.193,.144),(.233,.170,.104),(.215,.082,.075),(.166,.174,.196),(.264,.241,.180)])]
glaze=mat('Verrière ancienne · feuillure et verre opalin',(.62,.66,.54),.44,.05,.12)
glaze.surface_render_method='BLENDED'
glaze.diffuse_color=(.62,.66,.54,.27);glaze.node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.27
# The old entry remains on the existing granite sill. Its arch is cut into
# independent voussoirs, with full depth and a larger keystone.
px=118.55
for s in (-1,1):
 x=px+s*1.80
 box('Porche · assise de jambage en pierre taillée',x,.167,-65.73,.423,.330,.55,ash,.026)
 for j in range(6):
  yy=.355+j*.351
  box('Porche · assise appareillée du jambage',x,yy,-65.70,.350 if j%2 else .378,.328,.51,ash,.019)
 box('Porche · imposte moulurée sur jambage',x,2.369,-65.75,.496,.158,.58,ash,.021)
 for y in (.22,2.09):
  box('Porche · bride plate scellée dans la pierre',x,y,-65.978,.111,.067,.042,bronze,.009)
for j in range(15):
 a=j*math.pi/15+.006;b=(j+1)*math.pi/15-.006
 ri=1.675;ro=1.947+(.098 if j==7 else 0)
 zz=-66.023 if j==7 else -65.978
 points=[v(px+r*math.cos(t),2.40+r*math.sin(t),z) for z in [zz,-65.43] for t,r in [(a,ri),(b,ri),(b,ro),(a,ro)]]
 obj('Porche · voussoir profond et scellé',points,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],ash if j%4 else wall)
# A separate iron impost above the swinging glass, framed below the stone arch.
for x in [117.20,117.88,118.55,119.22,119.90]:
 h=3.302+.30*(1-abs(x-px)/1.52)
 box('Porche · imposte fixe à verre feuilleté',x,(2.93+h)*.5,-65.556,.604,h-2.93,.040,glaze)
 box('Porche · meneau et parclose de l’imposte',x-.312,(2.91+h)*.5,-65.622,.051,h-2.91,.121,iron)
box('Porche · traverse de la baie d’imposte',px,2.925,-65.582,3.11,.087,.189,bronze,.013)
# Drain outlets rest on the outer piers; no geometry enters the ramp or the door swing.
for s in (-1,1):
 x=px+s*4.07
 box('Porche · embase d’évacuation en zinc',x,.159,-65.568,.29,.318,.378,iron,.015)
 rail('Porche · descente de corniche à deux coudes',[(x,4.78,-65.55),(x,4.48,-65.66),(x,4.27,-65.67),(x,.39,-65.66),(x+s*.11,.23,-65.58)],.053,bronze)
 for y in [1.01,2.24,3.39,4.44]:
  box('Porche · collier sur ancrage maçonné',x,y,-65.609,.206,.063,.17,iron,.009)
cx=119.15;rx=8.33
def arch(a,z,dy=0):return (cx+rx*math.cos(a),4.79+3.45*math.sin(a)+dy,z)
R=[-64.7]
# A glazed gable closes the front of the vault instead of leaving a sky hole.
# Its sill sits on the old masonry and the roof bars tie into the first rib.
front=-65.536
base=4.83
def frontAt(u):
 return 4.79+3.45*math.sqrt(max(0,1-((u-cx)/rx)**2))
ring=[arch(j*math.pi/20,front,.065) for j in range(21)]
rail('Verrière · arceau de tête à l’extérieur du vitrage',ring,.098,iron,8)
rail('Verrière · joint du couvre-joint extérieur',[arch(j*math.pi/20,front-.067,.153) for j in range(21)],.041,bronze,7)
box('Verrière · assise de reprise au-dessus de l’arc',118.55,4.657,-65.342,3.98,.246,.434,wall,.012)
box('Verrière · traverse de pied sur le chaînage maçonné',cx,4.842,front,16.74,.203,.371,iron,.031)
box('Verrière · bavette d’écoulement pliée',cx,4.741,front-.155,16.68,.060,.254,bronze,.013)
D=[110.86,112.22,113.78,115.30,116.85,118.40,119.90,121.45,123.0,124.52,126.08,127.44]
for i,(l,r) in enumerate(zip(D,D[1:])):
 a,b=l+.048,r-.048
 topA,topB=frontAt(a),frontAt(b)
 if i in (0,len(D)-2):
  shape=[(a,base),(b,base),(b,max(base+.025,topB-.081)),(a,max(base+.025,topA-.081))]
 else:
  y=5.81
  shape=[(a,y+.035),(b,y+.035),(b,topB-.075),((a+b)*.5,frontAt((a+b)*.5)-.08),(a,topA-.075)]
  q=[v(x,h,front+.029) for x,h in [(a,base+.09),(b,base+.09),(b,y-.021),(a,y-.021)]]
  if i%7==3:obj('Verrière · carreau bas fendu',q,[(0,1,3)],glaze)
  else:obj('Verrière · verre armé au rang inférieur',q,[(0,1,2,3)],glaze)
  box('Verrière · traverse du rang inférieur',(l+r)*.5,y,front,r-l,.065,.114,bronze)
 if i in (2,7):
  # A few damaged panes retain their triangular base without blocking the gable ventilation.
  shape=[shape[0],shape[1],(b,shape[1][1]+.30),(a+(b-a)*.49,shape[0][1]+.39),(a,shape[0][1]+.58)]
 q=[v(x,h,front+.024) for x,h in shape]
 obj('Verrière · carreau de pignon en feuillure',q,[tuple(range(len(q)))],glaze)
for x in D[1:-1]:
 h=frontAt(x)-base
 box('Verrière · meneau porteur et joint de plomb',x,base+h*.5,front,.077,h,.124,iron,.008)
for a in [.19,.43,.69,.97,1.26,1.57,1.89,2.18,2.44,2.70,2.95]:
 rail('Verrière · entretoise vers le premier arceau',[arch(a,front,.065),arch(a,R[0],.065)],.037,iron,6)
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
bpy.ops.export_scene.gltf(filepath=str(out/'archives-porche-detail.glb'),use_selection=True,export_animations=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'archives-porche-detail.blend'),compress=True)
