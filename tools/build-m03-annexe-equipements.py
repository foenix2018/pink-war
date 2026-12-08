"""Wall-backed fixtures for the Chapter 3 medical annex."""
import bpy
import gzip
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'Records':[],'Oxygen':[],'Wash':[]}
part='Records'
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

gray=(enamel,(.248,.323,.334)); teal=(enamel,(.105,.298,.290))
steel=(metal,(.44,.50,.49)); ivory=(enamel,(.59,.608,.495)); rubber=(cloth,(.041,.055,.061))
wood=(cloth,(.39,.264,.141)); clothWhite=(cloth,(.665,.645,.53))
# The local backs sit on the wall; objects face positive local Z.
part='Records'
for x in (-1.19,1.19):
    for z in (-.26,.26): box('Pied réglable',[x,.077,z],[.092,.15,.083],rubber)
box('Contreventement plein',[0,.80,-.323],[2.65,1.47,.07],ivory)
for x in (-1.29,-.44,.44,1.29): box('Montant en tôle pliée',[x,.80,0],[.062,1.47,.71],teal)
for h in (.155,.58,1.01,1.52): box('Tablette avec retour en acier',[0,h,0],[2.60,.053,.71],gray,.014)
for h in (.61,1.04):
    for j in range(10):
        x=-1.195+j*.262
        if j in (3,6):continue
        color=(teal,ivory,gray,wood)[(j+(h>1))%4]
        box('Classeur d’archives',[x,h+.14,.035],[.168,.28,.395],color,.012)
        box('Porte-étiquette',[x,h+.20,.237],[.091,.055,.012],clothWhite)
        box('Œillet noir du classeur',[x,h+.052,.237],[.032,.035,.012],rubber)
for x in (-.865,0,.865):
    box('Tiroir bas',[x,.362,.31],[.784,.34,.075],teal,.021)
    for dx in (-.12,.12):box('Appui de poignée',[x+dx,.384,.365],[.035,.037,.05],steel)
    tube('Poignée tirant',[x-.12,.384,.381],[x+.12,.384,.381],.015,steel,7)
box('Journal ficelé sur la tablette',[.74,1.578,.02],[.50,.075,.36],wood,.010)
box('Lien textile du journal',[.75,1.621,.02],[.033,.013,.37],clothWhite)

part='Oxygen'
for x in (-.92,.92):
    for z in (-.30,.30):box('Pied ancré',[x,.056,z],[.121,.11,.13],rubber)
box('Socle de retenue des bouteilles',[0,.144,0],[2.11,.079,.76],gray,.016)
for x in (-.99,.99):box('Flanc en équerre',[x,.80,-.245],[.10,1.46,.17],teal)
for h in (.30,1.16,1.48):box('Rail de retenue',[0,h,-.318],[2.12,.075,.083],steel,.009)
for i,x in enumerate((-.71,-.24,.24,.71)):
    tone=ivory if i%2 else teal
    tube('Réservoir à fond bombé',[x,.194,.033],[x,.25,.033],.132,tone,12,.181)
    tube('Corps de la bouteille',[x,.247,.033],[x,1.04,.033],.181,tone,12)
    tube('Ogive de la bouteille',[x,1.04,.033],[x,1.178,.033],.181,tone,12,.057)
    tube('Manchon de robinet',[x,1.164,.033],[x,1.256,.033],.044,steel,10)
    tube('Volant de fermeture',[x,1.25,.033],[x,1.285,.033],.068,red,9)
    tube('Manomètre orienté vers le lit',[x,1.187,.09],[x,1.187,.138],.059,steel,10)
    tube('Verre du manomètre',[x,1.187,.138],[x,1.187,.145],.048,clothWhite,10)
    tube('Sangle anti-basculement',[x,.721,.022],[x,.78,.022],.185,gray,12)
    box('Fiche d’inspection',[x,.907,.215],[.115,.144,.012],clothWhite)
box('Compartiment à masques',[.43,1.43,-.17],[.53,.28,.31],teal,.024)
box('Porte vitrée du compartiment',[.43,1.44,.012],[.42,.19,.018],gray,.009)

part='Wash'
box('Dosseret inox',[0,1.10,-.305],[2.18,.74,.07],steel,.017)
for x in (-.99,.99):
    box('Montant du meuble',[x,.46,0],[.072,.79,.69],teal)
    tube('Pied sur la dalle',[x,.002,.29],[x,.24,.29],.034,rubber,8)
box('Fond du meuble',[0,.49,-.29],[2.01,.70,.09],gray)
for x in (-.50,.50):
    box('Panneau d’accès plomberie',[x,.48,.305],[.942,.66,.061],teal,.020)
    tube('Poignée de service',[x-.13,.67,.36],[x+.13,.67,.36],.016,steel,8)
# Recessed basin follows a pressed shape with a floor, sloping sides and rounded drain.
box('Fond de cuve inox',[-.45,.906,.02],[.76,.045,.36],steel,.021)
for x in (-.94,.04):box('Rebord latéral',[x,1.034,.02],[.24,.214,.69],steel,.030)
for z in (-.258,.295):box('Rebord longitudinal',[-.45,1.034,z],[.78,.214,.19],steel,.028)
box('Égouttoir embouti',[.60,1.043,.02],[.91,.179,.69],steel,.035)
for x in (.24,.37,.50,.63,.76,.89):box('Nervure drainante',[x,1.139,.034],[.023,.014,.44],gray,.006)
tube('Bonde visible',[-.46,.928,.018],[-.46,.942,.018],.052,rubber,12)
for aa,bb in [((-.48,1.13,-.245),(-.48,1.46,-.245)),((-.48,1.45,-.245),(-.48,1.45,.095)),((-.48,1.45,.095),(-.48,1.38,.095))]:tube('Col de cygne inox',aa,bb,.032,steel,10)
box('Distributeur de savon mural',[.39,1.465,-.24],[.24,.33,.13],ivory,.019)
box('Bec du distributeur',[.39,1.329,-.148],[.088,.04,.066],gray)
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
    path=Path(work)/'m03-annexe-equipements.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<60000 and tris<4200,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m03-annexe-equipements.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
