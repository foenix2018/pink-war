"""Editable Blender counter and glazed herbarium case for the Archives Vegetales."""
import bpy
import gzip
import math
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Counter':[],'Cabinet':[]}
part='Counter'
def v(p): return (p[0],-p[2],p[1])
def mat(n,metal,rough):
    a=bpy.data.materials.new(n);a.use_nodes=True
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
    pigment=a.node_tree.nodes.new('ShaderNodeVertexColor');pigment.layer_name='Pigment'
    a.node_tree.links.new(pigment.outputs['Color'],bs.inputs['Base Color'])
    return a
enamel=mat('Émail cuit',.36,.52);metal=mat('Métal nu',.74,.44);cloth=mat('Noyer et pierre',.0,.72)
petrol=(enamel,(.076,.204,.227));dark=(enamel,(.035,.059,.067));gold=(enamel,(.55,.305,.039));yellow=(enamel,(.72,.47,.055))
gray=(metal,(.38,.42,.45));brass=(metal,(.57,.35,.08));steel=(metal,(.15,.20,.23))
rubber=(cloth,(.024,.033,.039));strap=(cloth,(.058,.083,.086));ivory=(cloth,(.67,.66,.54));sand=(cloth,(.47,.43,.33))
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

walnut=(cloth,(.222,.098,.047));deep=(cloth,(.103,.049,.024))
paper=(cloth,(.65,.55,.39)); granite=(cloth,(.43,.46,.452)); clothGrey=(cloth,(.087,.115,.109))
bronze=(metal,(.37,.23,.09)); iron=(metal,(.096,.125,.139)); jade=(enamel,(.035,.145,.117))
mint=(enamel,(.128,.311,.221))
glass=(mat('Vitrage',.02,.16),(.72,.90,.86))
def slab(name,outline,lo,hi,material):
    n=len(outline)
    p=[(x,y,z) for y in (lo,hi) for x,z in outline]
    f=[tuple(range(n)),tuple(reversed(range(n,n*2)))]
    f.extend((i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n))
    return mesh(name,p,f,material)

def profile(w,d):
    return [(-w+.16,-d),(w-.16,-d),(w,-d+.14),(w,d-.205),(w*.76,d-.085),
            (w*.42,d),(-w*.42,d),(-w*.76,d-.085),(-w,d-.205),(-w,-d+.14)]
# The public-facing side bows in plan; the staff side preserves the old clearance.
slab('Socle rentrant',profile(2.46,.51),.012,.154,iron)
slab('Caisse noyer',profile(2.532,.55),.154,1.043,walnut)
slab('Contreparement noyer',profile(2.570,.578),1.024,1.071,deep)
slab('Plateau de pierre',profile(2.6,.6),1.071,1.15,granite)
path=profile(2.541,.568)
# Eight wide veneer sections, discrete bronze edge and an inset enamel accent.
for k in range(3,8):
    a=path[k];b=path[k+1]
    ca=(a[0]*.986,a[1]-.015);cb=(b[0]*.986,b[1]-.015)
    trim=[ca,cb,b,a]
    slab('Filet continu bas',trim,.174,.194,bronze)
    slab('Frise émaillée',trim,.892,.958,jade)
    dx,dz=(b[0]-a[0]),(b[1]-a[1])
    for u in (.15,.48,.82):
        x,z=a[0]+u*dx,a[1]+u*dz
        box('Nervure en bois', (x,.537,z),(.032,.692,.023),(cloth,(.30+.047*u,.139+.021*u,.058)))
for x in (-1.88,1.88):
    # Staff side cabinet doors sit against the counter, in its existing outline.
    box('Trappe côté personnel',(x,.577,-.552),(.63,.684,.052),deep)
    box('Poignée laiton',(x+.165,.722,-.574),(.18,.023,.023),bronze)
box('Vide-poches du registre',(1.583,1.160,-.102),(.55,.02,.332),deep)
box('Feuillet posé',(1.58,1.171,-.102),(.448,.008,.256),paper)

part='Cabinet'
# Two profiled front drawers visually set the glass display case on a real base.
box('Semelle rentrante',(0,.048,0),(1.30,.096,1.13),iron)
box('Corps de vitrine',(0,.374,0),(1.372,.558,1.15),walnut)
for x in (-.335,.335):
    box('Façade à rainure',(x,.300,.581),(.62,.346,.030),deep)
    box('Poignée en laiton',(x,.370,.596),(.219,.025,.008),bronze)
box('Pont de caisse et feutre',(0,.649,0),(1.390,.032,1.174),granite)
box('Lit d’herbier en feutre',(0,.792,0),(1.136,.014,1.006),clothGrey)
for x in (-.54,.54):
    box('Support interne feutre',(x,.73,0),(.042,.114,1.01),iron)
for x in (-.667,.667):
    for z in (-.564,.564):
        box('Angle de laiton',(x,.773,z),(.037,.230,.035),bronze)
for y in (.675,.871):
    for z in (-.562,.562):
        box('Longeron laiton',(0,y,z),(1.373,.030,.037),bronze)
    for x in (-.667,.667):
        box('Longeron de retour',(x,y,0),(.037,.030,1.126),bronze)
# Only five panes. Transparency is configured by the runtime, without transmission/post-processing.
x=.651;z=.550;y0=.686;y1=.872
verts=[(-x,y0,-z),(x,y0,-z),(x,y0,z),(-x,y0,z),(-x,y1,-z),(x,y1,-z),(x,y1,z),(-x,y1,z)]
mesh('Verre : quatre côtés et dessus',verts,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],glass)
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
    path=Path(work)/'archives-hall.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<13000 and tris<850,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/archives-hall.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
