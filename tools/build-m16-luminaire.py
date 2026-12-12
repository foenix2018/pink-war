"""Blender folded light carrier: export compact reusable geometry."""
import bpy,bmesh,json,sys
from pathlib import Path
s=[(-.54,.06),(-.49,.18),(.49,.18),(.54,.06),(.47,-.075),(.36,.032),(-.36,.032),(-.47,-.075)]
v=[(x,y,z) for x in (-.6,.6) for z,y in s]
n=len(s);f=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
m=bpy.data.meshes.new("PINK / luminaire à retour plié");m.from_pydata(v,[],f)
o=bpy.data.objects.new(m.name,m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
b=bmesh.new();b.from_mesh(m);bmesh.ops.recalc_face_normals(b,faces=list(b.faces));b.to_mesh(m);b.free()
bevel=o.modifiers.new("Retours usinés","BEVEL");bevel.width=.018;bevel.segments=2
bpy.ops.object.modifier_apply(modifier=bevel.name)
b=bmesh.new();b.from_mesh(o.data);bmesh.ops.triangulate(b,faces=list(b.faces));b.to_mesh(o.data);b.free()
j={"position":[round(k,5) for v in o.data.vertices for k in v.co],"index":[i for p in o.data.polygons for i in p.vertices]}
Path(sys.argv[sys.argv.index("--")+1]).write_text("// Blender: tools/build-m16-luminaire.py\nexport const CARRIER="+json.dumps(j,separators=(",",":"))+";\n")
