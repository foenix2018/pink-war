"""Contexte architectural de travail, hors export du jeu. Rassemble les deux
lots Blender existants dans les collections des nouvelles travées."""
def collection(name,parent):
    coll=bpy.data.collections.new(name)
    parent.children.link(coll)
    return coll
scene=bpy.context.scene
scene.name='Ligne 9 • Halles-Basses'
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
assets=Path('dist/assets')
arch=assets/'m05-architecture'
p2=assets/'m05-architecture-p2'
def surface(name):
    old=bpy.data.materials.get(name)
    if old:return old
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    color={'green':jade,'dark':ink,'steel':steel,'brass':brass,'amber':ochre,'rust':rust,
      'copper':brass,'cyan':'63e4ee','white':'ffffff','plate':steel,'yellow':ochre,
      'wood':'715644','shelterFloor':'715644','grid':steel,'trackbed':black,'black':black,
      'screenOff':black,'asphalt':'484b50'}.get(name,'aeb3a4')
    mat.diffuse_color=tuple((a/255)**2.2 for a in bytes.fromhex(color))+(1,)
    shader.inputs['Base Color'].default_value=mat.diffuse_color
    if name in ['glass','metroGlazing']:shader.inputs['Alpha'].default_value=.23
    key={'beton':'coffrage','tile':'ceramique','green':'ceramique','steel':'acier'}.get(name)
    tex=arch/(key+'-base.png') if key else p2/(name+'-base.png')
    if tex.exists():
        node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.location=(-380,270)
        node.image=bpy.data.images.load(str(tex.absolute()),check_existing=True)
        mat.node_tree.links.new(node.outputs['Color'],shader.inputs['Base Color'])
    return mat
for room,coll in rooms_by_id.items():
    for lot,src in [('Parois',arch/room),('Sols et voûtes',p2/('surface-'+room)),('Mobilier',p2/('prop-'+room)),('Machines',p2/('machine-'+room))]:
        file=src.with_suffix('.json.gz')
        if not file.exists():continue
        for role,(p,n,uv) in json.load(gzip.open(file)).items():
            if not p:continue
            coords=np.array(p,dtype='f').reshape(-1,3)[:,[0,2,1]]
            coords[:,1]*=-1
            name=room+' / '+lot+' / '+role
            m=bpy.data.meshes.new(name)
            m.from_pydata(coords.tolist(),[],np.arange(len(coords)).reshape(-1,3).tolist())
            m.update();m.uv_layers.new().data.foreach_set('uv',np.asarray(uv,dtype='f'))
            obj=bpy.data.objects.new(name,m);coll.objects.link(obj);m.materials.append(surface(role))
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_distance=215
            area.spaces.active.shading.color_type='MATERIAL'
bpy.ops.file.pack_all()
