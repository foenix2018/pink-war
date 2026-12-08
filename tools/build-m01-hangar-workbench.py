"""Caserne 07: an editable Blender bench and a compact GLB for the game."""
import bpy
import gzip
import math
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Workbench':[]}
part='Workbench'
def v(p): return (p[0],-p[2],p[1])
def mat(n,metal,rough):
    a=bpy.data.materials.new(n);a.use_nodes=True
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
    pigment=a.node_tree.nodes.new('ShaderNodeVertexColor');pigment.layer_name='Pigment'
    a.node_tree.links.new(pigment.outputs['Color'],bs.inputs['Base Color'])
    return a
enamel=mat('Émail cuit',.36,.52);metal=mat('Métal nu',.74,.44);cloth=mat('Hêtre et polymères',.0,.76)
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
wood=(cloth,(.295,.146,.067)); endgrain=(cloth,(.206,.094,.049))
# Heavy folded trestles, with the right-hand knee space fully open.
for x in (-1.84,.22,1.84):
    for zz in (-.38,.36):
        box('Pied, émail bleu à nu aux arêtes',(x,.461,zz),(.075,.895,.074),petrol)
        box('Platine anti-dérapante',(x,.023,zz),(.123,.045,.112),rubber)
    box('Traverse pliée',(x,.255,0),(.055,.058,.723),steel)
box('Contreventement arrière',(0,.342,.352),(3.66,.054,.052),steel)
box('Traverse sous plateau',(0,.867,-.329),(3.74,.065,.060),petrol)
# Slatted wooden top: no overlapping coplanar faces. Lip only at the rear.
for n in range(6):
    zz=-.396+n*.157
    finish=(cloth,tuple(c*(.89+(n%4)*.068) for c in wood[1]))
    box('Lame de hêtre aboutée', (0,.9105,zz),(3.902,.079,.156),finish,.004)
box('Chant marqué à gauche',(-1.972,.9105,0),(.041,.079,.944),endgrain,.009)
box('Chant marqué à droite',(1.972,.9105,0),(.041,.079,.944),endgrain,.009)
# Three individual recessed fronts with pulls and label holder.
box('Caisson de tiroirs',(-1.17,.515,.026),(1.24,.655,.718),dark)
for n in range(3):
    y=.307+n*.202
    box('Tiroir à retour de tôle',(-1.17,y,-.365),(1.16,.172,.074),petrol)
    box('Renfoncement de poignée',(-1.17,y+.022,-.407),(.29,.060,.012),rubber)
    box('Poignée emboutie',(-1.17,y+.042,-.430),(.225,.024,.021),gray)
    for x in (-1.27,-1.07):
        box('Retour de poignée',(x,y+.042,-.418),(.023,.024,.033),gray)
    box('Porte-étiquette',(-.81,y+.031,-.409),(.15,.040,.008),gray)
    box('Fiche d’inventaire',(-.81,y+.031,-.415),(.132,.026,.004),ivory)
# Low tray and mounted repair vise; left side of the upper work area is clear.
box('Tablette basse boulonnée',(1.04,.265,0),(1.45,.055,.735),petrol)
box('Bac de collecte',(1.14,.323,-.078),(.54,.048,.368),rubber)
for zz in (-.258,.102): box('Rebord bac',(1.14,.36,zz),(.54,.073,.025),dark)
for x in (.88,1.40): box('Rebord bac',(x,.36,-.078),(.025,.073,.355),dark)
tube('Embase pivotante de l’étau',(-1.35,.950,-.265),(-1.35,1.011,-.265),.124,gray,10)
box('Corps fixe de l’étau',(-1.35,1.066,-.226),(.177,.133,.182),petrol)
box('Corps coulissant de l’étau',(-1.35,1.050,-.407),(.158,.096,.112),petrol,.014)
for zz in (-.314,-.379):
    box('Mors acier rainuré',(-1.35,1.140,zz),(.188,.026,.031),gray,.004)
tube('Vis d’étau',(-1.35,1.036,-.338),(-1.35,1.036,-.48),.032,steel,9)
tube('Manette d’étau',(-1.438,1.012,-.482),(-1.251,1.061,-.482),.010,gray,7)
# Folded rails keep the original spanners' attachment points and existing sign.
for x in (-1.86,1.86):
    box('Montant du panneau', (x,1.344,.451),(.058,.793,.065),petrol,.005)
for i in range(10):
    y=1.080+i*.064
    box('Rail de tôle repliée',(0,y,.477),(3.64,.048,.030),petrol)
    if i in (0,4,8): box('Repli du rail',(0,y-.017,.450),(3.646,.014,.025),steel)
for x in (-1.71,1.75):
    box('Tête carrée de fixation',(x,1.606,.442),(.020,.020,.013),gray)
# Bracket behind the unchanged in-game sign.
box('Support du panneau d’entretien',(-1.24,1.804,.458),(.69,.157,.035),dark,.008)
for x in (-.48,.48):
    box('Bras plié de la réglette',(x,1.974,.446),(.032,.026,.097),steel)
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
    path=Path(work)/'hangar-workbench.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<20000 and tris<1332,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/hangar-workbench.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
