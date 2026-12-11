"""Rebuild the two original HELIX furniture models; no third-party meshes."""
import bpy, gzip, math, sys, tempfile
from pathlib import Path
from mathutils import Vector

output = Path(sys.argv[sys.argv.index('--')+1]); output.mkdir(parents=True,exist_ok=True)
palette = {
 'feet':((.038,.052,.059),.25,.78), 'slate':((.19,.25,.27),.37,.53),
 'inox':((.43,.48,.51),.7,.39), 'light':((.57,.61,.57),.22,.72),
 'ceramic':((.74,.72,.64),.10,.66), 'dark':((.022,.052,.063),.30,.58),
 'amber':((.52,.23,.076),.16,.41), 'teal':((.06,.36,.33),.17,.50),
 'resin':((.227,.38,.48),.17,.44), 'glass':((.24,.46,.54),.05,.26),
}

def xyz(p):return (p[0],-p[2],p[1])
def mat(k):
    if k in bpy.data.materials:return bpy.data.materials[k]
    color,metal,r=palette[k]
    m=bpy.data.materials.new(k);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=r
    if k=='glass':
        p.inputs['Alpha'].default_value=.21
        m.surface_render_method='DITHERED'
    if k=='teal':
        p.inputs['Emission Color'].default_value=(.10,.41,.35,1)
        p.inputs['Emission Strength'].default_value=.25
    return m

def assign(k,o):o.data.materials.append(mat(k));return o
def box(k,p,d,bevel=.014):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(p))
    o=bpy.context.object;o.scale=(d[0],d[2],d[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        m=o.modifiers.new('arrondi de fabrication','BEVEL');m.width=min(bevel,min(d)*.33);m.segments=1
        bpy.ops.object.modifier_apply(modifier=m.name)
    return assign(k,o)
def rod(k,a,b,r,n=10):
    v=Vector(xyz(b))-Vector(xyz(a))
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=v.length,location=Vector(xyz(a))+v/2)
    o=bpy.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    return assign(k,o)
def handles(x,z,y):
    for dx in [-.09,.09]:box('inox',(x+dx,y,z-.015),(.026,.026,.057),.006)
    box('inox',(x,y,z),(.21,.024,.038),.008)
def chassis(top):
    for sign in [-1,1]:
        x=sign*.436
        box('feet',(x,.057,0),(.20,.114,.91),.02)
        box('slate',(x,.465,0),(.212,.79,.87),.024)
        for i in range(3):
            y=.26+i*.21
            box('light',(x,y,.447),(.189,.18,.04))
            handles(x,.48,y+.036)
    box(top,(0,.92,0),(1.15,.106,1.04),.028)
def analysis_station():
    chassis('slate')
    box('feet',(0,1.03,-.078),(.92,.12,.63),.025)
    for x in [-.344,.344]:
        for z in [-.288,.15]:rod('inox',(x,1.08,z),(x,1.114,z),.055)
    box('inox',(0,1.13,-.112),(.815,.047,.55),.016)
    box('slate',(-.142,1.402,-.283),(.43,.438,.25),.046)
    for j in range(7):box('dark',(-.142,1.432+j*.022,-.147),(.266,.010,.018),0)
    box('light',(-.134,1.51,-.08),(.30,.231,.34),.043)
    rod('feet',(-.135,1.272,.064),(-.135,1.407,.064),.078,12)
    rod('inox',(-.135,1.241,.064),(-.135,1.286,.064),.052,12)
    box('dark',(-.135,1.161,.073),(.207,.024,.174),.009)
    box('resin',(-.133,1.179,.073),(.101,.014,.078),.008)
    box('feet',(.319,1.011,-.232),(.301,.077,.235),.021)
    box('slate',(.319,1.129,-.252),(.09,.246,.082),.016)
    box('feet',(.319,1.329,-.246),(.332,.237,.091),.03)
    box('dark',(.319,1.331,-.197),(.278,.187,.013),.004)
    for i,w in enumerate([.21,.17,.13,.19]):box('teal',(.217+w/2,1.386-i*.030,-.189),(w,.009,.006),0)
    for i in range(3):box('teal',(.232+i*.065,1.005,.373),(.024,.017,.024),.005)
    for a,b in [((.366,1.049,-.34),(.394,1.028,-.42)),((.394,1.028,-.42),(.23,1.013,-.471)),((.23,1.013,-.471),(-.142,1.132,-.458))]:
        rod('feet',a,b,.015,8)
def preparation_station():
    chassis('ceramic')
    box('slate',(-.15,1.04,-.212),(.73,.137,.46),.023)
    for x in [-.495,.19]:
        for z in [-.417,-.011]:box('inox',(x,1.361,z),(.05,.579,.05),.012)
    box('ceramic',(-.15,1.666,-.212),(.744,.102,.473),.024)
    box('teal',(-.15,1.61,-.028),(.622,.025,.06),.007)
    box('glass',(-.15,1.380,-.013),(.648,.418,.016),.002)
    box('light',(-.15,1.362,-.417),(.672,.545,.048),.016)
    for i in range(4):
        x=-.396+i*.161
        box('amber',(x,1.071,.225),(.129,.066,.247),.013)
        for sign in [-1,1]:box('amber',(x+sign*.057,1.124,.225),(.015,.05,.235),.005)
        box('ceramic',(x,1.115,.218),(.083,.017,.131),.004)
    box('inox',(.385,1.01,-.105),(.30,.063,.35),.021)
    for x in [.253,.518]:box('inox',(x,1.062,-.105),(.029,.06,.35),.008)
    for z in [-.265,.058]:box('inox',(.385,1.062,z),(.287,.06,.028),.008)
    rod('inox',(.504,1.06,-.272),(.504,1.312,-.272),.024)
    rod('inox',(.504,1.312,-.272),(.46,1.346,-.191),.02)
    rod('inox',(.46,1.346,-.191),(.405,1.346,-.146),.019)
    rod('inox',(.405,1.346,-.146),(.405,1.308,-.146),.019)
def build(id,fn):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    fn()
    groups={}
    for o in bpy.context.scene.objects:groups.setdefault(o.data.materials[0].name,[]).append(o)
    for k,items in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in items:o.select_set(True)
        bpy.context.view_layer.objects.active=items[0];bpy.ops.object.join()
        bpy.context.object.name=id+'_'+k
    with tempfile.TemporaryDirectory() as d:
        path=Path(d)/(id+'.glb')
        bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
        (output/(id+'.glb.gz')).write_bytes(gzip.compress(path.read_bytes(),compresslevel=9,mtime=0))

build('analysis-station',analysis_station)
build('preparation-station',preparation_station)
