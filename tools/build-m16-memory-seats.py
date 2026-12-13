"""Generate optimised hard and soft components for the two memory consoles."""
import bpy,bmesh,json,sys
from pathlib import Path
out={}
def serialize(o,name):
    bpy.context.view_layer.objects.active=o
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(o.data);bm.free()
    out[name]={'p':[round(k,5) for v in o.data.vertices for k in v.co],'i':[i for f in o.data.polygons for i in f.vertices]}
    bpy.data.objects.remove(o,do_unlink=True)
def section(name,outline,length,bevel):
    n=len(outline);v=[(x,y,z) for z in (-length/2,length/2) for x,y in outline]
    f=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    m=bpy.data.meshes.new(name);m.from_pydata(v,[],f)
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    mod=o.modifiers.new('Bords arrondis','BEVEL');mod.width=bevel;mod.segments=3
    bpy.ops.object.modifier_apply(modifier=mod.name);serialize(o,name)
def cuboid(name,w,h,d,r):
    section(name,[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)],d,r)
section('base', [(-.83,0),(.83,0),(.87,.094),(.71,.186),(.49,.26),(.38,.23),(-.38,.23),(-.49,.26),(-.71,.186),(-.87,.094)],1.79,.033)
section('riser',[(-.52,0),(.52,0),(.44,.16),(.30,.39),(.19,.57),(-.19,.57),(-.30,.39),(-.44,.16)],.81,.061)
section('back', [(-.58,-.54),(.58,-.54),(.65,-.26),(.54,.43),(.36,.65),(-.36,.65),(-.54,.43),(-.65,-.26)],.153,.070)
section('backPad', [(-.45,-.515),(.45,-.515),(.53,-.23),(.39,.48),(.26,.556),(-.26,.556),(-.39,.48),(-.53,-.23)],.122,.053)
section('seatPan',[(-.59,-.068),(.59,-.068),(.62,.052),(.49,.137),(-.49,.137),(-.62,.052)],.95,.052)
cuboid('head',.69,.404,.190,.091)
cuboid('leg',.87,.131,.635,.056)
cuboid('arm',.222,.146,.651,.058)
section('visor', [(-1.25,-.226),(-1.36,-.117),(-1.36,.112),(-1.18,.208),(1.18,.208),(1.36,.112),(1.36,-.117),(1.25,-.226)],.65,.046)
section('console', [(-.41,-.32),(.40,-.32),(.42,.27),(.29,.387),(-.25,.387),(-.41,.27)],.26,.054)
Path(sys.argv[sys.argv.index('--')+1]).write_text('// Blender : tools/build-m16-memory-seats.py\nexport const MEMORY_SEATS='+json.dumps(out,separators=(',',':'))+';\n')
