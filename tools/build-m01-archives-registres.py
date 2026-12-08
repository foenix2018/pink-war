"""Editable Blender double-sided rolling registry shelving for the Archives Vegetales."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'RegistryStack':[]}
part='RegistryStack'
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

body=(enamel,(.13,.22,.205)); ledge=(enamel,(.19,.28,.249))
steel=(metal,(.38,.42,.39)); rubber=(cloth,(.04,.046,.039))
kraft=(cloth,(.44,.276,.14)); paper=(cloth,(.65,.53,.34))
red=(cloth,(.37,.143,.092)); sage=(cloth,(.27,.33,.23)); dark=(cloth,(.082,.095,.074))
box('Châssis du wagon',(0,.158,0),(.764,.205,8.94),body,.022)
box('Toit en tôle pliée',(0,2.528,0),(.767,.138,8.95),ledge,.023)
box('Âme centrale',(0,1.31,0),(.067,2.233,8.79),dark)
for z in (-4.328,4.328):
    box('Panneau d’extrémité',(0,1.382,z),(.752,2.26,.162),body,.024)
for z in (-4.20,-2.14,0,2.14,4.20):
    for x in (-.341,.341):
        box('Montant plié',(x,1.395,z),(.071,2.236,.066),steel)
for y in (.314,.842,1.371,1.904):
    box('Tablette acier et chant',(0,y,0),(.733,.057,8.75),ledge)
for z in (-3.82,0,3.82):
    for x in (-.229,.229):
        tube('Galet guidé',(x-.05,.081,z),(x+.05,.081,z),.075,steel,8)
# Crank secured to the end panel, with rounded grip and readable name plate.
tube('Moyeu de renvoi',(0,1.22,4.39),(0,1.22,4.449),.067,steel,8)
tube('Bras de manivelle',(0,1.22,4.438),(.126,1.317,4.438),.022,steel,6)
tube('Poignée rotative',(.126,1.317,4.416),(.126,1.317,4.492),.027,rubber,7)
box('Porte-inventaire',(0,1.862,4.411),(.45,.179,.025),steel)
box('Carton d’inventaire',(0,1.865,4.428),(.392,.126,.012),paper)
# The visible left and right spines are on a single shared cartridge of files.
# Packed groups have visible spacing between them; the number of books reads
# through alternating varied spines, not a dense stack of hidden boxes.
for j,y in enumerate((.346,.874,1.403,1.936)):
    for i,z in enumerate((-3.54,-1.80,0,1.80,3.54)):
        if (j*3+i)%11==6:continue
        color=[kraft,sage,red,kraft][(j+2*i)%4]
        h=.32+((i+j)%3)*.035
        w=1.38 if (i+j)%3 else .96
        box('Cartouche de documents',(0,y+h/2,z),(.60,h,w),color)
        for side in (-1,1):
            # Two narrow color breaks cut the repeating silhouette visually.
            for k,shift in enumerate((-.24,.22)):
                box('Dos de registre',(side*.303,y+h*.5,z+shift*w),(.008,h*.93,.095),[sage,paper,red][(i+j+k)%3])
            if (i+j)%2==0:box('Cote d’inventaire',(side*.305,y+h*.62,z),(.006,.035,.28),paper)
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
    path=Path(work)/'archives-registres.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<29000 and tris<2300,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/archives-registres.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
