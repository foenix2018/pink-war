"""Compact original switchgear cabinet for the Chapter 3 service deck."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Switchgear':[]}
part='Switchgear'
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
# One-sided field cabinet; the block set uses baked geometry, not an external asset.
box('Semelle repliée de l’armoire',[0,.057,0],[.94,.114,.66],dark,.015)
for x in (-.38,.38):
  for z in (-.265,.265):
    tube('Goujon de fixation',[x,.114,z],[x,.142,z],.017,steel,6)
box('Cuve compacte en tôle nervurée',[0,.683,-.023],[.872,1.14,.567],gray,.024)
box('Porte à retour incliné',[0,.776,.272],[.783,.944,.083],teal,.021)
box('Joint de porte en retrait',[0,.772,.314],[.733,.849,.014],dark,.007)
box('Tôle de fermeture de la façade',[0,.772,.325],[.693,.807,.021],gray,.014)
for x in (-.403,.403):
  for y in (.378,.693,1.01):
    box('Échangeur à ailettes sur cornière',[x,y,-.089],[.10,.035,.43],steel)
for y in (.451,1.06):
  tube('Paumelle verticale',[-.342,y-.043,.339],[-.342,y+.043,.339],.023,steel,8)
for y in (.405,.635):
  box('Tirant de la poignée',[.233,y,.339],[.047,.042,.035],dark)
tube('Poignée coudée',[.233,.405,.363],[.233,.635,.363],.019,steel,8)
for j in range(5):box('Fente de ventilation',[.035,.922+j*.039,.341],[.332,.012,.008],dark)
box('Coffret de voyants',[0,1.14,.343],[.224,.106,.026],dark,.008)
for x,col in ((-.061,red),(.061,tape)):
  tube('Voyant protégé',[x,1.14,.355],[x,1.14,.378],.028,col,8)
box('Capot supérieur sur rail',[0,1.295,-.009],[.947,.074,.637],teal,.019)
for x in (-.255,0,.255):
  tube('Isolant céramique de sortie',[x,1.333,-.071],[x,1.555,-.071],.068,ivory,10)
  for y in (1.373,1.428,1.486):
    tube('Ailette d’isolant',[x,y-.012,-.071],[x,y+.012,-.071],.093,ivory,10)
  tube('Cosse de fixation',[x,1.548,-.071],[x,1.604,-.071],.041,steel,8)
  for a,b in [((x,1.598,-.071),(x,1.663,-.125)),((x,1.663,-.125),(x,1.636,-.232)),((x,1.636,-.232),(x,1.455,-.272))]:
    tube('Configuration de câble gainé',a,b,.024,rubber,8)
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
    path=Path(work)/'m03-viaduc-equipement.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<23000 and tris<1600,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m03-viaduc-equipement.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
