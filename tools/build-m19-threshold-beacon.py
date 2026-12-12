"""Generate one recessed bridge fixture. +Z points toward the deck."""
import json
from pathlib import Path
import bpy

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
parts={k:[] for k in ("brushed","black","beaconLens","beaconHot")}
def plate(key,p,d,b=.024,rx=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    ob=bpy.context.object
    ob.dimensions=d
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    ob.rotation_euler.x=rx
    mod=ob.modifiers.new("Folded sheet","BEVEL")
    mod.width=b
    mod.segments=1
    parts[key].append(ob)

plate("black",(0,0,-.042),(1.00,.31,.23),.045)
plate("brushed",(0,.147,.044),(.98,.10,.245),.029,-.27)
plate("black",(0,-.132,.033),(.92,.094,.19),.021)
plate("beaconLens",(0,-.001,.088),(.79,.156,.055),.030,-.11)
plate("beaconHot",(0,-.021,.114),(.64,.042,.026),.008)
for s in (-1,1):
    plate("brushed",(s*.447,.010,.079),(.105,.23,.17),.014)
    plate("black",(s*.327,-.006,.128),(.031,.136,.047),.006)
    plate("brushed",(s*.40,-.188,-.029),(.12,.12,.17),.018)
out={}
deps=bpy.context.evaluated_depsgraph_get()
for key,objects in parts.items():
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
    out[key]=[vertices,indices]
Path("dist/m19bis-threshold-beacon-mesh.js").write_text(
    "// Generated in Blender by tools/build-m19-threshold-beacon.py.\nexport const THRESHOLD_BEACON_MESH="+json.dumps(out,separators=(",",":"))+";\n")
print("Triangles:",sum(len(t)//3 for _,t in out.values()))
