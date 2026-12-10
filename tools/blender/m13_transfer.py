"""Transfer annex: two assets authored in Blender at their original physics dimensions."""
import json,math,pathlib,sys
import bpy,bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / équipements de transfert');a.bevel=False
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
def plate(mat,x,y,w,h,z1,z2,c):
    x0=x-w/2;x1=x+w/2;y0=y-h/2;y1=y+h/2
    pts=[(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)]
    hull(mat,[[(u,v,z) for u,v in pts] for z in [z1,z2]])
def plinth(kind,w,d):
    hull(kind+'-dark',[shape(w,d,0,.15),shape(w,d,.13,.15),shape(w-.19,d-.15,.255,.13)])
plinth('cab',3.93,2.73)
for x in [-1.23,0,1.23]:
    plate('cab-dark',x,1.51,1.20,2.56,-1.02,1.05,.11)
    plate('cab-shell',x,1.55,1.12,2.48,1.044,1.138,.085)
    plate('cab-dark',x,1.08,.82,.83,1.135,1.177,.054)
    for i in range(7):a.box('cab-metal',(x,.77+i*.098,1.175),(.75,.041,.067))
    a.box('cab-dark',(x+.419,1.78,1.175),(.071,.33,.083))
    a.box('cab-dark',(x,2.29,1.156),(.54,.18,.050))
    for j in [-1,0,1]:a.box('cab-led',(x+j*.133,2.29,1.192),(.071,.073,.038))
    for sx in [-1,1]:
        a.box('cab-dark',(x+sx*.465,.43,1.168),(.061,.07,.07))
        a.box('cab-dark',(x+sx*.465,2.66,1.168),(.061,.07,.07))
    for i in [-1,1]:
        xx=x+i*.21
        tube('cab-feed' if i<0 else 'cab-metal',[(xx,2.81,.1),(xx,2.92,.1),(xx,3.04,.02),(xx,3.13,-.14),(xx,3.13,-.48),(xx,3.13,-.86)],.053,6)
        a.cyl('cab-dark',(xx,2.8,.1),.101,.15,seg=8)
        a.box('cab-dark',(xx,3.129,-.894),(.145,.160,.164))
a.box('cab-metal',(0,3.13,-.97),(3.64,.261,.40))
a.box('cab-dark',(0,.30,-.95),(3.64,.34,.268))
for x in [-1.7,-.85,0,.85,1.7]:a.box('cab-metal',(x,2.86,-.99),(.129,.60,.115))
plinth('pump',3.71,3.40)
plate('pump-dark',0,.49,3.38,.49,-1.31,1.30,.095)
for x in [-1.21,1.21]:
    a.cyl('pump-dark',(x,1.203,-.42),.59,1.20,seg=12)
    a.cyl('pump-metal',(x,.66,-.42),.64,.13,seg=12)
    a.cyl('pump-metal',(x,1.77,-.42),.65,.21,seg=12)
    a.cyl('pump-shell',(x,1.94,-.42),.51,.22,seg=12)
    for i in range(8):
        ang=i*math.tau/8;a.cyl('pump-dark',(x+.52*math.cos(ang),1.91,-.42+.52*math.sin(ang)),.045,.076,seg=6)
    xx=x*.68
    tube('pump-feed',[(x,2.055,-.42),(x,2.65,-.42),(x,2.78,-.34),(x,2.84,-.16),(x,2.84,.45),(x*.95,2.78,.67),(xx,2.55,.81),(xx,2.17,.88)],.13,10)
    for y in [2.26,2.48]:a.cyl('pump-metal',(x,y,-.42),.166,.08,seg=10)
    a.cyl('pump-dark',(xx,2.13,.88),.204,.15,seg=10)
    tube('pump-metal',[(x,.47,-.42),(x,.47,.70),(x,.57,.99),(x*.86,.74,1.02)],.09)
a.box('pump-dark',(0,1.39,.59),(2.05,1.42,.97))
plate('pump-shell',0,1.42,1.91,1.34,1.059,1.195,.132)
plate('pump-dark',-.47,1.47,.73,.77,1.194,1.247,.097)
for i in range(6):a.box('pump-metal',(-.47,1.18+i*.105,1.245),(.62,.041,.086))
plate('pump-dark',.41,1.54,.55,.44,1.195,1.257,.064)
a.box('pump-led',(.41,1.718,1.268),(.32,.048,.045))
for x in [.250,.382,.518]:a.box('pump-metal',(x,1.38,1.268),(.088,.084,.057))
a.box('pump-metal',(0,2.738,.56),(2.58,.091,.192))
a.box('pump-dark',(0,2.75,.55),(.198,.172,.34))
pal={'dark':(.22,.25,.27),'metal':(.44,.49,.50),'shell':(.62,.67,.67),'led':(.54,.72,.74),'feed':(.49,.24,.14)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/transfer.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m13_transfer.py')))
