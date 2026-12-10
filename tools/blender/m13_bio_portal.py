"""Model the BIO-LAB south threshold for Chapter 13, preserving its eight-metre clear span."""
import json,math,pathlib,sys
import bpy,bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / sas du BIO-LAB');a.bevel=False
def hull(mat,rings):
    bm=a.bm(mat)
    rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for low,high in zip(rings,rings[1:]):
        for i in range(len(low)):
            j=(i+1)%len(low)
            bm.faces.new([low[i],low[j],high[j],high[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def shape(w,d,y,c):
    x,z=w/2,d/2
    return [(u,y,v) for u,v in [(x-c,z),(-x+c,z),(-x,z-c),(-x,-z+c),(-x+c,-z),(x-c,-z),(x,-z+c),(x,z-c)]]
def stack(mat,edges):
    hull(mat,[shape(w,d,y,c) for y,w,d,c in edges])
def column(mat,x,z,edges):
    hull(mat,[[(u+x,y,v+z) for u,y,v in shape(w,d,y,c)] for y,w,d,c in edges])
def panel(mat,outline,z1,z2):
    hull(mat,[[(x,y,z) for x,y in outline] for z in [z1,z2]])
# Structural header and paired deep door pockets. The lab remains open;
# the leaves and rails read as machinery, not a blocking invisible door.
panel('trim',[(-4.84,4.23),(4.84,4.23),(5.16,4.60),(4.88,5.08),(-4.88,5.08),(-5.16,4.60)],-.60,.65)
panel('steel',[(-4.59,4.48),(4.59,4.48),(4.82,4.65),(4.60,4.93),(-4.60,4.93),(-4.82,4.65)],.642,.72)
a.box('trim',(0,3.89,0),(8.24,.61,.785))
for s in [-1,1]:
    def face(m,p,z1,z2):panel(m,[(s*x,y) for x,y in p],z1,z2)
    column('concrete',s*4.47,.05,[(0,.91,1.26,.15),(.20,.91,1.26,.15),(.34,.79,1.12,.13)])
    column('trim',s*4.44,.05,[(.24,.77,1.11,.12),(.42,.82,1.18,.15),(3.96,.82,1.18,.15),(4.72,.80,1.06,.12)])
    face('enamel',[(4.11,.46),(4.71,.46),(4.79,.65),(4.79,3.73),(4.66,4.13),(4.11,4.13)],.617,.685)
    face('steel',[(4.88,.18),(5.26,.18),(5.51,.61),(5.51,3.66),(5.24,4.28),(4.91,4.43)],.267,.45)
    a.box('trim',(s*4.31,2.50,.708),(.225,2.03,.095))
    a.box('lamp',(s*4.31,2.50,.773),(.073,1.69,.062))
    a.box('steel',(s*4.14,2.13,-.52),(.201,3.69,.14))
    for j in range(3):a.box('steel',(s*4.59,.70+j*.11,.702),(.24,.041,.065))
    for q in [.54,3.94]:
        for dx in [4.20,4.64]:a.box('steel',(s*dx,q,.719),(.06,.064,.07))
    face('enamel',[(.13,5.17),(4.87,5.17),(5.37,5.69),(5.37,8.85),(4.20,8.85),(3.96,8.32),(.13,8.32)],-.182,.319)
    face('steel',[(3.93,5.18),(4.19,5.18),(4.19,8.84),(3.93,8.84)],.323,.418)
    a.box('trim',(s*2.35,6.41,.335),(2.67,1.60,.135))
    a.box('steel',(s*2.35,6.41,.411),(2.49,1.42,.066))
    for i in range(8):
        a.box('trim',(s*2.35,5.84+i*.163,.450),(2.20,.068,.207))
    for dz in [-.46,.48]:
        a.box('steel',(s*2.61,4.315,dz),(.88,.16,.29))
        a.box('lamp',(s*2.61,4.227,dz),(.67,.052,.129))
    a.box('glass',(s*4.65,1.32,.739),(.148,.235,.087))
a.box('trim',(0,7.035,0),(8.05,3.98,.49))
a.box('trim',(0,6.57,.352),(.17,3.04,.12))
a.box('steel',(0,8.90,.06),(10.70,.22,.71))
pal={'concrete':(.35,.34,.32),'steel':(.38,.43,.45),'trim':(.22,.25,.27),'enamel':(.49,.54,.56),'glass':(.25,.37,.44),'lamp':(.52,.75,.80)}
objects=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.39,(v if axis==2 else h)*.39)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/bio-portal.pwm.gz',{m:{'alpha':1} for m in pal},'m13_bio_portal.py')))
