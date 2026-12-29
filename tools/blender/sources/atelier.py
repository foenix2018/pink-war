def collection(name,parent):
    coll=bpy.data.collections.new(name)
    parent.children.link(coll)
    return coll
scene=bpy.context.scene
bpy.context.preferences.filepaths.save_version=0
scene.name='Mémoires locales • Forêt des Sources'
scene.unit_settings.system='METRIC'
rooms=[dict(id=k,label=k.capitalize())for k in dict.fromkeys(k for k,_ in groups) if k not in ['camera','turret']]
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
            dup=obj.copy();dup.location=(s['x']+a*s['dz'],-s['z']+a*s['dx'],s['y']+.26)
            dup.rotation_euler.z=math.atan2(s['dx'],s['dz'])
            rooms_by_id[s['room']].objects.link(dup)
    if kind=='halo':obj.hide_viewport=True;obj.hide_render=True
references.hide_viewport=True;references.hide_render=True
# Référence d'implantation pour les maçonneries et la topographie existantes
for path in sorted(Path('dist/assets/m07-architecture').glob('0*-compact.glb')):
    room=collection('Bâti • '+path.stem.split('-')[0],scene.collection)
    bpy.ops.import_scene.gltf(filepath=str(path.absolute()))
    for obj in bpy.context.selected_objects:
        for coll in list(obj.users_collection):coll.objects.unlink(obj)
        room.objects.link(obj)
groundMesh=bpy.data.meshes.new('Sources • relief')
groundMesh.from_pydata([(i-100,100-j,heights[2*j][2*i]) for j in range(201) for i in range(201)],[],
    [(j*201+i,j*201+i+201,j*201+i+202,j*201+i+1) for j in range(200) for i in range(200)])
relief=bpy.data.objects.new('Implantation • altitudes à 1 m',groundMesh)
scene.collection.objects.link(relief)
relief.hide_set(True)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        region=area.spaces.active.region_3d
        region.view_location=(-84,-82,4.6)
        region.view_rotation=V((0,1,-.28)).to_track_quat('-Z','Y')
        region.view_distance=14.5
        area.spaces.active.shading.color_type='VERTEX'
