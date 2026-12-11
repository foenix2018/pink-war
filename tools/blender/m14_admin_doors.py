"""Convergence / recessed industrial door cassette, Administration."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M14 / porte de l’administration');a.bevel=False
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

# Local aperture: jambs wrap on either side of the original 10 m masonry opening.
# Remaining 8.44 m walkable; leaves are visibly parked inside their pockets.
for q in [-1,1]:
    panel('dark',q*4.86,1.98,1.32,3.94,.09,-.59,.49)
    for z1,z2 in [(.49,.58),(-.58,-.59)]:
        panel('steel',q*4.98,1.98,.83,3.90,.095,z1,z2)
    panel('leaf',q*4.53,1.91,.56,3.75,.085,-.25,.25)
    panel('steel',q*4.25,1.91,.069,3.56,.027,-.305,.305)
    for s in [-1,1]:
        z=s*.576
        panel('leaf',q*5.02,1.97,.46,2.50,.085,z,z+s*.068)
        for y in [1.01,1.19,1.37,2.62,2.80,2.98]:
            a.box('dark',(q*5.02,y,z+s*.079),(.30,.067,.04))
        panel('dark',q*4.99,3.34,.42,.33,.06,z,z+s*.12)
        panel('lit',q*4.99,3.34,.285,.075,.035,z+s*.119,z+s*.138)
        for y in [.24,1.62,2.31,3.81]:
            # Service bolts, modeled as bevel-ended heads.
            panel('steel',q*5.202,y,.073,.092,.028,z+s*.065,z+s*.094)
        for y in [.24,1.60,2.25,3.56]:
            a.box('dark',(q*4.52,y,s*.257),(.42,.055,.025))
# Long upper track, drive carriages and roof infill. Lower track flush to the walking surface.
panel('dark',0,4.15,10.98,.83,.155,-.61,.61)
panel('concrete',0,6.20,10.16,3.59,.095,-.30,.30)
for s in [-1,1]:
    panel('steel',0,4.49,10.80,.24,.085,s*.57,s*.68)
    panel('dark',0,4.79,10.12,.29,.12,s*.30,s*.34)
    for x in [-3.62,-2.16,2.16,3.62]:
        panel('dark',x,5.87,1.19,.86,.12,s*.30,s*.373)
        for k in range(4): a.box('steel',(x,5.59+k*.181,s*.376),(.92,.065,.05))
    for x in [-3.81,3.81]:
        panel('leaf',x,4.08,1.20,.47,.093,s*.60,s*.69)
        panel('lit',x,4.08,.82,.078,.026,s*.689,s*.716)
    a.box('steel',(0,3.76,s*.25),(9.05,.13,.105))
    a.box('dark',(0,.009,s*.177),(8.44,.018,.036))
pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'concrete':(.35,.39,.39),'leaf':(.33,.31,.23),'lit':(.48,.78,.85)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m14/admin-doors.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_admin_doors.py')))
