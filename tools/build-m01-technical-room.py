"""Model the compact Caserne 07 day tank and its neighboring electrical cabinets.
blender -b -t 2 -P tools/build-m01-technical-room.py -- /tmp/Caserne-07-Local-technique.blend
"""
import bpy
import gzip
import math
import sys
import tempfile
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
groups = {name: [] for name in ('Tank','Switchboard')}
part='Tank'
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

box('Bac de rétention · fond',(0,.036,0),(1.36,.072,1.94),grey,.024)
for side in (-1,1):
    box('Bac · côté plié',(side*.656,.133,0),(.049,.167,1.94),grey,.010)
    box('Bac · retour de chant',(0,.133,side*.948),(1.27,.167,.044),grey,.009)
for z in (-.43,.43):
    # Profiled cradle with drain gap below the tank.
    section('Selle soudée',[(z-.15,.095),(z+.15,.095),(z+.122,.445),(z+.04,.515),(z-.048,.515),(z-.116,.435)],-.474,.474,grey)
    box('Platine de selle',(0,.105,z),(1.10,.054,.39),steel,.009)
    for x in (-.47,.47):
        tube('Boulon au pied',(x,.13,z-.13),(x,.153,z-.13),.019,grey,6)
rings=[(-.861,.16),(-.831,.64),(-.766,.92),(-.69,1),(.69,1),(.766,.92),(.831,.64),(.861,.16)]
N=16; verts=[(math.cos(i*math.tau/N)*.51*r,.775+math.sin(i*math.tau/N)*.51*r,z) for z,r in rings for i in range(N)]
faces=[tuple(range(N-1,-1,-1)),tuple(range(len(verts)-N,len(verts)))]
faces.extend((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(rings)-1) for i in range(N))
tank=mesh('Cuve horizontale · fonds bombés',verts,faces,enamel)
for f in tank.data.polygons: f.use_smooth=len(f.vertices)==4
for z in (-.465,.465):
    rs=[(z-.034,.515),(z+.034,.515),(z+.034,.532),(z-.034,.532)]
    vs=[(r*math.cos(i*math.tau/N),.775+r*math.sin(i*math.tau/N),u) for u,r in rs for i in range(N)]
    fs=[(j*N+i,j*N+(i+1)%N,((j+1)%4)*N+(i+1)%N,((j+1)%4)*N+i) for j in range(4) for i in range(N)]
    mesh('Feuillard boulonné de retenue',vs,fs,steel)
    box('Bride de serrage',(.527,.72,z),(.080,.094,.108),grey,.010)
    tube('Axe de bride',(.54,.65,z),(.54,.79,z),.016,steel,6)
tube('Tubulure de remplissage',(-.18,1.231,-.34),(-.18,1.422,-.34),.062,steel,12)
tube('Bouchon cannelé',(-.18,1.40,-.34),(-.18,1.479,-.34),.085,grey,12)
tube('Daguerre · évent haut',(.08,1.24,.39),(.08,1.43,.39),.035,steel)
tube('Chapeau d’évent',(.08,1.422,.39),(.08,1.49,.39),.056,grey,10)
for y in (.63,1.02):
    tube('Port de jauge',(.466,y,.25),(.59,y,.25),.044,brass,8)
    tube('Écrou de jauge',(.553,y,.25),(.59,y,.25),.055,grey,6)
box('Cage de jauge',(.578,.823,.25),(.079,.335,.106),grey,.012)
box('Verre ambré de jauge',(.619,.825,.25),(.012,.29,.034),amber,.002)
for y in (.714,.78,.85,.92):box('Repère de jauge',(.627,y,.272),(.006,.009,.034),steel)
tube('Vidange latérale',(0,.464,.767),(0,.464,.92),.041,brass,10)
tube('Bouchon de vidange',(0,.464,.9),(0,.464,.951),.063,grey,6)

part='Switchboard'
box('Armoire · banc bas',(-.041,.083,0),(.79,.166,2.1),grey,.017)
for z in (-.547,.547):
    box('Caisson de distribution',(-.037,1.115,z),(.874,1.868,1.045),grey,.022)
    box('Partie fixe relevée',(.409,1.111,z),(.062,1.848,1.019),rubber,.01)
    box('Vantail de tableau embouti',(.444,1.11,z),(.067,1.786,.971),ivory,.027)
    box('Moulure descendante',(.48,1.045,z+.26),(.024,1.11,.07),steel,.006)
    for y in (.45,1.18,1.82):
        tube('Axes de charnière',(.467,y-.081,z-.476),(.467,y+.081,z-.476),.022,steel,8)
    for y in (.85,1.04):
        tube('Patte de poignée',(.477,y,z+.322),(.501,y,z+.322),.015,grey,6)
    tube('Poignée arrondie',(.5,.85,z+.322),(.5,1.04,z+.322),.019,grey,10)
    box('Niche d’instruments',(.482,1.528,z),(.022,.422,.642),grey,.008)
    box('Compteur sous fenêtre',(.495,1.624,z-.144),(.013,.113,.195),rubber,.007)
    for j in (-1,0,1):
        zj=z+.144+j*.078
        tube('Bague de voyant',(.493,1.66,zj),(.508,1.66,zj),.032,steel,8)
        tube('Voyant cerclé',(.508,1.66,zj),(.515,1.66,zj),.022,pilot if j==0 else rubber,8)
        box('Disjoncteur sous capot',(.5,1.453,z+j*.145),(.037,.095,.089),steel,.006)
        box('Ailette de disjoncteur',(.524,1.466,z+j*.145),(.017,.041,.045),red if j==0 else rubber,.003)
    for j in (-1,0,1):
        zz=z+j*.21
        tube('Presse-étoupe hexagonal',(-.20,2.016,zz),(-.20,2.096,zz),.049,steel,6)
        tube('Sortie de gaine',(-.20,2.071,zz),(-.20,2.194,zz),.032,rubber,8)
    box('Grille de décompression',(.481,.535,z),(.019,.234,.59),grey,.006)
    for y in (.46,.505,.55,.595):
        section('Demi-profil d’aération',[(z-.26,y-.014),(z+.26,y-.014),(z+.247,y+.009),(z-.247,y+.009)],.488,.506,steel)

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
    path=Path(work)/'technical-room.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_texcoords=True)
    data=gzip.compress(path.read_bytes(),compresslevel=9,mtime=0)
assert len(data)<52000 and tris<3900,(len(data),tris)
asset=Path(__file__).resolve().parents[1]/'dist/assets/m01-workshop/technical-room.glb.gz'
asset.write_bytes(data)
print(len(data),'bytes;',tris,'triangles in source kit')
