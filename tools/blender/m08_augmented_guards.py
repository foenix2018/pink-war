"""JANUS sentinels. Uses the user's actual NOX-1 armature and bundled MIT Rocketbox meshes.
Run from any directory: blender -b -t 2 -P tools/blender/m08_augmented_guards.py
"""
import bpy,bmesh,gzip,math,pathlib,subprocess,tempfile,sys
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from m08_guard_tailoring import Tailor,OCT,KNEE,TAB,service_boot,ordre_patch_materials
from mathutils import Vector
root=pathlib.Path(__file__).resolve().parents[2]
assets=root/'dist/assets'
out=assets/'m08/models/janus_augmented_guards.glb.gz'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(assets/'nox/nox-1.glb'))
source=next(o for o in bpy.data.objects if o.type=='ARMATURE')
for ob in list(source.children):
 if ob.type=='MESH': bpy.data.objects.remove(ob,do_unlink=True)
source.animation_data_clear()
prefix='mixamorig:'
def mat(n,c,rough,metal=0,emit=0):
 m=bpy.data.materials.new(n);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF')
 s.inputs['Base Color'].default_value=(*c,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=rough
 s.inputs['Emission Color'].default_value=(*c,1);s.inputs['Emission Strength'].default_value=emit
 return m
fabric=mat('Porte-plaques · toile graphite',(.026,.034,.044),.93)
canvas=mat('Treillis · renfort anthracite',(.049,.056,.063),.91)
weaveDark=mat('Treillis · ganses et rabats',(.033,.039,.045),.92)
thread=mat('Treillis · surpiqûres mates',(.082,.091,.101),.95)
panel=mat('Treillis · panneau anthracite',(.048,.057,.068),.94)
cargo=mat('Treillis · poches soufflet',(.037,.045,.054),.91)
elastic=mat('Treillis · élastomère souple',(.025,.034,.042),.84)
rank=mat('Treillis · insigne ORDRE cousu',(.120,.140,.158),.92)
alloy=mat('Boucles de service · acier satiné',(.115,.131,.148),.48,.57)
rubber=mat('Bottes · semelle moulée',(.015,.018,.021),.91)
leather=mat('Bottes · cuir graphite',(.028,.036,.044),.67)
metal=mat('Titane noirci',(.082,.107,.129),.38,.67)
titan=mat('Titane usé · arêtes',(.268,.314,.345),.34,.77)
amber=mat('Activité implant ORDRE',(.95,.29,.032),.38,.12,.9)
optic=mat('Verre fumé implant',(.017,.041,.045),.23,.56)
def activate(o): bpy.context.view_layer.objects.active=o
def block(n,at,dim,m,bone,bevel=.004,yaw=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=at);o=bpy.context.object;o.name=n;o.dimensions=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.rotation_euler.z=yaw
 mod=o.modifiers.new('Arêtes manufacturées','BEVEL');mod.width=bevel;mod.segments=2 if m in (metal,titan) and bevel>=.004 else 1
 bpy.ops.object.modifier_apply(modifier=mod.name);o.data.materials.append(m)
 o.vertex_groups.new(name=prefix+bone).add(list(range(len(o.data.vertices))),1,'REPLACE')
 return o
def link(parts,arm):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 activate(parts[0]);bpy.ops.object.join();o=parts[0]
 o.parent=arm;m=o.modifiers.new('Squelette NOX adapté','ARMATURE');m.object=arm
 return o
def sweep(a,b,rad,n,m,bone):
 a,b=Vector(a),Vector(b)
 bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=rad,depth=(b-a).length,location=(a+b)/2)
 o=bpy.context.object;o.name=n;o.rotation_mode='QUATERNION';o.rotation_quaternion=(b-a).to_track_quat('Z','Y')
 o.data.materials.append(m);o.vertex_groups.new(name=prefix+bone).add(list(range(len(o.data.vertices))),1,'REPLACE')
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return o
def tailored(name,rings,material,bone):
 # Cross-sections with a broad front and smaller underarm radius.
 N=12;pts=[]
 for z,w,front,back in rings:
  for i in range(N):
   a=math.tau*i/N;x=math.cos(a);y=math.sin(a)
   pts.append((w*math.copysign(abs(x)**.82,x),(back+front)/2+(back-front)/2*math.copysign(abs(y)**.80,y),z))
 faces=[tuple(range(N-1,-1,-1))]
 for j in range(len(rings)-1):
  for i in range(N):
   k=(i+1)%N;faces.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i))
 faces.append(tuple((len(rings)-1)*N+i for i in range(N)))
 me=bpy.data.meshes.new(name);me.from_pydata(pts,[],faces);me.update()
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(material)
 o.vertex_groups.new(name=prefix+bone).add(list(range(len(me.vertices))),1,'REPLACE')
 for p in me.polygons:p.use_smooth=len(p.vertices)==4
 return o
def sewn(name,points,width,depth,material,bone):
 # Continuous webbing strip with visible edge, not cylinders laid on a jacket.
 pts=[]
 horizontal=abs(points[0][0]-points[-1][0])>abs(points[0][2]-points[-1][2])
 for x,y,z in points:
  dx,dz=(0,width/2) if horizontal else (width/2,0)
  pts += [(x-dx,y,z-dz),(x+dx,y,z+dz),(x+dx,y+depth,z+dz),(x-dx,y+depth,z-dz)]
 faces=[(3,2,1,0)]
 for j in range(len(points)-1):
  for i in range(4):
   k=(i+1)%4;faces.append((j*4+i,j*4+k,j*4+4+k,j*4+4+i))
 faces.append(tuple((len(points)-1)*4+i for i in range(4)))
 me=bpy.data.meshes.new(name);me.from_pydata(pts,[],faces);me.update()
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(material)
 o.vertex_groups.new(name=prefix+bone).add(list(range(len(me.vertices))),1,'REPLACE')
 return o
with tempfile.TemporaryDirectory() as td:
 raw=pathlib.Path(td)/'adults.glb';raw.write_bytes(gzip.decompress((assets/'m13/rocketbox-cast.glb.gz').read_bytes()))
 bpy.ops.import_scene.gltf(filepath=str(raw))
 rigs=[]
 for idx in range(3):
  body=bpy.data.objects['Rocketbox-'+chr(65+idx)]
  # Rocketbox wraps garments, hands, face and hair into one image. Preserve
  # the original UVs and seam/fold highlights, only treating the apparel tile.
  for cloth in body.data.materials:
   nt=cloth.node_tree
   tex=next(node for node in nt.nodes if node.type=='TEX_IMAGE')
   before=pathlib.Path(td)/f'texture-{idx}.webp';after=pathlib.Path(td)/f'treillis-{idx}.png'
   before.write_bytes(tex.image.packed_file.data)
   subprocess.run(['python3',str(root/'tools/blender/m08_guard_uniform_atlas.py'),str(before),str(after),str(idx)],check=True)
   img=bpy.data.images.load(str(after));img.pack()
   for node in nt.nodes:
    if node.type=='TEX_IMAGE':node.image=img
  H=max(v.co.z for v in body.data.vertices);h=lambda k:k*H
  if idx==1:
   # The two articulated grip gloves replace the original open palms.
   # Delete below the wrists only; retain both sleeves for a continuous cuff.
   mesh=bmesh.new();mesh.from_mesh(body.data)
   cut=[v for v in mesh.verts if .35<v.co.z/H<.516 and abs(v.co.x)>.172 and v.co.y<-.104]
   bmesh.ops.delete(mesh,geom=cut,context='VERTS');mesh.to_mesh(body.data);mesh.free()
  coords={ 'Hips':(0,.036,h(.515)),'Spine':(0,.038,h(.567)),'Spine1':(0,.043,h(.647)),'Spine2':(0,.048,h(.725)),'Neck':(0,.035,h(.818)),'Head':(0,[.047,-.008,-.03][idx],h(.855))}
  for side,s in [('Left',1),('Right',-1)]:
   wide=[.175,.198,.191][idx]; wrist=[[.258,.229],[.245,.292],[.230,.278]][idx][s<0]
   coords.update({side+'Shoulder':(s*.064,.04,h(.79)),side+'Arm':(s*wide,.041,h(.785)),side+'ForeArm':(s*(wrist-.006),-.033,h(.634)),side+'Hand':(s*wrist,-[.105,.133,.137][idx],h(.527)),side+'UpLeg':(s*.088,.044,h(.505)),side+'Leg':(s*.104,.027,h(.282)),side+'Foot':(s*.109,.029,h(.064)),side+'ToeBase':(s*.11,-.048,h(.022))})
  arm=source.copy();arm.data=source.data.copy();bpy.context.collection.objects.link(arm);arm.name='NOX-Rig-'+str(idx+1);rigs.append(arm)
  activate(arm);bpy.ops.object.mode_set(mode='EDIT')
  eb=arm.data.edit_bones
  old={b.name:(b.head.copy(),b.tail.copy(),b.parent.name if b.parent else None) for b in eb}
  moves={}
  for n,(a,b,par) in old.items():
   dst=Vector(coords[n.removeprefix(prefix)]) if n.removeprefix(prefix) in coords else a + moves.get(par,Vector())
   moves[n]=dst-a
   e=eb[n];e.use_connect=False;e.head=dst;e.tail=b+moves[n]
  # Retain NOX joint names/hierarchy, not the robot's local joint axes.
  # Aim each primary hinge at the next anatomical joint on the human mesh.
  path={'Hips':'Spine','Spine':'Spine1','Spine1':'Spine2','Spine2':'Neck','Neck':'Head'}
  for side in ('Left','Right'):
   path.update({side+a:side+b for a,b in [('Shoulder','Arm'),('Arm','ForeArm'),('ForeArm','Hand'),
                                       ('UpLeg','Leg'),('Leg','Foot'),('Foot','ToeBase')]})
  for name,child in path.items():
   e=eb[prefix+name]; e.tail=eb[prefix+child].head.copy()
   axis=Vector((0,-1,0)) if name.endswith(('Shoulder','Foot')) else Vector((1,0,0))
   direction=(e.tail-e.head).normalized()
   if abs(direction.dot(axis))>.92:axis=Vector((0,0,1))
   e.align_roll(direction.cross(axis).normalized())
  bpy.ops.object.mode_set(mode='OBJECT')
  # Anatomical weights on the fitted original hierarchy, with blended joint collars.
  keys=list(coords);weights={k:body.vertex_groups.new(name=prefix+k) for k in keys}
  def mix(v, bands):
   for j in range(len(bands)-1):
    a,k=bands[j];b,l=bands[j+1]
    if v>=b:
     t=max(0,min(1,(v-b)/(a-b)));return [(k,t),(l,1-t)]
   return [(bands[-1][1],1)]
  initial=[]
  for v in body.data.vertices:
   x,y,z=v.co;u=z/H;s='Left' if x>=0 else 'Right';X=abs(x)
   if u>=.846: w=mix(u,[(.873,'Head'),(.820,'Neck')]) if X<.104 and y>-.085 else [('Head',1)]
   elif u>=.800 and X<.12: w=mix(u,[(.846,'Head'),(.814,'Neck'),(.796,'Spine2')])
   # Fingertips of the relaxed Rocketbox meshes reach below pelvis height.
   # Weight them with their wrist, never with the trouser vertices at the same Z.
   elif .355<u<.532 and ((X>.175 and y<-.082) or (X>.145 and y<-.137)): w=[(s+'Hand',1)]
   elif .508<u<.818:
    torso=mix(u,[(.83,'Spine2'),(.708,'Spine2'),(.649,'Spine1'),(.566,'Spine'),(.502,'Hips')])
    lim=.170 if u<.66 else [.155,.182,.180][idx]
    f=max(0,min(1,(X-lim+.034)/.076));f=f*f*(3-2*f)
    sleeve=mix(u,[(.81,'Arm'),(.678,'Arm'),(.590,'ForeArm'),(.553,'ForeArm'),(.512,'Hand')])
    w=[(k,t*(1-f)) for k,t in torso]+[(s+k,t*f) for k,t in sleeve]
   elif u<.52: w=[((s+k) if k!='Hips' else k,t) for k,t in mix(u,[(.52,'Hips'),(.443,'UpLeg'),(.321,'UpLeg'),(.242,'Leg'),(.090,'Leg'),(.055,'Foot')])]
   else:w=mix(u,[(.83,'Spine2'),(.708,'Spine2'),(.649,'Spine1'),(.566,'Spine'),(.502,'Hips')])
   initial.append(dict(w))
  # UV splits are separate vertices in this source. Weld only their weight
  # neighbourhood (not UVs/geometry) to avoid splits at sleeves and trousers.
  reps={};index=[];adj={}
  for v in body.data.vertices:
   p=tuple(round(c,5) for c in v.co);r=reps.setdefault(p,v.index)
   index.append(r);adj.setdefault(r,set())
  for edge in body.data.edges:
   a,b=(index[i] for i in edge.vertices)
   if a!=b:adj[a].add(b);adj[b].add(a)
  current={i:initial[i] for i in adj}
  for _ in range(3):
   updated={}
   for i,adjacent in adj.items():
    if not adjacent:
     updated[i]=current[i];continue
    co=body.data.vertices[i].co; u=co.z/H
    # Leave shoes, face and fingertips rigid enough to keep their shape.
    alpha=.32 if .105<u<.805 else .05
    local={k:v*(1-alpha) for k,v in current[i].items()}
    distance=[(q,max(.016,(co-body.data.vertices[q].co).length)**-1) for q in adjacent]
    norm=sum(a for _,a in distance)
    for q,amount in distance:
     for k,v in current[q].items():local[k]=local.get(k,0)+v*alpha*amount/norm
    updated[i]=local
   current=updated
  for i,r in enumerate(index):
   w=sorted(current[r].items(),key=lambda item:-item[1])[:4]
   norm=sum(t for _,t in w)
   for k,t in w:
    if t>.001:weights[k].add([i],t/norm,'REPLACE')
  # Give the textile volume without moving a joint or changing either sole.
  # The ankle/knee and crotch zones taper down to avoid jamming the fall.
  for v in body.data.vertices:
   x,y,z=v.co;u=z/H;side='Left' if x>=0 else 'Right';sign_x=1 if x>=0 else -1
   if not .10<u<.50:continue
   influence=sum(g.weight for g in v.groups if body.vertex_groups[g.group].name in (prefix+side+'UpLeg',prefix+side+'Leg'))
   if influence<.79:continue
   fade=math.sin(math.pi*(u-.10)/.40)**1.5
   away=Vector((x-sign_x*.104,y-.022,0))
   if away.length>.03:v.co+=away.normalized()*(.014 if idx else .010)*fade
  body.data.update()
  body.name='Visage et uniforme '+str(idx+1);body.parent=arm;mod=body.modifiers.new('Squelette NOX adapté','ARMATURE');mod.object=arm
  # The head stays visibly human; the side-mounted optical module varies across the three operators.
  sign=[-1,1,-1][idx];cx=[.064,.101,.079][idx]*sign
  cy=[.007,-.065,-.076][idx]; cz=h([.919,.914,.918][idx])
  P=[]
  def add(n,x,y,z,d,m,b='Spine2',bevel=.004,yaw=0):P.append(block(n,(x,y,z),d,m,b,bevel,yaw))
  # Temple module follows the skull. Fixtures sit in a slim ceramic cup;
  # the small indicator does not read as a floating rectangular monocle.
  A=(cx+sign*.012,cy+.013,cz-.007);B=(cx-sign*.010,cy-.024,cz+.005)
  P.append(sweep(A,B,.018,'Boîtier ovale implant',metal,'Head'))
  P.append(sweep(B,(B[0]-sign*.014,B[1]-.015,B[2]),.014,'Anneau optique titane',titan,'Head'))
  P.append(sweep((B[0]-sign*.008,B[1]-.013,B[2]),(B[0]-sign*.019,B[1]-.023,B[2]),.009,'Optique profonde',optic,'Head'))
  add('Témoin implant',cx-sign*.011,cy-.038,cz+.012,(.019,.005,.004),amber,'Head',.001)
  P.append(sweep((cx,cy+.020,cz-.018),(cx+sign*.002,cy+.048,cz-.095),.005,'Conduit sous-cutané',metal,'Head'))
  P.append(sweep((cx+sign*.002,cy+.048,cz-.095),(cx-sign*.028,cy+.029,cz-.136),.005,'Retour implant',metal,'Head'))
  F=[-.131,-.167,-.154][idx]
  W=[.123,.155,.145][idx]
  # The source open dress collar no longer reads as an office blazer.
  # A high technical liner closes the neckline beneath the body armour.
  P.append(tailored('Col montant et sous-veste de service',[
   (h(.654),W*.83,F+.016,.065),(h(.725),W*.85,F+.007,.102),
   (h(.767),W*.71,F+.020,.104),(h(.806),.070,F+.037,.091),
   (h(.834),.048,F+.067,.071),
  ],elastic,'Spine2'))
  # Two pale piping seams pick out the closure without a broad logo.
  P.append(sewn('Glissière centrale encastrée',[
   (.003,F+.002,h(.746)),(.003,F+.012,h(.775)),(.003,F+.028,h(.806)),(.003,F+.052,h(.827)),
  ],.009,.004,thread,'Spine2'))
  add('Arrêt de glissière textile',.003,F+.052,h(.825),(.014,.007,.016),alloy,bevel=.003)
  # Jacket contours at six heights; a tailored textile carrier wraps the torso.
  P.append(tailored('Porte-plaques textile enveloppant',[
   (h(.602),W*.78,F+.043,.067),(h(.620),W*.93,F+.017,.095),
   (h(.691),W,F-.013,.112),(h(.731),W*.94,F-.000,.112),
   (h(.764),W*.69,F+.032,.096),(h(.774),W*.57,F+.066,.071)
  ],fabric,'Spine2'))
  # The flexible transverse bands are separated by channels in the textile.
  for j,(z,w,y) in enumerate([(h(.653),W*.81,F-.011),(h(.681),W*.88,F-.016),(h(.710),W*.81,F-.013)]):
   P.append(sewn('Sangle horizontale cousue',[(u*w,y+.039*u*u,z+.008*u*u) for u in (-1,-.72,-.36,0,.36,.72,1)],.014,.007,canvas,'Spine2'))
  add('Interface encastrée',-.039,F-.024,h(.739),(.047,.012,.020),optic,bevel=.004)
  for n in range(3):add('Statut interface',-.054+n*.010,F-.032,h(.740),(.004,.002,.003),amber,bevel=.001)
  # Tapered bands hug the chest, feed through rings at the clavicle and
  # lead around the shoulder rather than ending in square posts.
  for s in [-1,1]:
   P.append(sewn('Bretelle du harnais',[(s*W*.69,F-.005,h(.700)),(s*W*.63,F+.010,h(.756)),(s*.092,-.069,h(.790)),(s*.108,.015,h(.823)),(s*.12,.085,h(.784)),(s*.12,.100,h(.725))],.027,.007,canvas,'Spine2'))
   add('Boucle encastrée',s*W*.64,F+.010,h(.758),(.032,.014,.021),metal,bevel=.004,yaw=s*.10)
   add('Attache épaule',s*.119,.106,h(.735),(.037,.013,.028),metal,bevel=.004)
  tailor=Tailor(body,prefix)
  before=len(P)
  def patch(*args,**kwargs):
   piece=tailor.sheet(*args,**kwargs)
   if piece is None:
    a=list(args);a[5]*=.79;a[6]*=.83
    piece=tailor.sheet(*a,**kwargs)
   if piece:P.append(piece)
  for side,sg in [('Left',1),('Right',-1)]:
   thigh=(side+'UpLeg',)
   # Vary pocket construction by station without changing faction silhouette.
   # The thin stitched rings use the same interpolated weights as the uniform.
   q=sg*.105
   u=.425 if idx==0 else .407
   patch('Poche cargo extérieure', (q+sg*.031,-.040,h(u)),(sg*.39,-.92,0),(.92,sg*.39,0),(0,0,1),
         .058 if idx==0 else .067,.100 if idx==0 else .120,cargo,thread,OCT,.014,bones=(side+'UpLeg','Hips'))
   patch('Rabat renforcé de poche', (q+sg*.030,-.040,h(u)+(.026 if idx==0 else .033)),(sg*.39,-.92,0),(.92,sg*.39,0),(0,0,1),
         .053 if idx==0 else .062,.024,elastic,panel,TAB,.018,bones=(side+'UpLeg','Hips'))
   patch('Renfort genou cousu', (sg*.104,-.055,h(.285)),(0,-1,0),(1,0,0),(0,0,1),
         .079 if idx==0 else .092,.114 if idx==0 else .137,elastic,panel,KNEE,.009,
         bones=(side+'UpLeg',side+'Leg'))
   # Same heraldry as the silver triple strip on the C-01 standard.
   if sg==([1,-1,1][idx]):
    face,edge=ordre_patch_materials()
    sx=coords[side+'Arm'][0]
    patch('Patch épaule ORDRE · broderie', (sx, -.022,h(.739)),(sg*.76,-.65,0),(.65,sg*.76,0),(0,0,1),
          .058,.069,face,edge,OCT,.021,bones=(side+'Arm',side+'ForeArm','Spine2'))
   if idx!=1 or sg==-1:
    sx=coords[side+'Arm'][0]
    patch('Empiècement manche · coutures', (sx,.005,h(.732)),(sg,0,0),(0,sg,0),(0,0,1),
          .061,.095,panel,thread,OCT,.007,bones=(side+'Arm',side+'ForeArm'))
  # Narrow dorsal channel above the loaded belt; the people have a
  # shared uniform but their workstation-specific layers are not cloned.
  patch('Empiècement dos et ruban ORDRE',(0,.07,h(.762)),(0,1,0),(-1,0,0),(0,0,1),
        .172,.079,cargo,thread,OCT,.010,bones=('Spine','Spine1','Spine2'))
  if idx==0:
   add('Pince de badge du contrôle',.061,F-.017,h(.761),(.033,.010,.013),alloy,bevel=.004)
  else:
   front=.091 if idx==1 else .078
   P.append(tailored('Étui souple dorsal · équipement de tour',[
     (h(.635),.081,.054,front+.029),(h(.661),.099,.056,front+.046),
     (h(.715),.094,.055,front+.041),(h(.732),.081,.063,front+.022),
   ],cargo,'Spine2'))
   for sg in (-1,1):
    P.append(sewn('Sangle dorsale de maintien',[(sg*.06,front+.016,h(.646)),
      (sg*.06,front+.044,h(.679)),(sg*.06,front+.037,h(.712)),(sg*.06,front+.016,h(.732))],.012,.003,canvas,'Spine2'))
  print('JANUS textile',idx+1,[o.name for o in P[before:]])
  add('Badge tissé ORDRE',.057,F-.021,h(.736),(.051,.008,.017),weaveDark,bevel=.002)
  for n in range(2):add('Filet de grade',.041+n*.024,F-.027,h(.736),(.013,.003,.004),rank,bevel=.001)
  side='Right' if sign<0 else 'Left'
  x,y,z=coords[side+'ForeArm'];x2,y2,z2=coords[side+'Hand']
  near=Vector((x,y-.014,z-.033));far=Vector((x2,y2-.007,z2+.034))
  P.append(sweep(near,far,.039,'Gaine souple de prothèse',fabric,side+'ForeArm'))
  for j in range(3):
   u=j*.31; q=near.lerp(far,u);r=near.lerp(far,u+.27)
   P.append(sweep((q.x,q.y-.029,q.z),(r.x,r.y-.031,r.z),.029-j*.002,'Coque fuselée articulée',metal,side+'ForeArm'))
   for sg in (-1,1):
    P.append(sweep((q.x+sg*.023,q.y-.043,q.z),(r.x+sg*.019,r.y-.045,r.z),.004,'Glissière striée de prothèse',titan,side+'ForeArm'))
  # Replace the original shoes, including the first model's heels, by
  # different service boots fitted over the existing ankle axes.
  ankle=[.162,.172,.143][idx]
  mesh=bmesh.new();mesh.from_mesh(body.data)
  bmesh.ops.bisect_plane(mesh,geom=list(mesh.verts)+list(mesh.edges)+list(mesh.faces),
    dist=.0001,plane_co=(0,0,ankle),plane_no=(0,0,1),clear_inner=True)
  mesh.to_mesh(body.data);mesh.free()
  for side in ('Left','Right'):
   P.append(service_boot('Botte de service '+side,side,idx,ankle,(rubber,leather,elastic),prefix))
  a=link(P,arm);a.name='Implants JANUS '+str(idx+1)
 bpy.data.objects.remove(source,do_unlink=True)
 combined=pathlib.Path(td)/'guards.glb'
 bpy.ops.export_scene.gltf(filepath=str(combined),export_format='GLB',export_animations=False,export_all_influences=False,export_image_format='WEBP',export_image_quality=81,export_image_webp_fallback=False)
 out.write_bytes(gzip.compress(combined.read_bytes(),compresslevel=9,mtime=0))
 print(out,out.stat().st_size)
