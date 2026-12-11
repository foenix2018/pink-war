"""Stasis maintenance desks and side modules, matching the authored footprints."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / maintien de stase');a.bevel=False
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
def plate(k,y,w,d,c,x=0,z=0,t=.05):
    hull(k,[[(xx,Y,zz) for xx,zz in clip(x,z,w,d,c)] for Y in [y-t/2,y+t/2]])
def hose(k,pts,r,n=6):
    rings=[]
    for i,coords in enumerate(pts):
        p=Vector(coords);direction=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])).normalized()
        u=direction.cross(Vector((1,0,0)))
        if u.length<.05:u=direction.cross(Vector((0,0,1)))
        u.normalize();v=direction.cross(u)
        rings.append([tuple(p+r*(math.cos(s*math.tau/n)*u+math.sin(s*math.tau/n)*v)) for s in range(n)])
    hull(k,rings)
# Workstation: split equipment bed, visible monitor stalk, grab rails and spare instrument modules.
for x in [-.93,.93]:
    plate('bench-dark',.069,.38,.99,.073,x=x,t=.128)
    panel('bench-metal',x,.413,.18,.625,.04,-.42,.42)
    a.box('bench-dark',(x,.651,0),(.30,.115,.986))
plate('bench-metal',.737,2.38,1.14,.11,t=.15)
plate('bench-shell',.827,2.245,1.055,.091,t=.061)
a.box('bench-dark',(0,.615,-.37),(1.54,.161,.28))
panel('bench-dark',-.764,.549,.468,.378,.057,-.403,.398)
panel('bench-shell',-.764,.548,.374,.313,.039,.398,.434)
for y in [.454,.534,.614]:
    a.box('bench-metal',(-.767,y,.44),(.223,.037,.038))
    a.box('bench-dark',(-.840,y,.463),(.061,.019,.016))
for x in [-1.04,1.04]:
    hose('bench-metal',[(x,.834,.369),(x,.905,.369),(x,.936,.322),(x,.936,.187),(x,.936,-.097),(x,.906,-.162),(x,.834,-.166)],.029)
plate('bench-dark',.874,.593,.229,.077,x=.28,z=-.185,t=.039)
a.box('bench-metal',(.28,.92,-.223),(.091,.135,.100))
panel('bench-dark',.28,1.072,.828,.343,.055,-.260,-.098)
panel('bench-shell',.28,1.071,.778,.304,.047,-.098,-.075)
panel('bench-dark',.28,1.086,.700,.235,.034,-.075,-.061)
for x in [.015,.146,.271,.395,.527]:a.box('bench-metal',(x,1.080,-.261),(.062,.041,.018))
plate('bench-dark',.875,.494,.244,.041,x=.28,z=.230,t=.041)
for i in range(3):
    for j in range(7):
        a.box('bench-metal',(.10+j*.061,.904,.153+i*.065),(.042,.014,.036))
panel('bench-shell',-.594,.934,.472,.158,.062,-.346,-.106)
for z in [.050,.260]:
    a.cyl('bench-metal',(-.395,.896,z),.075,.086,seg=8)
    a.cyl('bench-signal',(-.395,.945,z),.042,.024,seg=8)
for i in [-1,1]:
    x=.28+i*.127
    a.box('bench-dark',(x,.965,-.273),(.081,.061,.055))
    hose('bench-dark' if i<0 else 'bench-rubber',[(x,.965,-.294),(x,.954,-.365),(x,.886,-.432),(x,.811,-.465),(x,.717,-.464),(x,.643,-.444),(-.21,.632,-.394),(-.54,.588,-.372)],.018)
# Auxiliaries bolt onto the foot of each cylinder. The glass and occupants remain untouched.
panel('pod-dark',0,.41,.437,.636,.055,-.226,.150)
panel('pod-shell',0,.42,.390,.582,.042,.148,.190)
panel('pod-dark',0,.493,.300,.263,.039,.189,.211)
for j in range(5):a.box('pod-metal',(0,.404+j*.045,.218),(.226,.022,.034))
a.box('pod-metal',(0,.201,.211),(.234,.100,.071))
for x in [-.072,.072]:
    a.cyl('pod-signal',(x,.224,.247),.032,.053,seg=6)
    a.cyl('pod-rubber',(x,.084,-.116),.053,.111,seg=8)
    hose('pod-rubber',[(x,.082,-.119),(x,.106,-.235),(x,.148,-.327),(x,.242,-.395),(x,.377,-.405),(x,.48,-.41)],.027)
for x in [-.155,.155]:
    panel('pod-metal',x,.31,.043,.48,.01,.208,.234)
pal={'dark':(.22,.25,.29),'metal':(.56,.60,.59),'shell':(.53,.60,.60),'rubber':(.26,.26,.23),'signal':(.64,.46,.27)}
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
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat.split('-')[1]],1);me.materials.append(m)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/stase-care.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m13_stase_care.py')))
