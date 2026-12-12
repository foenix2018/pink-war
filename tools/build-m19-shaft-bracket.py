"""Generate one radial skylight truss in Y-up game space."""
import json
from pathlib import Path
import bpy
from mathutils import Vector

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
parts={k:[] for k in ("satin","dark","iron")}

def member(key,a,b,w,d):
    a,b=Vector(a),Vector(b)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(a+b)/2)
    ob=bpy.context.object
    ob.dimensions=(w,d,(a-b).length)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    ob.rotation_euler=(b-a).to_track_quat("Z","Y").to_euler()
    mod=ob.modifiers.new("Folded lip", "BEVEL")
    mod.width=min(w,d)*.15
    mod.segments=1
    parts[key].append(ob)

member("satin",(5.85,.63,0),(16.87,.14,0),.32,.30)
member("dark",(5.85,.44,0),(16.87,-1.30,0),.26,.24)
for i in range(5):
    x=6.01+i*2.18
    upper=.622-.044*(x-5.85)
    lower=.415-.155*(x-5.85)
    member("iron",(x,lower,0),(x,upper,0),.118,.115)
    member("satin",(x,upper,0),(x+2.10,lower-.33,0),.102,.106)
member("iron",(16.67,-1.87,0),(16.67,.51,0),.38,.22)
for y in (-1.68,-1.04,-.35,.24):
    member("dark",(16.53,y,0),(16.37,y,0),.144,.13)

out={}
deps=bpy.context.evaluated_depsgraph_get()
for kind,objects in parts.items():
    vertices,indices=[],[]
    for ob in objects:
        evaluated=ob.evaluated_get(deps)
        mesh=evaluated.to_mesh()
        mesh.calc_loop_triangles()
        base=len(vertices)//3
        for v in mesh.vertices:
            vertices.extend(round(a,5) for a in (ob.matrix_world@v.co))
        for tri in mesh.loop_triangles:
            indices.extend(base+a for a in tri.vertices)
        evaluated.to_mesh_clear()
    out[kind]=[vertices,indices]
Path("dist/m19bis-shaft-bracket-mesh.js").write_text(
    "// Generated in Blender by tools/build-m19-shaft-bracket.py.\nexport const SHAFT_BRACKET_MESH="+json.dumps(out,separators=(",",":"))+";\n")
print("Triangles:",sum(len(t)//3 for _,t in out.values()))
