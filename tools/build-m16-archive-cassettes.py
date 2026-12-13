"""Blender: folded steel/wood display post and archival drawer pull, low triangles."""
import bpy,bmesh,json,sys
from pathlib import Path
def extruded(name,coords,a,b,bevel):
 n=len(coords);v=[(x,y,z) for z in (a,b) for x,y in coords]
 f=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 m=bpy.data.meshes.new(name);m.from_pydata(v,[],f)
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free()
 mod=o.modifiers.new("Bords de tôle","BEVEL");mod.width=bevel;mod.segments=2
 bpy.ops.object.modifier_apply(modifier=mod.name)
 bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(o.data);bm.free()
 return {"position":[round(k,5) for v in o.data.vertices for k in v.co],"index":[i for p in o.data.polygons for i in p.vertices]}
pull=extruded("Poignée de boîte à dossiers",[(0,0),(.38,0),(.38,.083),(.297,.083),(.276,.05),(.104,.05),(.083,.083),(0,.083)],0,.049,.008)
lamp=extruded("Réflecteur du couloir",[(-.88,-.124),(-.98,.04),(-.86,.19),(.86,.19),(.98,.04),(.88,-.124),(.77,-.124),(.76,.002),(-.76,.002),(-.77,-.124)],-.195,.195,.026)
Path(sys.argv[sys.argv.index("--")+1]).write_text("// Blender : tools/build-m16-archive-cassettes.py\nexport const ARCH_MODELS="+json.dumps({"pull":pull,"lamp":lamp},separators=(",",":"))+";\n")
