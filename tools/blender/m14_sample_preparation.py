"""Convergence / Fictional samples preparation chamber and sealed storage."""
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



pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'red':(.43,.17,.19),'cable':(.12,.14,.16),'lit':(.48,.78,.85),'glass':(.63,.82,.87)}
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_sample_preparation.py')))


a=Asset('M14 / paillasse de préparation');a.bevel=False
def east(k,z,y,w,h,c,x1,x2):
    hull(k,[[(X,yy,zz) for zz,yy in clip(z,y,w,h,c)] for X in [x1,x2]])
# Standing preparation bench on the north partition with clean steel surfaces.
plate('steel',.931,3.54,1.18,.098,t=.127)
for q in [-1,1]:
 x=q*1.402
 panel('dark',x,.451,.572,.825,.066,-.533,.514)
 panel('steel',x,.485,.480,.616,.047,.502,.536)
 for k in range(3):a.box('cable',(x,.332+k*.132,.540),(.26,.038,.026))
 plate('steel',.06,.598,1.08,.044,x=x,t=.12)
panel('dark',0,.410,1.95,.681,.083,-.545,.449)
panel('steel',0,.342,1.828,.469,.056,.431,.477)
for x in [-.60,0,.60]:
 panel('dark',x,.353,.489,.372,.036,.470,.501)
 panel('steel',x,.405,.229,.046,.009,.494,.519)
# Enclosed staging chamber. Shell and windows use separate material batches.
panel('dark',-.462,1.660,2.088,1.313,.080,-.573,-.396)
plate('steel',2.281,2.19,1.12,.101,x=-.462,z=-.032,t=.198)
for x in [-1.498,.574]:
 east('steel',-.028,1.607,1.043,1.24,.073,x-.058,x+.058)
for y in [1.035,2.170]:
 panel('steel',-.462,y,2.068,.115,.032,.448,.537)
for x in [-1.482,.558,-.463]:
 panel('steel',x,1.608,.078,1.053,.019,.448,.513)
# A single glass layer avoids overlapping transparent panes.
for x in [-.99,.062]:
 panel('glass',x,1.604,.93,1.008,.043,.464,.467)
 a.cyl('steel',(x,1.307,.502),.154,.072,14,axis='z')
 a.cyl('cable',(x,1.307,.545),.110,.019,14,axis='z')
 a.cyl('dark',(x,1.307,.560),.081,.018,14,axis='z')
plate('lit',2.166,1.71,.14,.030,x=-.462,z=.19,t=.019)
# Storage cassettes visible through glazing, not raw materials or process instructions.
for x in [-1.173,-.807,.065]:
 plate('dark',1.092,.296,.363,.045,x=x,z=-.15,t=.102)
 plate('steel',1.148,.274,.344,.043,x=x,z=-.15,t=.030)
 panel('red',x,1.098,.088,.034,.010,.030,.045)
for x in [1.14,1.49]:
 plate('dark',.986,.297,.378,.037,x=x,z=.297,t=.046)
 plate('steel',1.022,.278,.348,.03,x=x,z=.291,t=.031)
 panel('red',x,1.004,.095,.037,.008,.481,.497)
panel('dark',1.28,1.437,.671,.363,.052,-.486,-.281)
panel('steel',1.28,1.437,.624,.314,.037,-.288,-.259)
panel('dark',1.28,1.437,.594,.291,.03,-.264,-.246)
# Plain duct housing connects to the actual wall, above the enclosure.
panel('cable',-.44,2.95,2.99,.646,.077,-.784,-.732)
for x in [-1.03,.105]:
 a.box('steel',(x,2.604,-.392),(.22,.563,.241))
 a.box('steel',(x,2.948,-.569),(.224,.164,.434))
 panel('dark',x,2.376,.299,.121,.038,-.549,-.256)
# Closed south-side storage with drawer fronts facing the aisle and separately staged cases.
for x in [.255,1.577]:
 panel('dark',x,.666,1.190,1.118,.079,4.90,5.599)
 for j in range(3):
    y=.419+j*.273
    panel('steel',x,y,1.007,.215,.034,4.85,4.916)
    panel('cable',x,y+.018,.421,.042,.012,4.829,4.854)
 plate('steel',1.266,1.22,.78,.096,x=x,z=5.222,t=.092)
for x,z in [(-.041,5.192),(.573,5.213),(1.54,5.29)]:
 panel('dark',x,1.426,.510,.224,.052,z-.274,z+.274)
 panel('steel',x,1.537,.486,.091,.032,z-.279,z+.279)
 panel('red',x,1.425,.111,.051,.011,z-.289,z-.26)
for x in [-.35,.86,2.06]:
 panel('cable',x,2.0,1.02,1.043,.065,5.688,5.746)
 panel('steel',x,2.174,.811,.144,.022,5.643,5.709)
a.box('steel',(0,.017,1.16),(3.54,.014,.036))
save(a,'sample-preparation')
