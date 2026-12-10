"""Re-pose the MIT Rocketbox adults for the Chapter 13 display pods.
Usage: blender -b --python tools/blender/m13_rocketbox_cast.py -- /path/to/Microsoft-Rocketbox
Upstream fixed at 0943055db6ec570bcef9f2c8b41c9e5467c808f9. No upstream scripts executed.
"""
import bpy,gzip,math,pathlib,subprocess,sys,tempfile
from mathutils import Matrix

repo=pathlib.Path(__file__).resolve().parents[2]
src=pathlib.Path(sys.argv[sys.argv.index('--')+1])
out=repo/'dist/assets/m13/rocketbox-cast.glb.gz'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def rotate(arm,name,angle,axis):
    p=arm.pose.bones['Bip01 '+name]
    current=arm.matrix_world@p.matrix
    pivot=current.translation
    control=Matrix.Translation(pivot)@Matrix.Rotation(angle,4,axis)@Matrix.Translation(-pivot)
    p.matrix=arm.matrix_world.inverted()@control@current
    bpy.context.view_layer.update()
with tempfile.TemporaryDirectory() as work:
    work=pathlib.Path(work)
    final=[]
    for i,(actor,height,nod,tilt) in enumerate([('Female_Adult_07',1.68,.04,-.05),('Male_Adult_04',1.81,.085,.045),('Male_Adult_08',1.75,.026,.072)]):
        folder=src/'Assets/Avatars/Adults'/actor
        previous=set(bpy.data.objects)
        bpy.ops.import_scene.fbx(filepath=str(folder/'Export'/f'{actor}.fbx'))
        imported=set(bpy.data.objects)-previous
        arm=next(o for o in imported if o.type=='ARMATURE')
        body=next(o for o in imported if o.type=='MESH')
        bpy.context.view_layer.update()
        for side,sign in [('L',1),('R',-1)]:
            rotate(arm,f'{side} UpperArm',sign*(.62+tilt*sign),'Y')
            rotate(arm,f'{side} UpperArm',-.06 if side=='L' else -.11,'X')
            rotate(arm,f'{side} Forearm',-.09 if side=='L' else -.04,'X')
        rotate(arm,'Head',-nod,'X'); rotate(arm,'Head',tilt,'Y')
        deps=bpy.context.evaluated_depsgraph_get();bpy.context.view_layer.update()
        e=body.evaluated_get(deps)
        me=bpy.data.meshes.new_from_object(e)
        world=e.matrix_world.copy()
        mesh=bpy.data.objects.new('Rocketbox-'+chr(ord('A')+i),me);bpy.context.collection.objects.link(mesh)
        me.transform(world)
        # Keep the more detailed head. Reduce the cloak, hands and trousers on distant/mobile views.
        weights=mesh.vertex_groups.new(name='Simplifier vêtements')
        for v in me.vertices:
            weights.add([v.index],.0 if v.co.z>height*.83 else 1.0,'REPLACE')
        modifier=mesh.modifiers.new('Silhouette et visage préservés','DECIMATE');modifier.ratio=.57
        modifier.vertex_group=weights.name;modifier.vertex_group_factor=.65
        bpy.context.view_layer.objects.active=mesh;bpy.ops.object.modifier_apply(modifier=modifier.name)
        me=mesh.data
        lo=min(v.co.z for v in me.vertices);hi=max(v.co.z for v in me.vertices);sc=height/(hi-lo)
        for v in me.vertices:
            v.co.x*=sc;v.co.y*=sc;v.co.z=(v.co.z-lo)*sc
        uv=me.uv_layers.active.data
        tiles=[]
        for slot in me.materials:
            suffix=slot.name.split('.')[0];img=folder/'Textures'/f'{suffix}_color.tga'
            if not img.exists():raise RuntimeError(f'Missing diffuse: {img}')
            tiles.append(img)
        # Fit three diffuse regions into one atlas (body/head/opacity) with guard pixels.
        atlas=work/f'rocketbox-{i}.png';big=512;cell=340;padding=4
        cmd=['magick','-size','1024x512','xc:none']
        for j,img in enumerate(tiles):
            cmd+=['(',str(img),'-resize',f'{cell-2*padding}x{big-2*padding}!','-alpha','on',')','-geometry',f'+{j*cell+padding}+{padding}','-composite']
        subprocess.run(cmd+['-depth','8','-strip',str(atlas)],check=True)
        for f in me.polygons:
            for li in f.loop_indices:
                u,v=uv[li].uv
                # Exact authored UV stay in their corresponding atlas tile.
                uv[li].uv=( (f.material_index*cell+padding+max(0,min(1,u))*(cell-2*padding))/1024,
                           (padding+max(0,min(1,v))*(big-2*padding))/big )
            f.material_index=0
        me.materials.clear()
        mat=bpy.data.materials.new('Rocketbox atlas '+str(i));mat.use_nodes=True
        nt=mat.node_tree;shader=nt.nodes.get('Principled BSDF');shader.inputs['Roughness'].default_value=.79
        tex=nt.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(atlas));tex.image.pack()
        nt.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
        nt.links.new(tex.outputs['Alpha'],shader.inputs['Alpha'])
        mat.surface_render_method='DITHERED'
        me.materials.append(mat)
        for f in me.polygons:f.use_smooth=True
        final.append(mesh)
        for ob in imported:bpy.data.objects.remove(ob,do_unlink=True)
        print(mesh.name,len(me.vertices),len(me.polygons))
    bpy.ops.object.select_all(action='DESELECT')
    for actor in final:actor.select_set(True)
    combined=work/'rocketbox.glb'
    bpy.ops.export_scene.gltf(filepath=str(combined),export_format='GLB',use_selection=True,
                              export_texcoords=True,export_normals=True,export_animations=False,
                              export_materials='EXPORT',export_image_format='WEBP',export_image_quality=84,export_image_webp_fallback=False)
    out.write_bytes(gzip.compress(combined.read_bytes(),compresslevel=9,mtime=0))
    print('Packed bytes:',out.stat().st_size)
