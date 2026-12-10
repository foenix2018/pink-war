"""Original BIO-LAB equipment: analytical benches and closed-loop circulation props."""
import json,math,pathlib,sys
import bpy,bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / équipements du BIO-LAB');a.bevel=False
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
def tube(mat,points,r,n=8):
    from mathutils import Vector
    rings=[]
    for i,coords in enumerate(points):
        p=Vector(coords)
        v=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])
        v.normalize()
        u=v.cross(Vector((1,0,0)))
        if u.length<.05:u=v.cross(Vector((0,0,1)))
        u.normalize();w=v.cross(u)
        rings.append([tuple(p+r*(math.cos(k*math.tau/n)*u+math.sin(k*math.tau/n)*w)) for k in range(n)])
    hull(mat,rings)
# Workstation: cleanable slab, anchored tubular frame, analyzer with inclined display.
a.box('desk-trim',(0,.82,0),(2.21,.095,1.00))
hull('desk-shell',[shape(w,d,y,.053) for y,w,d in [(.846,2.22,1.01),(.875,2.36,1.16),(.947,2.36,1.16),(.964,2.32,1.12)]])
for x in [-1,1]:
    for z in [-.44,.44]:
        a.box('desk-trim',(x,.424,z),(.11,.79,.112))
        a.cyl('desk-trim',(x,.044,z),.083,.088,seg=8)
    a.box('desk-steel',(x,.21,0),(.105,.077,.91))
a.box('desk-steel',(0,.22,-.45),(2.01,.066,.075))
a.box('desk-trim',(.73,.61,-.126),(.53,.37,.77))
for j in range(2):
    a.box('desk-shell',(.73,.52+j*.18,.267),(.47,.153,.045))
    a.box('desk-steel',(.73,.55+j*.18,.298),(.22,.038,.058))
a.box('desk-steel',(-.49,1.004,-.21),(.90,.08,.56))
for mat,zoff in [('desk-trim',0),('desk-display',0)]:
    w=.86 if mat=='desk-trim' else .73
    p=[(-.49-w/2,1.035,-.01+zoff),(-.49+w/2,1.035,-.01+zoff),(-.49+w/2,1.245,-.29+zoff),(-.49-w/2,1.245,-.29+zoff)]
    if mat=='desk-display':p=[(x,1.153+(y-1.14)*.76,-.140+(z+.15)*.76) for x,y,z in p]
    hull(mat,[p,[(x,y-.018,z-.024) for x,y,z in p]])
a.box('desk-trim',(-.46,.982,.254),(.69,.031,.24))
for i in range(10):
    for j in range(2):a.box('desk-steel',(-.736+i*.061,1.004,.209+j*.072),(.039,.015,.039))
a.box('desk-trim',(.59,.988,-.22),(.64,.048,.29))
for i in range(4):
    x=.37+i*.143
    a.cyl('desk-shell',(x,1.074,-.22),.042,.158,seg=8)
    a.cyl('desk-glow',(x,1.168,-.22),.041,.039,seg=8)
# Two terminated leads travel along the rear rail and descend inside the side frame.
for i,mat in enumerate(['desk-cable','desk-steel']):
    z=-.43-i*.066
    x=.95-i*.082
    a.box('desk-trim',(-.42+i*.18,1.005,-.405),(.095,.071,.082))
    tube(mat,[(-.42+i*.18,1.005,-.439),(-.32+i*.18,.995,z),
               (.24,.993,z),(.68,.982,z),(x,.967,z),(x,.883,z),
               (x,.760,z),(x,.555,z+.036),(.77,.505,z+.10)],.019 if i==0 else .015,6)
    a.box('desk-trim',(.77,.505,z+.10),(.10,.09,.07))
for x in [.21,.62,.94]:a.box('desk-trim',(x,.975,-.463),(.048,.051,.157))
a.box('desk-trim',(.94,.747,-.45),(.12,.046,.16))
# Circulation unit, with protective side cover and visibly seated pipe junctions.
hull('pump-trim',[shape(w,d,y,.12) for y,w,d in [(0,1.95,1.88),(.12,1.95,1.88),(.22,1.75,1.71)]])
hull('pump-shell',[shape(w,d,y,.16) for y,w,d in [(.18,1.59,1.41),(.31,1.68,1.51),(1.60,1.68,1.51),(1.78,1.54,1.42)]])
a.box('pump-trim',(0,.994,.763),(1.35,1.16,.045))
a.box('pump-steel',(0,1.186,.799),(1.25,.78,.063))
for j in range(7):a.box('pump-trim',(0,.926+j*.069,.839),(1.08,.031,.057))
a.box('pump-glow',(.35,1.443,.842),(.29,.094,.035))
for x in [-.64,.64]:
    a.cyl('pump-steel',(x,1.817,-.26),.191,.12,seg=10)
    tube('pump-steel',[(x,1.84,-.26),(x,2.35,-.26),(x,2.49,-.19),(x,2.55,-.03),(x,2.55,.29),(x,2.50,.43),(x,2.36,.51),(x,1.80,.51)],.093)
    a.cyl('pump-trim',(x,1.80,.51),.164,.12,seg=10)
    a.cyl('pump-steel',(x,2.12,.51),.123,.067,seg=10)
    a.box('pump-steel',(x,2.24,.519),(.16,.097,.083))
a.cyl('pump-trim',(0,1.82,-.31),.273,.15,seg=10)
a.cyl('pump-shell',(0,2.007,-.31),.221,.342,seg=10)
a.cyl('pump-steel',(0,2.199,-.31),.231,.073,seg=10)
a.box('pump-trim',(0,2.476,.44),(1.58,.096,.18))
for k in [-1,1]:
    a.box('pump-trim',(k*.842,1.00,-.17),(.100,1.29,.94))
    a.box('pump-steel',(k*.896,.99,-.13),(.035,.76,.55))
    for j in range(6):a.box('pump-trim',(k*.921,.724+j*.102,-.13),(.047,.031,.46))
pal={'trim':(.22,.25,.27),'steel':(.38,.43,.45),'shell':(.53,.58,.60),'glow':(.31,.67,.73),'display':(.21,.49,.59),'cable':(.19,.12,.08)}
objects=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat.split('-')[1]],1);me.materials.append(m)
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.39,(v if axis==2 else h)*.39)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/bio-equipment.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m13_bio_equipment.py')))
