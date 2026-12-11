"""Convergence / PINK optical supervision rack and high wall display."""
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_optical_supervision.py')))


a=Asset('M14 / supervision optique PINK');a.bevel=False
plate('steel',.063,.95,1.15,.095,t=.126)
panel('dark',0,1.009,.901,1.768,.062,-.509,.454)
for q in [-1,1]:
    panel('steel',q*.435,1.007,.102,1.723,.025,.413,.493)
    for y in [.254,1.228,1.812]:
        a.cyl('steel',(q*.405,y,.498),.017,.018,8,axis='z')
# Removable fibre cartridges, numbered via the display rather than floating labels.
for i,y in enumerate([.34,.544,.748,.952,1.153]):
    panel('steel',0,y,.738,.177,.025,.445,.501)
    panel('dark',-.045,y,.52,.112,.021,.496,.516)
    for j in range(4):
        a.box('steel',(-.229+j*.110,y,.516),(.046,.044,.021))
    panel('lit',.261,y,.105,.024,.009,.500,.526)
panel('steel',0,1.510,.755,.444,.045,.434,.514)
panel('dark',0,1.511,.665,.361,.034,.507,.534)
panel('red',-.296,.952,.064,.067,.012,.517,.534)
plate('steel',1.93,.945,1.12,.083,t=.12)
for q in [-1,1]:
    panel('dark',q*.311,1.801,.20,.071,.016,.460,.530)
# Vertical fibre conduits exit through metal bulkheads, connecting to the wall screen.
for q in [-1,1]:
    x=q*.268
    a.cyl('steel',(x,1.994,-.30),.044,.092,8)
    hose('cable',[(x,2.025,-.30),(x,2.078,-.43),(x,2.120,-.69),
                 (x,2.146,-.94),(x,2.201,-1.002)],.022,8)
    panel('steel',x,2.176,.093,.083,.012,-1.034,-.969)
panel('steel',0,2.565,1.89,.774,.071,-1.035,-.927)
panel('dark',0,2.565,1.78,.679,.051,-.932,-.898)
panel('steel',0,2.573,1.65,.580,.037,-.907,-.887)
panel('dark',0,2.573,1.608,.556,.028,-.898,-.873)
panel('lit',.732,2.266,.15,.018,.006,-.902,-.882)
save(a,'optical-supervision')
