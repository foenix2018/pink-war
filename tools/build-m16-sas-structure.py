"""Blender CSG-free, manifold portal and recessed steel frame in gate-local metres."""
import bpy, bmesh, json, sys
from pathlib import Path

def extrude(name, contour, back, front, bevel, segments):
    n=len(contour)
    v=[(x,y,z) for z in (back,front) for x,y in contour]
    f=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f)
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
    b=bmesh.new();b.from_mesh(m);bmesh.ops.recalc_face_normals(b,faces=list(b.faces));b.to_mesh(m);b.free()
    bpy.context.view_layer.objects.active=o
    mod=o.modifiers.new("Arêtes cassées","BEVEL")
    mod.width=bevel;mod.segments=segments;mod.limit_method="ANGLE";mod.angle_limit=.29
    bpy.ops.object.modifier_apply(modifier=mod.name)
    b=bmesh.new();b.from_mesh(o.data);bmesh.ops.triangulate(b,faces=list(b.faces));b.to_mesh(o.data);b.free()
    return {"position":[round(k,5) for v in o.data.vertices for k in v.co],
            "index":[i for p in o.data.polygons for i in p.vertices]}

def throat(left,right,bend,knee,crown,cap,base=0):
    return [(-left,base),(-left,cap),(left,cap),(left,base),(right,base),
            (right,bend),(knee,crown),(-knee,crown),(-right,bend),(-right,base)]

# The original physical aperture and motor stay behind the throat. No scale trick.
concrete=extrude("Béton coffré, monobloc et retours", throat(4.62,3.10,2.88,2.57,3.60,6.17),.54,3.17,.071,2)
liner=extrude("Huisserie, chanfreins et platines", throat(3.25,3.046,2.92,2.54,3.47,3.73,.038),.69,2.59,.033,2)
# Pressed visor: width/head, taper across the drip, stands on two lug plates.
visor=extrude("Capot plié du luminaire", [(-.49,-.14),(.49,-.14),(.62,.11),(.56,.25),(-.56,.25),(-.62,.11)],0,.237,.020,2)
data={"concrete":concrete,"liner":liner,"visor":visor}
Path(sys.argv[sys.argv.index("--")+1]).write_text("// Blender: tools/build-m16-sas-structure.py\nexport const SAS_STRUCTURE="+json.dumps(data,separators=(",",":"))+";\n")
