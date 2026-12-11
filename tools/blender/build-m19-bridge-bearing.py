"""Small articulated bearing asset for the fictional bridge at the end of N19."""
from collections import defaultdict
import sys
import bpy
out=sys.argv[sys.argv.index("--")+1]
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
parts=defaultdict(list)
def material(name,color,met,rough):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=met
    p.inputs['Roughness'].default_value=rough
    return m
metal=material("Bearing / steel",(.27,.34,.36),.65,.43)
dark=material("Bearing / black elastomer",(.045,.054,.058),.045,.81)
def take(m):
    o=bpy.context.object
    o.data.materials.append(m)
    parts[m.name].append(o)
def box(p,d,b,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    o=bpy.context.object
    o.dimensions=d
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    j=o.modifiers.new('Edges','BEVEL');j.width=b;j.segments=1
    bpy.ops.object.modifier_apply(modifier=j.name)
    take(m)
box((0,0,.085),(1.32,1.18,.17),.047,metal)
for i in range(4):
    box((0,0,.20+i*.113),(1.04,.94,.10),.027, dark if i%2==0 else metal)
box((0,0,.644),(1.33,1.15,.18),.049,metal)
for x in [-.48,.48]:
    for y in [-.42,.42]:
        for z in [.185,.742]:
            bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.073,depth=.072,location=(x,y,z))
            take(metal)
for i,objs in enumerate(parts.values()):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.join()
    bpy.context.object.name=f'BridgeBearingPart{i}'
    bpy.context.scene.cursor.location=(0,0,0)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB')
