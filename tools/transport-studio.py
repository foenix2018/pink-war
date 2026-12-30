# Exécuté par build-transport-aegis.py
sc.render.engine='CYCLES'
sc.cycles.samples=6
sc.cycles.use_denoising=False
sc.cycles.max_bounces=4
sc.world=bpy.data.worlds.new('Studio');sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.23,.27,1)
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.resolution_percentage=100
def softbox(name,p,w,h,e,tint):
    l=bpy.data.lights.new(name,'AREA');l.shape='RECTANGLE';l.size=w*2.7;l.size_y=h*2.7;l.energy=e*3.85;l.color=tint
    o=bpy.data.objects.new(name,l);sc.collection.objects.link(o);o.location=Vector(p)*2.6
    o.rotation_euler=(Vector((0,0,1.52))-o.location).to_track_quat('-Z','Y').to_euler()
softbox('Boîte principale',(-3,-4,6),5,3,640,(1,.96,.93))
softbox('Découpe',(2,3,5),6,1,920,(.87,.91,1))
softbox('Contre-jour',(-5,3,2.4),3,2,340,(.83,.89,1))
softbox('Réflecteur',(4,-4,2.5),4,2,320,(1,.91,.94))
softbox('Inspection',(-1,-1,-4),4,3,360,(.92,.93,1))
for i in [609,702,811,922,991]:
    light=bpy.data.lights.new('Plafonnier','AREA');light.energy=18;light.shape='RECTANGLE';light.size=.5;light.size_y=.55
    o=bpy.data.objects.new('Éclairage de soute',light);sc.collection.objects.link(o);o.location=xyz((i,0,135))
c=bpy.data.cameras.new('Dossier technique')
cam=bpy.data.objects.new('Cadre',c);sc.collection.objects.link(cam);sc.camera=cam
sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGBA'
sc.use_nodes=True
tree=sc.node_tree;tree.nodes.clear()
rl=tree.nodes.new('CompositorNodeRLayers')
bg=tree.nodes.new('CompositorNodeAlphaOver');bg.inputs[1].default_value=(.012,.011,.018,1)
tree.links.new(rl.outputs['Image'],bg.inputs[2])
gl=tree.nodes.new('CompositorNodeGlare');gl.glare_type='FOG_GLOW';gl.quality='HIGH';gl.threshold=1;gl.size=6;gl.mix=-.72
tree.links.new(bg.outputs[0],gl.inputs[0]);comp=tree.nodes.new('CompositorNodeComposite');tree.links.new(gl.outputs[0],comp.inputs[0])
def frame(p,scale,w,h):
    c.type='ORTHO';c.ortho_scale=scale
    cam.location=Vector((0,0,1.52))+Vector(p)
    cam.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
    sc.render.resolution_x=w;sc.render.resolution_y=h
frame((-10,-14,5.6),16.0,1700,900)
sc.cycles.samples=32
# Démonstration dans Blender. Les clés des hélices sont linéaires.
sc.frame_start=1;sc.frame_end=121
for name,o in parts.items():
    if name.startswith('Rotor_'):
        sens=1 if name in ('Rotor_AV_G','Rotor_AR_D') else -1
        for f,angle in [(1,0),(121,sens*16*tau)]:
            o.rotation_euler.z=angle;o.keyframe_insert(data_path='rotation_euler',index=2,frame=f)
        for curve in o.animation_data.action.fcurves:
            for k in curve.keyframe_points:k.interpolation='LINEAR'
for f,angle in [(1,-pi/2),(48,.499),(74,.499),(121,-pi/2)]:
    o=parts['Rampe'];o.rotation_euler.y=angle;o.keyframe_insert(data_path='rotation_euler',index=1,frame=f)
sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Goeland.blend'),compress=True)
