"""Convergence / recessed archive sector glazed-free sliding access."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M14 / portes des Archives de transition');a.bevel=False
def hull(k,rings):
    bm=a.bm(k);rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for lo,hi in zip(rings,rings[1:]):
        for i in range(len(lo)):
            j=(i+1)%len(lo);bm.faces.new([lo[i],lo[j],hi[j],hi[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def clip(x,y,w,h,c):
    l,r,b,t=x-w/2,x+w/2,y-h/2,y+h/2
    return [(l+c,b),(r-c,b),(r,b+c),(r,t-c),(r-c,t),(l+c,t),(l,t-c),(l,b+c)]
def panel(k,x,y,w,h,c,z1,z2):
    hull(k,[[(xx,yy,z) for xx,yy in clip(x,y,w,h,c)] for z in [z1,z2]])


# Twin parked steel leaves with service vents and status readers. Clear width 8.44 m.
for q in [-1,1]:
    panel('dark',q*4.86,1.98,1.32,3.94,.085,-.58,.58)
    panel('leaf',q*4.54,1.89,.58,3.68,.083,-.28,.28)
    panel('dark',q*4.27,1.88,.085,3.42,.022,-.29,.29)
    for sign in [-1,1]:
        z=sign*.571
        panel('steel',q*4.99,1.98,.83,3.77,.091,z,sign*.590)
        panel('dark',q*4.98,1.88,.65,2.85,.114,sign*.587,sign*.597)
        for y in [.56,1.50,3.29]:
            panel('steel',q*4.51,y,.48,.12,.038,sign*.27,sign*.316)
        panel('steel',q*4.89,2.64,.405,.50,.044,sign*.597,sign*.614)
        panel('dark',q*4.89,2.69,.303,.342,.031,sign*.613,sign*.623)
        panel('lit',q*4.89,2.74,.19,.072,.020,sign*.622,sign*.632)
        for k in range(5):a.box('steel',(q*4.98,.89+k*.095,sign*.601),(.39,.047,.027))
# The header houses paired drive covers with a visible gap for the original central plaque.
panel('dark',0,4.15,10.96,.89,.16,-.605,.605)
panel('concrete',0,6.20,10.16,3.59,.096,-.305,.305)
for sign in [-1,1]:
    panel('steel',0,4.42,10.70,.22,.102,sign*.60,sign*.675)
    for q in [-1,1]:
        panel('dark',q*3.47,4.045,2.10,.44,.096,sign*.595,sign*.656)
        panel('leaf',q*3.47,4.047,1.93,.322,.082,sign*.655,sign*.668)
        panel('lit',q*3.47,4.016,1.38,.047,.021,sign*.666,sign*.678)
        panel('steel',q*3.38,5.50,2.31,.82,.114,sign*.301,sign*.368)
        panel('dark',q*3.38,5.50,1.99,.64,.082,sign*.367,sign*.374)
        for j in range(4):a.box('steel',(q*3.38,5.28+j*.15,sign*.373),(1.72,.054,.03))
    a.box('steel',(0,3.752,sign*.225),(8.44,.075,.083))
    a.box('dark',(0,.008,sign*.212),(8.44,.016,.045))
pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'concrete':(.35,.39,.39),'leaf':(.59,.49,.35),'lit':(.82,.66,.42)}
objects=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.62,(v if axis==2 else h)*.62)
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objects,root/'dist/assets/m14/archive-doors.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_archive_doors.py')))
