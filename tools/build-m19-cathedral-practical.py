"""Generate one overhead duct-mounted luminaire. Blender coordinates are game Y-up."""
import json
from pathlib import Path
import bpy

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
parts={k:[] for k in ("thresholdSteel","dark","lens")}
def rail(key,p,d,b):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    ob=bpy.context.object
    ob.dimensions=d
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=ob.modifiers.new("Sheet fold","BEVEL")
    mod.width=b
    mod.segments=1
    parts[key].append(ob)

rail("thresholdSteel",(0,.215,0),(2.66,.35,.72),.052)
rail("dark",(0,.026,0),(2.48,.142,.64),.034)
for s in (-1,1):
    rail("thresholdSteel",(0,-.045,s*.263),(2.61,.14,.12),.026)
    rail("thresholdSteel",(s*1.17,.109,0),(.27,.29,.80),.032)
    rail("dark",(s*1.0,.388,0),(.31,.18,.38),.034)
    rail("dark",(s*1.24,.148,0),(.21,.125,.86),.022)
    rail("lens",(s*.565,-.060,0),(1.05,.048,.368),.019)
for j in (-1,0,1):
    rail("dark",(j*.57,-.091,0),(.045,.065,.51),.010)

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
Path("dist/m19bis-cathedral-practical-mesh.js").write_text(
    "// Generated in Blender by tools/build-m19-cathedral-practical.py.\nexport const CATHEDRAL_PRACTICAL_MESH="+json.dumps(out,separators=(",",":"))+";\n")
print("Triangles:",sum(len(t)//3 for _,t in out.values()))
