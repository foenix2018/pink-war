"""Caserne 07: shared service and remise door with a removable weather canopy.
blender -b -t 2 -P tools/build-m01-service-door.py -- /tmp/Caserne-07-Portes.blend
"""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups = {name: [] for name in ('Frame','Leaf','Canopy')}
part = 'Frame'
def material(name, color, metal, rough):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    for key, value in (('Base Color',m.diffuse_color),('Metallic',metal),('Roughness',rough)):
        b.inputs[key].default_value = value
    return m

paint = material('Tôle vert ardoise',(.092,.21,.182),.42,.56)
press = material('Embouti vert ardoise',(.070,.154,.132),.43,.57)
edge = material('Galvanisé satiné',(.31,.36,.38),.71,.42)
black = material('Joint graphite',(.032,.042,.044),.16,.75)
red = material('Zinc peint AEGIS',(.24,.072,.062),.34,.57)
concrete = material('Béton de baie',(.35,.312,.264),.03,.86)

def keep(ob,name,m,bevel=0):
    ob.name=name
    ob.data.materials.append(m)
    groups[part].append(ob)
    if bevel:
        b=ob.modifiers.new('Arêtes pliées','BEVEL')
        b.width=bevel
        b.segments=1
        b.harden_normals=True
        ob.modifiers.new('Normales de tôle','WEIGHTED_NORMAL')
    return ob

# Coordinates here are in game orientation: x across opening, y up, z depth.
def v(p):
    return (p[0],-p[2],p[1])
def box(name,p,sz,m,r=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=v(p))
    ob=bpy.context.object
    ob.scale=(sz[0],sz[2],sz[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return keep(ob,name,m,r)
def prism(name,profile,s0,s1,m,axis='x'):
    def pt(s,a,b):
        return v((s,a,b) if axis=='x' else (a,b,s))
    n=len(profile)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([pt(s,*p) for s in (s0,s1) for p in profile],[],
                     [list(range(n-1,-1,-1)),list(range(n,2*n))]+
                     [[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)])
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    return keep(ob,name,m)
def rod(name,p,q,r,m,n=8):
    a,b=Vector(v(p)),Vector(v(q))
    u=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=u.length,location=(b+a)/2)
    ob=bpy.context.object
    ob.rotation_euler=u.to_track_quat('Z','Y').to_euler()
    return keep(ob,name,m)

for side in (-1,1):
    x=side*1.592
    box('Dormant plié', (x,1.215,0),(.172,2.43,.34),paint,.016)
    box('Montant galvanisé de feuillure',(side*1.515,1.215,-.032),(.027,2.405,.128),edge,.005)
    box('Joint du dormant',(side*1.501,1.211,.022),(.002,2.403,.03),black)
    box('Plinthe anti-chocs',(x,.115,0),(.179,.23,.365),black,.014)
    for y in (.39,1.21,2.09):
        for face in (-1,1):
            rod('Ancrage de jambage',(x,y,face*.167),(x,y,face*.188),.017,edge,6)
    if side<0:
        for y in (.384,1.2,2.016):
            box('Platine des gonds',(side*1.553,y,.098),(.094,.183,.095),black,.01)
            rod('Axe de gond',(side*1.507,y-.108,.044),(side*1.507,y+.108,.044),.041,edge,10)
    else:
        box('Gâche affleurante',(side*1.519,1.05,-.012),(.030,.287,.138),edge,.004)
prism('Linteau plié avec larmiers aux deux faces',[(2.4,-.17),(2.418,-.23),(2.59,-.23),(2.64,-.16),(2.64,.15),(2.59,.23),(2.418,.23),(2.40,.17)],-1.687,1.687,paint)
box('Lisse de seuil affleurante',(0,.008,0),(2.998,.016,.32),edge,.003)
box('Chaussure du ferme-porte',(-1.34,2.53,-.24),(.32,.122,.14),black,.015)

part='Leaf'
prism('Vantail à angles coupés et chants pliés',[
    (-1.48,-1.185),(1.41,-1.185),(1.474,-1.11),(1.474,1.10),
    (1.405,1.18),(-1.417,1.18),(-1.48,1.112)],-.049,.049,paint,axis='z')
for side in (-1,1):
    # Two irregular pressings read as actual overlapping skins with folded edges.
    lo,hi=sorted((side*.042,side*.062))
    for poly in [
        [(-1.27,-.32),(-1.27,.83),(-1.17,.95),(1.24,.95),(1.31,.84),(1.31,.63),(1.22,.55),(-1.13,-.25)],
        [(-1.26,-.77),(-1.21,-.714),(1.26,.227),(1.32,.154),(1.32,-.69),(1.21,-.804),(-1.13,-.804)],
    ]:
        prism('Embouti de tôle polygonal',poly,lo,hi,press,axis='z')
    # Recessed folded diagonal relief stamped into the outer skin, not a light.
    prism('Renfort oblique nervuré', [
        (-1.22,-.59),(-1.14,-.64),(1.09,.24),(1.22,.39),
        (1.175,.51),(1.081,.47),(-1.152,-.39)], min(side*.041,side*.084),max(side*.041,side*.084),black,axis='z')
    box('Pare-chocs de pied',(0,-.965,side*.064),(2.81,.247,.038),edge,.011)
    box('Plat de serrure',(.96,-.135,side*.071),(.23,.481,.031),edge,.009)
    for x in (-1.25,1.25):
        rod('Rivet de protection',(x,-.96,side*.079),(x,-.96,side*.091),.014,black,6)

part='Canopy'
# Front face is negative z at the Caserne service entrance.
prism('Marquise trapézoïdale à rive pliée',[
 (2.76,-.11),(2.745,-.36),(2.612,-.72),(2.544,-.73),
 (2.579,-.675),(2.691,-.335),(2.708,-.11)],-1.8,1.8,red)
prism('Bandeau béton calé sur la brique',[(2.64,-.14),(2.652,-.255),(2.795,-.255),(2.835,-.208),(2.835,-.13)],-1.706,1.706,concrete)
box('Goutte d’eau zinc',(0,2.571,-.702),(3.58,.024,.044),edge,.004)
for x in (-1.66,1.66):
    box('Platine arrière de marquise',(x,2.705,-.225),(.16,.18,.076),black,.008)
    rod('Tirant de marquise',(x,2.768,-.2),(x,2.604,-.666),.022,edge,6)

out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
for name, objects in groups.items():
    coll=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(coll)
    for ob in objects:
        for old in list(ob.users_collection):
            old.objects.unlink(ob)
        coll.objects.link(ob)
bpy.ops.wm.save_as_mainfile(filepath=str(out))
tris=0
for name,objects in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:
        ob.select_set(True)
        bpy.context.view_layer.objects.active=ob
        for mod in list(ob.modifiers):
            bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.join()
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    ob=bpy.context.object
    ob.name=name
    uv=ob.data.uv_layers.new(name='Surface métrique')
    ob.data.uv_layers.active=uv
    for polygon in ob.data.polygons:
        nx,ny,nz=map(abs,polygon.normal)
        pair=(0,2) if ny>=max(nx,nz) else (1,2) if nx>=nz else (0,1)
        for i in polygon.loop_indices:
            p=ob.data.vertices[ob.data.loops[i].vertex_index].co
            uv.data[i].uv=(p[pair[0]]/2.0,p[pair[1]]/2.0)
    # Remove the primitive UV set so the projection is exported as TEXCOORD_0.
    for layer in list(ob.data.uv_layers):
        if layer.name!='Surface métrique':
            ob.data.uv_layers.remove(layer)
    ob.data.calc_loop_triangles()
    tris+=len(ob.data.loop_triangles)
with tempfile.TemporaryDirectory() as work:
    path=Path(work)/'service-doors.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(), compresslevel=9,mtime=0)
assert len(data)<26000 and tris<3300,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/service-doors.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
