"""Editable Blender Épars radio power distribution and spares for the Archives Vegetales."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'RadioRefit':[]}
part='RadioRefit'
def v(p): return (p[0],-p[2],p[1])
def mat(n,metal,rough):
    a=bpy.data.materials.new(n);a.use_nodes=True
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
    pigment=a.node_tree.nodes.new('ShaderNodeVertexColor');pigment.layer_name='Pigment'
    a.node_tree.links.new(pigment.outputs['Color'],bs.inputs['Base Color'])
    return a
enamel=mat('Émail cuit',.36,.52);metal=mat('Métal nu',.74,.44);cloth=mat('Polymère et isolants',0,.72)
tape=(cloth,(.60,.63,.54));red=(enamel,(.55,.087,.038))

def keep(o,n,finish,b=0):
    m,c=finish
    o.name=n;o.data.materials.append(m);groups[part].append(o)
    colors=o.data.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='CORNER')
    for loop in colors.data: loop.color=(*c,1)
    if b and min(o.dimensions)>.055:
        bev=o.modifiers.new('Arêtes tombées','BEVEL');bev.width=b;bev.segments=1;bev.harden_normals=True
        o.modifiers.new('Normales pondérées','WEIGHTED_NORMAL')
    return o
def mesh(n,points,faces,m,smooth=False):
    geo=bpy.data.meshes.new(n);geo.from_pydata([v(p) for p in points],[],faces);geo.update()
    o=bpy.data.objects.new(n,geo);bpy.context.collection.objects.link(o)
    if smooth:
        for p in geo.polygons:p.use_smooth=len(p.vertices)==4
    return keep(o,n,m)
def box(n,p,d,m,b=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=v(p))
    o=bpy.context.object;o.scale=(d[0],d[2],d[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return keep(o,n,m,b)
def tube(n,a,b,r,m,segs=8,r2=None):
    a,b=Vector(v(a)),Vector(v(b));u=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=segs,radius1=r,radius2=r if r2 is None else r2,depth=u.length,location=(a+b)/2)
    o=bpy.context.object;o.rotation_euler=u.to_track_quat('Z','Y').to_euler()
    return keep(o,n,m)

body=(enamel,(.132,.233,.192)); steel=(metal,(.38,.438,.413))
black=(cloth,(.041,.051,.041)); panel=(enamel,(.071,.124,.110))
red=(cloth,(.43,.107,.041)); blue=(cloth,(.079,.246,.30))
paper=(cloth,(.64,.63,.45)); tape=(cloth,(.37,.317,.185))
led=(mat('État alimentation',0,.59),(.76,.88,.64))
# Origin x=28,z=80. Rail follows the west and south walls above head height.
for x,y,z,d in [(.236,2.38,4.07,(.11,.075,6.70)),(3.75,2.38,.25,(7.10,.075,.105))]:
    box('Goulotte de protection métallique',(x,y,z),d,body)
for x,z,axis in [(.204,1.10,1),(.204,2.62,1),(.204,4.30,1),(.204,6.39,1),(1.21,.19,0),(2.63,.19,0),(4.66,.19,0),(6.59,.19,0)]:
    box('Bride de fixation',(x,2.38,z),(.089,.145,.045) if axis else (.045,.145,.108),steel)
# Wall DC distribution panel, located on the west wall, visible from the desk.
box('Fond du tableau de répartition',(.20,1.534,4.63),(.114,.82,.62),black,.014)
box('Coffret émaillé',(.269,1.542,4.63),(.082,.748,.546),body,.022)
box('Volet et charnières',(.311,1.536,4.63),(.035,.67,.462),panel,.016)
for y in (1.30,1.79):tube('Charnière du tableau',(.34,y-.051,4.40),(.34,y+.051,4.40),.018,steel,7)
box('Bande de disjoncteurs',(.344,1.62,4.63),(.028,.145,.335),steel)
for z in (4.52,4.63,4.74):
    box('Interrupteur protégé',(.364,1.615,z),(.028,.093,.055),black)
box('Voyant repos / sous tension',(.373,1.424,4.626),(.012,.036,.091),led)
box('Plaque de repérage',(.345,1.808,4.624),(.010,.060,.221),paper)
# The two color-coded pairs are routed behind battery, along walls or table backs,
# not through the player approach or the existing breaker button.
paths=[
 [[1.708,1.013,7.36],[1.56,1.116,7.35],[.52,1.117,7.37],[.271,1.25,7.35],[.268,2.379,7.35],[.269,2.386,4.61],[.287,1.931,4.61]],
 [[.293,1.933,4.79],[.279,2.382,4.80],[.248,2.398,.280],[3.72,2.398,.287],[3.72,1.091,.267],[3.69,1.044,.292]],
 [[.275,2.413,.246],[7.24,2.413,.244],[7.42,2.30,.241],[7.42,1.52,.23]],
]
for i,path in enumerate(paths):
    for j in range(2):
        pts=[(x+j*.035,y+j*.027,z+j*.035) for x,y,z in path]
        for p,q in zip(pts,pts[1:]):tube('Liaison 48 V / blindage',p,q,.015,red if (i+j)%2==0 else blue,5)
# Closed floor cabinet for parts; coils and connectors on top, out of the doorway.
x,z=7.49,.71
box('Socle rentré du meuble pièces',(x,.065,z),(1.65,.13,.683),black,.026)
box('Caisse pliée du rangement',(x,.519,z),(1.77,.779,.737),body,.037)
box('Tablette acier démontable',(x,.94,z),(1.81,.06,.752),steel,.019)
for dx in (-.424,.424):
    box('Tiroir de stockage',(x+dx,.51,z+.378),(.765,.645,.036),panel,.023)
    box('Poignée de tiroir',(x+dx,.625,z+.408),(.302,.046,.023),steel)
    box('Cartouche de stock',(x+dx-.11,.506,z+.402),(.151,.05,.012),paper)
for sx in (-1,1):
    xx=x+sx*.429
    for z0 in (z-.154,z+.154):
        tube('Flasque en acier de bobine',(xx,1.094,z0-.015),(xx,1.094,z0+.015),.124,steel,10)
    tube('Noyau de bobine',(xx,1.09,z-.158),(xx,1.09,z+.158),.054,black,8)
    tube('Bobine de rechange',(xx,1.089,z-.116),(xx,1.089,z+.115),.103,blue if sx<0 else red,10)
box('Bac de connecteurs',(x,1.029,z),(.302,.103,.38),panel,.016)
for zz in (z-.091,z+.087):box('Connecteur de réserve',(x,1.095,zz),(.144,.043,.097),tape)
out=Path(sys.argv[sys.argv.index('--')+1]).resolve()
for name,objects in groups.items():
    coll=bpy.data.collections.new(name);bpy.context.scene.collection.children.link(coll)
    for ob in objects:
        for old in list(ob.users_collection):old.objects.unlink(ob)
        coll.objects.link(ob)
bpy.ops.wm.save_as_mainfile(filepath=str(out))
tris=0
for name,objects in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:
        ob.select_set(True);bpy.context.view_layer.objects.active=ob
        for mod in list(ob.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.ops.object.join()
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    ob=bpy.context.object;ob.name=name
    attr=ob.data.color_attributes.get('Pigment');ob.data.color_attributes.active_color=attr
    # Fittings share the steel/enamel normal/roughness channel already in N01.
    uv=ob.data.uv_layers.new(name='Surface métrique')
    for poly in ob.data.polygons:
        nx,ny,nz=map(abs,poly.normal);a,b=(0,2) if ny>=max(nx,nz) else (1,2) if nx>=nz else (0,1)
        for i in poly.loop_indices:
            p=ob.data.vertices[ob.data.loops[i].vertex_index].co;uv.data[i].uv=(p[a]/1.25,p[b]/1.25)
    for layer in list(ob.data.uv_layers):
        if layer.name!='Surface métrique':ob.data.uv_layers.remove(layer)
    ob.data.calc_loop_triangles();tris+=len(ob.data.loop_triangles)
with tempfile.TemporaryDirectory() as work:
    path=Path(work)/'m02-enclave-radio.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<29000 and tris<2100,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m02-enclave-radio.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
