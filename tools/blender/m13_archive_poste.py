"""Consultation desk and UPS: fitted inside the two existing archive collision envelopes."""
import json, math, pathlib, sys
import bpy, bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset, G
a=Asset('M13 / poste de consultation');a.bevel=False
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
def plate(k,y,w,d,c,x=0,z=0,thick=.045):
    hull(k,[[(xx,Y,zz) for xx,zz in clip(x,z,w,d,c)] for Y in [y-thick/2,y+thick/2]])
def cable(k,pts,r,n=6):
    rings=[]
    for i,coords in enumerate(pts):
        p=Vector(coords);direction=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])).normalized()
        u=direction.cross(Vector((1,0,0)))
        if u.length<.05:u=direction.cross(Vector((0,0,1)))
        u.normalize();v=direction.cross(u)
        rings.append([tuple(p+r*(math.cos(s*math.tau/n)*u+math.sin(s*math.tau/n)*v)) for s in range(n)])
    hull(k,rings)
# Worksurface, real leg room, separate terminal pedestal and wired I/O.
plate('desk-metal',.742,2.64,1.29,.115,thick=.091)
plate('desk-shell',.794,2.62,1.27,.11,thick=.023)
for x in [-1.12,1.12]:
    plate('desk-dark',.047,.30,1.12,.08,x=x,thick=.082)
    for z in [-.45,.42]:
        a.box('desk-metal',(x,.379,z),(.076,.659,.084))
    a.box('desk-metal',(x,.66,0),(.102,.10,1.03))
a.box('desk-dark',(0,.646,-.44),(2.14,.144,.26))
a.box('desk-metal',(0,.57,-.44),(2.22,.055,.31))
panel('desk-dark',.86,.43,.383,.471,.055,-.27,.24)
panel('desk-metal',.86,.43,.329,.407,.04,.235,.268)
for i in range(5):a.box('desk-dark',(.865,.32+i*.040,.271),(.198,.017,.032))
a.box('desk-blue',(.95,.567,.274),(.043,.024,.021))
plate('desk-dark',.824,.39,.255,.045,x=-.35,z=-.26,thick=.031)
a.box('desk-metal',(-.35,.90,-.278),(.087,.156,.085))
panel('desk-dark',-.35,1.052,.809,.356,.038,-.32,-.171)
panel('desk-metal',-.35,1.052,.781,.339,.035,-.171,-.150)
panel('desk-dark',-.35,1.064,.723,.278,.023,-.15,-.132)
a.box('desk-blue',(-.038,.907,-.128),(.027,.018,.016))
for i in range(4):a.box('desk-dark',(-.56+i*.108,1.084,-.32),(.069,.031,.011))
plate('desk-dark',.822,.69,.27,.047,x=-.35,z=.137,thick=.034)
for i in range(3):
    for j in range(12):
        if i==2 and 3<=j<8:continue
        a.box('desk-metal',(-.646+j*.053,.847,.057+i*.055),(.034,.012,.030))
a.box('desk-metal',(-.39,.847,.167),(.246,.013,.028))
plate('desk-metal',.823,.34,.47,.031,x=.27,z=.2,thick=.026)
plate('desk-paper',.845,.283,.399,.018,x=.27,z=.2,thick=.015)
for j in range(5):a.box('desk-dark',(.27,.854,.10+j*.049),(.189,.004,.006))
for i in [-1,1]:
    x=-.35+i*.114
    a.box('desk-dark',(x,.97,-.325),(.063,.056,.058))
    cable('desk-dark' if i<0 else 'desk-blue',[(x,.97,-.348),(x,.956,-.41),(x,.90,-.474),(x,.83,-.492),(x,.79,-.500),(x,.72,-.505),(x+.07,.66,-.49),(.51,.647,-.46),(.76,.569,-.28)],.018)
# Rack-mounted UPS and proprietary maintenance sockets, all behind the existing footprint.
plate('ups-dark',.10,2.43,1.50,.11,thick=.19)
plate('ups-metal',.215,2.28,1.39,.11,thick=.085)
for x in [-.565,.565]:
    panel('ups-dark',x,1.265,1.10,2.063,.132,-.68,.614)
    panel('ups-shell',x,1.265,1.028,1.983,.11,.603,.656)
    panel('ups-dark',x,1.21,.813,.92,.07,.654,.702)
    for i in range(10):
        a.box('ups-metal',(x,.814+i*.078,.707),(.703,.029,.045))
    panel('ups-dark',x,1.945,.799,.27,.04,.650,.701)
    for j in [-1,0,1]:
        a.box('ups-blue' if j!=1 else 'ups-amber',(x+j*.165,1.945,.713),(.071,.030,.035))
    a.box('ups-dark',(x+.397,1.61,.704),(.06,.258,.074))
    plate('ups-metal',2.313,.897,1.13,.089,x=x,thick=.061)
    for j in [-1,1]:
        xx=x+j*.131
        a.cyl('ups-metal',(xx,2.325,-.37),.061,.096,seg=6)
        cable('ups-dark',[(xx,2.35,-.37),(xx,2.39,-.42),(xx,2.39,-.52),(xx,2.33,-.60),(xx,2.18,-.705),(xx,1.89,-.721),(xx,1.69,-.72),(xx,1.65,-.692)],.027)
    a.box('ups-metal',(x,1.65,-.686),(.403,.23,.112))
    for j in [-.37,.37]:
        for y in [.47,2.11]:a.box('ups-metal',(x+j,y,.662),(.064,.061,.041))
palette={'dark':(.20,.24,.29),'metal':(.50,.57,.60),'shell':(.42,.52,.56),'blue':(.23,.44,.60),'amber':(.67,.42,.18),'paper':(.72,.67,.55)}
objs=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*palette[mat.split('-')[1]],1);me.materials.append(m)
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.62,(v if axis==2 else h)*.62)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objs.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objs,root/'dist/assets/m13/archive-poste.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objs},'m13_archive_poste.py')))
