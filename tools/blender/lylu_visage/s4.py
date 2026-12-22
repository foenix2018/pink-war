# Assemblage : lylu-civil-v8 (corps complet) puis tête parlante (épilogue, tête nue en 3P)
import bpy,sys,os,json,struct,gzip,numpy as np
from mathutils import Vector,Matrix
bpy.ops.wm.open_mainfile(filepath='head3.blend');O=bpy.data.objects;sc=bpy.context.scene
IMG=lambda f:bpy.data.images.load(os.path.abspath(f))
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def principled(m): return next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def simple(m,col,rough=None,nor=None,mr=None,ns=1,alpha=None):
    nt=m.node_tree;nt.nodes.clear();b=nt.nodes.new('ShaderNodeBsdfPrincipled');o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(b.outputs[0],o.inputs[0])
    t=nt.nodes.new('ShaderNodeTexImage');t.image=col;nt.links.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Metallic'].default_value=0
    if rough is not None:b.inputs['Roughness'].default_value=rough
    if mr:
        r=nt.nodes.new('ShaderNodeTexImage');r.image=mr;mr.colorspace_settings.name='Non-Color';s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(r.outputs[0],s.inputs[0]);nt.links.new(s.outputs[1],b.inputs['Roughness'])
    if nor:
        r=nt.nodes.new('ShaderNodeTexImage');r.image=nor;nor.colorspace_settings.name='Non-Color';n=nt.nodes.new('ShaderNodeNormalMap');n.inputs[0].default_value=ns;nt.links.new(r.outputs[0],n.inputs['Color']);nt.links.new(n.outputs[0],b.inputs['Normal'])
    if alpha:
        g=nt.nodes.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=alpha;nt.links.new(t.outputs[1],g.inputs[0]);nt.links.new(g.outputs[0],b.inputs['Alpha'])
skin=O['Tete'].data.materials[0];O['Avant-bras'].data.materials[0]=skin;skin.name='Skin'
simple(skin,IMG('skin2.jpg'),nor=IMG('norm2.jpg'),mr=IMG('rough2.jpg'),ns=.7)
hair=O['Hair'].data.materials[0];hair.name='Hair';simple(hair,IMG('hair2.png'),rough=.52,alpha=.42);hair.use_backface_culling=False
for n in O['Eyes'].data.materials[0].node_tree.nodes:
    if n.type=='TEX_IMAGE': n.image=IMG('eyes2.jpg')
for nm in ('Teeth','Tongue'):
    for n in O[nm].data.materials[0].node_tree.nodes:
        if n.type=='TEX_IMAGE': n.image.scale(512,512);n.image.file_format='JPEG';n.image.pack()
for nm in ('lylu-tee-heather','lylu-rib-heather'):     # t-shirt gris clair chiné de la planche
    im=next(i for i in bpy.data.images if i.name.startswith(nm));a=np.empty(len(im.pixels),'f');im.pixels.foreach_get(a);a=a.reshape(-1,4);m=a[:,:3].mean();k=.66/m;print(nm,'moyenne',m);a[:,:3]=np.clip(a[:,:3]*k*np.array([1.0,.985,1.0]),0,1);im.pixels.foreach_set(a.ravel());im.pack()
bpy.data.objects.remove(O['Eyebrows'])     # sourcils peints dans la peau d'après la planche
arm=next(o for o in O if o.type=='ARMATURE');parts=[o for o in sc.objects if o.type=='MESH']
for o in parts:
    if o.data.shape_keys:
        for k in o.data.shape_keys.key_blocks: k.value=0
    un=o.data.uv_layers[0];un.name='UVMap'
    for u in list(o.data.uv_layers)[1:]: o.data.uv_layers.remove(u)
    for m in list(o.modifiers): o.modifiers.remove(m)
    M=o.matrix_world.copy();o.parent=None;o.matrix_world=M
bpy.ops.wm.save_as_mainfile(filepath='parts.blend')
head=O['Tete']
for o in parts:o.select_set(False)
act(head)
for o in parts:o.select_set(True)
bpy.ops.object.join();hero=bpy.context.object;hero.name=hero.data.name='lylu-civil-v8';hero.parent=arm;a=hero.modifiers.new('Armature','ARMATURE');a.object=arm
print('héros',len(hero.data.vertices),sum(len(p.vertices)-2 for p in hero.data.polygons),[m.name for m in hero.data.materials],len(hero.data.shape_keys.key_blocks))
for o in list(sc.objects):
    if o not in(hero,arm): bpy.data.objects.remove(o)
if arm.animation_data: arm.animation_data_clear()
for p in arm.pose.bones: p.matrix_basis=Matrix()
act(hero);arm.select_set(True)
bpy.ops.export_scene.gltf(filepath='v8-blender.glb',export_format='GLB',use_selection=True,export_skins=True,export_morph=True,export_morph_normal=False,export_animations=False,export_apply=False,export_yup=True,export_image_format='AUTO')
# --- tête parlante
bpy.ops.wm.open_mainfile(filepath='parts.blend');O=bpy.data.objects;sc=bpy.context.scene
import bmesh
KEEP=('Basis','jawOpen','mouthPucker','mouthStretch','eyeBlinkLeft','eyeBlinkRight');hs=[O[n] for n in('Tete','Hair','Eyes','Eyelashes','Teeth','Tongue')]
eye=np.array([v.co for v in O['Eyes'].data.vertices])
for o in list(sc.objects):
    if o not in hs: bpy.data.objects.remove(o)
for o in hs:
    o.vertex_groups.clear()
    if o.data.shape_keys:
        for k in list(o.data.shape_keys.key_blocks):
            if k.name not in KEEP:o.shape_key_remove(k)
old=json.load(open('speech-eyes.json'));c=eye.mean(0);print('décalage',[round(old[i]-c[i],4) for i in range(3)]);SC=1.2;OFF=Vector([0,old[1]-SC*c[1],old[2]-SC*c[2]])
h=O['Tete'];bm=bmesh.new();bm.from_mesh(h.data);z0=(old[3]-OFF.z)/SC
bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().z<z0],context='FACES');bm.to_mesh(h.data);bm.free()
act(h)
for o in hs:o.select_set(True)
bpy.ops.object.join();h=bpy.context.object;h.name=h.data.name='LYLU / visage civil'
for k in h.data.shape_keys.key_blocks:
    a=np.empty(len(k.data)*3,'f');k.data.foreach_get('co',a);a=a.reshape(-1,3)*SC+np.array(OFF,'f');k.data.foreach_set('co',a.ravel())
h.data.vertices.foreach_set('co',a.ravel()*0+np.array([d.co[:] for d in h.data.shape_keys.key_blocks[0].data],'f').ravel())
for m in h.data.materials:
    for n in m.node_tree.nodes:
        if n.type=='TEX_IMAGE' and n.image.size[0]>1024: n.image.scale(1024,1024);n.image.file_format='JPEG';n.image.pack()
        elif n.type=='TEX_IMAGE' and n.image.name.startswith(('norm2','rough2')): n.image.scale(512,512);n.image.file_format='JPEG';n.image.pack()
print('tête',len(h.data.vertices),sum(len(p.vertices)-2 for p in h.data.polygons))
act(h);bpy.ops.export_scene.gltf(filepath='speech-v8.glb',export_format='GLB',use_selection=True,export_morph=True,export_morph_normal=False,export_animations=False,export_yup=True,export_image_format='AUTO')
