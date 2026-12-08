"""Loading dock freight and hand pallet truck for the Directoire."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Cage':[],'Cases':[],'Jack':[]}
part='Cage'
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

# Directoire loading logistics: reusable steel bins, secured cases and a
# hand pallet truck in its parking strip. All forms fit their authored boxes.
steel=(metal,(.38,.42,.421)); chassis=(enamel,(.13,.197,.218))
blue=(enamel,(.109,.249,.33)); amber=(enamel,(.68,.37,.075))
oxide=(enamel,(.38,.129,.072)); rubber=(cloth,(.053,.062,.060))
ply=(cloth,(.35,.27,.15)); kraft=(cloth,(.39,.31,.217)); paper=(cloth,(.65,.61,.49))
def pallet(w,d):
    for x in (-w*.375,0,w*.375):
        box('Semelle sous palette',(x,.057,0),(.142,.106,d*.95),ply,.014)
        for z in (-d*.375,0,d*.375):
            box('Bloc cale',(x,.156,z),(.14,.090,.14),ply)
    for j in range(5):
        z=(j-2)*d*.19
        box('Planche et retrait pour les fourches',(0,.217,z),(w,.042,d*.174),ply,.007)
part='Cage'
pallet(1.94,1.52)
box('Cadre tubulaire bas de la cage',(0,.291,0),(1.89,.106,1.47),chassis,.020)
for s in (-1,1):
    for z in (-.699,.699):
        box('Montant de cage empilable',(s*.90,.882,z),(.075,1.236,.079),steel,.011)
        box('Platine des montants',(s*.90,1.487,z),(.14,.046,.138),amber,.009)
    for y in (.478,.821,1.182,1.442):
        box('Raidisseur horizontal',(s*.903,y,0),(.055,.058,1.38),chassis)
    for z in (-.44,-.15,.15,.44):
        box('Barreau latéral',(s*.909,.894,z),(.041,1.10,.032),steel)
for z in (-.704,.704):
    for y in (.435,.790,1.136,1.445):
        box('Barre frontale de panneau',(0,y,z),(1.78,.056,.055),chassis)
    for x in (-.65,-.39,-.13,.13,.39,.65):
        box('Barreau de la grille',(x,.889,z),(.030,1.12,.037),steel)
box('Languette de fermeture de la cage',(.13,.905,.739),(.25,.136,.049),amber,.012)
for x,z,n in [(-.47,-.28,3),(.46,-.28,2),(.46,.29,3),(-.47,.29,2)]:
    for j in range(n):
        y=.48+j*.32
        box('Carton renforcé dans la cage',(x,y,z),(.72,.31,.51),kraft,.016)
        box('Bande de scellement',(x-.075,y+.159,z),(.096,.012,.50),paper)
        box('Carton : marquage d’expédition',(x+.145,y+.024,z+.261),(.134,.059,.011),paper)
box('Haut de pile et dossier de quai',(0,1.524,.027),(1.72,.071,1.30),ply,.014)
part='Cases'
pallet(2.28,1.27)
for x,n in [(-.57,3),(.57,2)]:
    for i in range(n):
        y=.411+i*.355;finish=blue if (i%2)!=(x>0) else chassis
        box('Malle logistique à joint',(x,y,0),(1.04,.284,1.14),finish,.029)
        box('Couvercle renforcé à recouvrement',(x,y+.151,0),(1.073,.068,1.168),steel,.018)
        for sx in (-.382,.382):
            box('Équerre et grenouillère de malle',(x+sx,y+.075,.58),(.085,.124,.047),oxide,.012)
        box('Poignée évidée de transport',(x,y,.58),(.236,.079,.041),rubber,.010)
    for s in (-.29,.29):
        y=.223+n*.355-.014
        box('Sangle de maintien sur lot',(x+s,y,0),(.052,.031,1.20),amber)
        for z in (-.602,.602):box('Brin et cliquet de sangle',(x+s,.236+(y-.236)/2,z),(.055,y-.231,.026),amber)
        box('Boucle du cliquet',(x+s,y-.143,.624),(.082,.069,.033),steel,.008)
part='Jack'
# Jack forks point down the cargo strip, away from the adjacent walkway.
for z in (-.25,.25):
    box('Longeron creux de fourche',(.223,.100,z),(1.391,.077,.162),amber,.013)
    mesh('Pointe mise en forme',[(.892,.064,z-.081),(.892,.064,z+.081),(1.011,.052,z+.054),(1.011,.052,z-.054),(.892,.139,z-.081),(.892,.139,z+.081),(1.011,.095,z+.054),(1.011,.095,z-.054)],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],amber)
    tube('Galet à l’extrémité',(.837,.058,z-.073),(.837,.058,z+.073),.052,rubber,10)
box('Traverse de la tête portée',(-.515,.187,0),(.344,.235,.70),amber,.028)
for z in (-.19,.19):
    tube('Roue de direction arrière',(-.65,.119,z-.058),(-.65,.119,z+.058),.114,rubber,12)
    tube('Moyeu de direction',(-.65,.119,z-.064),(-.65,.119,z+.064),.049,steel,10)
tube('Vérin hydraulique',(-.52,.215,0),(-.50,.50,0),.115,chassis,10,r2=.073)
tube('Tige de levée',(-.50,.46,0),(-.60,.69,0),.040,steel,10)
tube('Timon',(-.56,.36,0),(-.861,1.028,0),.028,steel,10)
for z in (-.14,.14):
    tube('Boucle de poignée',(-.861,1.028,0),(-.925,1.139,z),.023,rubber,8)
tube('Traverse de poignée',(-.925,1.139,-.14),(-.925,1.139,.14),.027,rubber,8)
tube('Câble de descente',(-.893,1.07,.05),(-.576,.46,.05),.012,rubber,6)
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
    path=Path(work)/'m02-quai-fret.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<55000 and tris<4800,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m02-quai-fret.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
