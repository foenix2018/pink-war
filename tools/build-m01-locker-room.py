"""Blender source for the two locker banks and the dressing bench.
blender -b -t 2 -P tools/build-m01-locker-room.py -- /tmp/Caserne-07-Vestiaires.blend
"""
import bpy
import gzip
import math
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups = {name: [] for name in ('Frame','Door','Bench')}
part='Frame'
def v(p): return (p[0],-p[2],p[1])
def mat(n,c,m,r):
    a=bpy.data.materials.new(n);a.use_nodes=True;a.diffuse_color=(*c,1)
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*c,1)
    bs.inputs['Metallic'].default_value=m
    bs.inputs['Roughness'].default_value=r
    return a
enamel=mat('Cuve · émail bleu pétrole',(.080,.218,.221),.36,.53)
ivory=mat('Tableau · ivoire mat',(.38,.411,.351),.21,.66)
steel=mat('Métal nu · acier galvanisé',(.37,.40,.42),.72,.47)
grey=mat('Métal nu · acier bruni',(.069,.089,.092),.57,.58)
rubber=mat('EPDM · joints gainés',(.018,.026,.027),.05,.82)
red=mat('Repère rouge · Basse tension',(.43,.076,.054),.08,.56)
brass=mat('Laiton · raccords',(.45,.28,.086),.65,.45)
amber=mat('Jauge · ambrée',(.50,.291,.060),.10,.44)
pilot=mat('Voyant puissance',(.50,.292,.067),.13,.46)

def keep(o,n,m,b=0.):
    o.name=n;o.data.materials.append(m);groups[part].append(o)
    if b:
        bevel=o.modifiers.new('Pli de tôle','BEVEL')
        bevel.width=b;bevel.segments=1;bevel.harden_normals=True
        o.modifiers.new('Normales pondérées','WEIGHTED_NORMAL')
    return o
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
def mesh(n,points,faces,m):
    geo=bpy.data.meshes.new(n);geo.from_pydata([v(p) for p in points],[],faces);geo.update()
    o=bpy.data.objects.new(n,geo);bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    return keep(o,n,m)
def section(n,profile,front,back,m):
    # Extrude cross-section in (depth, height) along local x.
    np=len(profile)
    return mesh(n,[(x,y,z) for x in (front,back) for z,y in profile],
       [list(range(np-1,-1,-1)),list(range(np,2*np))]+
       [[i,(i+1)%np,np+(i+1)%np,np+i] for i in range(np)],m)



blue=mat('Émail · bleu pétrole AEGIS',(.052,.165,.183),.29,.50)
slate=mat('Émail · ardoise',(.119,.160,.165),.30,.55)
tan=mat('Émail · gris clair',(.32,.346,.32),.24,.57)
timber=mat('Hêtre · assise satinée',(.32,.151,.062),.025,.61)
label=mat('Aluminium · porte-étiquette',(.54,.55,.49),.59,.48)
card=mat('Étiquette carton usée',(.57,.48,.30),.0,.76)
hook=mat('Métal nu · acier bleui',(.13,.21,.23),.63,.47)

# The runtime instances one door into the two banks and leaves the Veille bay empty.
part='Frame'
box('Socle plié anti-choc',(0,.047,.021),(8.365,.094,.849),grey,.010)
box('Dessus sanglé',(0,2.0675,.022),(8.38,.065,.943),slate,.012)
box('Fond d’armoire',(0,1.065,.461),(8.34,1.93,.035),grey,.010)
for x in (-4.174,-1.5,1.5,4.174):
    box('Montant continu',(x,1.071,.018),(.048,1.96,.882),hook,.006)
part='Door'
x=0
colour=blue
box('Porte à retour plié',(x,1.039,-.448),(.535,1.821,.059),colour,.014)
box('Bord tombé de fermeture',(x+.252,1.04,-.48),(.026,1.714,.025),hook,.005)
box('Joint au seuil',(x,.132,-.46),(.504,.020,.038),rubber)
box('Évidement de ventilation',(x,1.68,-.479),(.345,.193,.018),grey,.009)
for y in (1.614,1.655,1.696,1.737):
    o=box('Lame à recouvrement',(x,y,-.492),(.297,.023,.014),colour,.002)
    o.rotation_euler.x=.26
for y in (.378,1.555):
    tube('Charnière piano',(x-.256,y-.047,-.477),(x-.256,y+.047,-.477),.019,hook,6)
box('Cache poignée',(x+.146,1.013,-.491),(.075,.231,.016),grey,.006)
for y in (.941,1.083):
    tube('Pied poignée',(x+.146,y,-.493),(x+.146,y,-.53),.011,hook,6)
tube('Poignée tirage',(x+.146,.941,-.528),(x+.146,1.083,-.528),.013,steel,8)
box('Porte-étiquette',(x,1.872,-.482),(.165,.060,.013),label,.004)
box('Carton sous glissières',(x,1.872,-.490),(.137,.044,.008),card)
for j in range(2):
    box('Trait nominatif',(x-.027,1.86+.018*j,-.495),(.058+.021*j,.005,.004),grey)
part='Bench'
for z in (-.208,-.069,.069,.208):
    box('Lame chanfreinée en hêtre',(0,.414,z),(4.71,.072,.126),timber,.015)
for x in (-1.69,0,1.69):
    for side in (-1,1):
        z=side*.205
        tube('Pied incliné',(x,.039,z),(x,.371,z*.77),.036,hook,6)
        box('Patin sous pied',(x,.018,z),(.124,.035,.121),rubber,.012)
    tube('Traverse du châssis',(x,.329,-.208),(x,.329,.208),.029,hook,7)
    box('Platine sous l’assise',(x,.367,0),(.13,.039,.452),grey,.007)
for z in (-.156,0,.156):
    box('Tablette basse à claire-voie',(0,.126,z),(3.48,.036,.094),grey,.008)
for x in (-1.17,.92):
    for z in (-.111,.109):
        box('Butée antidérapante',(x,.151,z),(.55,.018,.042),rubber,.005)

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
    uv=ob.data.uv_layers.new(name='Surface métrique')
    for polygon in ob.data.polygons:
        nx,ny,nz=map(abs,polygon.normal)
        a,b=(0,2) if ny>=max(nx,nz) else (1,2) if nx>=nz else (0,1)
        for i in polygon.loop_indices:
            p=ob.data.vertices[ob.data.loops[i].vertex_index].co
            uv.data[i].uv=(p[a]/1.8,p[b]/1.8)
    for layer in list(ob.data.uv_layers):
        if layer.name!='Surface métrique':ob.data.uv_layers.remove(layer)
    ob.data.calc_loop_triangles();tris+=len(ob.data.loop_triangles)
with tempfile.TemporaryDirectory() as work:
    path=Path(work)/'locker-room.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<42000 and tris<2100,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/locker-room.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
