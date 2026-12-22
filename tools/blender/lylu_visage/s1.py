# Étape 1 : tête isolée, soudée, repassée en quads, subdivisée 2x avec toutes ses expressions -> base.blend
import bpy,bmesh,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='../../../dist/assets/heroes/lylu-civil-v7.glb')
sc=bpy.context.scene
for o in list(sc.objects):
    if o.type=='MESH' and not o.data.materials: bpy.data.objects.remove(o)
body=next(x for x in sc.objects if x.type=='MESH');sc.frame_set(0)
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
act(body);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
P={}
for o in list(bpy.context.selected_objects):
    o.name=o.data.materials[o.data.polygons[0].material_index].name;P[o.name]=o
    act(o);bpy.ops.object.material_slot_remove_unused();o.select_set(True)
print({k:len(v.data.materials) for k,v in P.items()})
bpy.data.objects.remove(P.pop('Skin details'))
skin=P['Skin']
bm=bmesh.new();bm.from_mesh(skin.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5)
bm.to_mesh(skin.data);bm.free()
# séparation tête / avant-bras
act(skin)
sel=np.array([abs(v.co.x)<.2 for v in skin.data.vertices]);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_mode(type='VERT');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT')
skin.data.vertices.foreach_set('select',sel);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='SELECTED');bpy.ops.object.mode_set(mode='OBJECT')
head=[o for o in bpy.context.selected_objects if o!=skin][0];head.name='Tete';skin.name='Avant-bras'
act(head);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.tris_convert_to_quads(face_threshold=1.2,shape_threshold=1.2,uvs=True);bpy.ops.object.mode_set(mode='OBJECT')
me=head.data;print('tete',len(me.vertices),len(me.polygons),'quads',sum(len(p.vertices)==4 for p in me.polygons))
names=[k.name for k in me.shape_keys.key_blocks];K={}
for k in me.shape_keys.key_blocks:
    a=np.empty(len(me.vertices)*3,'f');k.data.foreach_get('co',a);K[k.name]=a
for m in list(head.modifiers): head.modifiers.remove(m)
head.shape_key_clear()
mod=head.modifiers.new('s','SUBSURF');mod.levels=2;mod.subdivision_type='CATMULL_CLARK';mod.uv_smooth='PRESERVE_BOUNDARIES';mod.boundary_smooth='PRESERVE_CORNERS'
R={}
for n in names:
    me.vertices.foreach_set('co',K[n]);me.update();dg=bpy.context.evaluated_depsgraph_get();e=head.evaluated_get(dg).to_mesh();a=np.empty(len(e.vertices)*3,'f');e.vertices.foreach_get('co',a);R[n]=a.copy();head.evaluated_get(dg).to_mesh_clear()
me.vertices.foreach_set('co',K['Basis']);me.update();act(head);bpy.ops.object.modifier_apply(modifier='s');me=head.data
print('tete subdivisée',len(me.vertices),len(me.polygons))
for n in names:
    k=head.shape_key_add(name=n,from_mix=False);k.value=0;k.data.foreach_set('co',R[n])
me.vertices.foreach_set('co',R['Basis'])
m=head.modifiers.new('Armature','ARMATURE');m.object=next(o for o in sc.objects if o.type=='ARMATURE')
bpy.ops.object.shade_smooth()
bpy.ops.wm.save_as_mainfile(filepath='base.blend')
