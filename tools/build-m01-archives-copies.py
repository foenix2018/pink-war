"""Editable Blender backup cabinet for the Archives Vegetales."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'ArchiveRack':[]}
part='ArchiveRack'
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

body=(enamel,(.095,.177,.194));lid=(enamel,(.168,.256,.268))
steel=(metal,(.38,.447,.443));black=(cloth,(.025,.035,.038))
dark=(cloth,(.073,.089,.092));orange=(cloth,(.68,.24,.062))
wire=(cloth,(.091,.26,.26));ivory=(cloth,(.73,.67,.49))
lightMat=mat('Voyants',0,.58)
light=(lightMat,(.32,.81,.76));alert=(lightMat,(.85,.55,.137))
def slab(n,outline,y0,y1,finish):
    c=len(outline)
    p=[(x,y,z) for y in (y0,y1) for x,z in outline]
    f=[tuple(range(c)),tuple(reversed(range(c,c*2)))]
    f.extend((i,i+c,(i+1)%c+c,(i+1)%c) for i in range(c))
    return mesh(n,p,f,finish)
def profile(x,z,c):
    return [(-x+c,-z),(x-c,-z),(x,-z+c),(x,z-c),(x-c,z),(-x+c,z),(-x,z-c),(-x,-z+c)]
slab('Socle rentré',profile(.54,.44,.105),.035,.152,black)
slab('Bac inférieur',profile(.592,.491,.12),.149,.237,body)
slab('Toit en tôle pliée',profile(.592,.491,.119),2.073,2.184,lid)
for x in (-.505,.505):
    box('Pied caoutchouc',(x,.023,0),(.147,.046,.74),black)
    box('Joue en tôle peinte',(x*1.092,1.154,.035),(.078,1.87,.804),body,.022)
    box('Profilé frontal',(x,1.15,-.391),(.056,1.827,.11),steel)
    box('Bande de fixation',(x,1.16,-.448),(.035,1.81,.018),body)
    box('Goulotte verticale',(x*.82,1.117,.381),(.105,1.76,.10),black)
box('Fond de baie',(0,1.15,.42),(1.044,1.847,.07),dark)
box('Couloir noir derrière les modules',(0,1.146,.092),(.92,1.81,.03),black)
# An offset patch bay and three removable backup drawers, with air gaps.
box('Panneau de brassage',(0,1.892,-.348),(.94,.249,.139),dark,.018)
box('Cartouche de maintenance',(0,1.946,-.426),(.52,.095,.025),steel)
for i,x in enumerate((-.20,-.065,.070,.205)):
    box('Prise de brassage',(x,1.950,-.440),(.089,.043,.018),black)
for x in (-.17,.16):
    # Cable ends are fixed in the row of plugs, not floating against the cabinet.
    points=[(x-.04,1.950,-.449),(x-.03,1.845,-.478),(x+.025,1.820,-.478),(x+.071,1.86,-.468),(x+.088,1.95,-.449)]
    for p,q in zip(points,points[1:]): tube('Jarretière',p,q,.010,wire if x<0 else orange,5)
for index,y in enumerate((.49,.875,1.26)):
    box('Tiroir de stockage',(0,y,-.132),(.91,.268,.53),body,.024)
    box('Tôle de face',(0,y,-.406),(.877,.213,.050),lid)
    box('Zone de ventilation noire',(-.08,y,-.437),(.51,.092,.012),black)
    for dx in (-.251,-.138,-.025,.088):
        box('Lamelle emboutie',(dx,y,-.445),(.060,.028,.012),steel)
    box('Poignée de tiroir',(.340,y,-.454),(.067,.119,.040),steel)
    box('Voyant d’état',(.233,y+.038,-.437),(.026,.023,.013),alert if index==0 else light)
box('Plaque inventaire',(-.292,2.122,-.477),(.253,.041,.018),ivory)
box('Garniture traverse basse',(0,.286,-.350),(.86,.093,.13),body)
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
    path=Path(work)/'archives-copies.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<14500 and tris<1100,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/archives-copies.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
