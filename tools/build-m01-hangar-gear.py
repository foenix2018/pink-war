"""Rebuild the two in-game equipment racks in Blender, with editable originals.
blender -b -t 2 -P tools/build-m01-hangar-gear.py -- /tmp/Caserne-07-Hangar.blend
Each rack is consolidated into three PBR slots. Colours are geometry attributes.
Game coordinates: x runs from wall to aisle, y is up, z follows the shelf.
"""
import bpy
import gzip
import math
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups={'ARI':[], 'Hoses':[]}
part='ARI'
def v(p): return (p[0],-p[2],p[1])
def mat(n,metal,rough):
    a=bpy.data.materials.new(n);a.use_nodes=True
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
    pigment=a.node_tree.nodes.new('ShaderNodeVertexColor');pigment.layer_name='Pigment'
    a.node_tree.links.new(pigment.outputs['Color'],bs.inputs['Base Color'])
    return a
enamel=mat('Émail cuit',.36,.52);metal=mat('Métal nu',.74,.44);cloth=mat('Tissé et caoutchouc',.04,.80)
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
def lathe(n,x,y,z,profile,m,side='y',count=8,caps=True):
    points=[]
    for h,r in profile:
        for i in range(count):
            a=2*math.pi*i/count
            points.append((x+r*math.cos(a),y+h,z+r*math.sin(a)) if side=='y' else
                          (x+h,y+r*math.cos(a),z-r*math.sin(a)))
    faces=[(j*count+i,(j+1)*count+i,(j+1)*count+(i+1)%count,j*count+(i+1)%count)
           for j in range(len(profile)-1) for i in range(count)]
    if caps:
        faces+=[tuple(range(count)),tuple(range(len(points)-1,len(points)-count-1,-1))]
    return mesh(n,points,faces,m,True)

def frame(half,h,shelf):
    # Not a closed box: folded lips, open back, braced uprights and footplates.
    for x in (-.365,.29):
        for z in (-half+.075,half-.075):
            box('Montant carré sous charge',(x,h*.5,z),(.054,h-.044,.057),petrol,.005)
            box('Platine au sol',(x,.014,z),(.103,.027,.108),steel,.005)
    for y in (.16,shelf):
        box('Plateau en acier plié',(-.045,y,0),(.68,.048,2*half-.17),steel,.007)
        box('Rebord frontal en tôle',(.274,y+.030,0),(.050,.081,2*half-.19),petrol,.006)
        box('Rail de retenue arrière',(-.33,y+.14,0),(.043,.047,2*half-.19),petrol)
    box('Traverse nominative',(.247,h-.095,0),(.094,.134,2*half-.15),petrol,.009)
    box('Porte-étiquette',(.301,h-.073,0),(.014,.047,.38),tape,.003)
    for side in (-1,1):
        a,b=(-.354,.22,side*(half-.13)),(-.354,h-.26,0)
        tube('Contreventement arrière',a,b,.019,steel,4)

def shoulder(x,y,z,sgn):
    pts=[];c=[(.045,.598,.045),(.18,.518,.104),(.23,.403,.126),(.21,.272,.146),(.12,.22,.123)]
    for xx,yy,zz in c:
        for side in (-1,1):
            p=(x+xx,y+yy,z+sgn*zz+side*.024);pts.append(p)
    pts+= [(p[0]-.014,p[1],p[2]) for p in pts]
    faces=[]
    for i in range(0,8,2):
        faces.extend([(i,i+2,i+3,i+1),(10+i,11+i,13+i,12+i),(i,10+i,12+i,i+2),(i+1,i+3,13+i,11+i)])
    faces.extend([(0,1,11,10),(8,18,19,9)])
    mesh('Bretelle textile rembourrée',pts,faces,strap)
    box('Boucle de réglage',(x+.244,y+.405,z+sgn*.126),(.016,.040,.048),gray,.004)
    box('Retour haute visibilité',(x+.215,y+.281,z+sgn*.146),(.009,.051,.041),tape)
frame(2.2,1.98,1.065)
for row,base in enumerate((.192,1.098)):
    for i in range(6):
        z=-1.73+i*.69
        lathe('Bouteille composite à fonds bombés',-.13,base,z,[(.012,.052),(.044,.088),(.091,.109),(.46,.109),(.516,.092),(.55,.059),(.559,.028)],yellow if i%3 else gold)
        lathe('Sabot antivibration',-.13,base,z,[(0,.073),(.015,.102),(.074,.109)],rubber,count=8)
        lathe('Collier de retenue',-.13,base+.30,z,[(0,.112),(.036,.112)],rubber,count=7)
        tube('Robinet et raccord',(-.13,base+.55,z),(-.13,base+.63,z),.029,brass,7)
        tube('Molette de commande',(-.13,base+.626,z),(-.13,base+.654,z),.045,rubber,8)
        box('Dosseret moulé',(-.018,base+.333,z),(.052,.51,.239),rubber,.010)
        for side in (-1,1):shoulder(-.017,base,z,side)
        points=[(-.10,base+.618,z+.018),(.025,base+.593,z+.111),(.136,base+.464,z+.175),(.19,base+.301,z+.167)]
        for a,b in zip(points,points[1:]):tube('Flexible noir',a,b,.012,rubber,5)
        tube('Manomètre encastré',(.175,base+.30,z+.167),(.226,base+.30,z+.167),.043,steel,8)
        tube('Cadran mat',(.223,base+.30,z+.167),(.230,base+.30,z+.167),.032,ivory,8)
        box('Aiguille du cadran',(.232,base+.307,z+.171),(.005,.031,.009),red)
        box('Bande réfléchissante bouteille',(-.017,base+.469,z),(.011,.047,.071),tape,.003)

part='Hoses'
frame(2.,1.77,.911)
for row,cy in enumerate((.434,1.187)):
    for i in range(4):
        z=-1.43+i*.95
        # A continuous wound ribbon; the eight-sided rolled pack is not
        # five concentric toruses. Close-packed fronts carry a woven lip.
        points=[];steps=44;turns=4.4
        for k in range(steps+1):
            u=k/steps;a=u*math.tau*turns;r=.027+.209*u
            for x,offset in ((.008,0),(.146,0),(.151,.025),(.004,.025)):
                points.append((x,cy+math.cos(a)*(r+offset),z+math.sin(a)*(r+offset)))
        faces=[(4*k+i,4*(k+1)+i,4*(k+1)+(i+1)%4,4*k+(i+1)%4) for k in range(steps) for i in (1,2)]
        mesh('Enroulement continu de tuyau tissé à plat',points,[f[::-1] for f in faces],ivory if (i+row)%3 else sand)
        tube('Moyeu du rouleau',(.009,cy,z),(.135,cy,z),.047,rubber,8)
        # Actual folding restraint and coupling neck, attached to coil end.
        box('Sangle de calage',(.163,cy,z-.121),(.018,.472,.046),petrol,.004)
        box('Boucle de calage',(.179,cy+.07,z-.121),(.019,.053,.064),gray,.004)
        h=cy-.14;w=z+.175
        tube('Raccord de tuyau',(-.052,h,w),(.198,h,w),.057,gray,10)
        tube('Bague et joint',(.174,h,w),(.224,h,w),.052,rubber,10)
        for side in (-1,1):
            box('Oreille symétrique de raccord',(.187,h+side*.056,w),(.067,.030,.048),gray,.006)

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
    path=Path(work)/'hangar-gear.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<125000 and tris<9500,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/hangar-gear.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
