"""Permanent aid staging on Avenue des Secours: shelter, trolley, kit cabinet."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Shelter':[],'Trolley':[],'Supplies':[]}
part='Shelter'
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

# Épars field-aid shelter, hard canopy on permanent steel piers, no canvas.
gray=(enamel,(.248,.323,.334)); teal=(enamel,(.105,.298,.290))
dark=(enamel,(.075,.120,.137)); steel=(metal,(.44,.50,.49))
ivory=(enamel,(.59,.608,.495)); rubber=(cloth,(.041,.055,.061))
wood=(cloth,(.39,.264,.141)); clothWhite=(cloth,(.665,.645,.53))
strap=(cloth,(.21,.323,.273)); red=(enamel,(.51,.092,.075))
part='Shelter'
for x in (-1.54,1.54):
    box('Pied scellé dans la dalle',(x,.063,.63),(.20,.12,.166),steel,.012)
    box('Montant creux avec tranche soudée',(x,1.37,.63),(.150,2.61,.14),gray,.019)
    for sx in (-.06,.06):tube('Goujon de fixation',(x+sx,.114,.63),(x+sx,.143,.63),.023,steel,6)
    tube('Bras de console',(x,2.368,.628),(x,2.69,-.51),.054,steel,8)
    box('Entretoise de l’assise',(x*.71,.26,.43),(.09,.42,.49),dark,.009)
# Rain slopes away to a formed gutter. Clear head height and no front posts.
def roof(n,x0,x1,m):
    return mesh(n,[(x0,2.77,.697),(x1,2.77,.697),(x1,2.65,-.719),(x0,2.65,-.719),(x0,2.74,.697),(x1,2.74,.697),(x1,2.62,-.719),(x0,2.62,-.719)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)],m)
roof('Tôle de l’auvent pliée',-1.81,1.81,teal)
for x in (-1.73,-1.16,-.58,0,.58,1.16,1.73):
    tube('Joint relevé de toiture',(x,2.79,.67),(x,2.675,-.70),.022,steel,6)
box('Larmier frontal',(0,2.692,-.725),(3.62,.105,.108),ivory,.015)
box('Traverse arrière structurante',(0,2.692,.654),(3.54,.150,.10),dark,.018)
for x in (-1.47,1.47):tube('Évacuation de la gouttière',(x,2.639,.68),(x,2.178,.688),.029,steel,7)
for z in (.24,.37,.49):
    box('Lattes du banc',(0,.493,z),(2.65,.085,.113),wood,.015)
for y in (.70,.88):
    box('Dossier vissé',(0,y,.660),(2.67,.118,.074),wood,.012)
box('Plaque de secours sur le bandeau',(0,2.693,-.783),(.51,.092,.015),red)
box('Croix de repérage horizontale',(0,2.693,-.795),(.081,.022,.012),clothWhite)
box('Croix de repérage verticale',(0,2.693,-.795),(.022,.082,.012),clothWhite)
part='Trolley'
for x in (-.551,.551):
 for z in (-.341,.341):
    tube('Roulette de chariot',(x,.075,z-.023),(x,.075,z+.023),.067,rubber,10)
    tube('Pivot de roulette',(x,.099,z),(x,.20,z),.023,steel,8)
    tube('Tube de support du chariot',(x,.161,z),(x,.834,z),.029,steel,8)
for y in (.27,.701):
    box('Plateau embouti du chariot',(0,y,0),(1.24,.058,.79),teal,.021)
    for z in (-.371,.371):box('Bord relevé du plateau',(0,y+.045,z),(1.234,.063,.037),steel,.006)
for x in (-.54,.54):
    tube('Poignée de poussée',(x,.698,.375),(x,.885,.374),.023,steel,8)
tube('Poignée transversale',(-.54,.883,.375),(.54,.883,.375),.026,rubber,8)
for x,tone in [(-.36,ivory),(.28,teal)]:
    box('Mallette étanche de premiers soins',(x,.818,-.023),(.491,.181,.512),tone,.021)
    box('Couvercle à lèvre',(x,.92,-.023),(.50,.043,.517),steel,.013)
    box('Grenouillère fermée',(x-.097,.843,-.282),(.071,.061,.031),red,.007)
for x in (-.34,0,.34):box('Sachet de textile replié',(x,.337,.042),(.252,.065,.377),clothWhite,.014)
part='Supplies'
box('Socle de la réserve de secours',(0,.095,0),(1.805,.158,1.142),dark,.021)
for x in (-.843,.843):
    box('Joues de réserve à feuillure',(x,.599,0),(.108,.953,1.146),teal,.019)
    for z in (-.50,.50):box('Retour caoutchouc d’angle',(x,.590,z),(.136,.876,.112),rubber,.015)
box('Dos en tôle pliée',(0,.62,.485),(1.65,.91,.096),gray,.016)
for y in (.27,.710,1.142):
    box('Plateau de réserve à rebord',(0,y,0),(1.782,.071,1.123),steel,.017)
for y in (.433,.873):
    for x in (-.52,.04,.57):
        box('Bac fermé de réanimation',(x,y,-.066),(.421,.244,.810),ivory if x<0 else teal,.024)
        box('Poignée de préhension',(x,y+.048,-.473),(.140,.051,.041),rubber,.007)
        box('Étiquette d’inventaire',(x-.117,y+.046,-.484),(.085,.062,.015),clothWhite)
        box('Sangle posée sur le capot',(x,y+.124,-.062),(.062,.014,.810),strap)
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
    path=Path(work)/'m03-avenue-secours.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<60000 and tris<4200,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m03-avenue-secours.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
