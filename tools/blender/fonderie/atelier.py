"""Contexte architectural de travail, hors export du jeu. Rassemble les cinq
lots Blender existants dans les collections des nouvelles travées."""
def collection(name,parent):
    coll=bpy.data.collections.new(name)
    parent.children.link(coll)
    return coll
scene=bpy.context.scene
scene.name='Le Cœur d’acier • Vesper-Nord'
scene.unit_settings.system='METRIC'
rooms_by_id={r['id']:collection('%02d • %s'%(i+1,r['label']),scene.collection) for i,r in enumerate(rooms)}
references=collection('Sources mobiles',scene.collection)
for obj in list(scene.objects):
    rid,kind=obj.name.split(' / ')
    scene.collection.objects.unlink(obj)
    if rid in rooms_by_id:
        rooms_by_id[rid].objects.link(obj)
    else:
        references.objects.link(obj)
        for s in posts:
            a=.75 if rid=='turret' else -.75
            dup=obj.copy();dup.location=(s['x']+a*s['dz'],-s['z']+a*s['dx'],2.99)
            dup.rotation_euler.z=math.atan2(s['dx'],s['dz'])
            rooms_by_id[s['room']].objects.link(dup)
    if kind=='halo':obj.hide_viewport=True;obj.hide_render=True
references.hide_viewport=True;references.hide_render=True
for part in ['arrivee','coulee','chaine','coeur','quai']:
    room=collection('Structure • '+part,scene.collection)
    bpy.ops.import_scene.gltf(filepath=os.path.abspath('dist/assets/m06/obj/n06-structure-compact-'+part+'.glb'))
    for obj in bpy.context.selected_objects:
        for coll in list(obj.users_collection):coll.objects.unlink(obj)
        room.objects.link(obj)
        for mat in obj.data.materials if obj.type=='MESH' else []:
            mat.diffuse_color=(.17,.23,.26,1)
            if mat.use_nodes:
                mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=mat.diffuse_color
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=161
        area.spaces.active.shading.color_type='VERTEX'
