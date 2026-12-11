"""Convergence / Occupied supervision workstation, monitor wall and chair."""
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



pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'red':(.43,.17,.19),'cable':(.12,.14,.16),'lit':(.48,.78,.85),'lamp':(.74,.87,1)}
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_supervision_workstation.py')))


a=Asset('M14 / poste opérateur PINK');a.bevel=False
# North-wall grounded console with the opened leg space facing the room.
hull('steel', [[(-2.39,y,-.46),(2.39,y,-.46),(2.50,y,-.35),(2.50,y,.38),(2.23,y,.59),(1.60,y,.59),(1.35,y,.45),(-1.35,y,.45),(-1.60,y,.59),(-2.23,y,.59),(-2.50,y,.38),(-2.50,y,-.35)] for y in [.812,.916]])
panel('dark',0,.82,4.67,.11,.053,.359,.444)
for q in [-1,0,1]:
    panel('dark',q*2.18,.449,.335,.816,.041,-.42,.335)
    panel('steel',q*2.18,.11,.365,.122,.034,.318,.389)
    panel('steel',q*2.18,.511,.277,.512,.033,.326,.353)
    for i in range(3):a.box('dark',(q*2.18,.368+i*.104,.359),(.178,.033,.015))
# Two physical displays on desk stands and an input surface.
for x in [-.98,.98]:
    plate('steel',.932,.46,.27,.030,x=x,z=-.13,t=.043)
    panel('steel',x,1.055,.091,.224,.022,-.221,-.152)
    panel('dark',x,1.270,.959,.407,.055,-.225,-.084)
    panel('steel',x,1.270,.894,.354,.032,-.092,-.069)
    panel('dark',x,1.270,.844,.320,.024,-.075,-.063)
for x in [-.98,.98]:
    plate('dark',.938,.68,.263,.029,x=x,z=.236,t=.035)
    for j in range(3):
        for i in range(9):a.box('steel',(x-.246+i*.058,.962,.155+j*.051),(.043,.013,.036))
    plate('dark',.935,.19,.25,.041,x=x+.51,z=.214,t=.029)
    plate('red',.941,.091,.091,.023,x=x+.51,z=.189,t=.052)
# Wall status panel with asymmetric removable acoustic backing and conduits.
for q in [-1,1]:
    panel('dark',q*1.72,1.922,.48,1.48,.078,-.58,-.491)
    for i in range(5):a.box('steel',(q*1.72,1.45+i*.215,-.484),(.348,.044,.023))
panel('steel',0,2.071,2.84,.786,.06,-.582,-.463)
panel('dark',0,2.071,2.74,.685,.038,-.470,-.448)
panel('steel',0,2.07,2.63,.634,.026,-.454,-.428)
panel('dark',0,2.07,2.58,.602,.015,-.434,-.415)
panel('lit',1.22,1.735,.081,.023,.007,-.435,-.410)
for q in [-1,1]:
    x=q*.98
    hose('cable',[(x,1.478,-.495),(x,1.301,-.51),(x,1.077,-.50),
                   (x,1.003,-.388),(x,1.002,-.239)],.017,8)
    panel('steel',x,1.22,.080,.056,.013,-.558,-.478)
    panel('steel',x,1.472,.093,.076,.013,-.55,-.465)
# Chair, sitting toward the work surface. Curved seat lip, back and caster base.
for cx in [-.98,.98]:
    plate('steel',.082,.61,.58,.128,x=cx,z=1.145,t=.084)
    a.cyl('steel',(cx,.286,1.145),.075,.394,10)
    for x,z in [(-.242,.966),(.242,.966),(-.242,1.328),(.242,1.328)]:
        a.cyl('dark',(cx+x,.065,z),.052,.09,8,axis='x')
    plate('dark',.502,.58,.533,.094,x=cx,z=1.145,t=.13)
    panel('steel',cx,.658,.171,.35,.035,1.33,1.455)
    panel('dark',cx,.864,.555,.516,.070,1.34,1.49)
    panel('steel',cx,.859,.439,.389,.072,1.482,1.508)
    for q in [-1,1]:
        panel('steel',cx+q*.292,.596,.059,.172,.016,1.01,1.274)
        plate('dark',.688,.093,.285,.025,x=cx+q*.288,z=1.139,t=.047)

# Architectural liners follow the real partitions. Leave the west threshold open.
for x in [-2.30,-.76,.78,2.32,3.55]:
    w=1.49 if x<3 else .91
    panel('cable',x,1.645,w,3.16,.085,-.570,-.541)
    panel('dark',x,2.87,w-.11,.47,.045,-.545,-.511)
    panel('steel',x,.226,w-.09,.14,.018,-.545,-.512)
for z in [.21,1.74,3.26,4.78]:
    a.box('cable',(4.086,1.655,z),(.046,3.18,1.48))
    a.box('dark',(4.054,2.86,z),(.035,.48,1.39))
    a.box('steel',(4.052,.226,z),(.042,.14,1.40))
for x in [-2.30,-.76,.78,2.32,3.55]:
    w=1.49 if x<3 else .91
    panel('cable',x,1.645,w,3.16,.085,5.75,5.806)
    panel('dark',x,2.87,w-.11,.47,.045,5.719,5.756)
    panel('steel',x,.226,w-.09,.14,.018,5.714,5.755)
# Cable tray joins the console wall with the rack corner, above head height.
a.box('steel',(1.98,2.952,-.404),(3.96,.084,.226))
a.box('steel',(3.947,2.952,1.12),(.226,.084,3.08))
for x in [.12,1.08,2.12,3.17]:
    a.box('dark',(x,3.165,-.414),(.048,.47,.102))
for z in [.29,1.24,2.32]:
    a.box('dark',(3.96,3.165,z),(.11,.47,.06))
for q in [-1,1]:
    a.box('dark',(q*1.12,3.3065,2.77),(.31,.187,2.53))
    a.box('lamp',(q*1.12,3.206,2.77),(.060,.012,2.20))
# Flush edge marking separates the seats from the unobstructed central aisle.
a.box('steel',(0,.017,1.91),(4.98,.013,.032))
for x in [-2.47,2.47]:
    a.box('steel',(x,.017,1.665),(.032,.013,.50))
save(a,'supervision-workstation')
