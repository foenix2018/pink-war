"""Convergence / Fictional neural-analysis laboratory instrumentation."""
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_analysis_instrument.py')))


a=Asset('M14 / instrumentalisation des relevés');a.bevel=False
def east(k,z,y,w,h,c,x1,x2):
    hull(k,[[(X,yy,zz) for zz,yy in clip(z,y,w,h,c)] for X in [x1,x2]])
# Heavy base on isolating feet, with steel bed and contrasting cladding.
plate('dark',.813,3.54,1.255,.14,t=.235)
plate('steel',.937,3.49,1.184,.125,t=.081)
for q in [-1,1]:
 for z in [-.379,.379]:
    plate('steel',.051,.46,.39,.069,x=q*1.41,z=z,t=.103)
    panel('cable',q*1.41,.331,.358,.458,.089,z-.137,z+.137)
    a.cyl('steel',(q*1.41,.584,z),.114,.105,10)
panel('dark',0,.427,2.38,.568,.063,-.496,.471)
panel('steel',0,.411,2.32,.414,.060,.464,.504)
for x in [-.80,0,.8]:
 panel('dark',x,.414,.708,.328,.032,.499,.52)
 for i in range(5):a.box('steel',(x,.313+i*.041,.527),(.49,.013,.024))
# Rail-mounted, explicitly fictional sealed sample reader.
for z in [-.235,.206]:a.box('steel',(0,1.024,z),(2.57,.087,.122))
plate('dark',1.091,1.006,.831,.096,x=-.184,z=-.023,t=.117)
plate('steel',1.20,.542,.517,.077,x=-.134,z=.005,t=.114)
panel('red',-.132,1.332,.399,.222,.037,-.166,.177)
panel('dark',-.132,1.357,.337,.150,.028,.171,.200)
panel('lit',-.132,1.356,.221,.042,.013,.192,.207)
# Short metrology arm and detector housing arranged around the sample cradle.
for x,h,sgn in [(-1.152,1.499,1),(.814,1.618,-1)]:
    plate('steel',1.106,.71,.64,.082,x=x,z=-.025,t=.162)
    a.cyl('steel',(x,1.227,-.055),.209,.233,12,axis='y')
    a.cyl('dark',(x,h,-.052),.303,.515,14,axis='x')
    a.cyl('steel',(x+sgn*.205,h,-.052),.273,.190,14,axis='x')
    a.cyl('cable',(x+sgn*.301,h,-.052),.204,.112,14,axis='x')
    a.cyl('steel',(x+sgn*.363,h,-.052),.163,.057,12,axis='x')
    hose('cable',[(x-sgn*.18,h,-.251),(x-sgn*.246,h-.113,-.359),
        (x-sgn*.276,1.23,-.390),(x-sgn*.311,1.035,-.392)],.032,8)
# Equipment bracket directly faces the operator aisle.
panel('steel',1.382,1.149,.223,.326,.032,.031,.196)
panel('dark',1.382,1.389,.703,.404,.048,.023,.278)
panel('steel',1.382,1.389,.648,.343,.031,.278,.303)
panel('dark',1.382,1.389,.610,.304,.020,.295,.324)
panel('lit',1.620,1.180,.094,.035,.009,.275,.296)
# Overhead drops and back-mounted service strip remain behind the machinery.
panel('cable',0,2.595,3.84,.846,.068,-.771,-.700)
for q in [-1,1]:
    panel('steel',q*.89,2.58,1.70,.117,.023,-.716,-.662)
    hose('cable',[(q*1.30,2.654,-.704),(q*1.30,2.405,-.684),(q*1.46,2.141,-.665),
          (q*1.46,1.456,-.66),(q*1.46,1.05,-.51)],.028,8)
    panel('steel',q*1.46,1.98,.139,.081,.013,-.744,-.637)
# Calibration / transport cases along the south side. Main aisle is untouched.
plate('steel',.82,1.81,.943,.086,x=1.38,z=4.94,t=.111)
for x in [.711,2.046]:
    panel('dark',x,.439,.427,.755,.049,4.522,5.357)
    panel('steel',x,.602,.332,.276,.031,4.499,4.531)
for x,z in [(1.07,4.90),(1.71,4.91)]:
    panel('cable',x,1.005,.587,.263,.054,z-.355,z+.355)
    panel('steel',x,1.119,.556,.080,.027,z-.359,z+.359)
    panel('red',x,1.017,.099,.066,.013,z-.365,z-.345)
save(a,'analysis-instrument')
