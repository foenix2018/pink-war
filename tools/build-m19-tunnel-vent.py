"""Generate the low-poly extraction fan in Y-up game space. Run via Blender."""
import json
import math
from pathlib import Path
import bpy

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
parts = {k: [] for k in ("steel", "dark", "iron", "rotor")}

def plate(key, x, y, z, size, bevel=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x,y,z))
    ob=bpy.context.object
    ob.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=ob.modifiers.new("Folded lip", "BEVEL")
    b.width=bevel
    b.segments=1
    parts[key].append(ob)

def cylinder(key,x,r,depth):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=depth,
        location=(x,0,0),rotation=(0,math.pi/2,0))
    parts[key].append(bpy.context.object)

def sleeve(key,profile,n=36):
    verts=[(x,r*math.cos(2*math.pi*j/n),r*math.sin(2*math.pi*j/n))
           for x,r in profile for j in range(n)]
    faces=[]
    for i in range(len(profile)):
        a,b=i*n,((i+1)%len(profile))*n
        for j in range(n):
            k=(j+1)%n
            faces.append((a+j,b+j,b+k,a+k))
    mesh=bpy.data.meshes.new(key);mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new(key,mesh);bpy.context.collection.objects.link(ob)
    parts[key].append(ob)

# +X faces the passage. The scroll remains open, with the motor behind the blades.
cylinder("dark",-.27,.772,.095)
sleeve("dark",[(-.26,.775),(.18,.775),(.18,.838),(-.26,.838)])
sleeve("steel",[(.14,.783),(.27,.783),(.31,.836),(.27,.912),(.16,.912),(.13,.852)])
sleeve("iron",[(.281,.870),(.302,.870),(.302,.890),(.281,.890)])
for s in (-1,1):
    for v in (-1,1):
        plate("dark",-.115,s*.78,v*.72,(.46,.24,.21))
        plate("iron",.127,s*.78,v*.72,(.067,.096,.095),.012)
cylinder("rotor",.119,.229,.14)
cylinder("rotor",.205,.139,.058)
# Swept, pitched blades: a closed shell, with twist increasing toward the hub.
for j in range(7):
    phase=j*2*math.pi/7
    profile=[(.16,-.19,.139),(.34,-.24,.167),(.65,-.18,.120),(.75,.02,.081),
             (.712,.33,.045),(.44,.44,.037),(.18,.28,.058)]
    verts=[(x+t,r*math.cos(phase+a),r*math.sin(phase+a)) for t in (0,-.047) for r,a,x in profile]
    n=len(profile)
    mesh=bpy.data.meshes.new("Swept blade")
    mesh.from_pydata(verts,[],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+
        [(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
    mesh.update()
    ob=bpy.data.objects.new("Swept blade",mesh);bpy.context.collection.objects.link(ob)
    parts["rotor"].append(ob)

out={}
deps=bpy.context.evaluated_depsgraph_get()
for kind,objects in parts.items():
    vertices,indices=[],[]
    for obj in objects:
        evaluated=obj.evaluated_get(deps)
        mesh=evaluated.to_mesh()
        mesh.calc_loop_triangles()
        base=len(vertices)//3
        for v in mesh.vertices:
            vertices.extend(round(a,5) for a in (obj.matrix_world @ v.co))
        for tri in mesh.loop_triangles:
            indices.extend(base+a for a in tri.vertices)
        evaluated.to_mesh_clear()
    out[kind]=[vertices,indices]
Path("dist/m19bis-tunnel-vent-mesh.js").write_text(
    "// Generated in Blender by tools/build-m19-tunnel-vent.py.\nexport const TUNNEL_VENT_MESH="+json.dumps(out,separators=(",",":"))+";\n")
print("Triangles:",sum(len(x[1])//3 for x in out.values()))
