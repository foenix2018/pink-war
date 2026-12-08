"""Fresh scene for Vesper. Run: blender -b -t 8 -P build_avenue.py -- OUTPUT_DIRECTORY."""
import bpy, math, sys, random, json, hashlib, runpy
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
  if (side==1 and i==7) or (side==-1 and i in (6,7)): continue
  if side==1 and i==3:
   depot_origin=y
   continue
  wm=walls[(i+(side>0))%3]
  if i!=2: box('Enveloppe porteuse',loc,y,1.9,8.35,width,3.8,wm)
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
   clinic_origin=y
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
  elif side==1 and i==2:
   workshop_origin=y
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
for j,(x,y,h,w) in enumerate([(-23,96,39,11),(-15,108,32,14),(-13.45,116,29,8),(13.65,122,23,9),(16,100,34,11),(24,107,43,12)]):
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
# Depot-only review doesn't need to load the pinned ambulance asset.
rail_preview='--rail' in sys.argv
vehicle=None
if not {'--depot-only','--cour-only','--relay-only','--power-only','--factory-only','--interchange-only'}.intersection(sys.argv):
 # Detailed CC0 Tevy ambulance, converted by prepare_ambulance.cjs.
 ambulance_file=Path(__file__).with_name('ambulance-tevy-v1-blender.glb')
 assert hashlib.sha256(ambulance_file.read_bytes()).hexdigest()=='1ccdfaab9b6650efe1d62ce6c861ccd90abf4bca27c31d9125ab1bc48d0e79c6', 'Run prepare_ambulance.cjs on the pinned original'
 before=set(S.objects)
 bpy.ops.import_scene.gltf(filepath=str(ambulance_file))
 imported=set(S.objects)-before
 vehicle=next(o for o in imported if o.parent is None)
 vehicle.name='Ambulance d’Inès · Tevy CC0 LOD1'
 vehicle.location=(-5.9,19.4,.009)
 paint=bpy.data.materials['ambulance_body1'];paint.name='Carrosserie CAM délavée · atlas Tevy'
 paint.diffuse_color=(.17,.205,.087,1)
 nt=paint.node_tree;p=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
 albedo=p.inputs['Base Color'].links[0].from_socket
 def wire(a,b):nt.links.new(a,b)
 def noise(name,scale,detail):
  n=nt.nodes.new('ShaderNodeTexNoise');n.label=name;n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail
  wire(coord.outputs['Object'],n.inputs['Vector']);return n
 def remap(inp,lo,hi,out_lo,out_hi):
  n=nt.nodes.new('ShaderNodeMapRange')
  for k,x in [('From Min',lo),('From Max',hi),('To Min',out_lo),('To Max',out_hi)]:n.inputs[k].default_value=x
  wire(inp,n.inputs['Value']);return n.outputs[0]
 coord=nt.nodes.new('ShaderNodeTexCoord');coord.object=vehicle
 cam=noise('Taches CAM irrégulières',1.45,1.8)
 palette=nt.nodes.new('ShaderNodeValToRGB')
 r=palette.color_ramp;r.interpolation='EASE';r.elements.remove(r.elements[1])
 r.elements[0].position=.24;r.elements[0].color=(.043,.056,.031,1)
 for t,c in [(.37,(.070,.092,.043,1)),(.43,(.149,.197,.080,1)),(.54,(.194,.231,.105,1)),(.61,(.289,.277,.145,1)),(.75,(.350,.325,.189,1))]:r.elements.new(t).color=c
 wire(cam.outputs['Fac'],palette.inputs[0])
 dirt=noise('Poussière et peinture piquée',22,2.1)
 luma=nt.nodes.new('ShaderNodeRGBToBW');wire(albedo,luma.inputs[0])
 original_tone=remap(luma.outputs[0],.02,.58,.40,1.08)
 multiply=nt.nodes.new('ShaderNodeMixRGB');multiply.blend_type='MULTIPLY';multiply.inputs[0].default_value=1
 wire(palette.outputs[0],multiply.inputs[1]);wire(original_tone,multiply.inputs[2])
 dust=nt.nodes.new('ShaderNodeMixRGB');dust.inputs[2].default_value=(.24,.20,.14,1)
 wire(remap(dirt.outputs['Fac'],.54,.8,0,.4),dust.inputs[0]);wire(multiply.outputs[0],dust.inputs[1])
 # Tint the exterior, leave the central stretcher/cabin furniture in its original atlas.
 xyz=nt.nodes.new('ShaderNodeSeparateXYZ');wire(coord.outputs['Object'],xyz.inputs[0])
 def calc(op,a,b=None):
  n=nt.nodes.new('ShaderNodeMath');n.operation=op;wire(a,n.inputs[0])
  if isinstance(b,(float,int)):n.inputs[1].default_value=b
  elif b is not None:wire(b,n.inputs[1])
  return n.outputs[0]
 side=remap(calc('ABSOLUTE',xyz.outputs['X']),.80,1.04,0,1)
 roof=remap(xyz.outputs['Z'],2.27,2.66,0,1)
 nose=remap(calc('ABSOLUTE',xyz.outputs['Y']),2.77,3.04,0,1)
 mask=calc('MAXIMUM',calc('MAXIMUM',side,roof),nose)
 blend=nt.nodes.new('ShaderNodeMixRGB');wire(mask,blend.inputs[0]);wire(albedo,blend.inputs[1]);wire(dust.outputs[0],blend.inputs[2]);wire(blend.outputs[0],p.inputs['Base Color'])
 grain=nt.nodes.new('ShaderNodeBump');grain.inputs['Strength'].default_value=.21;grain.inputs['Distance'].default_value=.008
 wire(dirt.outputs['Fac'],grain.inputs['Height'])
 if p.inputs['Normal'].is_linked:wire(p.inputs['Normal'].links[0].from_socket,grain.inputs['Normal'])
 wire(grain.outputs['Normal'],p.inputs['Normal'])
 rough=p.inputs['Roughness']
 if rough.is_linked:wire(calc('MAXIMUM',rough.links[0].from_socket,remap(dirt.outputs['Fac'],.17,.79,.43,.70)),rough)
 bpy.context.view_layer.update()
 points=[o.matrix_world@Vector(v) for o in imported if o.type=='MESH' for v in o.bound_box]
 mins=[min(p[i] for p in points) for i in range(3)];maxs=[max(p[i] for p in points) for i in range(3)]
 assert mins[0]>-7.6 and maxs[0]<-4.1 and 0<=mins[2]<.02
 assert 7.24<maxs[1]-mins[1]<7.31 and maxs[0]-mins[0]<2.60
 tri=sum(len(o.data.loop_triangles) for o in imported if o.type=='MESH')
 assert 17000<tri<18500
 assert {'door_L','door_R','door_side','door_rear_L','door_rear_R'}<={o.name for o in imported}
 print('Ambulance CC0 au sol et hors de l’axe central',mins,maxs,tri,flush=True)
 medical=mat('Marquage médical ivoire patiné',(.45,.44,.33),.70,bump=.004)
 for side in [-1,1]:
  center_y=vehicle.location.y+1.57;z=2.12
  hit,pt,_n,_id,body,_m=S.ray_cast(bpy.context.evaluated_depsgraph_get(),Vector((vehicle.location.x+side*2,center_y,z)),Vector((-side,0,0)),distance=1.4)
  assert hit and body in imported, (side,body)
  x=pt.x+side*.008
  a=box('Croix de secours ivoire',x,center_y,z,.006,.48,.139,medical,.003)
  b=box('Croix de secours ivoire',x,center_y,z,.006,.139,.48,medical,.003)
  mark=typeface('SECOURS', (x,center_y,z-.39),.23,medical,(side,0,0))
  for ob in (a,b,mark):
   bpy.context.view_layer.update()
   world=ob.matrix_world.copy()
   ob.parent=vehicle;ob.matrix_world=world

clinic=runpy.run_path(str(Path(__file__).with_name('build_clinic.py')))
clinic_power=clinic['build_clinic'](S,clinic_origin,box,bar,mat,lamp,typeface)
clinic['validate_clinic'](S,clinic_origin)
atelier=runpy.run_path(str(Path(__file__).with_name('build_workshop.py')))
atelier['build_workshop'](S,workshop_origin,box,bar,mat,lamp,typeface)
atelier['validate_workshop'](S,workshop_origin)
depot=runpy.run_path(str(Path(__file__).with_name('build_depot.py')))
depot['build_depot'](S,depot_origin,box,bar,mat,lamp,typeface)
depot['validate_depot'](S,depot_origin)
cour=runpy.run_path(str(Path(__file__).with_name('build_cour.py')))
cour_state=cour['build_cour'](S,workshop_origin,box,bar,mat,lamp,typeface)
cour['validate_cour'](S,workshop_origin,cour_state)
relay=runpy.run_path(str(Path(__file__).with_name('build_relay.py')))
relay_state,stairs=relay['build_relay'](S,box,bar,mat,lamp,typeface)
relay['validate_relay'](S,relay_state,stairs)
poste=runpy.run_path(str(Path(__file__).with_name('build_power.py')))
poste_state=poste['build_power'](S,box,bar,mat,lamp,typeface)
poste['validate_power'](S,poste_state)
usine=runpy.run_path(str(Path(__file__).with_name('build_factory.py')))
se04=Path(sys.argv[sys.argv.index('--sentinel')+1]) if '--sentinel' in sys.argv else Path(__file__).resolve().parents[2]/'dist/assets/enemies/se04-sentinel-v3.glb'
usine_state,bras,fx_usine,lampes_usine,navette_usine=usine['build_factory'](S,box,bar,mat,lamp,typeface,se04)
usine['validate_factory'](S,usine_state,bras,fx_usine,lampes_usine,navette_usine)
usine['bake_factory_motion'](S,usine_state,bras,fx_usine,lampes_usine,navette_usine)
inter=runpy.run_path(str(Path(__file__).with_name('build_interchange.py')))
inter_state,remorque,bretelle,cable_treuil=inter['build_interchange'](S,box,bar,mat,lamp,typeface)
inter['validate_interchange'](S,inter_state)
inter['bake_interchange'](S,inter_state,remorque,bretelle,cable_treuil)
gare=runpy.run_path(str(Path(__file__).with_name('build_rail.py')))
gare_state,gare_parts,gare_dimensions=gare['build_rail'](S,box,bar,mat,lamp,typeface,vehicle if rail_preview else None)
gare['validate_rail'](S,gare_state,gare_parts,gare_dimensions)
if rail_preview: gare['bake_rail'](S,gare_state,gare_parts)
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
c2=camera('Ambulance · vue rapprochée',(-.9,11.0,2.53),(-5.96,18.95,1.56),37)
c3=camera('Annexe · accueil et soins',(-11.49,clinic_origin+.30,1.67),(-18.27,clinic_origin+.34,1.72),24)
c4=camera('Annexe · salle de soins',(-17.18,clinic_origin-1.6,1.63),(-20.0,clinic_origin-.29,1.28),21)
c5=camera('Atelier · lecture depuis le porche',(13.72,workshop_origin-1.42,1.67),(25.41,workshop_origin-.74,2.04),23)
c6=camera('Atelier · vérin du convoi',(24.08,workshop_origin-.94,1.59),(27.36,workshop_origin+1.24,1.18),35)
c7=camera('Dépôt · axe du quai',(13.58,depot_origin-.84,1.78),(32.4,depot_origin+.45,3.10),22)
c8=camera('Dépôt · cellules de transfert',(32.03,depot_origin+.30,1.66),(36.08,depot_origin+2.94,1.48),33)
c9=camera('Cour · entrée depuis l’atelier',(33.25,workshop_origin-1.11,1.71),(46.00,workshop_origin+.54,1.77),21)
c10=camera('Cour · modules ouverts',(39.45,workshop_origin+.05,1.70),(46.4,workshop_origin+.04,1.66),21)
c11=camera('A3 · approche du barrage',(1.05,72.00,1.76),(4.85,82.13,3.24),22)
c12=camera('A3 · palier et transmission',(9.93,80.52,4.92),(13.81,83.37,4.42),24)
c13=camera('Poste · entrée sous le viaduc',(-12.72,71.87,1.79),(-21.0,70.09,2.14),21)
c14=camera('Poste · transformateurs et coffret',(-17.18,70.56,2.05),(-22.3,71.41,1.86),24)
c15=camera('Usine · chaîne de reconditionnement',(-15.27,84.17,1.77),(-30.8,87.29,2.50),22)
c16=camera('Usine · soudure sur châssis SE-04',(-20.98,84.46,2.12),(-25.65,87.63,2.26),27)
c17=camera('Échangeur · axe de l’ambulance',(1.50,117.04,1.77),(-2.20,138.6,4.35),23)
c18=camera('Échangeur · bretelles et passage bas',(8.6,113.5,14.4),(-4.3,136.3,3.8),25)
c19=camera('Gare · train sanitaire et portique',(1.08,222.36,2.40),(-5.54,207.95,2.18),24)
c20=camera('Gare · approche et arrimage',(.36,168.23,3.54),(-5.35,181.9,1.77),22)
S.camera=c0;S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=False;S.cycles.adaptive_threshold=.065
S.render.resolution_x=960;S.render.resolution_y=540;S.render.resolution_percentage=100
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.72
S['source']='Scène vierge : aucun maillage ni éclairage importé de chapitre 3 ou 3bis.'
S['portee']='Rue, façades et ouverture de l’annexe. Annexe et ambulance à l’arrêt ; collisions et mission non intégrées.'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'vesper-avenue.blend'),compress=True)
if '--validate-only' in sys.argv: sys.exit(0)
if rail_preview:
 S.cycles.samples=24
 views=[(c20,'gare-arrimage',True),(c19,'gare-train',True),(c20,'gare-approche',True)]
elif '--interchange' in sys.argv or '--interchange-only' in sys.argv:
 S.cycles.samples=24
 views=[(c17,'echangeur-bloque',True),(c17,'echangeur-degage',True),(c18,'echangeur-aerien',True)]
elif '--factory' in sys.argv or '--factory-only' in sys.argv:
 S.cycles.samples=28
 views=[(c16,'usine-active',True),(c16,'usine-arretee',True),(c15,'usine-ensemble',True)]
elif '--power' in sys.argv or '--power-only' in sys.argv:
 S.cycles.samples=32
 views=[(c13,'poste-sous-viaduc',True),(c14,'poste-rearme',True)]
elif '--relay' in sys.argv or '--relay-only' in sys.argv:
 S.cycles.samples=28
 views=[(c11,'barrage-ferme',True),(c11,'barrage-ouvert',True),(c12,'relais-a3-palier',True)]
elif '--cour' in sys.argv or '--cour-only' in sys.argv:
 S.cycles.samples=32
 views=[(c9,'cour-fermee',True),(c10,'cour-ouverte',True)]
elif '--depot' in sys.argv or '--depot-only' in sys.argv:
 S.cycles.samples=32
 views=[(c7,'depot-quai',True),(c8,'depot-cellules',True)]
elif '--workshop' in sys.argv:
 views=[(c5,'atelier-depuis-entree',True),(c6,'atelier-verin',True)]
else:
 views=[]
if '--clinic' in sys.argv:
 views=[(c3,'annexe-hors-tension',False),(c3,'annexe-eclairee',True),(c4,'annexe-soins',True)]
elif not views:
 views=[(c0,'joueur',True),(c2,'ambulance',True)]
for c,n,active in views:
 clinic_power(active)
 cour_state(n=='cour-ouverte')
 relay_state(n in ('barrage-ouvert','relais-a3-palier'))
 poste_state(n=='poste-rearme')
 S.frame_set(100 if n in ('usine-arretee','gare-arrimage','gare-train') else 153 if n in ('echangeur-degage','echangeur-aerien') else 1)
 gare_state(int(n in ('gare-arrimage','gare-train')),0)
 usine_state(n!='usine-arretee',0)
 inter_state(int(n in ('echangeur-degage','echangeur-aerien')),int(n in ('echangeur-degage','echangeur-aerien')))
 S.camera=c;S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=93;S.render.filepath=str(out/('vesper-avenue-'+n+'.jpg'));bpy.ops.render.render(write_still=True)
