"""Evidence workstation and isolated transformer in the Vérité sector."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / équipements Vérité');a.bevel=False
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
def hose(k,pts,r,n=8):
    rings=[]
    for i,coords in enumerate(pts):
        p=Vector(coords);direction=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(0,i-1)])).normalized()
        u=direction.cross(Vector((1,0,0)))
        if u.length<.05:u=direction.cross(Vector((0,0,1)))
        u.normalize();v=direction.cross(u)
        rings.append([tuple(p+r*(math.cos(s*math.tau/n)*u+math.sin(s*math.tau/n)*v)) for s in range(n)])
    hull(k,rings)

# Low desk / 2.4 × 1.2 m. Monitor and both cables are attached to a real trunk.
for x in [-.91,.91]:
    plate('desk-dark',.052,.32,1.035,.059,x,t=.10)
    panel('desk-metal',x,.413,.18,.72,.041,-.44,.43)
    panel('desk-enamel',x,.454,.11,.52,.025,.423,.446)
plate('desk-dark',.782,2.38,1.14,.115,t=.116)
plate('desk-enamel',.852,2.34,1.105,.107,t=.05)
panel('desk-dark',.655,.449,.378,.595,.041,-.45,.382)
panel('desk-enamel',.655,.465,.332,.514,.035,.373,.395)
for i in range(5):a.box('desk-dark',(.652,.548+i*.030,.399),(.202,.012,.017))
panel('desk-metal',-.14,.951,.111,.169,.026,-.283,-.113)
plate('desk-dark',.89,.485,.335,.06,-.14,-.186,t=.029)
panel('desk-enamel',-.14,1.087,1.348,.319,.051,-.254,-.140)
panel('desk-dark',-.14,1.087,1.291,.289,.039,-.149,-.107)
for j in range(7):a.box('desk-metal',(-.34+j*.072,1.109,-.261),(.036,.103,.014))
plate('desk-dark',.894,.81,.247,.035,-.16,.237,t=.029)
for row in range(3):
    for col in range(12):a.box('desk-enamel',(-.493+col*.058,.917,.164+row*.063),(.045,.018,.041))
a.box('desk-enamel',(.454,.897,.241),(.121,.034,.180))
a.box('desk-metal',(-.19,.673,-.492),(1.54,.124,.145))
for x in [-.215,-.34]:
    hose('desk-dark',[(x,1.008,-.25),(x,1.004,-.333),(x,.967,-.404),(x,.917,-.429),(x,.823,-.435),(x,.695,-.442),(x+.1,.664,-.46),(.654,.664,-.458),(.66,.59,-.44)],.023,8)
    a.box('desk-metal',(x,.866,-.429),(.073,.051,.035))
for x in [-1.025,1.025]:
    for z in [-.43,.43]:a.cyl('desk-metal',(x,.872,z),.023,.022,6)
# Dry transformer / 4 × 3 m. Front doors shield live parts; overhead rails support the three looped leads.
plate('xfmr-dark',.105,3.98,2.93,.183,t=.18)
plate('xfmr-metal',.225,3.78,2.72,.142,t=.10)
panel('xfmr-dark',0,1.035,3.19,1.55,.14,-1.16,.70)
panel('xfmr-enamel',0,1.034,3.11,1.47,.125,.675,.760)
for x in [-1.115,0,1.115]:
    panel('xfmr-metal',x,1.033,.925,1.335,.051,.755,.855)
    panel('xfmr-enamel',x,1.033,.844,1.232,.044,.849,.881)
    panel('xfmr-dark',x,.835,.66,.524,.043,.875,.895)
    for j in range(7):a.box('xfmr-metal',(x,.628+j*.068,.911),(.59,.023,.052))
    a.box('xfmr-dark',(x+.317,1.275,.921),(.063,.183,.062))
    for q in [-1,1]:
        a.cyl('xfmr-dark',(x+q*.378,1.535,.891),.030,.029,6,axis='z')
    a.cyl('xfmr-metal',(x,1.855,-.445),.184,.135,10)
    for i in range(5):
        a.cyl('xfmr-enamel',(x,1.934+i*.103,-.445),.116 if i%2 else .143,.084,10)
    a.cyl('xfmr-metal',(x,2.421,-.445),.089,.09,8)
    hose('xfmr-pipe',[(x,2.437,-.445),(x,2.608,-.424),(x,2.758,-.310),(x,2.832,-.136),(x,2.840,.143),(x,2.761,.328),(x,2.573,.485),(x,2.210,.505),(x,1.825,.505)],.058,8)
    a.cyl('xfmr-metal',(x,1.828,.505),.116,.113,10)
    a.box('xfmr-metal',(x,2.704,.136),(.167,.255,.157))
for x in [-1.65,1.65]:
    a.box('xfmr-dark',(x,1.286,-.178),(.29,.156,1.50))
    for i in range(8):a.box('xfmr-metal',(x,1.105,-.795+i*.160),(.454,1.038,.052))
    a.box('xfmr-metal',(x,2.045,.136),(.157,1.344,.116))
a.box('xfmr-metal',(0,2.646,.136),(3.36,.138,.17))
panel('xfmr-dark',0,1.998,.664,.298,.058,.686,.851)
a.box('xfmr-lit',(.169,2.072,.871),(.16,.049,.043))
for x in [-.16,0,.16]:a.box('xfmr-metal',(x,1.920,.871),(.080,.047,.044))
pal={'dark':(.22,.25,.29),'metal':(.54,.58,.59),'enamel':(.48,.58,.64),'pipe':(.60,.34,.21),'lit':(.60,.56,.30)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/truth-equipment.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m13_truth_equipment.py')))
