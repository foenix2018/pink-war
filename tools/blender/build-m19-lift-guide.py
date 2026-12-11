"""Export the compact fictional Ascension guide shoe (Blender 4.x)."""
import sys
from collections import defaultdict
from pathlib import Path
import bpy
from mathutils import Vector

out = Path(sys.argv[sys.argv.index("--")+1])
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
groups = defaultdict(list)

def material(name, color, metal, rough):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color,1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    return m

alloy=material("Shoe / satin alloy",(.21,.26,.29),.58,.38)
housing=material("Shoe / worn painted iron",(.125,.16,.17),.46,.59)

def finish(m):
    o=bpy.context.object
    o.data.materials.append(m)
    groups[m.name].append(o)
    return o

def cube(pos, size, bevel, mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    o=bpy.context.object
    o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new("Machined edges","BEVEL")
    b.width=bevel
    b.segments=1
    bpy.ops.object.modifier_apply(modifier=b.name)
    finish(mat)

def pin(a,b,r,n,mat):
    d=Vector(b)-Vector(a)
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d.length,location=(Vector(a)+Vector(b))/2)
    o=bpy.context.object
    o.rotation_euler=d.to_track_quat("Z","Y").to_euler()
    finish(mat)

cube((0,-.19,0),(.85,.39,.34),.055,housing)
cube((0,-.32,0),(.92,.14,.51),.041,alloy)
for side in (-1,1):
    x=side*.25
    cube((x,.015,0),(.22,.37,.55),.048,housing)
    pin((x,-.055,-.22),(x,-.055,.23),.155,14,alloy)
    pin((x,-.055,.22),(x,-.055,.275),.077,8,housing)
    for z in (-.151,.151):
        pin((side*.33,-.398,z),(side*.33,-.453,z),.043,6,housing)
for i,(mat,objects) in enumerate(groups.items()):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.join()
    bpy.context.object.name=f"LiftGuidePart{i}"
    bpy.context.scene.cursor.location=(0,0,0)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format="GLB")
