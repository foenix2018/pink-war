"""Editable Blender herbarium preparation bench for the Archives Vegetales."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'HerbariumBench':[]}
part='HerbariumBench'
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

body=(enamel,(.13,.23,.157)); iron=(metal,(.28,.34,.30)); wood=(cloth,(.35,.17,.075))
edge=(cloth,(.57,.34,.145)); green=(cloth,(.074,.146,.094))
paper=(cloth,(.65,.56,.37)); kraft=(cloth,(.44,.27,.12)); leaf=(cloth,(.16,.33,.13))
box('Chant du plateau',(0,.865,0),(2.078,.102,.976),edge,.020)
box('Plateau stratifié',(0,.925,0),(2.08,.036,.981),wood,.015)
for x in (-.875,.875):
    for z in (-.36,.36):
        tube('Montant incliné',(x,.032,z),(x*.938,.821,z*.94),.038,iron,4)
        box('Pied chaussé',(x,.025,z),(.102,.050,.108),green)
    box('Traverse latérale',(x,.311,0),(.054,.055,.72),body)
box('Tablette basse',(0,.31,.05),(1.62,.043,.61),wood)
box('Traverse de fond',(0,.611,.366),(1.66,.08,.041),body)
box('Tiroir suspendu',(.54,.739,.011),(.59,.133,.66),body,.014)
box('Patte de poignée',(.54,.745,-.335),(.18,.024,.016),iron)
for dx in (-.060,.060):box('Fixation de poignée',(.54+dx,.745,-.322),(.026,.029,.029),iron)
# Press with a real platen, four tie rods and visible sheets between the plates.
for y in (.983,1.116):box('Plateau de presse',(-.545,y,.033),(.64,.041,.421),wood,.012)
for x in (-.81,-.28):
    for z in (-.12,.185):
        tube('Tirant',(x,1.00,z),(x,1.172,z),.014,iron,6)
        tube('Écrou',(x,1.145,z),(x,1.177,z),.026,iron,6)
box('Tasseaux et feuilles de séchage',(-.545,1.049,.030),(.55,.088,.339),kraft)
for y in (1.022,1.054,1.082):box('Feuillet intercalaire',(-.545,y,.035),(.561,.005,.347),paper)
# Specimen card with abstracted leaf silhouette, not an interactive copy of the objective.
box('Carton de montage',(.430,.949,-.12),(.59,.012,.347),paper,.009)
mesh('Pétiole et contours',[(.23,.958,-.135),(.34,.959,-.197),(.52,.96,-.191),(.63,.959,-.144),(.51,.96,-.068),(.36,.958,-.081)],[(5,4,3,2,1,0)],leaf)
tube('Nervure',(.22,.96,-.13),(.595,.961,-.145),.004,green,5)
box('Boîte de séchage',(-.432,.437,.035),(.63,.21,.49),kraft,.012)
box('Couvercle à lèvre',(-.432,.553,.035),(.655,.036,.512),wood)
box('Bac de fiches',(.45,.433,.051),(.48,.195,.415),body,.01)
box('Carton du bac',(.45,.534,.029),(.43,.025,.32),paper)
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
    path=Path(work)/'archives-herbiers.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<18500 and tris<1400,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/archives-herbiers.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
