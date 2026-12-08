"""Three detailed, closed Bas-Niveaux storefronts."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Pharmacy':[],'Workshop':[],'Depot':[]}
part='Pharmacy'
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

# Local front is -Z. Low-profile relief, real tracks and recessed panels.
ivory=(enamel,(.59,.62,.48)); green=(enamel,(.105,.368,.293))
oak=(enamel,(.41,.155,.069)); rust=(enamel,(.26,.105,.055))
gray=(enamel,(.175,.248,.291)); slate=(enamel,(.101,.15,.187))
light=(metal,(.44,.50,.53)); dark=(cloth,(.041,.052,.054))
worn=(metal,(.32,.255,.20)); brass=(enamel,(.60,.40,.105))
chalk=(cloth,(.65,.62,.47)); glass=(enamel,(.075,.184,.198))
def frame(c,head):
    box('Tôle de fermeture derrière les guides',(0,1.52,.092),(2.15,2.52,.044),dark,.014)
    for x in (-1.046,1.046):
        box('Montant de façade à feuillure',(x,1.51,-.015),(.135,2.69,.184),c,.021)
        box('Semelle du montant',(x,.27,-.036),(.181,.136,.240),light,.016)
        for y in (.63,1.43,2.25):tube('Fixation de rive',(x,y,-.101),(x,y,-.117),.021,worn,6)
    box('Bandeau d’enseigne non alimenté',(0,2.755,-.080),(2.18,.290,.135),head,.020)
    box('Traverse supérieure pliée',(0,2.938,-.018),(2.24,.099,.160),c,.015)
    box('Seuil acier strié',(0,.197,-.037),(2.18,.118,.24),light,.018)
    for x in (-.81,-.44,-.06,.32,.72):
        box('Antidérapant du seuil',(x,.258,-.059),(.20,.019,.125),dark)
part='Pharmacy'
frame(ivory,green)
# Vitrine compartimentée ; étagères et boîtes derrière le plan de vitrage.
box('Allège sanitaire',(0,.57,.036),(1.92,.61,.151),green,.021)
for x in (-.84,-.25,.25,.84):
    box('Parclose des deux vitrines',(x,1.66,-.021),(.045,1.46,.125),ivory)
for y in (1.01,1.34,1.86,2.36):
    box('Traverse et étagère',(0,y,-.024),(1.91,.067,.148),light)
for x,y in [(-.68,1.43),(-.49,1.47),(-.29,1.42),(.30,1.98),(.52,1.95),(.71,2.01)]:
    box('Boîte de délivrance',(x,y,.019),(.148,.119,.10),chalk if x<.45 else ivory,.008)
for x,y,w,h in [(-.57,2.14,.47,.327),(.55,1.59,.50,.42)]:
    box('Vitre encore intacte',(x,y,-.036),(w,h,.019),glass,.007)
for x in (-.54,.54):
    box('Croix : bras horizontal',(x,.605,-.052),(.255,.055,.014),ivory)
    box('Croix : bras vertical',(x,.605,-.052),(.055,.255,.014),ivory)
part='Workshop'
frame(oak,rust)
box('Coffre du tambour et mécanique',(0,2.484,-.039),(1.89,.243,.192),gray,.019)
for x in (-.93,.93):
    box('Guide du rideau à cornière',(x,1.44,-.026),(.070,2.18,.125),light,.009)
for i in range(13):
    y=.38+i*.157
    box('Tablier acier à lames rabattues',(0,y,-.006),(1.77,.144,.101),gray if i%4 else slate,.007)
    box('Lèvre de la lame',(0,y-.06,-.064),(1.76,.024,.038),worn)
box('Rail bas du rideau',(0,.288,-.040),(1.88,.085,.140),light,.010)
box('Platine du verrou central',(0,.395,-.101),(.17,.18,.045),dark,.013)
tube('Anneau de poignée',(-.08,.40,-.144),(.08,.40,-.144),.022,light,8)
for x in (-.66,.66):
    for i in range(3):box('Repère d’alignement',(x+i*.065,2.49,-.148),(.032,.114,.019),brass)
part='Depot'
frame(gray,slate)
for j,x in enumerate((-.49,.49)):
    box('Porte à panneau nervuré',(x,1.475,-.008),(.934,2.28,.135),gray,.035)
    box('Encadrement du hublot',(x,1.84,-.085),(.46,.22,.038),dark,.017)
    box('Vitre de contrôle armée',(x,1.84,-.105),(.392,.15,.019),glass,.007)
    for y in (.48,2.28):box('Traverse de choc',(x,y,-.093),(.86,.114,.082),slate,.012)
    for y in (.64,2.16):tube('Gond en acier',(x+(-.46 if j==0 else .46),y-.10,-.087),(x+(-.46 if j==0 else .46),y+.10,-.087),.038,light,8)
for x in (-.18,.18):
    tube('Poignée tirant',(x,1.14,-.138),(x,1.45,-.138),.019,light,8)
box('Boîtier lecteur hors service',(.77,1.10,-.110),(.16,.29,.118),dark,.022)
box('Fente du lecteur',(.77,1.16,-.174),(.095,.023,.011),brass)
box('Capot des câbles',(0,2.496,-.042),(1.87,.105,.152),light,.013)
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
    path=Path(work)/'m02-rue-devantures.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<50000 and tris<4200,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m02-rue-devantures.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
