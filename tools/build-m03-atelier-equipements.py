"""Compact original tooling and spare-parts shelving for the Chapter 3 workshop."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Bench':[],'Rack':[]}
part='Bench'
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
# Work faces +Z; back rails brace against the building.
part='Bench'
for x in (-1.25,1.25):
 for z in (-.318,.318):
    box('Pied renforcé avec patin',[x,.477,z],[.079,.948,.076],gray,.011)
    box('Semelle ancrée',[x,.037,z],[.16,.071,.165],steel,.012)
    tube('Goujon',[x+.053,.071,z],[x+.053,.095,z],.017,steel,6)
    box('Écharpe de structure',[x,.75,z*.55],[.064,.08,.28],gray)
for h in (.24,.885):box('Traverse arrière',[0,h,-.33],[2.55,.091,.065],gray)
box('Plateau épais de démontage',[0,.996,0],[2.71,.095,.815],wood,.023)
box('Tôle de protection du plateau',[.10,1.052,-.015],[1.84,.022,.657],steel,.008)
for x in (-1.22,1.22):box('Support vertical de panneau',[x,1.371,-.352],[.057,.702,.060],steel)
box('Panneau d’outillage',[0,1.54,-.322],[2.41,.63,.043],dark,.012)
for x in (-.98,-.49,0,.49,.98):
 for y in (1.39,1.61,1.77):
    box('Encoche de suspension',[x,y,-.294],[.079,.016,.014],steel)
for i,x in enumerate((-.98,-.66,-.35,.20,.47,.77,1.02)):
    y=1.61-(i%3)*.035;d=.105+.036*(i%3)
    tube('Outil suspendu par son anneau',[x,y+d,-.257],[x+.025,y-d,-.246],.018,steel,6)
    tube('Poignée contrastée',[x+.015,y-.02,-.25],[x+.025,y-d,-.246],.029,wood if i%2 else red,7)
# Cast vise with visible jaws, threaded spindle and its sliding handle.
tube('Semelle pivotante de l’étau',[-.88,1.052,.23],[-.88,1.114,.23],.15,gray,10)
box('Corps de fonte de l’étau',[-.88,1.182,.23],[.255,.14,.268],teal,.027)
for z in (.115,.264):
    box('Mors prismatique',[-.88,1.287,z],[.244,.113,.087],teal,.013)
    box('Mâchoire rapportée',[-.88,1.312,z+.03],[.207,.034,.024],steel)
tube('Vis d’étau',[-.88,1.18,.27],[-.88,1.18,.398],.027,steel,8)
tube('Poignée coulissante',[-.998,1.108,.397],[-.766,1.252,.397],.015,steel,7)
for x in (.46,.71,1.00):
    box('Bac de petites pièces',[x,1.105,-.134],[.207,.11,.286],gray,.015)
    box('Étiquette matière',[x,1.115,.012],[.107,.046,.014],clothWhite)

part='Rack'
for x in (-1.37,1.37):
 for z in (-.357,.357):
    box('Patin de rayonnage',[x,.04,z],[.136,.075,.122],rubber)
    box('Montant section carrée',[x,1.072,z],[.071,2.073,.071],gray,.012)
    for h in (.30,.81,1.33,1.84):box('Réglage de tablette',[x,h,z+.041],[.031,.127,.014],steel)
tube('Diagonale arrière du rayonnage',[-1.31,.30,-.383],[1.31,1.917,-.383],.023,steel,7)
for h in (.28,.80,1.32,1.84):
    box('Tablette acier avec retour',[0,h,0],[2.76,.062,.77],gray,.010)
    box('Chant coloré',[0,h+.012,.38],[2.79,.084,.037],teal,.010)
for i,x in enumerate((-1.03,-.33,.35,1.02)):
    for h in (.317,1.355):
      box('Bac ajouré de maintenance',[x,h+.112,-.026],[.536,.228,.63],teal if i%2 else ivory,.024)
      box('Poignée évidée',[x,h+.126,.294],[.216,.066,.016],dark,.008)
      box('Cartouche d’inventaire',[x+.152,h+.173,.299],[.098,.041,.013],clothWhite)
for x in (-.91,0,.91):
    tube('Fût de rechange entre deux cales',[x-.283,.973,.029],[x+.21,.973,.029],.123,steel,10)
    tube('Bride d’extrémité',[x-.261,.973,.029],[x-.198,.973,.029],.145,dark,10)
    tube('Tige de rechange',[x+.20,.973,.029],[x+.319,.973,.029],.052,steel,8)
    for dx in (-.20,.20):box('Cale de rack',[x+dx,.852,.029],[.098,.09,.289],rubber)
for x in (-.82,.11,.94):
    box('Boîtier fermé sur tablette haute',[x,1.984,-.07],[.48,.24,.46],wood,.018)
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
    path=Path(work)/'m03-atelier-equipements.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<60000 and tris<4200,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m03-atelier-equipements.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
