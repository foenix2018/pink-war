"""Editable Blender Épars freight arrival and clinic supplies for the Archives Vegetales."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Arrival':[],'Medic':[]}
part='Arrival'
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

body=(enamel,(.125,.240,.201)); steel=(metal,(.479,.501,.447))
black=(cloth,(.042,.057,.051)); green=(cloth,(.105,.209,.132)); ochre=(enamel,(.67,.441,.094))
wood=(cloth,(.37,.199,.092)); carton=(cloth,(.56,.375,.182)); paper=(cloth,(.68,.64,.47))
deep=(enamel,(.065,.104,.082)); medical=(enamel,(.32,.414,.352)); clothWhite=(cloth,(.62,.65,.56))
for sign in (-1,1):
    x=sign*1.633
    box('Équerres épaisses de seuil',(x,1.34,-.029),(.209,2.553,.254),body,.022)
    box('Bande de guidage',(sign*1.534,1.36,-.166),(.048,2.48,.042),steel)
    box('Sabot acier sous le montant',(x,.141,-.056),(.239,.24,.31),deep,.015)
    box('Bande de protection',(x,1.85,-.170),(.112,.309,.031),ochre)
    for y in (.22,.88,1.55,2.35):tube('Fixation de la rive',(sign*1.684,y,-.149),(sign*1.684,y,-.174),.021,steel,6)
box('Traverse de rail pliée',(0,2.72,-.028),(3.48,.226,.277),body,.021)
box('Couvercle amovible',(0,2.719,-.180),(1.72,.126,.041),deep,.010)
box('Plaque de service',(0,2.72,-.203),(.48,.045,.009),ochre)
part='Medic'
# Open supply unit. Same clearance on each side so the room door stays free.
box('Socle de rangement',(0,.112,0),(1.56,.20,.63),deep,.024)
box('Dos de l’étagère',(0,.862,.290),(1.53,1.32,.051),medical)
for x in (-.738,.738):
    for z in (-.277,.266):
        box('Poteau de stockage',(x,.862,z),(.066,1.37,.068),steel)
for y in (.277,.707,1.077,1.516):
    box('Tablette à rebord retenu',(0,y,0),(1.59,.061,.651),body,.015)
    box('Butée frontale des bacs',(0,y+.045,-.311),(1.53,.042,.027),steel)
for x,y,z in [(-.397,.417,-.015),(.374,.417,-.015),(-.384,.849,-.002),(.358,1.216,-.002)]:
    box('Corps de bac empilable',(x,y,z),(.634,.214,.511),carton if y<.6 else clothWhite,.028)
    box('Couvercle avec lèvre',(x,y+.115,z),(.652,.04,.522),wood if y<.6 else medical)
    box('Étiquette d’inventaire',(x-.105,y+.043,z-.263),(.188,.055,.012),paper)
    box('Poignée de bac',(x+.171,y+.038,z-.273),(.122,.032,.031),black)
for y in (.773,.841,.908):
    box('Compresses emballées',(.385,y,-.02),(.555,.057,.38),clothWhite,.011)
    box('Sangle de paquet',(.425,y+.033,-.02),(.053,.01,.384),green)
for x in (-.54,-.35,-.17):
    tube('Flacon de solution',(x,1.122,.013),(x,1.342,.013),.061,clothWhite,8,r2=.043)
    tube('Bouchon vissé',(x,1.337,.013),(x,1.365,.013),.044,green,8)
box('Plateau de tri',(0,1.561,-.049),(.87,.037,.50),black,.014)
for x in (-.22,.19):box('Sachet de premier soin',(x,1.591,-.04),(.267,.021,.291),clothWhite,.008)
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
    path=Path(work)/'m02-enclave-arrivee.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<32000 and tris<2500,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m02-enclave-arrivee.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
