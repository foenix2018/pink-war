"""Rebuild the two chapter 19 shelter interiors, with metre-scale mounts."""
import gzip
from pathlib import Path
import bpy
from mathutils import Vector

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
current = None
mats = {}
def mat(name, rgb, rough=.62, metal=.0, glow=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bs = m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value = (*rgb,1)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    if glow:
        bs.inputs['Emission Color'].default_value = (*rgb,1)
        bs.inputs['Emission Strength'].default_value = glow
    mats[name] = m
for args in [
    ('frame',(.12,.16,.17),.54,.6),('panel',(.24,.31,.31),.68,.22),
    ('rubber',(.044,.045,.040),.91,.02),('cable',(.115,.063,.041),.75,.14),
    ('screen',(.016,.09,.11),.46,.0,.72),('signal',(.24,.73,.77),.44,0,1.05),
    ('paper',(.57,.53,.42),.86,0),('amber',(.73,.40,.12),.51,.1,.79)]:
    mat(*args)

def bpoint(x,h,z): return (x,-z,h)
def assign(obj,kind):
    obj.data.materials.clear()
    obj.data.materials.append(mats[kind])
    current.append(obj)
    return obj

def box(kind,x,h,z,w,height,depth,bevel=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=bpoint(x,h,z))
    obj=bpy.context.object
    obj.dimensions=(w,depth,height)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        mod=obj.modifiers.new('Rim','BEVEL');mod.width=bevel;mod.segments=1
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return assign(obj,kind)

def pipe(kind,a,b,r,verts=7):
    a,b=Vector(bpoint(*a)),Vector(bpoint(*b));delta=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=delta.length,location=(a+b)/2)
    obj=bpy.context.object;obj.rotation_mode='QUATERNION'
    obj.rotation_quaternion=delta.to_track_quat('Z','Y')
    return assign(obj,kind)

def conduit(kind,pts,r=.033):
    for a,b in zip(pts,pts[1:]):pipe(kind,a,b,r)

def west():
    # The seated operator station is on the west wall; the aisle stays clear.
    for x in (-4.55,-2.36):
        for z in (-3.61,-2.78):box('frame',x,.46,z,.085,.91,.082)
    box('panel',-3.45,.95,-3.22,2.52,.11,.99,.025)
    box('frame',-3.45,.60,-3.64,2.48,.21,.08)
    box('rubber',-3.66,1.11,-3.30,.72,.10,.34,.025)
    for k in range(5):box('amber',-3.89+k*.11,1.165,-3.22,.058,.018,.048,.004)
    for x,wide in [(-4.22,.87),(-3.16,1.10)]:
        box('frame',x,1.40,-3.54,wide,.63,.24,.036)
        box('screen',x,1.43,-3.397,wide-.11,.47,.018,.006)
        for k,r in enumerate((.47,.29,.34)):box('signal',x-wide*.33+r/2,1.55-k*.091,-3.383,r,.009,.009,0)
        box('panel',x,1.03,-3.50,.36,.065,.30)
    box('paper',-2.53,1.019,-3.05,.41,.020,.31,.003)
    box('paper',-2.41,1.031,-3.27,.28,.013,.21,.003)
    for side in (-1,1):
        for z in (-2.03,-1.62):box('frame',-3.53+side*.24,.25,z,.046,.50,.045)
    box('rubber',-3.53,.54,-1.83,.56,.11,.52,.034)
    box('rubber',-3.53,.86,-1.56,.54,.42,.12,.028)
    pipe('frame',(-3.77,.52,-1.59),(-3.77,1.03,-1.59),.022)
    pipe('frame',(-3.29,.52,-1.59),(-3.29,1.03,-1.59),.022)
    box('frame',-3.67,2.22,-4.13,2.61,1.06,.17,.028)
    box('paper',-3.67,2.22,-4.032,2.43,.89,.022,0)
    conduit('panel',[(-4.73,2.0,-4),(-4.12,2.14,-4),(-3.64,2.31,-4),(-3.07,2.25,-4),(-2.61,2.47,-4)],.012)
    for x,h in [(-4.73,2.0),(-3.64,2.31),(-2.61,2.47)]:box('cable',x,h,-3.982,.075,.075,.027,0)
    conduit('cable',[(-4.53,1.05,-3.65),(-4.83,1.02,-4.05),(-4.83,2.89,-4.05)],.042)
    conduit('frame',[(-4.91,2.89,-4.05),(-4.91,2.89,-.7)],.043)

def east():
    # Sheltered distribution cabinet and filtration skid, not a second office.
    for x,wide,h in [(2.50,.74,2.02),(3.36,.74,2.02),(4.40,1.04,1.80)]:
        box('frame',x,h/2,-3.29,wide,h,1.02,.04)
        box('panel',x,h/2,-2.77,wide-.07,h-.12,.048)
        for j in range(8):box('rubber',x,.21+j*.078,-2.734,wide-.19,.029,.035,.005)
        box('screen',x,h-.33,-2.729,wide*.58,.22,.043)
        for j in range(3):box('signal',x+(j-1)*.067,h-.33,-2.700,.025,.042,.016)
        box('frame',x+.19,h*.48,-2.70,.037,.24,.06)
        conduit('cable',[(x,h,-3.12),(x,h+.29,-3.12),(x,2.62,-3.55),(x,2.91,-3.65)])
    box('frame',4.49,.12,-.78,1.52,.17,1.54)
    box('panel',4.51,.53,-.78,1.27,.74,1.29,.082)
    pipe('frame',(3.97,.59,-.76),(3.88,.59,-.76),.35,12)
    pipe('rubber',(3.87,.59,-.76),(3.83,.59,-.76),.29,12)
    for j in range(7):
        h=.39+j*.063
        box('panel',3.80,h,-.76,.045,.026,.49-abs(j-3)*.035,.004)
    conduit('frame',[(4.51,.88,-1.14),(4.51,2.35,-1.14),(4.84,2.74,-1.14),(4.84,2.74,-3.65)],.141)
    for h in (1.07,1.91):pipe('panel',(4.51,h,-1.14),(4.51,h+.085,-1.14),.179,10)
    conduit('cable',[(4.01,.22,-1.2),(4.04,.22,-1.85),(4.15,.22,-2.22),(4.15,.83,-2.78)],.042)
    box('frame',2.93,2.93,-3.62,3.54,.077,.29)
    for i in range(12):box('panel',1.31+i*.286,2.94,-3.63,.036,.047,.38,.003)
    for x in (1.48,4.59):box('frame',x,3.14,-3.62,.057,.43,.057)
    box('amber',4.50,1.025,-.53,.18,.027,.29,.01)

for name,builder in [('Communications',west),('Distribution',east)]:
    current=[]
    builder()
    root=bpy.data.objects.new(name,None);scene.collection.objects.link(root)
    buckets={m:[o for o in current if o.data.materials[0]==m] for m in mats.values()}
    for m,members in buckets.items():
        if not members:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in members:o.select_set(True)
        bpy.context.view_layer.objects.active=members[0]
        bpy.ops.object.join()
        obj=bpy.context.object;obj.name=name+'_'+m.name;obj.parent=root
        bpy.ops.object.origin_set(type='ORIGIN_CURSOR',center='MEDIAN')

out=Path(__file__).resolve().parents[2]/'dist'/'assets'/'m19bis'/'front-shelters.glb'
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_yup=True,export_materials='EXPORT')
Path(str(out)+'.gz').write_bytes(gzip.compress(out.read_bytes(),compresslevel=9,mtime=0))
out.unlink()
