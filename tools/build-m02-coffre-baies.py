"""Instanced server and power racks for the Directoire data vault."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Data':[],'Feed':[]}
part='Data'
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

# 42U enclosures seen at player height, local face -Z. Only the larger
# visible sheet edges are bevelled. Modules share a few material batches.
gray=(enamel,(.27,.303,.317)); graphite=(enamel,(.081,.11,.14))
black=(cloth,(.024,.039,.061)); steel=(metal,(.29,.336,.379))
red=(enamel,(.47,.077,.102)); blue=(enamel,(.073,.28,.59))
pale=(cloth,(.48,.5,.44)); cab=(cloth,(.085,.14,.192))
def shell(accent):
    box('Socle plié',(0,.106,0),(1.15,.20,.89),graphite,.019)
    box('Dos de baie ventilé',(0,1.34,.414),(1.12,2.38,.054),graphite)
    for x in (-.545,.545):
        box('Panneau latéral à feuillure',(x,1.33,.038),(.065,2.43,.812),gray,.014)
        box('Montant du cadre',(x,1.32,-.385),(.077,2.44,.075),steel,.009)
        box('Rail de montage',(x*.83,1.30,-.316),(.033,2.24,.052),steel)
    box('Capot avec retour de tôle',(0,2.551,-.012),(1.14,.083,.858),gray,.014)
    box('Plinthe intérieure noire',(0,.212,-.033),(1.03,.065,.728),black)
    box('Poignée de service avant',(.487,1.419,-.423),(.058,.30,.037),steel)
    box('Index de couleur du bus',(0,2.484,-.407),(.57,.050,.016),accent)
def slots(x,y,n,pitch,width,z,finish):
    for i in range(n):
        box('Fente de ventilation',(x,y+i*pitch,z),(width,.024,.016),finish)
part='Data'
shell(blue)
box('Fond de la face avant',(0,1.33,-.286),(.88,2.14,.04),black)
for y in (.45,.83,1.21,1.59,1.97,2.271):
    box('Châssis de calcul extractible',(0,y,-.294),(.861,.290,.127),graphite,.007)
    slots(-.083,y-.058,3,.060,.572,-.363,steel)
    box('Plaquette numéro de serveur',(.305,y+.047,-.366),(.089,.038,.015),pale)
    box('Optique de liaison',(.333,y-.041,-.367),(.038,.024,.014),blue)
part='Feed'
shell(red)
box('Dos de la baie de puissance',(0,1.31,-.259),(.89,2.17,.064),black)
for y in (.46,.94,1.42):
    box('Tiroir d’alimentation extractible',(0,y,-.289),(.848,.332,.162),graphite,.008)
    slots(-.075,y-.071,3,.064,.53,-.373,steel)
    box('Index de puissance',(.32,y+.041,-.374),(.089,.053,.015),red)
box('Collecteur réseau cuivre et fibre',(0,2.087,-.306),(.835,.354,.128),gray,.008)
for x in (-.31,-.187,-.065,.058,.18,.304):
    box('Ports à capuchon',(x,2.067,-.374),(.064,.061,.024),red if x>.1 else blue)
for x in (-.21,.19):
    tube('Sortie de groupe vers goulotte',(x,2.254,-.348),(x,2.49,.065),.031,cab,7)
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
    path=Path(work)/'m02-coffre-baies.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<36000 and tris<2400,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m02-coffre-baies.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
