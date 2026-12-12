"""Generate articulated, game-Y-up welding manipulator parts at the existing joint origins."""
import json
from pathlib import Path
import bpy
from mathutils import Vector

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
parts={group:{k:[] for k in ("safetyPaint","dark","serviceSteel","copper")} for group in ("base","arm","fore")}
def add(group,key):
    ob=bpy.context.object
    parts[group][key].append(ob)
    return ob

def box(group,key,p,d,b=.024):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p)
    ob=add(group,key)
    ob.dimensions=d
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=ob.modifiers.new("Machined edges","BEVEL")
    mod.width=b
    mod.segments=1

def shaft(group,key,a,b,r1,r2=None,facets=12):
    a,b=Vector(a),Vector(b)
    bpy.ops.mesh.primitive_cone_add(vertices=facets,radius1=r1,radius2=r2 or r1,depth=(b-a).length,location=(a+b)/2)
    add(group,key).rotation_euler=(b-a).to_track_quat("Z","Y").to_euler()

def casting(part,rings):
    verts=[]
    for y,hx,hz,zc in rings:
        for x,z in [(-.66,-1),(.66,-1),(1,-.66),(1,.66),(.66,1),(-.66,1),(-1,.66),(-1,-.66)]:
            verts.append((x*hx,y,z*hz+zc))
    n=8
    faces=[tuple(range(n)),tuple(range(len(verts)-1,len(verts)-n-1,-1))]
    for i in range(len(rings)-1):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n
            faces.append((a,a+n,b+n,b))
    mesh=bpy.data.meshes.new("Tapered cast arm")
    mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new(part,mesh);bpy.context.collection.objects.link(ob)
    parts[part]["safetyPaint"].append(ob)

# Anchored flange, swivel and split yoke.
box("base","dark",(0,.11,0),(1.54,.34,1.43),.055)
shaft("base","serviceSteel",(0,.20,0),(0,.48,0),.66,.47)
for x in (-.58,.58):
    for z in (-.49,.49):
        shaft("base","serviceSteel",(x,.22,z),(x,.31,z),.075,facets=6)
for s in (-1,1):
    box("base","safetyPaint",(s*.365,.43,0),(.245,.73,.60),.061)

# Link body, bearing caps, and a piston pinned into the matching ends.
casting("arm",[(-.10,.28,.24,0),(.47,.35,.30,.03),(1.56,.267,.30,.02),(2.03,.22,.21,.03),(2.47,.273,.23,0)])
casting("fore",[(-.13,.25,.23,0),(.27,.302,.233,.015),(1.15,.215,.21,.025),(1.74,.148,.137,.04),(1.85,.157,.148,.08)])
for part in ("arm","fore"):
    shaft(part,"dark",(-.41,0,0),(.41,0,0),.36,.35)
    for s in (-1,1):
        shaft(part,"safetyPaint",(s*.35,0,0),(s*.46,0,0),.316,.282)
        shaft(part,"serviceSteel",(s*.46,0,0),(s*.50,0,0),.157,.13)
    for j in range(3):
        box(part,"dark",(0,.55+j*.16,.305 if part=="arm" else .25),(.22,.067,.035),.009)

shaft("arm","dark",(.22,.49,.33),(.22,1.37,.337),.083)
shaft("arm","serviceSteel",(.22,1.36,.337),(.17,2.14,.28),.046)
shaft("fore","dark",(.16,.27,.25),(.14,1.03,.257),.069)
shaft("fore","serviceSteel",(.14,1.02,.257),(.11,1.54,.191),.039)
for part,pts in (("arm",[(-.33,.10,-.27),(-.44,.50,-.31),(-.40,1.06,-.34),(-.26,1.65,-.34),(-.21,2.18,-.21)]),
                 ("fore",[(-.29,.10,-.22),(-.36,.47,-.28),(-.31,.91,-.28),(-.24,1.49,-.19),(-.15,1.82,.02)])):
    for a,b in zip(pts,pts[1:]):
        shaft(part,"dark",a,b,.040,facets=8)
    for p in (pts[1],pts[3]):
        box(part,"serviceSteel",p,(.091,.055,.091),.012)

# Insulated welding head, tapered copper nozzle and paired supply leads.
box("fore","dark",(0,1.872,.113),(.29,.215,.265),.038)
shaft("fore","serviceSteel",(0,1.93,.16),(0,2.04,.20),.094,.071)
shaft("fore","copper",(0,2.025,.20),(0,2.18,.22),.073,.028)
for s in (-1,1):
    shaft("fore","dark",(s*.13,1.73,.11),(s*.091,1.91,.191),.031,facets=8)

out={}
deps=bpy.context.evaluated_depsgraph_get()
for part,kinds in parts.items():
    out[part]={}
    for key,objects in kinds.items():
        if not objects: continue
        vs,ts=[],[]
        for ob in objects:
            evaluated=ob.evaluated_get(deps)
            mesh=evaluated.to_mesh()
            mesh.calc_loop_triangles()
            base=len(vs)//3
            for v in mesh.vertices:
                vs.extend(round(a,5) for a in (ob.matrix_world@v.co))
            for tri in mesh.loop_triangles:
                ts.extend(base+a for a in tri.vertices)
            evaluated.to_mesh_clear()
        out[part][key]=[vs,ts]
Path("dist/m19bis-factory-welder-mesh.js").write_text(
    "// Generated in Blender by tools/build-m19-factory-welder.py.\nexport const FACTORY_WELDER_MESH="+json.dumps(out,separators=(",",":"))+";\n")
print("Triangles:",sum(len(t)//3 for p in out.values() for _,t in p.values()))
