"""Editable Blender Épars market distribution posts for the Archives Vegetales."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Counter':[],'Dispatch':[]}
part='Counter'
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

body=(enamel,(.19,.309,.221)); steel=(metal,(.38,.435,.387))
black=(cloth,(.041,.051,.041)); panel=(enamel,(.077,.142,.118))
wood=(cloth,(.37,.196,.091)); carton=(cloth,(.54,.369,.180)); paper=(cloth,(.65,.62,.47))
tape=(cloth,(.39,.33,.182)); canvas=(cloth,(.26,.29,.195)); water=(enamel,(.315,.443,.403))
ochre=(enamel,(.56,.337,.104)); bottle=(enamel,(.23,.331,.257))
# Counter is genuinely open under the top: so staff can reach stores both sides.
def foot(x,z):
    tube('Pied incliné',(x,.044,z),(x*.95,.785,z*.89),.044,steel,4)
    box('Sabot caoutchouc',(x,.026,z),(.136,.052,.11),black)
def case(x,y,z,w,finish):
    box('Corps de caisse',(x,y,z),(w,.209,.61),finish,.018)
    box('Couvercle retenu',(x,y+.112,z),(w+.021,.039,.625),wood,.010)
    for dx in (-w*.335,w*.335):
        box('Cerclage de caisse',(x+dx,y,z-.309),(.026,.191,.018),steel)
    box('Cartouche de distribution',(x,y+.02,z-.317),(w*.42,.067,.012),paper)
    box('Poignée saillante',(x,y-.062,z-.321),(.141,.029,.026),black)
for x in (-.936,.936):
    for z in (-.33,.33):foot(x,z)
    box('Entretoise démontable',(x,.326,0),(.07,.063,.663),body)
box('Contreventement faible',(0,.459,.32),(1.81,.06,.044),body)
box('Étagère basse protégée',(0,.293,0),(1.87,.058,.694),body,.013)
box('Bande de renfort sous plateau',(0,.801,0),(2.14,.093,.825),body,.019)
box('Plateau épais en bois réparé',(0,.866,0),(2.248,.064,.895),wood,.022)
for x in (-.623,.482):case(x,.462,.022,.608,carton if x<0 else canvas)
# One water dispenser with a protective handle, lid, and nozzle.
x,z=-.65,.082
tube('Jerrican bas',(x,.907,z),(x,1.175,z),.183,water,8,r2=.154)
tube('Goulot et bouchon',(x,1.169,z),(x,1.220,z),.063,black,8)
tube('Coude de robinet',(x,.957,z-.141),(x,.956,z-.215),.027,steel,6)
tube('Raccord de robinet',(x,.959,z-.211),(x,.927,z-.221),.026,steel,6)
box('Levier du robinet',(x+.026,.981,z-.21),(.089,.021,.025),ochre)
for x,y,z in [(-.24,.921,.135),(.18,.92,.123),(.60,.924,.148)]:
    box('Plateau de rations',(x,y,z),(.355,.039,.405),steel,.008)
    for k in range(2):
        xx=x-.079+k*.153
        box('Ration sous toile',(xx,y+.071,z-.009),(.14,.099,.302),canvas if k else carton,.016)
        box('Sangle de paquet',(xx,y+.126,z-.042),(.145,.013,.043),tape)
        box('Étiquette en papier',(xx+.006,y+.127,z+.040),(.083,.012,.084),paper)
tube('Gourde à goulot',(.294,.902,-.187),(.294,1.045,-.187),.066,bottle,7,r2=.046)
tube('Bouchon de gourde',(.294,1.041,-.187),(.294,1.073,-.187),.038,black,7)

part='Dispatch'
# Closed reserve at the threshold. Galvanized raised sled, tie down points
# and lids that can get wet without exposing the stock.
box('Semelle posée sur patins',(0,.129,0),(2.16,.19,.834),body,.019)
for x in (-.81,.81):
    box('Patin caoutchouc',(x,.035,0),(.217,.07,.813),black,.015)
    box('Ancrage de sangle',(x,.26,-.401),(.105,.103,.071),steel,.014)
for x,w in [(-.59,1.036),(.534,.975)]:
    box('Coffre à colis étanche',(x,.487,0),(w,.546,.821),body,.025)
    box('Lèvre de protection haute',(x,.777,0),(w+.037,.076,.866),panel,.016)
    box('Planche antivol',(x,.49,-.421),(w*.83,.29,.026),panel,.015)
    for dx in (-w*.30,w*.30):
        box('Grenouillère métallique',(x+dx,.626,-.436),(.101,.139,.032),steel)
        tube('Poignée de bascule',(x+dx-.034,.641,-.453),(x+dx+.035,.641,-.453),.012,black,6)
    box('Porte-bordereau',(x,.515,-.435),(w*.355,.078,.016),paper)
case(-.506,.956,.025,.66,canvas)
box('Corde repliée',(.46,.867,.04),(.317,.139,.456),tape,.022)
for z in (-.06,.08,.19):box('Sangle de corde',(.46,.944,z),(.324,.017,.041),black)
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
    path=Path(work)/'m02-marche-distribution.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<35500 and tris<2530,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m02-marche-distribution.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
