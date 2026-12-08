"""Editable Blender greenhouse propagation bench for the Archives Vegetales."""
import bpy
import gzip
import math
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'PropagationBench':[]}
part='PropagationBench'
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

body=(enamel,(.132,.262,.197)); iron=(metal,(.38,.425,.364))
rubber=(cloth,(.067,.083,.061)); soil=(cloth,(.18,.098,.052))
colors=[(cloth,c) for c in ((.09,.255,.045),(.138,.348,.061),(.219,.440,.093),(.31,.43,.126))]
hose=(cloth,(.159,.247,.115)); brass=(metal,(.49,.304,.085))
box('Cuve supérieure emboutie',(0,.79,0),(3.18,.133,.955),body,.042)
for x in (-1.35,1.35):
    for z in (-.359,.359):
        tube('Montant incliné',(x,.035,z),(x*.95,.743,z*.91),.046,iron,4)
        box('Pied chaussé',(x,.024,z),(.125,.048,.12),rubber)
    box('Traverse latérale',(x,.334,0),(.053,.068,.72),body)
box('Contreventement',(0,.41,.327),(2.70,.052,.059),body)
box('Tablette basse en acier',(0,.31,.06),(2.69,.048,.604),body)
box('Bac de substrat rangé',(-.69,.46,.063),(.61,.241,.455),rubber,.020)
box('Couvercle de bac',(-.69,.585,.063),(.642,.042,.475),body)
# Water supply is supported by the frame, bends toward the feed valve.
path=[(-1.39,.24,.359),(-1.44,.52,.362),(-1.45,.743,.397),(-1.39,.874,.364),(1.41,.874,.364)]
for p,q in zip(path,path[1:]):tube('Flexible d’irrigation',p,q,.023,hose,6)
tube('Raccord de purge',(1.40,.874,.364),(1.503,.875,.364),.044,brass,8)
box('Levier de purge',(1.445,.934,.365),(.119,.029,.045),body)
# Individual soil trays and angled leaf surfaces, no alpha texture and no extra pass.
for i,x in enumerate((-1.00,-.345,.31,.968)):
    box('Alvéole de semis',(x,.868,-.041),(.575,.065,.63),rubber,.015)
    box('Terreau',(x,.907,-.04),(.527,.029,.579),soil)
    for z in (-.345,.266):box('Bord roulé de l’alvéole',(x,.917,z),(.567,.038,.024),body)
    tube('Goutteur',(x,.874,.364),(x,.910,.233),.012,iron,5)
    for j in range(6):
        xx=x+(j%3-1)*.172; zz=-.045+(j//3-.5)*.255
        h=.118+.042*((2*i+j)%3); y=.923
        tube('Tige de plantule',(xx,y,zz),(xx,y+h*.68,zz),.007,colors[0],4)
        for k in range(3):
            angle=(k*2.094+j*.39+i*.26); ux,uz=math.cos(angle),math.sin(angle)
            length=.095+.041*((i+j+k)%3)
            center=(xx+ux*length*.55,y+h*.61,zz+uz*length*.55)
            start=(xx,y+h*.36,zz)
            l=(center[0]-uz*.048,center[1]-.018,center[2]+ux*.048)
            r=(center[0]+uz*.048,center[1]-.018,center[2]-ux*.048)
            end=(xx+ux*length,y+h*(.89-.11*k),zz+uz*length)
            mesh('Feuille en V',[start,l,end,r,center],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],colors[(i+j+k)%len(colors)])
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
    path=Path(work)/'archives-serre.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<30000 and tris<1550,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/archives-serre.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
