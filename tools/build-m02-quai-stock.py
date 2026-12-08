"""Dock storage bays and wall-supported crane for the Directoire."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Supplies':[],'FlightCases':[],'Crane':[]}
part='Supplies'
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

# Formed sheet metal and warning colors on moving/safety hardware only.
chassis=(enamel,(.069,.132,.178)); gray=(enamel,(.253,.31,.334))
yellow=(enamel,(.64,.406,.090)); oxide=(enamel,(.50,.144,.069))
metallic=(metal,(.346,.412,.426)); black=(cloth,(.041,.051,.056))
card=(cloth,(.44,.329,.177)); paper=(cloth,(.65,.60,.45))
darkcard=(cloth,(.29,.226,.143)); ply=(cloth,(.31,.236,.153))
def rack_frame(decks):
    for x in (-1.482,1.482):
        for z in (-.340,.340):
            box('Montant plié à gorge',(x,1.414,z),(.101,2.737,.082),chassis,.012)
            box('Semelle ancrée',(x,.044,z),(.131,.072,.118),metallic,.008)
        for y in (.65,1.95):
            tube('Entretoise latérale',(x,y,-.329),(x,y+.25,.32),.025,metallic,6)
    for y in decks:
        box('Étagère en tôle nervurée',(0,y,0),(2.943,.057,.69),metallic,.009)
        for z in (-.325,.325):box('Traverse de charge',(0,y-.045,z),(2.95,.104,.104),yellow,.014)
    for y in (.36,1.51,2.54):
        box('Barre arrière du rayonnage',(0,y,.344),(2.94,.063,.078),chassis)
    tube('Tirant arrière',(-1.43,.34,.338),(1.43,2.52,.338),.022,metallic,6)
    tube('Tirant arrière',(1.43,.34,.343),(-1.43,2.52,.343),.022,metallic,6)
def boxes(z):
    rack_frame((.24,1.04,1.87))
    for x,y,w,h,t in [(-.98,.439,.70,.335,1),(-.21,.442,.72,.344,0),(.62,.487,.80,.432,1),(1.10,.426,.42,.308,0),(-.99,1.24,.68,.336,0),(-.25,1.27,.64,.39,1),(.72,1.31,1.15,.473,0),(-.86,2.11,.96,.43,1),(.44,2.110,1.12,.42,0)]:
        box('Carton à angles renforcés',(x,y,z),(w,h,.57),darkcard if t else card,.012)
        box('Bande d’emballage croisée',(x-.06,y+h*.5+.004,z),(.048,.011,.578),paper)
        box('Étiquette logistique mate',(x+.09,y+.034,z-.288),(.144,.064,.012),paper)
    for x,t in [(-1.096,1),(-.713,2),(.01,2)]:
        for i in range(t):
            box('Petit bac de fournitures',(x,2.035+i*.158,.009),(.25,.136,.37),gray,.008)
            box('Prise de bac',(x,2.035+i*.158,-.179),(.117,.044,.019),black)
part='Supplies'
boxes(.007)
part='FlightCases'
rack_frame((.23,1.12,2.02))
for x,y,w,h,m in [(-.77,.462,1.23,.385,gray),(.70,.483,1.20,.425,chassis),(-.81,1.361,1.15,.407,chassis),(.40,1.371,1.03,.426,gray),(-.77,2.199,1.22,.291,gray),(.78,2.193,1.17,.280,chassis)]:
    box('Malle d’arrimage',(x,y,.019),(w,h,.57),m,.021)
    box('Couvercle à recouvrement',(x,y+h*.5,.019),(w+.027,.042,.599),metallic,.013)
    box('Poignée centrale protégée',(x,y-.012,-.281),(.248,.081,.026),black,.011)
    for s in (-1,1):
        q=x+s*w*.33
        box('Grenouillère fermée',(q,y+h*.32,-.281),(.061,.098,.047),oxide,.012)
        box('Renfort de bord',(q,y-h*.46,-.281),(.082,.064,.040),metallic,.009)
part='Crane'
# Beam span and side runway: wall anchors support the end trucks.
for z in (-6.35,6.35):
    box('Longeron porteur de voie de roulement',(1.38,6.13,z),(22.10,.29,.26),chassis,.022)
    box('Rail de pont au sommet',(1.38,6.312,z),(22.12,.072,.148),metallic,.013)
    for x in (-7.92,-3.18,1.56,6.30,11.02):
        box('Console d’ancrage à la paroi',(x,6.00,z*1.055),(.28,.158,.70),metallic,.018)
        tube('Jambe de force de la console',(x,6.03,z),(x,5.48,z*1.078),.066,chassis,8)
    box('Sommier motorisé roulant',(0,6.356,z),(.69,.175,.42),gray,.034)
    for x in (-.26,.26):tube('Galet sur rail',(x,6.31,z-.113),(x,6.31,z+.113),.070,metallic,10)
for x in (-.37,.37):
    box('Âme de poutre de pont',(x,6.64,0),(.16,.42,12.69),yellow,.019)
    for y in (6.425,6.852):box('Semelle de poutre',(x,y,0),(.294,.058,12.70),yellow,.009)
    for z in (-5.85,-3.96,-2.07,-.18,1.71,3.60,5.49):box('Raidisseur vertical',(x,6.64,z),(.26,.39,.066),oxide)
for z in (-5.88,5.88):box('Entretoise de pont',(0,6.811,z),(.71,.095,.358),chassis,.009)
box('Chariot de levage fermé',(0,6.48,-1.37),(.920,.32,.78),chassis,.041)
tube('Tambour du treuil',(-.34,6.24,-1.36),(.34,6.24,-1.36),.128,metallic,12)
for x in (-.14,.14):
    tube('Câble d’acier vertical',(x,6.255,-1.36),(x,4.325,-1.36),.016,black,8)
box('Moufle de levage', (0,4.261,-1.36),(.46,.228,.27),yellow,.026)
for x in (-.15,-.05,.05,.15):box('Strie du bloc de levage',(x,4.251,-1.497),(.040,.133,.018),black)
for a,b in zip([(0,4.14,-1.36),(0,3.98,-1.36),(0,3.902,-1.28),(0,3.941,-1.20)],[(0,3.98,-1.36),(0,3.902,-1.28),(0,3.941,-1.20),(0,4.016,-1.20)]):
    tube('Crochet relevé en position de repos',a,b,.037,metallic,8)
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
    path=Path(work)/'m02-quai-stock.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<68000 and tris<5100,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m02-quai-stock.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
