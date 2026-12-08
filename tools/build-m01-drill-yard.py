"""Caserne 07: training tower and exterior reservoir, saved as editable Blender assemblies."""
import bpy
import gzip
import math
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Tower':[], 'Tank':[]}
part='Tower'
def v(p): return (p[0],-p[2],p[1])
def mat(n,metal,rough):
    a=bpy.data.materials.new(n);a.use_nodes=True
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
    pigment=a.node_tree.nodes.new('ShaderNodeVertexColor');pigment.layer_name='Pigment'
    a.node_tree.links.new(pigment.outputs['Color'],bs.inputs['Base Color'])
    return a
enamel=mat('Émail cuit',.36,.52);metal=mat('Métal nu',.74,.44);cloth=mat('Béton coffré',.0,.87)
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

cement=(cloth,(.53,.54,.52)); pier=(cloth,(.473,.498,.487));wet=(cloth,(.34,.38,.37))
smoke=(cloth,(.078,.092,.096)); threshold=(cloth,(.43,.44,.409))
olive=(enamel,(.26,.298,.224)); oliveShade=(enamel,(.132,.172,.12));warning=(enamel,(.57,.352,.062))
tankRed=(enamel,(.44,.073,.053))

def extrusion(name,profile,x0,x1,m):
    points=[(x,y,z) for x in (x0,x1) for (z,y) in profile];n=len(profile)
    # Profile is counter-clockwise in the z/y plane; positive X is the front.
    faces=[tuple(range(n)),tuple(reversed(range(n,n*2)))]
    faces.extend((i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n))
    return mesh(name,points,faces,m)

box('Noyau en béton',(-.34,6,0),(2.5,12,3.14),cement,.031)
box('Soubassement épais',(0,.158,0),(3.18,.316,3.18),wet)
box('Pilastre côté cour',(1.18,6,-1.272),(.79,11.38,.60),pier,.024)
box('Pilastre côté clôture',(1.18,6,1.272),(.79,11.38,.60),cement,.023)
for k in range(4):
    floor=k*2.85
    lo,hi=floor+.77,floor+2.28
    z=.63 if k in (0,3) else .52
    # Solid masonry returned around the three dimensions of the faceted opening.
    extrusion('Trumeau / côté gauche',[(-.975,lo),(-z,lo),(-z,hi-.22),(-z+.19,hi),(-.975,hi)],.90,1.54,pier if k%2 else cement)
    extrusion('Trumeau / côté droit',[(z,lo),(.975,lo),(.975,hi),(z-.19,hi),(z,hi-.22)],.90,1.54,cement)
    box('Linteau préfabriqué',(1.205,hi+.173,0),(.71,.346,1.96),threshold)
    box('Allège / béton humide',(1.25,lo-.311,0),(.69,.622,1.96),wet if k==0 else pier)
    box('Arrière de baie sombre',(.917,(lo+hi)/2,0),(.024,hi-lo+.04,1.36),smoke)
    box('Appui extérieur',(1.349,lo+.021,0),(.485,.093,z*2+.13),threshold)
    for dz in (-z+.055, z-.055):
        box('Jambage de protection',(1.52,lo+.58,dz),(.07,1.14,.043),steel)
    if k==0:
        # Closed service gate: checker and frame only, not a second fake entrance.
        for dz in (-.43,-.217,0,.217,.43):
            box('Barreau porte basse',(1.47,lo+.63,dz),(.045,1.2,.032),dark)
        box('Traversée gate',(1.470,lo+.84,0),(.045,.054,1.22),steel)
    else:
        for dz in (-z+.09,0,z-.09):
            box('Montant de garde-corps',(1.502,lo+.38,dz),(.050,.70,.043),dark)
        box('Main courante',(1.502,lo+.72,0),(.052,.043,2*z),steel)
    box('Bandeau filant / larmier',(1.504,floor+2.75,0),(.164,.113,3.12),pier)
box('Couronnement',(.175,11.24,0),(2.843,.17,3.19),threshold)
box('Bloc de support du numéro',(1.56,11.53,0),(.07,.68,.68),wet)
# Zinc downpipe terminates above splash return; metalwork is inside footprint.
tube('Descente zinc',(1.553,.31,1.37),(1.553,11.08,1.37),.038,steel,7)
for y in (1.11,4.14,7.17,10.22):
    box('Bride murale de descente',(1.516,y,1.37),(.136,.032,.108),dark)
for x in (-1.42,1.36):
    for z in (-1.40,0,1.40):
        box('Potelet de toiture',(x,11.66,z),(.062,.66,.062),gray)
    for y in (11.64,11.975):
        box('Longeron toiture',(x,y,0),(.055,.041,2.85),steel)
for z in (-1.40,1.40):
    for y in (11.64,11.975):
        box('Longeron toiture croisé',(-.032,y,z),(2.81,.041,.055),steel)

part='Tank'
def turning(name,profile,n,finish):
    points=[(.79*r*math.cos(2*math.pi*i/n),1.15+.79*r*math.sin(2*math.pi*i/n),z) for z,r in profile for i in range(n)]
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profile)-1) for i in range(n)]
    faces.extend([tuple(reversed(range(n))),tuple(range((len(profile)-1)*n,len(profile)*n))])
    return mesh(name,points,faces,finish,True)
turning('Virole et fonds bombés',[(-1.66,.25),(-1.58,.66),(-1.46,.92),(-1.31,1),(1.31,1),(1.46,.92),(1.58,.66),(1.66,.25)],12,olive)
for z in (-.85,.85):
    turning('Collier / bande de maintien',[(z-.045,1.023),(z+.045,1.023)],12,oliveShade)
    box('Massif béton de cuve',(0,.075,z),(1.70,.147,.45),wet)
    for dx in (-.44,.44):
        box('Berceau mécano soudé',(dx,.272,z),(.20,.29,.198),oliveShade)
        box('Platine de pied',(dx,.164,z),(.245,.035,.28),steel)
# Fillet support along the original world label; the game's legible sign is unchanged.
box('Support incurvé de la plaque',(.752,1.15,-.13),(.092,.405,.87),oliveShade)
tube('Piquage contrôle',(0,1.929,-.64),(0,2.102,-.64),.076,steel,9)
tube('Bouchon accès filtre',(0,2.086,-.64),(0,2.151,-.64),.106,gray,10)
tube('Évent vertical',(.291,1.879,.685),(.291,2.073,.685),.027,steel,7)
tube('Chapeau d’évent',(.291,2.06,.685),(.291,2.112,.685),.055,oliveShade,9)
tube('Tube retour et purge',(.38,.47,.97),(.80,.47,.97),.039,steel,7)
tube('Raccord de purge',(.69,.47,.97),(.69,.637,.97),.046,gray,7)
tube('Axe de vanne',(.69,.637,.97),(.84,.637,.97),.021,tankRed,7)
for k in range(8):
    a=math.tau*k/8;b=math.tau*(k+1)/8
    tube('Couronne volant',(.845,.637+.082*math.sin(a),.97+.082*math.cos(a)),(.845,.637+.082*math.sin(b),.97+.082*math.cos(b)),.012,tankRed,5)
for dz in (-1,1):
    tube('Rayon volant',(.845,.637,.97),(.845,.637,.97+dz*.078),.010,tankRed,5)
box('Pièce de protection de la vanne',(.615,.244,.97),(.36,.055,.59),warning)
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
            p=ob.data.vertices[ob.data.loops[i].vertex_index].co;uv.data[i].uv=(p[a]/2.25,p[b]/2.25)
    for layer in list(ob.data.uv_layers):
        if layer.name!='Surface métrique':ob.data.uv_layers.remove(layer)
    ob.data.calc_loop_triangles();tris+=len(ob.data.loop_triangles)
with tempfile.TemporaryDirectory() as work:
    path=Path(work)/'drill-yard.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<62000 and tris<2800,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/drill-yard.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
