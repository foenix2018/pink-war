"""A freight inspection table and wall-mounted service luminaires for Chapter 3."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Packing':[],'YardLight':[]}
part='Packing'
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
    if b and min(o.dimensions)>.12:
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

gray=(enamel,(.248,.323,.334)); teal=(enamel,(.105,.298,.290))
steel=(metal,(.44,.50,.49)); ivory=(enamel,(.59,.608,.495)); rubber=(cloth,(.041,.055,.061))
wood=(cloth,(.39,.264,.141)); clothWhite=(cloth,(.665,.645,.53))
dark=(enamel,(.073,.107,.116))
# Freight packing island: anchored frame, stiffeners, a latched inspection
# case and loose straps set into the tray. All of it fits the legacy cargo footprint.
for x in (-.67,.67):
 for z in (-.48,.48):
    box('Pied de table en acier peint',[x,.435,z],[.071,.85,.071],gray,.011)
    box('Plat de fixation au sol',[x,.026,z],[.144,.047,.142],steel)
    tube('Goujon de fixation',[x+.04,.05,z],[x+.04,.073,z],.013,steel,6)
    box('Cale de traverse',[x,.614,z],[.085,.041,.13],teal)
for z in (-.49,.49):
    box('Traverse longitudinale',[0,.749,z],[1.38,.13,.06],teal,.015)
for x in (-.67,.67):
    box('Contreventement transversal',[x,.255,0],[.055,.09,1.005],dark)
box('Plateau contreplaqué cerclé',[0,.837,0],[1.51,.075,1.135],wood,.019)
for z in (-.543,.543):box('Chant rabattable',[0,.846,z],[1.46,.036,.035],steel)
for x in (-.69,.69):box('Cornière de rive',[x,.872,0],[.056,.018,1.04],steel)
box('Tablette basse d’emballage',[0,.288,-.14],[1.22,.058,.69],teal,.017)
box('Cassette antichoc nervurée',[-.374,.954,-.128],[.565,.142,.402],dark,.024)
box('Couvercle à charnières',[-.374,1.033,-.128],[.577,.041,.414],teal,.014)
for x in (-.52,-.225):
    box('Loquet en acier', [x,.981,.085],[.056,.073,.028],steel,.009)
    box('Patte escamotable',[x,.96,.1],[.041,.039,.025],dark)
for x in (-.554,-.376,-.194):box('Nervure du couvercle',[x,1.052,-.128],[.032,.016,.32],dark)
tube('Poignée avant',[-.455,.982,.112],[-.296,.982,.112],.024,rubber,8)
box('Tapis de contrôle rainuré',[.306,.876,.068],[.58,.012,.73],rubber)
for x in (.12,.28,.44):box('Rainure de mise en place',[x,.883,.09],[.015,.002,.59],steel)
for z in (-.242,.003,.257):
    tube('Sangle roulée',[.53,.929,z-.056],[.53,.929,z+.056],.048,tape,10)
    tube('Mandrin de sangle',[.53,.929,z+.057],[.53,.929,z+.065],.022,dark,8)
box('Carton plié sur la tablette',[.24,.354,-.153],[.583,.082,.459],wood,.016)
box('Patin de rangement',[.24,.382,.078],[.3,.045,.02],steel)
part='YardLight'
# Cast twin-lamp casing with inclined drip edge, bracket, and a lead into the wall.
lens=mat('Diffuseur opalin chaud',.02,.37)
lensBs=lens.node_tree.nodes.get('Principled BSDF')
lensBs.inputs['Emission Color'].default_value=(.82,.48,.19,1)
lensBs.inputs['Emission Strength'].default_value=.72
ivoryLens=(lens,(.84,.71,.50))
box('Platine murale emboutie',[0,.151,.025],[1.12,.235,.061],dark,.017)
tube('Porte-potence',[-.443,.181,.045],[-.443,.255,.24],.025,steel,8)
tube('Porte-potence',[.443,.181,.045],[.443,.255,.24],.025,steel,8)
for x in (-.503,.503):
    tube('Fixation de la platine',[x,.171,.051],[x,.171,.064],.021,steel,6)
for x in (-.255,.255):
    box('Corps de fonderie ventilé',[x,.255,.203],[.404,.176,.235],gray,.024)
    box('Joint du verre',[x,.213,.318],[.359,.128,.021],rubber,.012)
    box('Verre diffuseur opalin',[x,.213,.333],[.322,.097,.012],ivoryLens,.008)
    for dx in (-.131,0,.131):
        box('Nervure de protection du verre',[x+dx,.215,.341],[.014,.122,.016],dark)
    for dx in (-.14,0,.14):box('Ailette de refroidissement',[x+dx,.348,.172],[.024,.028,.147],steel)
    mesh('Capot pare-pluie',[(x+dx,Y,Z) for dx in (-.21,.21) for Y,Z in [( .318,.105),(.392,.105),(.344,.365),(.321,.365)]],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],teal)
for a,b in [((.43,.152,.168),(.52,.13,.124)),((.52,.13,.124),(.59,.16,.069)),((.59,.16,.069),(.602,.28,.045))]:
    tube('Alimentation protégée',a,b,.015,rubber,8)
box('Boîte de jonction latérale',[.609,.306,.045],[.098,.114,.082],dark,.008)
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
    path=Path(work)/'m03-logistique-equipements.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<40000 and tris<2600,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m03-logistique-equipements.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
