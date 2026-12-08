"""Fresh scene for Vesper. Run: blender -b -t 8 -P build_avenue.py -- OUTPUT_DIRECTORY."""
import bpy, math, sys, random, json, hashlib
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
random.seed(3)
def mat(name,c,r=.64,m=0,e=0,bump=0):
 a=bpy.data.materials.new(name); a.use_nodes=True; p=a.node_tree.nodes.get('Principled BSDF')
 a.diffuse_color=(*c,1);p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=m
 if e:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=e
 if bump:
  nodes=a.node_tree.nodes;links=a.node_tree.links
  tex=nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=26
  coord=nodes.new('ShaderNodeTexCoord');links.new(coord.outputs['Object'],tex.inputs['Vector'])
  bu=nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.38;bu.inputs['Distance'].default_value=bump;links.new(tex.outputs['Fac'],bu.inputs['Height']);links.new(bu.outputs['Normal'],p.inputs['Normal'])
  remap=nodes.new('ShaderNodeMapRange');remap.inputs['To Min'].default_value=r*.44;remap.inputs['To Max'].default_value=min(1.,r*1.65);links.new(tex.outputs['Fac'],remap.inputs['Value']);links.new(remap.outputs[0],p.inputs['Roughness'])
 return a
asph=mat('Asphalte humide, granulat',(.036,.039,.046),.39,bump=.027)
stone=mat('Trottoir béton gris',(.22,.234,.246),.67,bump=.018)
walls=[mat('Plaque béton fumé',(.16,.18,.22),bump=.035),mat('Façade pierre sombre',(.23,.18,.16),bump=.023),mat('Enduit minéral froid',(.16,.21,.23),bump=.025)]
steel=mat('Acier anthracite',(.073,.086,.093),.35,.72)
grill=mat('Volet nervuré',(.15,.16,.17),.34,.66)
glass=mat('Verre fumé',(.014,.028,.040),.32,.17)
lit=mat('Fenêtre occupée, faible',(.56,.39,.24),.32,e=.43)
pink=mat('Enseigne médicale',(.85,.055,.25),.34,e=2.8)
warm=mat('Vasques sodium',(.99,.48,.16),.32,e=4)
white=mat('Peinture routière usée',(.45,.46,.43),.69,bump=.009)
wet=mat('Poches d’eau',(.037,.041,.046),.19)
sign=mat('Caisson de signalétique',(.12,.047,.061),.48,.33)
def box(n,x,y,z,w,d,h,m,bevel=0):
 verts=[(i*w/2,j*d/2,k*h/2) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 faces=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
 me=bpy.data.meshes.new(n);me.from_pydata(verts,[],faces);me.materials.append(m)
 o=bpy.data.objects.new(n,me);S.collection.objects.link(o);o.location=(x,y,z)
 if bevel:
  mod=o.modifiers.new('Arêtes usinées','BEVEL');mod.width=bevel;mod.segments=2
 return o
def bar(n,p,q,th,m):
 p,q=Vector(p),Vector(q);o=box(n,*((p+q)/2),th,th,(q-p).length,m);o.rotation_euler=(q-p).to_track_quat('Z','Y').to_euler();return o
def face(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,xyz,target,power,c,size):
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.color=c;data.shape='DISK';data.size=size
 obj=bpy.data.objects.new(name,data);S.collection.objects.link(obj);obj.location=xyz;face(obj,target)
def typeface(body,xyz,size,material,normal):
 cu=bpy.data.curves.new(body,'FONT');cu.body=body;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=size;cu.extrude=.013;cu.bevel_depth=.005;cu.materials.append(material)
 o=bpy.data.objects.new(body,cu);S.collection.objects.link(o);o.location=xyz;o.rotation_euler=Vector(normal).to_track_quat('Z','Y').to_euler()
 return o
box('Chaussée neuve, axe ambulance',0,33,-.105,16,112,.2,asph)
checks=[]
for side in [-1,1]:
 for i in range(24):
  y=-15+4.4*i;box('Dalle de trottoir',side*9.5,y,.067,3.0,4.36,.134,stone)
  box('Bordure chanfreinée',side*8.01,y,.08,.19,4.37,.19,stone)
 for i in range(8):
  y=-6+12.7*i; width=11.85; n=4+(i*3+side)%5; front=side*11; loc=side*15.25
  wm=walls[(i+(side>0))%3]
  box('Enveloppe porteuse',loc,y,1.9,8.35,width,3.8,wm)
  upper=loc+.52*side
  # Full-depth masonry with real openings, checked in Blender below.
  face_x=upper-side*3.72
  wall_depth=.68
  span=width-.5
  rise=2.96
  open_w,open_h=2.36,1.58
  total=n*rise
  box('Corps de bâtiment derrière les embrasures',upper+side*wall_depth/2,y,3.8+total/2,7.44-wall_depth,span,total,wm)
  def masonry(label,y0,y1,z0,z1):
   box(label,face_x+side*wall_depth/2,(y0+y1)/2,(z0+z1)/2,wall_depth,y1-y0,z1-z0,wm)
  apertures=[y+j*3.45 for j in (-1,0,1)]
  high=3.8+n*2.96
  box('Corniche et acrotère',upper,y,high,7.69,width,.34,steel)
  box('Bandeau structurel bas',front,y,3.64,.34,width,.48,steel,.045)
  for edge in [-1,1]:
   box('Jambage de façade',front,y+edge*(width/2-.23),1.82,.38,.43,3.64,wm)
  for floor in range(n):
   z=5.1+floor*rise
   bottom=3.8+floor*rise
   lo,hi=z-open_h/2,z+open_h/2
   masonry('Façade · allège',y-span/2,y+span/2,bottom,lo)
   masonry('Façade · linteau',y-span/2,y+span/2,hi,bottom+rise)
   edge=y-span/2
   for yy in apertures:
    masonry('Façade · trumeau',edge,yy-open_w/2,lo,hi)
    edge=yy+open_w/2
    frame=face_x+side*.245
    for dy in (-1,1):
     box('Dormant · montant encastré',frame,yy+dy*(open_w/2-.068),z,.105,.13,open_h,steel,.016)
    for dz in (-1,1):
     box('Dormant · traverse encastrée',frame,yy,z+dz*(open_h/2-.065),.105,open_w-.26,.13,steel,.015)
    box('Vitrage en fond de baie',face_x+side*.316,yy,z,.028,open_w-.24,open_h-.24,lit if random.random()<.083 else glass)
    box('Montant vitré en retrait',face_x+side*.26,yy,z,.07,.07,open_h-.24,steel,.009)
    box('Appui logé dans le tableau',face_x+side*.132,yy,lo+.018,.25,open_w-.02,.044,wm,.009)
    checks.append((side,face_x,yy,z))
   masonry('Façade · trumeau',edge,y+span/2,lo,hi)
  if side==-1 and i==2:
   # Clear opening onto future clinic; this facade is built from its opening.
   next(o for o in reversed(list(S.objects)) if o.name.startswith('Enveloppe porteuse') and abs(o.location.y-y)<.01).location.x=-17.5
   for edge in [-1,1]:
    box('Mur de part et d’autre de l’accès',-11.18,y+edge*3.97,1.81,.44,3.68,3.63,wm)
   for yy in [y-2.27,y+2.27]:
    box('Châssis de baie latérale',-10.89,yy,1.55,.18,.81,3.10,steel)
    box('Baie dépolie',-10.783,yy,1.55,.035,.65,2.94,glass)
   box('Auvent médical',-9.83,y,3.43,2.54,8.4,.31,steel,.07)
   for yy in [-3.6,3.6]:
    bar('Tirant de suspension',(-8.66,y+yy,3.48),(-11.48,y+yy,4.31),.075,steel)
    box('Réglette sous auvent',-9.12,y+yy,3.24,.75,.19,.075,warm)
   box('Caisson annexe médicale',-8.51,y,3.82,.14,6.42,.60,sign,.05)
   typeface('ANNEXE MÉDICALE',(-8.424,y+.36,3.82),.385,pink,(1,0,0))
   box('Croix médicale horizontale',-8.416,y-2.68,3.82,.049,.42,.125,pink,.013)
   box('Croix médicale verticale',-8.416,y-2.68,3.82,.05,.125,.42,pink,.013)
   lamp('Lève-jour du sas',(-9.1,y,3.17),(-10.6,y,.15),330,(1,.57,.31),1.4)
  else:
   for off in [-2.9,2.9]:
    yy=y+off
    box('Encadrement rideau commercial',front-side*.13,yy,1.41,.2,4.55,2.81,steel)
    for k in range(12):
     box('Lame de rideau métallique',front-side*.245,yy,.29+k*.19,.11,4.27,.14,grill)
    box('Linteau au-dessus du commerce',front-side*.30,yy,2.92,.76,4.9,.27,wm,.05)
 for i in range(5):
  y=5+18*i; xx=side*8.54
  box('Socle de candélabre',xx,y,.28,.31,.32,.49,stone,.04)
  bar('Mât de voirie', (xx,y,.29),(xx,y,5.75),.12,steel)
  bar('Console de candélabre', (xx,y,5.75),(side*6.86,y,6.22),.10,steel)
  box('Capot de luminaire',side*6.82,y,6.22,.47,.77,.15,steel,.039)
  box('Verre diffusant',side*6.82,y,6.132,.33,.51,.035,warm,.016)
  lamp('Éclairage public', (side*6.82,y,6.08),(side*4.4,y,.0),950,(1,.56,.27),1.05)
for y in range(-12,89,6):box('Repère peinture discontinue',0,y,.003,.11,2.3,.005,white)
for x in [-5,-4,-3,-2,-1,0,1,2,3,4,5]:box('Bande du passage piéton',x,12,.006,.56,3.0,.008,white)
for i in range(39):
 x=random.uniform(-7.2,7.2); y=random.uniform(-8,72);a=random.uniform(.07,1.65);b=random.uniform(.14,1.7)
 count=11
 coords=[(x+a*random.uniform(.63,1)*math.cos(t*2*math.pi/count),y+b*random.uniform(.70,1)*math.sin(t*2*math.pi/count),.005) for t in range(count)]
 me=bpy.data.meshes.new('Nappe irrégulière');me.from_pydata(coords,[],[list(range(count))]);ob=bpy.data.objects.new('Eau en creux',me);S.collection.objects.link(ob);me.materials.append(wet)
for x in [-10.2,10.2]:
 box('Pile du viaduc',x,70,4.45,1.56,2,8.9,stone,.12)
 box('Chevêtre élargi',x,70,8.33,2.6,2.9,1.05,stone,.15)
box('Tablier continu du viaduc',0,70,9.30,32,5.1,1.1,stone,.12)
for y in [67.47,72.52]:
 box('Garde-corps viaduc',0,y,10.09,32,.16,.11,steel)
 for x in range(-14,15,2):box('Potelet garde-corps',x,y,9.90,.12,.12,.8,steel)
for j,(x,y,h,w) in enumerate([(-23,96,39,11),(-15,108,32,14),(-6,116,29,8),(3,122,23,9),(16,100,34,11),(24,107,43,12)]):
 box('Silhouette lointaine dans la trouée du viaduc',x,y,h/2,w,6,h,walls[j%3])
 box('Couronnement technique en retrait',x,y,h+.87,w*.78,5,1.74,steel)
 for k in range(5):
  xx=x+random.uniform(-w*.37,w*.37);z=h*random.uniform(.27,.94)
  box('Faible lueur dans le lointain',xx,y-3.02,z,.34,.036,.68,lit)
S.world=bpy.data.worlds.new('Nuit bleue');S.world.use_nodes=True
bg=S.world.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.105,.18,.35,1);bg.inputs[1].default_value=.25
lamp('Ciel froid et lumière diffuse', (0,25,26),(0,28,0),7800,(.48,.62,1),30)
lamp('Reflet cyan de la ville', (7,55,14),(0,14,0),1400,(.39,.62,1),14)
def camera(n,xyz,aim,focal):
 cam=bpy.data.cameras.new(n); cam.lens=focal;cam.clip_end=160
 o=bpy.data.objects.new(n,cam);S.collection.objects.link(o);o.location=xyz;face(o,aim);return o
c0=camera('Avenue à hauteur de joueur',(-4.3,1.2,1.73),(-4.45,38,5.15),27)
c1=camera('Avenue, vue aérienne',(1,-8,24),(0,28,4),33)
# Licensed third-party model is stored beside this script; no network needed.
ambulance_file=Path(__file__).with_name('ambulance-3dassets-v1.glb')
assert hashlib.sha256(ambulance_file.read_bytes()).hexdigest()=='c9a9eff12273fb06480f986001c8142531b34a9a9de96c046987365cba82c1ba', 'Unexpected ambulance source'
before=set(S.objects)
bpy.ops.import_scene.gltf(filepath=str(ambulance_file))
imported=set(S.objects)-before
vehicle=next(o for o in imported if o.parent is None)
vehicle.name='Ambulance d’Inès · 3DAssets.dev CC0'
vehicle.location=(-5.9,19.4,.009)
paint=bpy.data.materials['shell'];paint.name='Carrosserie CAM · olive usé'
paint.diffuse_color=(.17,.205,.087,1)
nt=paint.node_tree;p=nt.nodes.get('Principled BSDF')
def wire(out_socket, in_socket):
 nt.links.new(out_socket,in_socket)
coord=nt.nodes.new('ShaderNodeTexCoord');coord.object=vehicle
cam=nt.nodes.new('ShaderNodeTexNoise');cam.inputs['Scale'].default_value=1.27;cam.inputs['Detail'].default_value=2.28;cam.inputs['Roughness'].default_value=.68
wire(coord.outputs['Object'],cam.inputs['Vector'])
palette=nt.nodes.new('ShaderNodeValToRGB')
r=palette.color_ramp;r.interpolation='EASE'
r.elements.remove(r.elements[1])
r.elements[0].position=.25;r.elements[0].color=(.043,.056,.031,1)
for t,c in [( .36,(.075,.096,.045,1)),(.43,(.159,.195,.086,1)),(.55,(.208,.239,.116,1)),(.61,(.31,.299,.164,1)),(.75,(.37,.337,.207,1))]:
 r.elements.new(t).color=c
wire(cam.outputs['Fac'],palette.inputs[0])
dirt=nt.nodes.new('ShaderNodeTexNoise');dirt.inputs['Scale'].default_value=24;dirt.inputs['Detail'].default_value=2
wire(coord.outputs['Object'],dirt.inputs['Vector'])
contrast=nt.nodes.new('ShaderNodeMapRange');contrast.inputs['From Min'].default_value=.50;contrast.inputs['From Max'].default_value=.80;contrast.inputs['To Max'].default_value=.49
wire(dirt.outputs['Fac'],contrast.inputs['Value'])
mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MIX';mix.inputs[2].default_value=(.24,.202,.149,1)
wire(contrast.outputs[0],mix.inputs[0]);wire(palette.outputs['Color'],mix.inputs[1]);wire(mix.outputs[0],p.inputs['Base Color'])
grain=nt.nodes.new('ShaderNodeBump');grain.inputs['Strength'].default_value=.23;grain.inputs['Distance'].default_value=.011
wire(dirt.outputs['Fac'],grain.inputs['Height']);wire(grain.outputs['Normal'],p.inputs['Normal'])
rough=nt.nodes.new('ShaderNodeMapRange');rough.inputs['To Min'].default_value=.44;rough.inputs['To Max'].default_value=.76
wire(dirt.outputs['Fac'],rough.inputs['Value']);wire(rough.outputs[0],p.inputs['Roughness']);p.inputs['Metallic'].default_value=.25
def plain(name,color,roughness,metal=0):
 material=bpy.data.materials[name]
 material.diffuse_color=(*color,1)
 bs=material.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=roughness;bs.inputs['Metallic'].default_value=metal
plain('glass',(.022,.038,.049),.24,.05)
plain('charcoal',(.043,.046,.048),.61,.12)
plain('steel',(.115,.121,.121),.45,.50)
rubber=mat('Pneus carbone, poussière de chaussée',(.025,.027,.024),.84,bump=.008)
for wheel in imported:
 if wheel.type=='MESH' and wheel.name.startswith('wheel-') and not wheel.name.endswith('-steel'):
  wheel.data.materials[0]=rubber
plain('teal',(.071,.087,.048),.66,.25)
plain('sun',(.57,.53,.35),.52,.08)
plain('screen',(.032,.077,.14),.33,.16)
bpy.context.view_layer.update()
points=[o.matrix_world@Vector(v) for o in imported if o.type=='MESH' for v in o.bound_box]
mins=[min(p[i] for p in points) for i in range(3)];maxs=[max(p[i] for p in points) for i in range(3)]
assert mins[0]>-7.6 and maxs[0]<-4.1 and mins[2]>=0 and mins[2]<.02
assert 6.5<maxs[1]-mins[1]<6.7 and maxs[0]-mins[0]<2.50
tri=sum(len(o.data.loop_triangles) for o in imported if o.type=='MESH')
print('Ambulance CC0 au sol et hors de l’axe central',mins,maxs,tri,flush=True)
# Painted aid mark on the outer side of the treatment box; position on real mesh.
medical=mat('Marquage médical ivoire patiné',(.47,.45,.36),.66,bump=.004)
for side in [-1,1]:
 center_y=vehicle.location.y+1.11;z=1.98
 hit,pt,_n,_id,body,_m=S.ray_cast(bpy.context.evaluated_depsgraph_get(),Vector((vehicle.location.x+side*2,center_y,z)),Vector((-side,0,0)),distance=1.4)
 assert hit and body in imported, (side,body)
 x=pt.x+side*.005
 a=box('Croix de secours ivoire',x,center_y,z,.006,.48,.139,medical,.008)
 b=box('Croix de secours ivoire',x,center_y,z,.007,.139,.48,medical,.008)
 mark=typeface('SECOURS', (x,center_y,z-.39),.23,medical,(side,0,0))
 for ob in (a,b,mark):
  bpy.context.view_layer.update()
  world=ob.matrix_world.copy()
  ob.parent=vehicle;ob.matrix_world=world

# Validate actual first surfaces with a ray from the street into each opening.
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
for side,x,y,z in checks:
 for offset,is_glass in ((.42,True),(1.36,False)):
  ok,p,_n,_i,o,_m=S.ray_cast(deps,Vector((x-side*.025,y+offset,z)),Vector((side,0,0)),distance=2)
  assert ok, (side,x,y,z,offset)
  recess=(p.x-x)*side
  if is_glass:
   assert o.name.startswith('Vitrage en fond de baie') and abs(recess-.302)<.012,(o.name,recess)
  else:
   assert o.name.startswith('Façade · trumeau') and abs(recess)<.007,(o.name,recess)
print(f'VALIDATION : {len(checks)} baies ; vitrages à 30,2 cm du plan des murs.')
c2=camera('Ambulance · vue rapprochée',(-1.3,12.05,2.50),(-5.95,19.05,1.56),40)
S.camera=c0;S.render.engine='CYCLES';S.cycles.samples=32;S.cycles.use_denoising=False;S.cycles.adaptive_threshold=.065
S.render.resolution_x=960;S.render.resolution_y=540;S.render.resolution_percentage=100
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.72
S['source']='Scène vierge : aucun maillage ni éclairage importé de chapitre 3 ou 3bis.'
S['portee']='Rue, façades et ouverture de l’annexe. Ambulance, intérieur, collisions et mission non intégrés.'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'vesper-avenue.blend'),compress=True)
for c,n in [(c0,'joueur'),(c2,'ambulance')]:
 S.camera=c;S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=93;S.render.filepath=str(out/('vesper-avenue-'+n+'.jpg'));bpy.ops.render.render(write_still=True)
