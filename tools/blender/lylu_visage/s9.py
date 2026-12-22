# Assemblage : lylu-civil-v9 (corps complet) puis tête parlante (épilogue, tête nue en 3P)
import bpy,sys,os,json,struct,gzip,numpy as np
from mathutils import Vector,Matrix
bpy.ops.wm.open_mainfile(filepath='parts9.blend');O=bpy.data.objects;sc=bpy.context.scene
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
arm=next(o for o in O if o.type=='ARMATURE');parts=[o for o in sc.objects if o.type=='MESH']
for o in parts:
    if o.data.shape_keys:
        for k in o.data.shape_keys.key_blocks: k.value=0
    un=o.data.uv_layers[0];un.name='UVMap'
    for u in list(o.data.uv_layers)[1:]: o.data.uv_layers.remove(u)
    for m in list(o.modifiers): o.modifiers.remove(m)
    M=o.matrix_world.copy();o.parent=None;o.matrix_world=M
head=O['Tete']
for o in parts:o.select_set(False)
act(head)
for o in parts:o.select_set(True)
bpy.ops.object.join();hero=bpy.context.object;hero.name=hero.data.name='lylu-civil-v9';hero.parent=arm;a=hero.modifiers.new('Armature','ARMATURE');a.object=arm
print('héros',len(hero.data.vertices),sum(len(p.vertices)-2 for p in hero.data.polygons),[m.name for m in hero.data.materials],len(hero.data.shape_keys.key_blocks))
for o in list(sc.objects):
    if o not in(hero,arm): bpy.data.objects.remove(o)
if arm.animation_data: arm.animation_data_clear()
for p in arm.pose.bones: p.matrix_basis=Matrix()
act(hero);arm.select_set(True)
bpy.ops.export_scene.gltf(filepath='v9-blender.glb',export_format='GLB',use_selection=True,export_skins=True,export_morph=True,export_morph_normal=False,export_animations=False,export_apply=False,export_yup=True,export_image_format='AUTO')
