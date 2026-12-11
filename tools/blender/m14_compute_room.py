"""Convergence / Compute aisle, coolant manifolds and supervision."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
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



pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'red':(.43,.17,.19),'cable':(.12,.14,.16),'lit':(.48,.78,.85)}
def save(a, name):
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
     m=bpy.data.materials.get(mat) or bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
     o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
 root=pathlib.Path(__file__).resolve().parents[2]
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_compute_room.py')))


compact='--compact' in sys.argv
a=Asset('M14 / supervision et calcul');a.bevel=False
def east(k,z,y,w,h,c,x1,x2):
    hull(k,[[(X,yy,zz) for zz,yy in clip(z,y,w,h,c)] for X in [x1,x2]])

for q in [-1,1]:
 for j,Z in enumerate([-1.85,-.03,1.79]):
    X=q*2.39
    # Full depth cabinet, inset plinth, closed compute modules (not exposed fibre).
    plate('steel',.075,1.29,1.53,.10,x=X,z=Z,t=.118)
    east('dark',Z,1.424,1.445,2.63,.085,X-q*.55,X+q*.53)
    east('steel',Z,1.452,1.291,2.51,.059,X-q*.568,X-q*.612)
    east('cable',Z,1.402,1.121,2.224,.038,X-q*.60,X-q*.638)
    east('dark',Z,2.487,1.136,.273,.049,X-q*.625,X-q*.664)
    east('lit',Z-.369,2.494,.152,.036,.007,X-q*.657,X-q*.666)
    for k in range(5):
        y=.564+k*.358
        east('dark',Z,y,1.060,.288,.029,X-q*.62,X-q*.672)
        for t in (range(0,5,2) if compact else range(5)):a.box('steel',(X-q*.675,y-.092+t*.044,Z-.063),(.025,.013,.686))
        a.box('steel',(X-q*.681,y,Z+.449),(.058,.132,.065))
    # Stub pipes terminate in the manifold along each row, above the rack.
    for n,z in enumerate([Z-.22,Z+.22]):
        a.cyl('steel',(X,2.769,z),.067,.095,9)
        hose('red' if n else 'steel',[(X,2.808,z),(X,2.972,z),(X+q*.117,3.126,z),(X+q*(.35 if n else .12),3.248,z)],.045,5 if compact else 7)
 for n,X in enumerate([q*2.51,q*2.74]):
    hue='red' if n else 'steel'
    hose(hue,[(X,3.25,-2.61),(X,3.25,-1.34),(X,3.25,.25),(X,3.25,2.08),(X,3.22,2.61),(X-q*.205,3.04,2.88),(X-q*.45,2.96,2.88)],.062,9)
    for z in [-2.08,-.42,1.25,2.38]:
        a.box('dark',(X,3.83,z),(.066,1.14,.083))
        a.box('steel',(X,3.26,z),(.171,.151,.093))
 # Side-wall panels sit flush; aisles remain unblocked.
 for z in [-2.50,-.94,.634,2.18]:
    east('cable',z,1.886,1.43,3.61,.078,q*3.579,q*3.544)
    east('steel',z,3.515,1.32,.095,.020,q*3.548,q*3.509)
 a.box('steel',(q*1.52,.019,-.37),(.042,.012,4.52))
# Rear cooling manifold and air-separation bulkhead.
panel('cable',0,1.904,6.45,3.70,.094,3.162,3.182)
for x in [-2.25,2.25]:
    panel('dark',x,1.174,1.2,2.19,.084,2.69,3.153)
    panel('steel',x,1.186,1.007,1.847,.072,2.657,2.702)
    panel('cable',x,1.157,.88,1.604,.057,2.629,2.681)
    a.cyl('steel',(x,2.289,2.872),.132,.18,12)
    hose('steel',[(x,2.371,2.875),(x,2.55,2.875),(x,2.781,2.875),(x,2.960,2.875)],.075,9)
    for i in range(5):a.box('steel',(x,.686+i*.199,2.622),(.71,.061,.037))
# Status wall is overhead, not a second seated office or an extra switch.
panel('steel',0,2.237,2.18,.978,.085,3.014,3.163)
panel('dark',0,2.237,2.052,.837,.063,2.985,3.027)
panel('steel',0,2.244,1.911,.711,.048,2.964,2.996)
panel('dark',0,2.244,1.863,.666,.036,2.947,2.971)
panel('lit',.866,1.825,.108,.038,.007,2.960,2.980)
# Concealed diagnostic feed, anchored to the room structure.
for x in [-.63,.63]:
    hose('cable',[(x,2.722,3.108),(x,2.998,3.106),(x,3.241,3.06),(x,3.502,3.062)],.021,7)
    panel('steel',x,3.251,.083,.061,.011,3.044,3.171)
save(a,'compute-room'+('-compact' if compact else ''))
