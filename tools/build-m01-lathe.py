"""Blender 4.x: blender -b -t 2 -P tools/build-m01-lathe.py -- /tmp/Vesper-Tour-07.blend"""
import bpy
import gzip
import math
from pathlib import Path
import sys
import tempfile
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
def material(name, color, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    bs = mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*color, 1)
    bs.inputs['Metallic'].default_value = metallic
    bs.inputs['Roughness'].default_value = roughness
    return mat

iron = material('Fonte émaillée · vert Vesper', (.105,.219,.190), .27,.68)
steel = material('Acier usiné', (.31,.339,.345), .73,.38)
dark = material('Joints et tôle brunie', (.048,.058,.054), .22,.82)
ochre = material('Émail atelier · ocre', (.62,.23,.043), .15,.57)

def finish(name, mat, radius=0):
    ob = bpy.context.object
    ob.name = name
    ob.data.materials.append(mat)
    if radius:
        bevel = ob.modifiers.new('Chanfrein moulé', 'BEVEL')
        bevel.width = radius
        bevel.segments = 1
        bevel.harden_normals = True
        ob.modifiers.new('Normales de tôlerie', 'WEIGHTED_NORMAL')
    return ob

def box(name, p, size, mat, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p)
    ob = bpy.context.object
    ob.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(name, mat, bevel)

def rod(name, a, b, r, mat, n=12, r2=None):
    a,b = Vector(a),Vector(b)
    v=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2,
        depth=v.length, location=(a+b)/2)
    ob=finish(name, mat)
    ob.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    for poly in ob.data.polygons:
        poly.use_smooth=len(poly.vertices)==4 and n>=10
    return ob

def profile(name, rings, mat):
    verts=[]
    for z,x,y,w,d,c in rings:
        w,d=w/2,d/2
        verts.extend((x+u,y+v,z) for u,v in [
            (-w+c,-d),(w-c,-d),(w,-d+c),(w,d-c),(w-c,d),(-w+c,d),(-w,d-c),(-w,-d+c)])
    faces=[tuple(range(7,-1,-1))]
    for j in range(len(rings)-1):
        for i in range(8):
            a=8*j+i;b=8*j+(i+1)%8
            faces.append((a,b,b+8,a+8))
    faces.append(tuple(range(len(verts)-8,len(verts))))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    ob.data.materials.append(mat)
    bpy.context.collection.objects.link(ob)
    return ob

def washer(name,x,y,z,inner,outer,depth,mat,n=16):
    points=[(x+dx,y+math.cos(i*math.tau/n)*r,z+math.sin(i*math.tau/n)*r)
            for dx,r in [(-depth/2,outer),(depth/2,outer),(depth/2,inner),(-depth/2,inner)]
            for i in range(n)]
    faces=[]
    for j in range(4):
        for i in range(n):
            a,b=j*n+i,j*n+(i+1)%n
            c,d=((j+1)%4)*n+i,((j+1)%4)*n+(i+1)%n
            faces.append((a,b,d,c))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(points,[],faces)
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    ob.data.materials.append(mat)
    bpy.context.collection.objects.link(ob)
    return ob

# +front in Three.js corresponds to Blender -Y.
for x in [-1.04,.94]:
    profile('Socle ancré',[(.0,x,0,1.02,1.09,.12),(.08,x,0,1.09,1.14,.12),
            (.15,x,.025,.90,.96,.10),(.97,x,.055,.72,.83,.08),
            (1.10,x,.055,.98,.98,.11)],iron)
    for dx in [-.44,.44]:
        rod('Ancrage', (x+dx,-.46,.079),(x+dx,-.46,.114),.035,steel,6)
    box('Trappe de service',(x,-.447,.53),(.47,.03,.52),dark,.032)
    box('Panneau démontable',(x,-.465,.53),(.405,.027,.455),iron,.022)
    box('Poignée inclinée',(x,-.492,.647),(.19,.035,.045),steel,.012)
    for z in [.396,.436,.476]:
        box('Évent embouti',(x,-.481,z),(.253,.012,.014),dark)

profile('Bac de récupération',[(1.08,0,0,2.95,1.03,.15),(1.15,0,0,3.10,1.19,.15),
        (1.21,0,0,3.16,1.24,.15),(1.245,0,0,3.15,1.22,.15)],dark)
box('Rebord de bac',(0,-.565,1.228),(2.87,.083,.061),ochre,.018)
for y in [-.32,.32]:
    box('Glissière rectifiée',(0,y,1.292),(2.90,.155,.135),steel,.019)
rod('Barre de chariot',(-1.43,-.474,1.166),(1.43,-.474,1.166),.024,steel,12)
profile('Poupée fixe',[(1.30,-1.03,0,.92,.89,.11),(1.43,-1.03,0,.92,.89,.11),
        (1.82,-1.10,.055,.79,.78,.14),(1.968,-1.16,.08,.54,.67,.092)],iron)
box('Joint du carter',(-1.04,-.394,1.63),(.57,.031,.27),dark,.04)
box('Boîtier opérateur',(-1.07,-.429,1.631),(.52,.069,.235),iron,.035)
for x,z,r,mat in [(-1.25,1.665,.041,ochre),(-1.11,1.667,.021,steel),(-1.025,1.665,.021,dark)]:
    rod('Commande physique',(x,-.464,z),(x,-.496,z),r,mat,10)
box('Plaque de service',(-1.088,-.467,1.550),(.17,.010,.030),steel,.004)
rod('Flasque du mandrin',(-.626,0,1.69),(-.488,0,1.69),.216,dark,16)
washer('Couronne du mandrin',-.455,0,1.69,.105,.191,.083,steel)
for i in range(3):
    th=i*math.tau/3
    jaw=box('Mors étagé',(-.375,math.cos(th)*.117,1.69+math.sin(th)*.117),(.13,.103,.071),steel,.008)
    jaw.rotation_euler.x=th
profile('Chariot transversal',[(1.33,.16,0,.53,.80,.08),(1.42,.16,0,.64,.84,.095),
        (1.525,.16,0,.53,.71,.075),(1.56,.16,.03,.43,.63,.057)],iron)
box('Porte-outil',(.13,0,1.603),(.243,.25,.102),steel,.021)
rod('Levier de serrage',(.15,0,1.641),(.31,-.084,1.748),.018,steel,8)
rod('Embout de levier',(.282,-.065,1.728),(.345,-.10,1.775),.030,dark,8)
profile('Poupée mobile',[(1.31,1.063,0,.58,.73,.11),(1.41,1.08,0,.61,.69,.095),
       (1.72,1.15,0,.48,.48,.121),(1.817,1.15,0,.40,.41,.091)],iron)
rod('Fourreau',(.99,0,1.69),(.713,0,1.69),.069,steel,14)
rod('Pointe de centrage',(.714,0,1.69),(.62,0,1.69),.063,steel,12,.011)
for x,y,z,r,vertical in [(1.479,0,1.69,.129,False),(.16,-.582,1.44,.117,True)]:
    wheel=washer('Volant de réglage',0,0,0,r*.78,r,.026,steel,n=12)
    wheel.location=(x,y,z)
    if vertical:
        wheel.rotation_euler.z=math.pi/2
    for i in range(3):
        q=i*math.tau/3
        rod('Rayon du volant',(x,y,z),(x+(math.cos(q)*r*.85 if vertical else 0),
             y+(0 if vertical else math.cos(q)*r*.85),z+math.sin(q)*r*.85),.012,steel,6)

# Preserve editable parts in the .blend. Export one mesh with four material batches.
blend=Path(sys.argv[sys.argv.index('--')+1]).resolve()
bpy.ops.wm.save_as_mainfile(filepath=str(blend))
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
for ob in list(bpy.context.selected_objects):
    if ob.modifiers:
        bpy.context.view_layer.objects.active=ob
        for mod in list(ob.modifiers):
            bpy.ops.object.modifier_apply(modifier=mod.name)
bpy.ops.object.join()
bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
ob=bpy.context.object
ob.name='Vesper07_CastLathe'
ob.data.calc_loop_triangles()
assert len(ob.data.loop_triangles)<=4800
with tempfile.TemporaryDirectory() as tmp:
    path=Path(tmp)/'lathe.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,
        export_texcoords=False,export_all_influences=False,export_cameras=False,export_lights=False)
    data=gzip.compress(path.read_bytes(), compresslevel=9,mtime=0)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/lathe.glb.gz'
assert len(data)<50000, len(data)
asset.parent.mkdir(parents=True,exist_ok=True)
asset.write_bytes(data)
print('Vesper lathe:',len(ob.data.loop_triangles),'triangles;',len(data),'bytes gzip')
