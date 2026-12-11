"""Convergence / network sector firebreaks."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M14 / portes du Contrôle réseau');a.bevel=False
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



# Network firebreak: the open leaves remain in two shallow service pockets.
for q in [-1,1]:
    panel('dark',q*4.86,1.98,1.28,3.94,.09,-.59,.59)
    panel('leaf',q*4.51,1.97,.53,3.63,.068,-.29,.29)
    panel('steel',q*4.245,1.97,.069,3.37,.020,-.318,.318)
    for s in [-1,1]:
        panel('steel',q*5.00,2.0,.90,3.76,.10,s*.586,s*.603)
        panel('dark',q*5.00,1.75,.65,2.84,.092,s*.600,s*.615)
        for y in [.49,1.36,2.25]:
            panel('steel',q*5.0,y,.38,.115,.023,s*.613,s*.627)
        panel('steel',q*4.91,2.965,.46,.39,.066,s*.61,s*.635)
        panel('lit',q*4.91,2.97,.28,.078,.018,s*.633,s*.648)
# A recessed, shallow lintel keeps a wide sightline onto the bridges.
panel('dark',0,4.145,10.96,.89,.16,-.609,.609)
panel('concrete',0,6.20,10.16,3.59,.096,-.305,.305)
for s in [-1,1]:
    panel('steel',0,4.50,10.55,.14,.056,s*.60,s*.670)
    for q in [-1,1]:
        panel('leaf',q*3.86,4.097,2.14,.36,.078,s*.606,s*.666)
        panel('dark',q*3.84,4.126,1.84,.18,.043,s*.66,s*.672)
        panel('lit',q*3.82,4.041,1.42,.049,.015,s*.669,s*.676)
        # Motor conduit bends from each drive into a vertical feeder on the lintel.
        panel('dark',q*4.12,5.04,.16,1.10,.035,s*.301,s*.355)
        panel('steel',q*4.12,5.29,.28,.082,.014,s*.347,s*.374)
        panel('steel',q*4.12,5.52,.38,.19,.021,s*.30,s*.37)
    a.box('steel',(0,3.752,s*.225),(8.44,.075,.083))
    a.box('dark',(0,.008,s*.212),(8.44,.016,.045))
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m14/network-doors.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_network_doors.py')))
