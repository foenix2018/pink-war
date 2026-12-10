"""Re-pose three adult MakeHuman-based Vesper meshes already shipped with Pink Wars.
Borrow anatomy, not story roles: occupants are unnamed, in a different palette.
Usage: blender -b --python tools/blender/m13_human_cast.py
"""
import bpy,gzip,math,pathlib,tempfile
from mathutils import Vector

repo=pathlib.Path(__file__).resolve().parents[2]
src=repo/'dist/assets/campaign-crowd/quartier.glb.gz'
out=repo/'dist/assets/m13/human-cast.glb.gz'

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
with tempfile.TemporaryDirectory() as work:
    glb=pathlib.Path(work)/'source.glb';glb.write_bytes(gzip.decompress(src.read_bytes()))
    bpy.ops.import_scene.gltf(filepath=str(glb))
    for obj in bpy.context.scene.objects:obj.animation_data_clear()
    # Natural weight bias, shoulder asymmetry and a resting nod. Nothing is animated in stasis.
    parameters=[
        ('C13_01','Occupant-A',1.68,-.12,.06,-.07,.94,(.14,.20,.21)),
        ('C13_05','Occupant-B',1.81,.06,-.08,-.13,1.04,(.13,.16,.22)),
        ('C13_07','Occupant-C',1.73,-.07,.10,.08,.97,(.18,.22,.17)),
    ]
    material=bpy.data.materials.new('Tenue civile · couleurs intégrées')
    material.use_nodes=True
    vcol=material.node_tree.nodes.new('ShaderNodeVertexColor');vcol.layer_name='StasisColor'
    shader=material.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.79
    material.node_tree.links.new(vcol.outputs['Color'],shader.inputs['Base Color'])
    final=[]
    for source,name,target,nod,roll,yaw,build,palette in parameters:
        root=bpy.data.objects[source]
        for tag,r in {
            'Pelvis':(0,-roll*.30,0),'Chest':(-.025,roll*.52,yaw*.26),'Head':(.12+nod,roll,yaw),
            'UpperL':(-.11,-.115+roll*.21,-.055),'UpperR':(-.063,.17,.047),
            'ElbowL':(-.127,-.044,-.035),'ElbowR':(-.063,.07,.040),
            'ThighL':(-.029,-.035+roll*.28,-.05),'ThighR':(.054,.025,.06),
            'KneeL':(.106,0,.03),'KneeR':(.082,0,-.013),'FootL':(-.075,0,-.01),'FootR':(-.113,0,.018)
        }.items():
            bpy.data.objects[source+'_'+tag].rotation_euler=r
        bpy.context.view_layer.update()
        pts=[];faces=[];normals=[];cols=[]
        for ob in sorted(root.children_recursive,key=lambda o:o.name):
            if ob.type!='MESH':continue
            me=ob.data;me.calc_loop_triangles()
            rgb=me.color_attributes.active_color or next(iter(me.color_attributes))
            tx=ob.matrix_world;normal=tx.to_3x3().inverted().transposed()
            tag=ob.name.split('_')[2].split(' ')[0]
            is_top=tag in ('Chest','Pelvis','UpperL','UpperR')
            is_leg=tag in ('KneeL','KneeR','ThighL','ThighR')
            known={}
            for tri in me.loop_triangles:
                f=[]
                for l in tri.loops:
                    n=me.loops[l].vertex_index
                    ca=tuple(rgb.data[n if rgb.domain=='POINT' else l].color)
                    local=tx@me.vertices[n].co; face_normal=(normal@me.corner_normals[l].vector).normalized()
                    key=(n,tuple(round(q,4) for q in face_normal),tuple(round(q,4) for q in ca))
                    if key not in known:
                        known[key]=len(pts);pts.append(local);normals.append(face_normal)
                        is_sleeve=tag in ('ElbowL','ElbowR') and me.vertices[n].co.z>-.226
                        base=palette if is_top or is_sleeve else (.10,.13,.14)
                        if is_top or is_sleeve or is_leg:
                            intensity=max(.48,min(1.05,sum(ca[:3])/.29))
                            ca=tuple(base[k]*intensity for k in range(3))+(1.,)
                        cols.append(ca)
                    f.append(known[key])
                faces.append(tuple(f))
        ymin=min(v.z for v in pts); ymax=max(v.z for v in pts)
        scale=target/(ymax-ymin)
        bounds=tuple((min(v[i] for v in pts)+max(v[i] for v in pts))/2 for i in [0,1])
        verts=[((v.x-bounds[0])*scale*build,(v.y-bounds[1])*scale,(v.z-ymin)*scale) for v in pts]
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
        mesh.materials.append(material)
        for f in mesh.polygons:f.use_smooth=True
        mesh.normals_split_custom_set_from_vertices([tuple(v) for v in normals])
        vc=mesh.color_attributes.new(name='StasisColor',type='BYTE_COLOR',domain='POINT')
        vc.data.foreach_set('color',[q for c in cols for q in c])
        actor=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(actor);final.append(actor)
        print(name,len(verts),len(faces))
    bpy.ops.object.select_all(action='DESELECT')
    for actor in final:actor.select_set(True)
    combined=pathlib.Path(work)/'cast.glb'
    bpy.ops.export_scene.gltf(filepath=str(combined),export_format='GLB',use_selection=True,
                              export_texcoords=False,export_normals=True,export_animations=False,
                              export_materials='EXPORT',export_vertex_color='MATERIAL')
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_bytes(gzip.compress(combined.read_bytes(),compresslevel=9,mtime=0))
    print('Packed bytes:',out.stat().st_size)
