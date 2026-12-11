"""Generate the emplaced cosmetic drive for the ORDRE material conveyor.
Run with: blender -b --factory-startup --python build-m19-conveyor-drive.py -- drive.glb
"""
import sys
import bpy
from mathutils import Vector
from collections import defaultdict

out=sys.argv[sys.argv.index('--')+1]
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
parts=defaultdict(list)

def material(name,color,rough):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=.49
    return m

case=material('Ventilated drive housing',(.16,.27,.25),.56)
machined=material('Painted and machined steel',(.32,.33,.31),.44)
def keep(m):
    o=bpy.context.object
    o.data.materials.append(m)
    parts[m.name].append(o)
def box(p,d,r,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    o=bpy.context.object
    o.dimensions=d
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('Edges','BEVEL');b.width=r;b.segments=1
    bpy.ops.object.modifier_apply(modifier=b.name);keep(m)
def pin(a,b,r,n,m):
    d=Vector(b)-Vector(a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d.length,location=(Vector(a)+Vector(b))*.5)
    bpy.context.object.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    keep(m)
box((0,0,.065),(.94,.56,.14),.036,machined)
pin((-.34,0,.34),(.24,0,.34),.250,16,case)
for i in range(6):
    x=-.302+i*.088
    pin((x,0,.34),(x+.025,0,.34),.270,12,machined)
pin((.24,0,.34),(.326,0,.34),.22,16,case)
pin((.326,0,.34),(.365,0,.34),.148,12,machined)
box((-.436,0,.348),(.36,.43,.45),.061,case)
pin((-.59,0,.35),(-.67,0,.35),.115,10,machined)
box((-.21,0,.593),(.27,.30,.15),.036,case)
for x in [-.25,.25]:
    for y in [-.19,.19]:
        pin((x,y,.11),(x,y,.17),.041,6,machined)
for i,objects in enumerate(parts.values()):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    bpy.context.object.name=f'ConveyorDrivePart{i}'
    bpy.context.scene.cursor.location=(0,0,0)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB')
