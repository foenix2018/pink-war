"""Planche studio issue du vrai maillage. Arguments dossier de livraison, pose d'inspection JSON, corps ou casque."""
import bpy,sys,json,os,bmesh
from math import *
from mathutils import Matrix,Vector
dest,rig,mode=sys.argv[sys.argv.index('--')+1:][:3]
data=json.load(open(rig));head=mode=='Casque'
hero=data.get('hero','autre').lower()
dark='--black' in sys.argv
plate={'ghju':'ff587f','lylu':'51b5ff'}.get(hero,'ffffff')
accent=[(int(plate[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(dest+'/Astra.blend'))
scene=bpy.context.scene
model=bpy.data.collections.new('Astra • '+mode);scene.collection.children.link(model)
flip=Matrix(((1,0,0,0),(0,0,1,0),(0,1,0,0),(0,0,0,1)))
def M(v):return flip@Matrix([v[i:i+4]for i in range(0,16,4)]).transposed()@flip
bones=data['bones']
for c in list(scene.collection.children):
 if c==model:continue
 scene.collection.children.unlink(c)
 if head and c.name!='Head':continue
 model.children.link(c)
 for o in c.objects:
  o.matrix_world=M(bones[c.name]['pose'])
  o['pose_native']=bones[c.name]['pose']
if not head:
 layer=bpy.data.collections.new('PW-B06, gants et sous-combinaison');model.children.link(layer)
 for part in data['skin']:
  vs=part['v'];name=part['name'];me=bpy.data.meshes.new(name)
  p=[(x/10000,z/10000,y/10000)for x,y,z in zip(vs[::3],vs[1::3],vs[2::3])]
  ix=part['ix'] or list(range(len(p)))
  me.from_pydata(p,[],[(i,k,j)for i,j,k in zip(ix[::3],ix[1::3],ix[2::3])])
  bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00007)
  for face in bm.faces:face.smooth=True
  for e in bm.edges:e.smooth=e.is_manifold and e.calc_face_angle(0)<.58
  bm.to_mesh(me);bm.free()
  col=part['tint'];ma=bpy.data.materials.new(name);ma.use_nodes=True
  rgb=[((col>>i&255)/255)**2.1 for i in [16,8,0]]+[1];ma.diffuse_color=rgb;bs=ma.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=rgb
  bs.inputs['Roughness'].default_value=.59
  me.materials.append(ma)
  ob=bpy.data.objects.new(name,me);layer.objects.link(ob)
# L'écran du moteur regarde le personnage depuis -Z, l'abscisse est inversée.
for collection in model.children:
 for ob in collection.objects:
  ob.matrix_world=Matrix.Diagonal((-1,1,1,1))@ob.matrix_world
# Gélatine colorée du miroir, couche transparente.
glass=bpy.data.materials['Astra · Visiere'].node_tree.nodes.get('Principled BSDF')
glass.inputs['Base Color'].default_value=(.25,.088,.004,1);glass.inputs['Metallic'].default_value=.99;glass.inputs['Roughness'].default_value=.145
glass.inputs['Coat Weight'].default_value=.025
for c in bpy.data.materials:
 if c.name.startswith(('PW-B06 / Carbon','RLH hardPlate','RLH ceramique','RLH reflect','RLH matelasse')) or c.name in ('Astra · Porcelaine','Astra · Biseau','Astra · Cendre'):
  bs=c.node_tree.nodes.get('Principled BSDF')
  if dark:
   # Conserver la patine et l'occlusion de chaque matériau.
   if bs.inputs['Base Color'].is_linked:
    tint=bs.inputs['Base Color'].links[0].from_node.inputs[1]
    tint.default_value=tuple(a*b for a,b in zip(tint.default_value,(.0123,.0152,.0242,1)))
    c.diffuse_color=tint.default_value
   else:
    c.diffuse_color=(.0086,.0103,.0144,1)
    bs.inputs['Base Color'].default_value=c.diffuse_color
   bs.inputs['Roughness'].default_value=.18
   bs.inputs['Coat Weight'].default_value=.25
   bs.inputs['Coat Roughness'].default_value=.12
   bs.inputs['Metallic'].default_value=.38
  elif not c.name.startswith('Astra'):
   bs.inputs['Roughness'].default_value=.49
   bs.inputs['Metallic'].default_value=.29
 if c.name.startswith('PW-B06 / Signal'):
  bs=c.node_tree.nodes.get('Principled BSDF')
  bs.inputs['Emission Color'].default_value=accent
  bs.inputs['Emission Strength'].default_value=2
 if c.name=='Astra · Or':
  bs=c.node_tree.nodes.get('Principled BSDF');bs.inputs['Emission Strength'].default_value=6
 if c.name=='Astra · Rubis':
  c.diffuse_color=accent
  bs=c.node_tree.nodes.get('Principled BSDF')
  bs.inputs['Base Color'].default_value=accent
  bs.inputs['Emission Color'].default_value=accent
  bs.inputs['Emission Strength'].default_value=3
center=Vector((0,0,1.727 if head else .947))
camera=bpy.data.cameras.new('Objectif orthographique');cam=bpy.data.objects.new('Studio • vue neutre',camera)
scene.collection.objects.link(cam);cam.location=(0,-6,center.z);cam.rotation_euler=(pi/2,0,0);scene.camera=cam
camera.type='ORTHO';camera.ortho_scale=.417 if head else 2.60
scene.render.engine='CYCLES';scene.cycles.samples=9 if 'test' in sys.argv else 84;scene.cycles.use_denoising=False
scene.cycles.max_bounces=4;scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=3
scene.render.resolution_percentage=60 if 'test' in sys.argv else 100
scene.render.image_settings.file_format='PNG';scene.render.resolution_x=960;scene.render.resolution_y=1180
scene.world.use_nodes=True;nt=scene.world.node_tree
bg=nt.nodes.get('Background');bg.inputs[0].default_value=(.165,.14,.14,1);bg.inputs[1].default_value=.62
# Fond continu, sans intervenir dans l'éclairage des matériaux métalliques.
path=nt.nodes.new('ShaderNodeLightPath')
mix=nt.nodes.new('ShaderNodeMixShader')
flat=nt.nodes.new('ShaderNodeBackground');flat.inputs[0].default_value=(.071,.064,.069,1)
nt.links.new(path.outputs['Is Camera Ray'],mix.inputs[0])
nt.links.new(bg.outputs[0],mix.inputs[1]);nt.links.new(flat.outputs[0],mix.inputs[2])
nt.links.new(mix.outputs[0],nt.nodes.get('World Output').inputs[0])
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.90
def source(name,xyz,col,w,h,power):
 lamp=bpy.data.lights.new(name,'AREA');lamp.shape='RECTANGLE';lamp.size=w;lamp.size_y=h
 lamp.energy=power;lamp.color=col
 ob=bpy.data.objects.new(name,lamp);scene.collection.objects.link(ob)
 ob.location=Vector(xyz)+center;ob.rotation_euler=(-Vector(xyz)).to_track_quat('-Z','Y').to_euler()
source('Panneau principal',(-2,-2.5,3.8),(1,.932,.871),2.1,2.4,435)
source('Contour froid',(2,.8,2.1),(.85,.89,1),.7,2.1,250)
source('Liseré',(-1,1,1.6),(1,.94,.88),.65,2.4,270)
source('Réflecteur',(2.4,-2.1,.55),(1,.96,.96),1.6,2.6,152)
source('Bandeau',(0,-3.1,-.8),(1,.86,.805),2.75,.65,61)
source('Lame dorée',(-1.6,-1.47,.69),(1,.52,.085),.25,.78,40)
source('Plafond',(0,-.8,3.5),(1,1,1),2,.5,90)
# Conserver la version éditable individuelle, les trois instances servent à la planche.
if not head:
 bpy.context.preferences.filepaths.save_version=0
 scene['Porteur']=hero.upper()
 scene['Finition']='Noir brillant' if dark else 'Ivoire'
 bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(dest+'/Astra-'+hero.upper()+('-Noir' if dark else '')+'.blend'),compress=True)
if '--pose-only' in sys.argv:sys.exit(0)
scene.collection.children.unlink(model)
gap=.388 if head else 1.12
for j,yaw in enumerate([0,-1.33 if head else -pi/2,pi]):
 inst=bpy.data.objects.new(['Face','Profil','Dos'][j],None)
 inst.instance_type='COLLECTION';inst.instance_collection=model
 offset=Vector(((j-1)*gap,0,0))
 inst.matrix_world=Matrix.Translation(center+offset)@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(-.16 if head and j==2 else 0,4,'X')@Matrix.Translation(-center)
 scene.collection.objects.link(inst)
camera.ortho_scale=3*gap;scene.render.resolution_x=2040;scene.render.resolution_y=703 if head else 1240
if not head:
 bpy.ops.mesh.primitive_plane_add(size=240,location=(0,0,.047))
 floor=bpy.context.object;floor.name='Cyclorama'
 ma=bpy.data.materials.new('Velours');ma.use_nodes=True
 bs=ma.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.038,.033,.036,1);bs.inputs['Roughness'].default_value=.92
 bs.inputs['Specular IOR Level'].default_value=.10;floor.data.materials.append(ma)
 # Ombre de contact sur le fond du studio.
 nodes=ma.node_tree.nodes;links=ma.node_tree.links
 ao=nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.21;ao.samples=4
 mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
 mix.inputs[1].default_value=(.071,.064,.069,1)
 links.new(ao.outputs[0],mix.inputs[2])
 e=nodes.new('ShaderNodeEmission');links.new(mix.outputs[0],e.inputs[0]);links.new(e.outputs[0],nodes.get('Material Output').inputs[0])

 cam.rotation_euler.x=pi/2-.036;cam.location.y=-6;cam.location.z+=.216
if '--proof' in sys.argv:
 scene.render.resolution_percentage=85
 scene.cycles.samples=36
scene.render.filepath=os.path.abspath(dest+'/'+mode+('-Noir' if dark else '')+('-test'if 'test'in sys.argv else '')+'.png')
bpy.ops.render.render(write_still=True)
