"""Blender 4.3: blender -b -t 1 --python tools/build-m19-front-fixture.py."""
import bpy
import json
from pathlib import Path

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
parts = {k: [] for k in ("iron", "dark", "rust", "lampWarm", "lampCore")}

def profile(k, pos, size, bevel=0.012, angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.rotation_euler.z = angle
    mod = obj.modifiers.new("Coque moulée", "BEVEL")
    mod.width = bevel
    mod.segments = 2 if bevel > 0.02 else 1
    parts[k].append(obj)

# Local xyz is deliberately the game's convention: +Y up, +Z out from the wall.
profile("iron", (0,0,.03), (1.66,.25,.16),.037)
profile("dark", (0,0,.129), (1.46,.232,.085),.036)
profile("iron", (0,.122,.235), (1.55,.105,.36),.033)
profile("lampWarm", (0,-.013,.185), (1.27,.12,.038),.021)
profile("lampCore", (0,-.011,.209), (1.14,.043,.012),.005)
for side in [-1,1]:
    profile("iron", (side*.762,-.011,.179), (.154,.255,.24),.029)
    profile("rust", (side*.638,-.014,.226), (.055,.15,.035),.009)
    profile("dark", (side*.808,.013,.210), (.061,.082,.026),.009)
    profile("iron", (side*.748,-.096,.269), (.045,.045,.03),.008)
for i in [-2,-1,0,1,2]:
    profile("dark", (i*.192,-.016,.226), (.032,.137,.025),.006, -0.15)

meshsets = {}
deps = bpy.context.evaluated_depsgraph_get()
for kind, objects in parts.items():
    vertices, triangles = [], []
    for obj in objects:
        evaluated = obj.evaluated_get(deps)
        mesh = evaluated.to_mesh()
        mesh.calc_loop_triangles()
        base = len(vertices)//3
        for v in mesh.vertices:
            vertices.extend(round(x, 5) for x in (obj.matrix_world @ v.co))
        for tri in mesh.loop_triangles:
            triangles.extend(base + x for x in tri.vertices)
        evaluated.to_mesh_clear()
    meshsets[kind] = [vertices, triangles]

out = Path("dist/m19bis-front-fixture-mesh.js")
out.write_text("// Blender export. Regenerate with tools/build-m19-front-fixture.py.\nexport const FRONT_FIXTURE_MESH="+json.dumps(meshsets,separators=(",",":"))+";\n")
print("Triangles:", sum(len(x[1]) for x in meshsets.values())//3)
