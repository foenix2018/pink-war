"""Weather canopy for the Vérité workstation."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / abri du poste Vérité');a.bevel=False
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

# Roof falls toward the rear gutter, with a folded drip edge above the controls.
def sheeting(k,x,w,z0,z1,h0,h1,t):
    hull(k,[[(xx,yy,zz) for yy,zz in [(h0-t,z0),(h1-t,z1),(h1,z1),(h0,z0)]] for xx in [x-w/2,x+w/2]])
sheeting('canopy',0,2.96,-.95,.94,2.59,2.86,.13)
for x in [-1.47,1.47]:
    sheeting('metal',x,.105,-1.00,1.01,2.64,2.91,.160)
for x in [-.98,-.49,0,.49,.98]:
    sheeting('canopy',x,.052,-.92,.94,2.614,2.884,.056)
a.box('metal',(0,2.81,.984),(3.04,.18,.13))
a.box('dark',(0,2.715,.996),(3.04,.056,.075))
a.box('metal',(0,2.568,-.958),(3.04,.16,.22))
a.box('dark',(0,2.528,-1.032),(3.04,.115,.055))
for q in [-1,1]:
    x=q*1.03
    plate('metal',.039,.26,.25,.034,x,-.449,.067)
    panel('dark',x,1.32,.154,2.55,.026,-.527,-.369)
    for dx in [-.079,.079]:
        for zz in [-.525,-.375]:a.cyl('dark',(x+dx,.076,zz),.027,.023,6)
    a.box('metal',(x,2.492,-.43),(.266,.216,.32))
    sheeting('metal',x,.184,-.61,.71,2.53,2.72,.133)
    a.bar('metal',(x,1.95,-.41),(x,2.589,.28),.045,seg=6,square=True)
    sheeting('canopy',x,.19,-.60,-.33,2.123,2.162,.078)
# Rear screen above the terminal, open front and sides. Runs to rear chute without leaving legs exposed.
panel('canopy',0,1.725,2.02,.81,.065,-.509,-.382)
for y in [1.357,2.092]:a.box('metal',(0,y,-.379),(2.05,.069,.061))
for j in range(7):
    a.box('dark',(-.81+j*.27,1.744,-.379),(.037,.567,.039))
hose('metal',[(1.03,2.532,-1.016),(1.03,2.421,-.975),(1.03,2.324,-.765),(1.03,2.15,-.513),(1.03,.256,-.508),(1.03,.176,-.540),(1.03,.137,-.575)],.057,8)
for y in [.65,1.48,2.12]:a.box('canopy',(1.03,y,-.509),(.17,.089,.148))
a.box('dark',(0,2.682,.495),(1.1,.084,.186))
a.box('frosted',(0,2.629,.495),(.99,.034,.101))
a.box('metal',(0,2.717,.495),(1.16,.121,.22))
pal={'dark':(.22,.25,.29),'metal':(.54,.58,.59),'canopy':(.28,.39,.45),'frosted':(.72,.79,.78)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/truth-shelter.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m13_truth_shelter.py')))
