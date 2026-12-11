"""Convergence / recessed pressure door cassette, Convergence research laboratory."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M14 / porte étanche de Recherche');a.bevel=False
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


# Ceramic cladding over steel, backed by recessed gaskets and protected controls.
# Uses the same clear aisle, threshold and masonry section as the administrative doors.
for q in [-1,1]:
    panel('dark',q*4.86,1.98,1.32,3.94,.085,-.58,.58)
    panel('leaf',q*4.535,1.90,.57,3.73,.113,-.27,.27)
    for sign in [-1,1]:
        z=sign*.571
        panel('steel',q*5.00,1.98,.82,3.82,.094,z,z+sign*.012)
        panel('leaf',q*4.94,1.982,.51,3.42,.110,z+sign*.012,z+sign*.018)
        panel('dark',q*4.95,2.52,.40,.48,.071,z+sign*.017,z+sign*.019)
        panel('lit',q*4.95,2.60,.244,.090,.026,z+sign*.019,z+sign*.024)
        for k in range(3):
            a.box('steel',(q*4.95,2.39+k*.052,z),(.23,.021,.039))
    # Visible gasket and grab rails along the leaf edge, inside its original envelope.
    panel('dark',q*4.261,1.876,.085,3.32,.031,-.292,.292)
    for sign in [-1,1]:
        for y in [.67,1.92,3.16]:
            panel('steel',q*4.49,y,.37,.075,.025,sign*.267,sign*.303)
        panel('steel',q*4.425,1.88,.085,.36,.025,sign*.270,sign*.341)
# Drive header and closure to the roof established by the original room.
panel('dark',0,4.15,10.96,.89,.16,-.605,.605)
panel('concrete',0,6.20,10.16,3.59,.096,-.305,.305)
for sign in [-1,1]:
    panel('steel',0,4.49,10.70,.23,.112,sign*.60,sign*.675)
    panel('steel',0,4.50,9.91,.158,.072,sign*.28,sign*.366)
    for x in [-3.61,3.61]:
        panel('dark',x,5.63,2.25,.84,.141,sign*.300,sign*.373)
        for k in range(5):a.box('steel',(x,5.36+.135*k,sign*.365),(1.89,.063,.048))
        panel('leaf',x,4.075,1.27,.428,.114,sign*.595,sign*.65)
        panel('lit',x,4.075,.92,.086,.036,sign*.649,sign*.67)
    a.box('steel',(0,3.752,sign*.225),(8.64,.075,.083))
    a.box('dark',(0,.008,sign*.212),(8.44,.016,.045))
pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'concrete':(.35,.39,.39),'leaf':(.59,.65,.66),'lit':(.48,.78,.85)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m14/research-doors.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_research_doors.py')))
