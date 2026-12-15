"""Build the optional ORDRE reference wardrobe from the MIT Microsoft Rocketbox assets.
Run Blender with environment JANUS_ROSTER_SOURCE and JANUS_ROSTER_OUTPUT pointing
to separate folders. Each source subfolder requires its named FBX and color TGAs.
The source stays outside dist. Individual exports retain the original Rocketbox rigs.
"""
import bpy,bmesh,json,os,pathlib,re,sys
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from m08_guard_tailoring import Tailor,OCT,ordre_patch_materials
from mathutils import Vector

SOURCE=pathlib.Path(os.environ['JANUS_ROSTER_SOURCE'])
OUT=pathlib.Path(os.environ['JANUS_ROSTER_OUTPUT'])
OUT.mkdir(parents=True,exist_ok=True)
ROSTER=[
 ('01','Vigie', 'Military_Female_01'),
 ('02','Intervention', 'Military_Female_02'),
 ('03','Appui', 'Military_Male_01'),
 ('04','Éclaireur', 'Military_Male_02'),
 ('05','Assaut', 'Military_Male_03'),
 ('06','Renfort', 'Military_Male_04'),
 ('07','Périmètre', 'Military_Male_05'),
 ('08','Patrouille', 'Military_Male_06'),
 ('09','Contrôle', 'Police_Female_01'),
 ('10','Protection', 'Police_Male_02'),
]
def select_color(m,folder):
 if not m.use_nodes:return None
 tex=[n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image and 'color' in n.image.filepath.lower()]
 for image in tex:
  path=folder/pathlib.Path(image.filepath).name
  if path.is_file():return path
 results=sorted(folder.glob(m.name.split('.')[0]+'_color*.tga'))
 return results[0] if results else None

def greyscale_material(m,folder):
 img=select_color(m,folder)
 n=m.name.lower()
 m.use_nodes=True;m.node_tree.nodes.clear()
 material=m.node_tree.nodes.new('ShaderNodeBsdfPrincipled')
 output=m.node_tree.nodes.new('ShaderNodeOutputMaterial')
 m.node_tree.links.new(material.outputs['BSDF'],output.inputs['Surface'])
 material.inputs['Metallic'].default_value=.035 if 'equipment' in n else 0
 material.inputs['Roughness'].default_value=.82 if 'equipment' in n else .91
 material.inputs['Base Color'].default_value=(.041,.051,.062,1)
 if not img:return
 image=bpy.data.images.load(str(img),check_existing=False)
 width,height=image.size
 longest=max(width,height)
 limit=512 if ('body' in n or 'head' in n) else 384
 if longest>limit:image.scale(max(1,round(width*limit/longest)),max(1,round(height*limit/longest)))
 image.pack()
 node=m.node_tree.nodes.new('ShaderNodeTexImage');node.image=image
 if 'head' in n:
  m.node_tree.links.new(node.outputs['Color'],material.inputs['Base Color'])
 else:
  # Bake cool anthracite into the image; shader graphs beyond PBR aren't
  # portable in glTF. Preserve fine textile detail and plausible skin.
  px=list(image.pixels[:])
  # Remove institution markings from the two reference uniforms.
  # Rectangles are in original atlas space; Blender stores rows bottom-up.
  decals={
   'm157_body':[(.434,.425,.508,.466),(.110,.513,.191,.557),(.816,.514,.898,.552),(.374,.839,.439,.977)],
   'm158_body':[(.428,.262,.567,.312),(.389,.411,.488,.467)],
  }
  rects=decals.get(n,[])
  w,h=image.size
  for i in range(0,len(px),4):
   r,g,b=px[i:i+3]
   x=(i//4)%w/w;y=1-(i//4)//w/h
   if any(x0<=x<=x1 and y0<=y<=y1 for x0,y0,x1,y1 in rects):
    shade=.042+(((i//16)*2654435761)&15)*.00031
    r=g=b=shade
   lum=.2126*r+.7152*g+.0722*b
   v=.027+.39*max(0,lum)**.87
   skin=.78 if (r-b>.16 and r-g>.035 and g-b>.025 and r>.27) and 'body' in n else 0
   for j,(source,tint) in enumerate(((r,.89),(g,1),(b,1.14))):
    px[i+j]=skin*source+(1-skin)*v*tint
  image.pixels[:]=px;image.update();image.pack()
  m.node_tree.links.new(node.outputs['Color'],material.inputs['Base Color'])
 if 'opacity' in n:
  m.node_tree.links.new(node.outputs['Alpha'],material.inputs['Alpha'])
  if hasattr(m,'surface_render_method'):m.surface_render_method='DITHERED'

def add_patch(body,rig,tag):
 matrix=body.matrix_world.copy()
 inverse=matrix.inverted()
 scale=abs(matrix.to_scale().x)
 sampler=Tailor(body,'',scale)
 face,edge=ordre_patch_materials()
 count=0
 for side in ('L','R'):
  upper=rig.data.bones.get('Bip01 '+side+' UpperArm')
  elbow=rig.data.bones.get('Bip01 '+side+' Forearm')
  if not upper or not elbow:continue
  start=inverse @ (rig.matrix_world @ upper.head_local)
  end=inverse @ (rig.matrix_world @ elbow.head_local)
  u=(start-end).normalized()
  out=rig.matrix_world @ upper.head_local-(rig.matrix_world @ rig.data.bones['Bip01 Spine2'].head_local)
  out.z=0;out.normalize()
  # Upper arm front-quarter ensures it can be read from either a frontal
  # or a flank camera without a flat patch facing out of the sleeve.
  n=inverse.to_3x3() @ (out*.78+Vector((0,-.63,0)))
  n=(n-u*n.dot(u)).normalized()
  r=u.cross(n).normalized()
  for f,k in ((.31,1),(.26,.86),(.36,.75),(.24,.62),(.38,.60)):
   b='Bip01 '+side+' '
   item=sampler.sheet('ORDRE '+tag+' · épaule '+side,start.lerp(end,f),n,r,u,.063*k/scale,.075*k/scale,face,edge,OCT,.014,bones=(b+'UpperArm',b+'Forearm',b+'Clavicle'))
   if item:
    item.parent=rig;item.matrix_world=matrix
    mod=item.modifiers.new('Patch suit la manche','ARMATURE');mod.object=rig
    count+=1;break
 return count

meta=[]
for num,role,name in ROSTER:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 folder=SOURCE/name
 bpy.ops.import_scene.fbx(filepath=str(folder/(name+'.fbx')),use_anim=False)
 for o in list(bpy.data.objects):
  if o.type!='MESH':continue
  bad={i for i,m in enumerate(o.data.materials) if m and re.search(r'pistol|rifle|knife|weapon|shotgun|machinegun',m.name,re.I)}
  if bad:
   me=bmesh.new();me.from_mesh(o.data)
   bmesh.ops.delete(me,geom=[f for f in me.faces if f.material_index in bad],context='FACES')
   bmesh.ops.delete(me,geom=[v for v in me.verts if not v.link_faces],context='VERTS')
   me.to_mesh(o.data);me.free()
 for m in bpy.data.materials:greyscale_material(m,folder)
 skeletons=[o for o in bpy.data.objects if o.type=='ARMATURE']
 assert len(skeletons)==1,name
 base=skeletons[0]
 base.name='ORDRE-'+num+' '+role
 bpy.context.view_layer.update()
 meshes=[o for o in bpy.data.objects if o.type=='MESH']
 patches=0
 for o in meshes:
  o.name='Treillis '+num+' · '+role
  patches+=add_patch(o,base,num)
 print('PATCH',num,patches,flush=True)
 assert patches>=1,name
 file=OUT/f'ORDRE-{num}.glb'
 bpy.ops.export_scene.gltf(filepath=str(file),export_format='GLB',export_animations=False,
     export_all_influences=False,export_image_format='WEBP',export_image_quality=73,export_image_webp_fallback=False)
 meta.append({'fichier':file.name,'nom':role,'source':name,'os':len(base.data.bones),'patchs':patches,'octets':file.stat().st_size})
 print('ORDRE',meta[-1],flush=True)
(OUT/'MODELES.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2))
