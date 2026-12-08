"""Directoire transit checkpoint: desk, physical scanner and bollard."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Desk':[],'Scanner':[],'Bollard':[]}
part='Desk'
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

# White industrial enamel, graphite, and restricted oxide-red accents.
white=(enamel,(.53,.59,.56)); graphite=(enamel,(.076,.103,.119))
black=(cloth,(.032,.053,.062)); steel=(metal,(.38,.437,.445))
red=(enamel,(.57,.097,.083)); pale=(cloth,(.62,.59,.48))
part='Desk'
box('Plinthe en retrait avec panneaux de service',(0,.112,0),(5.76,.211,1.08),graphite,.024)
for x in (-2.62,2.62):
    box('Caisson de pied démontable',(x,.54,0),(.68,.80,1.13),white,.037)
    box('Trappe latérale striée',(x,.48,.578),(.54,.51,.041),graphite,.015)
    for i in range(5):box('Ouïe de refroidissement',(x,.37+i*.065,.608),(.41,.026,.015),black)
    box('Extrémité de protection rouge',(x,.88,.559),(.52,.068,.071),red,.009)
for x in (-1.68,1.68):
    box('Panneau d’accueil séparé',(x,.535,.531),(1.72,.80,.124),white,.045)
    box('Panneau anthracite sous tablette',(x,.475,-.057),(1.56,.60,.585),graphite,.024)
    for y in (.39,.60,.81):
        box('Porte de casier côté opérateur',(x,y,-.365),(1.42,.156,.041),white,.011)
        box('Poignée des casiers',(x,y+.032,-.395),(.26,.036,.03),black)
    for z in (-.46,.46):box('Bras soudé du plateau',(x,.937,z),(1.89,.083,.086),steel)
box('Panneau central du Directoire',(0,.53,.625),(1.53,.85,.145),graphite,.031)
box('Goulotte basse pour alimentation',(0,.307,-.433),(5.27,.14,.12),black,.015)
box('Plan de travail opérateur',(0,1.096,-.115),(5.95,.104,1.04),graphite,.031)
box('Tablette basse côté visiteur',(0,1.061,.533),(5.94,.078,.297),steel,.019)
for x in (-1.22,1.22):
    box('Tapis de dépose strié',(x,1.103,.527),(.53,.012,.239),black)
    for j in range(3):box('Gorge du tapis',(x,1.110,.455+j*.063),(.46,.005,.014),graphite)
part='Scanner'
box('Rail de pied avec passages de câbles',(0,.105,0),(.68,.190,3.10),graphite,.025)
for z in (-1.24,1.24):
    box('Jambe de portique à collerette',(0,1.197,z),(.46,2.19,.34),white,.045)
    box('Sabot renforcé',(0,.286,z),(.62,.27,.54),graphite,.028)
    for x in (-.21,.21):
        for zz in (-.18,.18):tube('Tête de fixation',(x,.421,z+zz),(x,.442,z+zz),.027,steel,6)
    box('Capteur à guides enfichables',(-.248,1.47,z),(.14,.28,.25),black,.019)
    box('Fenêtre infrarouge',(-.326,1.47,z),(.013,.158,.15),red,.011)
box('Linteau plié avec trappe centrale',(0,2.271,0),(.59,.240,3.15),white,.034)
box('Plaque de service haute',(0,2.269,-.02),(.621,.123,1.49),graphite,.020)
for s in (-1,1):
    for i in range(5):box('Ouïe de la tête',(s*.317,2.278,-.32+i*.16),(.025,.051,.096),black)
box('Pupitre latéral incliné',(-.19,1.25,1.03),(.31,.142,.37),graphite,.017)
box('Lecteur éteint encastré',(-.19,1.326,1.03),(.18,.013,.23),black,.009)
for a,b in zip([(.21,.245,-1.23),(.268,.245,-.47),(.268,.590,-.37)],[(.268,.245,-.47),(.268,.590,-.37),(.268,1.07,-.37)]):
    tube('Gaine de remontée',a,b,.027,steel,8)
part='Bollard'
tube('Embase scellée',(0,.015,0),(0,.087,0),.224,graphite,12,r2=.203)
tube('Corps profilé du bloque-roue',(0,.086,0),(0,.825,0),.153,graphite,10,r2=.105)
tube('Virole haute mate',(0,.823,0),(0,.963,0),.108,steel,10,r2=.079)
tube('Bague rétro-réfléchissante',(0,.768,0),(0,.822,0),.111,red,10)
for x in (-.129,.129):
 for z in (-.129,.129):tube('Boulon sur platine',(x,.060,z),(x,.091,z),.023,steel,6)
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
    path=Path(work)/'m02-tour-controle.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<52000 and tris<3600,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m02-tour-controle.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
