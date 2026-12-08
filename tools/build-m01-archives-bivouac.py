"""Editable Blender curator’s furniture and field stove for the Archives Vegetales."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Desk':[],'Shelves':[],'Stove':[]}
part='Desk'
def v(p): return (p[0],-p[2],p[1])
def mat(n,metal,rough):
    a=bpy.data.materials.new(n);a.use_nodes=True
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
    pigment=a.node_tree.nodes.new('ShaderNodeVertexColor');pigment.layer_name='Pigment'
    a.node_tree.links.new(pigment.outputs['Color'],bs.inputs['Base Color'])
    return a
enamel=mat('Émail cuit',.36,.52);metal=mat('Métal nu',.74,.44);cloth=mat('Noyer et pierre',.0,.72)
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

wood=(cloth,(.29,.146,.069)); edge=(cloth,(.38,.223,.118)); darkWood=(cloth,(.125,.066,.037))
paint=(enamel,(.084,.177,.16)); soot=(enamel,(.045,.055,.051))
iron=(metal,(.18,.189,.172));brass=(metal,(.49,.298,.092));char=(cloth,(.022,.025,.023))
label=(cloth,(.66,.57,.40));brown=(cloth,(.24,.104,.057))
def slab(n,outline,y0,y1,finish):
    c=len(outline)
    p=[(x,y,z) for y in (y0,y1) for x,z in outline]
    f=[tuple(range(c)),tuple(reversed(range(c,c*2)))]
    f.extend((i,i+c,(i+1)%c+c,(i+1)%c) for i in range(c))
    return mesh(n,p,f,finish)
def outline(x,z,c):
    return [(-x+c,-z),(x-c,-z),(x,-z+c),(x,z-c),(x-c,z),(-x+c,z),(-x,z-c),(-x,-z+c)]
slab('Sous-face du plateau',outline(1.58,.587,.12),.724,.755,darkWood)
slab('Chant huilé',outline(1.599,.599,.12),.755,.784,edge)
slab('Dessus en noyer',outline(1.594,.594,.12),.784,.8,wood)
for x in (-1.25,1.25):
    for z in (-.40,.40):
        tube('Montant incliné',(x,.044,z),(x*.91,.739,z*.76),.045,iron,4,r2=.052)
        box('Pied chaussé',(x,.025,z),(.14,.05,.13),char)
    box('Traverse latérale',(x,.222,0),(.049,.068,.8),paint)
box('Contreventement arrière',(0,.229,-.393),(2.47,.078,.054),paint)
box('Panneau d’intimité',(0,.574,-.355),(2.34,.274,.056),darkWood)
for i in range(2):
    x=1.00
    y=.40+i*.171
    box('Tiroir suspendu',(x,y,-.021),(.72,.158,.83),darkWood)
    box('Face en noyer',(x,y,.408),(.70,.151,.034),wood,.011)
    box('Poignée portée',(x,y+.023,.447),(.235,.024,.021),brass)
    for dx in (-.091,.091):
        box('Patte de montage',(x+dx,y+.023,.428),(.037,.024,.037),brass)

part='Shelves'
# Five framed bays, box files and grouped volumes. The back is recessed,
# leaving real spines, shelf shadows and several deliberately empty pockets.
for x in (-4.95,-2.98,-.994,.994,2.98,4.95):
    box('Montant acier',(x,1.19,.281),(.071,2.38,.105),paint)
    box('Montant frontal',(x,1.19,-.281),(.071,2.38,.094),paint)
    box('Sabot',(x,.037,0),(.09,.074,.652),iron)
box('Fond continu en bois',(0,1.18,.31),(9.90,2.22,.047),darkWood)
for bay,x in enumerate((-3.97,-1.99,0,1.99,3.97)):
    for row,y in enumerate((.11,.56,1.01,1.46,1.91)):
        box('Tablette et chant',(x,y,0),(1.92,.057,.647),wood if row%2 else edge)
        # One recessed document carton or grouped cloth bindings per shelf.
        if (bay+2*row)%7==4:continue
        side=1 if (bay+row)%2==0 else -1
        if (row+bay)%3==0:
            xx=x+side*.39
            box('Carton à rabats',(xx,y+.167,-.037),(.68,.27,.49),brown)
            box('Couvercle débordant',(xx,y+.304,-.038),(.714,.038,.511),edge)
            box('Étiquette carton',(xx,y+.205,-.283),(.235,.056,.005),label)
        else:
            xx=x+side*.29
            for k in range(4):
                p=xx-.34+k*.23
                box('Dos de reliure',(p,y+.155+.009*(k%3),-.041),(.20,.228+.018*(k%3),.36),[paint,wood,brown][(k+bay+row)%3])
            if row%2==0:box('Porte-cotes',(xx-.34,y+.239,-.223),(.132,.027,.008),label)
box('Tablette de couronnement',(0,2.385,0),(9.99,.028,.68),edge)

part='Stove'
for x in (-.162,.162):
    for z in (-.158,.158):
        tube('Pied évasé',(x,.025,z),(x*.84,.145,z*.82),.034,iron,5,r2=.025)
        box('Appui antidérapant',(x,.014,z),(.102,.028,.084),char)
# Folded shell with octagonal ends, rim, flue flange and hinged fire door.
slab('Semelle fonte',outline(.224,.219,.060),.129,.158,iron)
slab('Chambre de combustion',outline(.209,.208,.056),.158,.403,soot)
slab('Plancha fonte',outline(.227,.228,.061),.402,.44,iron)
tube('Embase de buse',(0,.426,-.102),(0,.456,-.102),.083,iron,8)
tube('Buse courte',(0,.448,-.102),(0,.498,-.102),.057,soot,8)
tube('Orifice noirci',(0,.497,-.102),(0,.499,-.102),.043,char,8)
box('Cadre de porte rapporté',(0,.272,.215),(.293,.178,.044),iron)
box('Porte de foyer chanfreinée',(0,.272,.241),(.255,.146,.022),soot,.009)
for y in (.22,.32):tube('Charnière',(-.117,y-.027,.257),(-.117,y+.027,.257),.013,iron,6)
tube('Loquet isolé',(.081,.276,.25),(.081,.276,.288),.013,brass,6)
box('Poignée de loquet',(.053,.277,.286),(.079,.026,.023),char)
box('Tiroir à cendres',(0,.176,.237),(.199,.043,.039),iron)
box('Tirette cendres',(0,.178,.274),(.075,.023,.032),soot)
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
    path=Path(work)/'archives-bivouac.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<33000 and tris<2350,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/archives-bivouac.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
