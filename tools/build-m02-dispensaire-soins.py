"""Blender fitout for the evacuated Épars dispensary."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Wash':[],'Wall':[]}
part='Wash'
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
# Local front is -Z. Worktop is assembled around the sink opening.
ink=(cloth,(.087,.110,.115)); teal=(enamel,(.14,.28,.265))
part='Wash'
box('Plinthe reculée',(0,.10,.043),(3.00,.20,.64),deep,.014)
for x in (-1.47,-.51,.49,1.47):
    box('Joue pliée',(x,.525,0),(.055,.81,.74),medical,.012)
box('Dosseret',(0,1.09,.348),(3.02,.245,.052),steel,.009)
for x,w in [(-1.28,.45),(.61,1.80)]:
    box('Plan de travail inox',(x,.97,0),(w,.066,.79),steel,.026)
for z in (-.348,.348):
    box('Ceinture de la vasque',(-.67,.97,z),(.99,.068,.094),steel,.012)
# Tapered pressed-steel basin, visibly below the lip.
verts=[(x-.67,y,z) for y,w,d in [(.973,.482,.30),(.773,.387,.219)] for x,z in [(-w,-d),(w,-d),(w,d),(-w,d)]]
mesh('Vasque profonde',verts,[(4,5,1,0),(5,6,2,1),(6,7,3,2),(7,4,0,3),(7,6,5,4)],steel)
tube('Bonde',(-.65,.775,.015),(-.65,.780,.015),.052,ink,10)
for a,b in zip([(-.63,1.0,.326),(-.63,1.192,.326),(-.63,1.272,.252)],[(-.63,1.192,.326),(-.63,1.272,.252),(-.63,1.272,.108)]):
    tube('Col de cygne inox',a,b,.022,steel,10)
tube('Aérateur',(-.63,1.272,.108),(-.63,1.23,.108),.026,steel,10)
for y in (.39,.60,.81):
    box('Tiroir d’instruments',(1.0,y,-.365),(.83,.169,.050),teal,.017)
    box('Poignée encastrée',(1.0,y+.031,-.396),(.29,.037,.019),ink)
for x,w in [(-.93,.89),(.016,.86)]:
    box('Façade de rangement',(x,.565,-.370),(w,.69,.048),medical,.015)
    tube('Tirant', (x+.27,.64,-.404),(x+.27,.82,-.404),.015,steel,8)
box('Plateau de pansements',(.59,1.027,-.085),(.72,.045,.36),teal,.017)
for x in (.32,.57,.79):
    box('Sachet compresses',(x,1.065,-.10),(.182,.033,.24),clothWhite,.009)
    box('Ruban scellé',(x,1.083,-.10),(.08,.004,.24),paper)
for x in (.18,1.23):
    tube('Flacon de savon',(x,1.003,.235),(x,1.15,.235),.056,clothWhite,10,r2=.041)
    tube('Pompe du flacon',(x,1.15,.235),(x,1.199,.235),.019,teal,8)
    box('Bec doseur',(x,1.203,.208),(.035,.024,.094),teal)
part='Wall'
# Closed oxygen/vacuum outlets at rest, and wall-mounted stock bins.
box('Gaine technique à rebords',(-.19,1.69,.097),(3.51,.28,.16),teal,.021)
for x in (-1.58,-.78,.05,.87):
    box('Platine vissée',(x,1.69,.008),(.24,.205,.068),steel,.015)
    tube('Prise obturée',(x,1.69,-.023),(x,1.69,-.063),.054,ink,10)
    tube('Bague de repérage',(x,1.69,-.058),(x,1.69,-.080),.050,teal if x<0 else ochre,10)
    tube('Capuchon fermé',(x,1.69,-.081),(x,1.69,-.093),.032,steel,10)
for x in (-1.18,-.60,-.02):
    box('Tablette acier porte-bacs',(x,2.035,-.028),(.55,.049,.35),steel,.012)
    box('Butée de tablette',(x,2.062,-.197),(.55,.042,.026),teal)
    box('Bac consommables avec couvercle',(x,2.170,-.035),(.47,.213,.30),clothWhite if x<-.5 else medical,.020)
    box('Poignée du bac',(x,2.155,-.189),(.16,.047,.021),ink)
    box('Étiquette adhésive',(x+.121,2.227,-.189),(.13,.041,.009),paper)
# Wall fittings at the right side, separate from the supply bins.
box('Coffret de soins mural',(1.22,2.27,.010),(.76,.67,.31),medical,.024)
box('Porte à charnières',(1.22,2.27,-.157),(.70,.606,.042),teal,.015)
box('Ferrure cadenassée',(1.48,2.25,-.186),(.059,.16,.031),steel)
box('Croix horizontale',(1.18,2.27,-.183),(.24,.052,.008),clothWhite)
box('Croix verticale',(1.18,2.27,-.183),(.052,.24,.008),clothWhite)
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
    path=Path(work)/'m02-dispensaire-soins.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<40000 and tris<3200,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m02-dispensaire-soins.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
