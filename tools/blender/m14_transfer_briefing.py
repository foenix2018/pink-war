"""Convergence / AEGIS coordination briefing room."""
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_transfer_briefing.py')))


a=Asset('M14 / coordination AEGIS');a.bevel=False
def east(k,z,y,w,h,c,x1,x2):
    hull(k,[[(X,yy,zz) for zz,yy in clip(z,y,w,h,c)] for X in [x1,x2]])
# Recessed presentation wall, rear inside face is local z=-2.438.
panel('cable',0,2.01,5.48,3.83,.12,-2.445,-2.393)
for x in [-2.30,-1.62,1.62,2.30]:
    panel('dark',x,2.149,.524,3.10,.055,-2.394,-2.328)
    for y in [.65,2.93,3.12]:a.box('steel',(x,y,-2.323),(.356,.039,.025))
panel('steel',0,2.439,2.82,1.51,.092,-2.42,-2.26)
panel('dark',0,2.439,2.724,1.416,.075,-2.274,-2.225)
panel('steel',0,2.455,2.536,1.254,.051,-2.238,-2.206)
panel('dark',0,2.455,2.466,1.185,.033,-2.216,-2.184)
panel('lit',1.117,1.768,.14,.045,.009,-2.226,-2.201)
for q in [-1,1]:
    panel('steel',q*1.02,1.475,.34,.154,.034,-2.402,-2.221)
    hose('cable',[(q*1.02,1.510,-2.351),(q*1.02,1.60,-2.359),(q*.987,1.748,-2.367)],.023,8)
# Main meeting table, standing or seated, with contrasting edge and a real underframe.
plate('steel',.823,1.52,2.77,.144,z=.50,t=.098)
plate('dark',.875,1.46,2.683,.144,z=.50,t=.033)
for z in [-.365,1.40]:
    plate('steel',.045,1.12,.364,.08,z=z,t=.08)
    panel('dark',0,.447,.72,.69,.067,z-.12,z+.12)
    panel('steel',0,.45,.552,.469,.056,z-.126,z-.115)
a.box('cable',(0,.665,.50),(.23,.184,1.82))
plate('steel',.899,1.028,1.521,.075,z=.48,t=.031)
plate('dark',.917,.934,1.417,.050,z=.48,t=.011)
# Clipboards, briefing notes, and two mugs (no new interactive prop).
for x,z in [(-.55,-.56),(.53,1.54)]:
    plate('cable',.905,.262,.315,.025,x=x,z=z,t=.019)
    plate('steel',.917,.22,.262,.018,x=x,z=z,t=.007)
    a.box('dark',(x,.925,z-.108),(.124,.016,.024))
    for j in range(3):a.box('cable',(x-.026,.922,z-.056+j*.046),(.124,.003,.010))
    a.cyl('red',(x,.952,z+.198),.043,.088,12)
    a.cyl('cable',(x,.998,z+.198),.033,.004,12)
# Compact meeting chairs facing the table, not a row of operator chairs.
for q in [-1,1]:
  for Z in [-.233,1.21]:
    x=q*1.14
    for X in [x-.207,x+.207]:
      for z in [Z-.196,Z+.196]:
        a.box('steel',(X,.225,z),(.047,.45,.047))
    plate('dark',.478,.531,.535,.075,x=x,z=Z,t=.080)
    for z in [Z-.162,Z+.162]:
        east('steel',z,.650,.048,.329,.012,x+q*.206,x+q*.25)
    east('dark',Z,.848,.490,.329,.058,x+q*.204,x+q*.285)
    east('steel',Z,.843,.394,.22,.038,x+q*.283,x+q*.302)
# Document credenza and folded field boards against the south wall.
for x in [2.26,2.91]:
    panel('dark',x,.509,.615,.940,.046,-1.639,-.528)
    panel('steel',x,.687,.565,.289,.036,-.540,-.498)
    panel('cable',x,.714,.201,.038,.011,-.5,-.478)
plate('steel',.990,1.31,1.162,.072,x=2.58,z=-1.075,t=.074)
panel('dark',2.50,1.119,.390,.193,.038,-1.207,-.968)
panel('red',2.73,1.081,.256,.124,.029,-1.144,-.910)
# Acoustic wall returns and a structural ceiling service spine.
for q in [-1,1]:
  for z in [-1.52,-.30,.93,2.17,3.388]:
    east('cable',z,1.99,1.16,3.90,.073,q*3.144,q*3.107)
    east('steel',z,2.99,1.02,.105,.017,q*3.109,q*3.089)
a.box('steel',(0,4.234,.23),(3.54,.331,.232))
for x in [-1.48,0,1.48]:
    a.box('dark',(x,4.075,.23),(.186,.129,.367))
a.box('steel',(0,.019,2.25),(1.54,.012,.038))
save(a,'transfer-briefing')
