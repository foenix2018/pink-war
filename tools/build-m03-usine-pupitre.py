"""Original workbench cabinet for the Chapter 3 reconditioning plant."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'FactoryDesk':[]}
part='FactoryDesk'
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
# Base, channelled steel sides, electronics trunk and an accessible recessed front.
box('Semelle pliée sur joint antivibration',[0,.065,-.11],[1.39,.13,2.77],rubber,.018)
for x in (-.57,.57):
 for z in (-1.36,1.14):
  box('Pied scellé au sol',[x,.146,z],[.18,.07,.19],steel)
  tube('Fixation de la platine',[x,.182,z],[x,.211,z],.017,steel,8)
for x in (-.61,.61):
  box('Flanc en émail à retour',[x,.537,.29],[.126,.83,2.29],teal,.024)
  box('Liseré antichoc d’angle',[x,.278,1.408],[.105,.34,.06],steel,.009)
box('Volume central pour l’électronique',[0,.527,-.46],[1.145,.83,1.77],gray,.028)
box('Bac de maintenance amovible',[0,.435,.767],[.966,.52,.70],dark,.027)
box('Trappe d’accès avec joint',[0,.439,1.117],[.903,.423,.047],teal,.017)
for x in (-.375,.375):
  box('Loquet caréné',[x,.515,1.152],[.08,.105,.041],steel,.008)
for x in (-.29,.29):
  box('Montant de la poignée',[x,.382,1.146],[.063,.052,.061],dark)
tube('Poignée arrondie',[-.29,.382,1.19],[.29,.382,1.19],.021,steel,8)
for y in (.314,.253):
  for x in (-.283,-.19,-.095,0,.095,.19,.283):
    box('Ajour de circulation air',[x,y,1.144],[.043,.018,.012],dark)
# Faceted stationary console hood. Its front stays flat for the live game switch.
s=[(.84,-1.43),(1.205,-1.43),(1.205,.66),(1.11,1.49),(.88,1.49),(.84,.72)]
pts=[(x,y,z) for x in (-.69,.69) for y,z in s]
mesh('Capot d’un pupitre incliné',pts,[tuple(reversed(range(6))),tuple(range(6,12))]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)],teal)
box('Bandeau instrument noir',[0,1.002,1.491],[.746,.20,.027],dark,.009)
for x in (-.41,.41):box('Angle de protection de la commande',[x,1.064,1.453],[.092,.23,.095],steel,.008)
for x,m in ((-.23,ivory),(.23,red)):
  box('Plaque de repérage latérale',[x,1.157,.914],[.236,.015,.186],m,.005)
for x in (-.20,0,.20):
  box('Touche de diagnostic sur plateau',[x,1.189,.726],[.134,.028,.093],dark,.009)
for x in (-.41,-.21,0,.21,.41):
  box('Évents de la commande',[x,1.217,-1.083],[.064,.014,.47],dark,.004)
for x in (-.18,.18):
  for a,b in [((x,.36,-1.288),(x,.318,-1.461)),((x,.318,-1.461),(x,.14,-1.519)),((x,.14,-1.519),(x,.041,-1.493))]:
    tube('Descente de câble gainée',a,b,.027,rubber,8)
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
    path=Path(work)/'m03-usine-pupitre.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<26000 and tris<1700,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m03-usine-pupitre.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
