"""Editable Blender archive freight lift surroundings for the Archives Vegetales."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'LiftStation':[]}
part='LiftStation'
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

body=(enamel,(.147,.208,.214)); iron=(metal,(.39,.429,.435))
rubber=(cloth,(.042,.059,.067)); warning=(enamel,(.59,.37,.056))
black=(cloth,(.035,.051,.056)); dark=(enamel,(.066,.099,.108))
copper=(metal,(.40,.248,.082)); marker=(cloth,(.66,.68,.59))
# The swing/sliding system is the game's existing door. This station model
# has only static parts: its sides start beyond ±1.50 and lintel above 2.60.
for sign in (-1,1):
    x=sign*1.624
    box('Profilé porteur à fond de feuillure',(x,1.35,-.044),(.228,2.60,.32),body,.034)
    box('Rail de guidage rentrant',(sign*1.533,1.37,-.189),(.050,2.47,.067),iron)
    box('Protection de pied raccordée au rail',(x,.147,-.093),(.247,.255,.292),dark,.018)
    box('Caoutchouc de butée',(sign*1.617,.271,-.247),(.166,.402,.101),rubber,.019)
    box('Bande de vigilance',(x,1.92,-.220),(.096,.384,.024),warning)
    for y in (.22,.73,1.29,1.91,2.44):
        tube('Boulon sur platine',(sign*1.694,y,-.211),(sign*1.694,y,-.230),.023,iron,6)
box('Linteau plié et barrette de fermeture',(0,2.743,-.058),(3.50,.24,.347),body,.028)
box('Longeron supérieur',(0,2.874,-.075),(3.44,.076,.298),dark)
box('Plaque de gabarit',(0,2.73,-.235),(.62,.101,.017),rubber)
for x in (-.26,.26):
    tube('Chape d’arrêt du linteau',(x,2.74,-.235),(x,2.74,-.253),.021,iron,6)
# Local (x,z) -> world (z, -x). Cabinet is behind and off the traffic axis.
x,z=2.63,2.78
box('Socle du coffret technique',(x,.105,z),(.70,.21,.56),black,.015)
box('Coffret industriel embouti',(x,.78,z),(.70,1.20,.56),body,.04)
box('Porte démontable',(x,.816,z-.284),(.633,1.00,.041),dark,.025)
box('Cadre émaillé de l’évent',(x,.996,z-.305),(.46,.238,.024),iron)
box('Fond de la grille',(x,.996,z-.320),(.421,.193,.018),black)
for y in (.93,.97,1.010,1.051):
    box('Lamelle inclinée',(x,y,z-.331),(.395,.017,.031),body)
box('Plaque technique',(x,.705,z-.321),(.232,.111,.013),marker)
box('Loquet intégral',(x+.214,.643,z-.329),(.045,.170,.043),iron)
for dx in (-.255,.255):
    for y in (.413,1.256):
        tube('Vis de porte',(x+dx,y,z-.304),(x+dx,y,z-.326),.014,iron,6)
for dx in (-.162,.166):
    tube('Presse-étoupe',(x+dx,.306,z),(x+dx,.214,z),.055,iron,7)
    tube('Conduit court',(x+dx,.224,z),(x+dx,.070,z+.076),.027,copper,6)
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
    path=Path(work)/'archives-monte-charge.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<19000 and tris<1250,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/archives-monte-charge.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
