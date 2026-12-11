"""Convergence / Archives conservation storage furniture."""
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



pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'tan':(.63,.51,.36),'paper':(.87,.86,.78),'slate':(.35,.42,.46)}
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_conservation.py')))


compact='--compact' in sys.argv
a=Asset('M14 / réserve de conservation');a.bevel=False
def east(k,z,y,w,h,c,x1,x2):
    hull(k,[[(X,yy,zz) for zz,yy in clip(z,y,w,h,c)] for X in [x1,x2]])
# Two rows of archival shelving; protected reference boxes with pull handles.
for q in [-1,1]:
 Z=q*2.37
 for X in [-1.52,.83]:
    plate('steel',.078,2.28,.92,.080,x=X,z=Z,t=.095)
    for x in [X-1.11,X+1.11]:
       for z in [Z-.398,Z+.398]:
          a.box('steel',(x,1.53,z),(.080,2.94,.085))
       for y in [.18,1.39,2.84]:a.box('dark',(x,y,Z),(.089,.087,.832))
    panel('slate',X,1.507,2.17,2.88,.059,Z+q*.409,Z+q*.454)
    for j in range(6):
       y=.20+j*.483
       a.box('steel',(X,y,Z),(2.18,.068,.84))
       panel('dark',X,y+.017,2.19,.079,.014,Z-q*.448,Z-q*.403)
       for k in range(4):
          if (j*7+k*3+(1 if X>0 else 0)+q)%13==0:continue
          x=X-.825+k*.548
          h=.23+((j*5+k*3)%4)*.033
          d=.48+((j+k)%3)*.035
          z=Z-q*(.07+(k%2)*.028)
          f=z-q*d/2
          col='tan' if (j+k+q)%4!=0 else 'slate'
          if compact:
             a.box(col,(x,y+.042+h/2,z),(.467,h,d))
             a.box(col,(x,y+h+.064,z),(.495,.048,d+.031))
          else:
             panel(col,x,y+.042+h/2,.467,h,.030,z-d/2,z+d/2)
             plate(col,y+h+.072,.495,d+.031,.025,x=x,z=z,t=.048)
          a.box('paper',(x+.069,y+h*.68+.053,f-q*.009),(.242,.075,.017))
          a.box('dark',(x-.149,y+h*.62+.048,f-q*.012),(.087,.043,.021))
          if not compact:
             a.box('tan',(x+.106,y+h*.69+.056,f-q*.018),(.104,.012,.008))
             a.box('dark',(x+.066,y+h*.61+.052,f-q*.017),(.142,.008,.007))
# Plan cabinet at end of aisle: flat drawers, differentiated label holders, nothing electronic.
east('dark',0,.75,2.40,1.378,.083,2.416,3.349)
for i in range(8):
    y=.242+i*.147
    east('steel',0,y,2.251,.127,.027,2.381,2.427)
    for z in [-.48,.48]:east('dark',z,y,.325,.043,.013,2.346,2.391)
    east('paper',.911,y,.237,.066,.013,2.368,2.391)
plate('slate',1.479,1.046,2.494,.084,x=2.910,t=.090)
plate('tan',1.546,.712,.632,.058,x=2.816,z=.28,t=.049)
plate('paper',1.581,.639,.557,.024,x=2.804,z=.295,t=.013)
# Climate register and overhead return, grounded in the architecture rather than scenery consoles.
east('slate',0,2.217,2.59,.628,.073,3.499,3.594)
east('dark',0,2.212,2.384,.451,.055,3.456,3.502)
for z in [-.95,-.63,-.31,0,.32,.64,.96]:
    a.box('steel',(3.451,2.213,z),(.041,.359,.081))
for x in [-2.30,-.60,1.10,2.64]:
    a.box('dark',(x,3.52,-2.46),(.37,.269,.35))
a.box('steel',(.18,3.768,-2.46),(6.13,.263,.408))
a.box('dark',(3.22,3.768,-1.03),(.402,.263,3.274))
for x in [-2.4,-.6,1.2,2.7]:a.box('dark',(x,4.15,-2.46),(.087,.50,.124))
for z in [-1.57,-.49]:a.box('dark',(3.22,4.15,z),(.125,.50,.084))
# Label plates under the shelf ends; short enough not to fill the wall with signage.
for q in [-1,1]:
    east('steel',q*2.37,2.38,.627,.267,.043,-2.733,-2.633)
    east('slate',q*2.37,2.38,.531,.197,.028,-2.752,-2.729)
for q in [-1,1]:
    a.box('steel',(-.4,.015,q*1.76),(4.62,.011,.036))
save(a,'archive-conservation'+('-compact' if compact else ''))
