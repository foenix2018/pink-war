"""Low-poly industrial backdrop modules. Objects retain local origins and support footprints."""
import bpy,math,random,sys
from pathlib import Path
from collections import defaultdict
from mathutils import Vector
from math import sin,cos,pi
out=Path(sys.argv[sys.argv.index('--')+1])
rng=random.Random(606105)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
palette={'concrete':(.30,.32,.32),'corrugated':(.36,.40,.43),'plate':(.44,.49,.50),'steel':(.53,.57,.60),
 'oxidised':(.27,.20,.16),'graphite':(.12,.17,.19),'dark':(.041,.045,.049),'ledYellow':(.76,.42,.12)}
materials={}
for n,v in palette.items():
    m=bpy.data.materials.new(n);m.diffuse_color=(*v,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=m.diffuse_color
    p.inputs['Roughness'].default_value=.91 if n=='concrete' else .60;p.inputs['Metallic'].default_value=.06 if n=='concrete' else .60
    materials[n]=m
parts=defaultdict(list)
def emit(mat,p,f):parts[mat].append((p,f))
def box(mat,x,z,y,w,d,h):
    emit(mat,[(x+u*w*.5,y+k*h,z+v*d*.5) for k in (0,1) for u,v in ((-1,-1),(-1,1),(1,1),(1,-1))],
         [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def tube(mat,a,b,r1,r2=None,n=9):
    def B(p):return Vector((p[0],-p[2],p[1]))
    a,b=B(a),B(b);q=Vector((0,0,1)).rotation_difference((b-a).normalized())
    if r2 is None:r2=r1
    pts=[]
    for p,r in [(a,r1),(b,r2)]:
        pts.extend(p+q@Vector((r*cos(i*2*pi/n),r*sin(i*2*pi/n),0)) for i in range(n))
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    emit(mat,[(p.x,p.z,-p.y) for p in pts],faces)
def finish(name,x,z,w,d,kind='rect'):
    verts=[];faces=[];slots=[]
    for mat,chunks in parts.items():
        for pts,pp in chunks:
            idx=len(verts);verts.extend((x,-z,y) for x,y,z in pts)
            faces.extend(tuple(idx+j for j in f) for f in pp);slots.extend([mat]*len(pp))
    m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.location=(x,-z,0)
    for k,v in dict(plan_x=x,plan_z=z,plan_w=w,plan_d=d,pattern=kind).items():o[k]=v
    roles=list(dict.fromkeys(slots))
    for k in roles:m.materials.append(materials[k])
    for p,k in zip(m.polygons,slots):
        p.material_index=roles.index(k)
    parts.clear()
def hall(w,d,h):
    box('concrete',0,0,0,w,d,4.0)
    box('corrugated',0,0,4, w-.5,d-.5,h-4)
    for sign in (-1,1):
        for i in range(10):
            x=(i-4.5)*(w*.095)
            box('plate',x,sign*(d/2+.17),3.1,.42,.78,h-3.1)
            if i not in (0,9):
                box('dark',x,sign*(d/2+.43),h*.55,w*.065,.56,h*.15)
                for j in range(3):
                    box('plate',x+(j-1)*w*.020,sign*(d/2+.77),h*.55,.17,.13,h*.15)
                if i%4==0:box('ledYellow',x,sign*(d/2+.78),h*.56,w*.043,.073,.36)
        for y in [4.1,h*.52,h*.72]:
            box('steel',0,sign*(d/2+.12),y,w,.64,.19)
    for s in (-1,1):
        roof=[(-w*.51,h, s*d*.52),(-w*.51,h+2.6,0),(w*.51,h+2.6,0),(w*.51,h,s*d*.52)]
        emit('plate',roof,[(0,1,2,3)] if s<0 else [(3,2,1,0)])
        box('steel',0,s*d*.53,h-.18,w*1.03,.82,.39)
        for dx in [-w*.42,w*.42]:
            tube('oxidised',(dx,1.58,s*d*.52),(dx,h,s*d*.52),.182)
        for x in [-w*.38,-w*.16,w*.16,w*.38]:
            box('graphite',x,-s*d*.11,h+1.79,4.3,2.25,.78)
    for x in [-w*.27,0,w*.27]:
        box('graphite',x,d*.51,.32,w*.20,.65,6.35)
        box('plate',x,d*.54,6.81,w*.22,1.78,.5)
        for j in range(5):box('steel',x,d*.526,1.4+j*.91,w*.18,.094,.084)
hall(96,33,23);finish('Halle de traitement',-27,-9,96,33)
hall(28,18,14);finish('Poste et atelier',56,-12,28,18)
for i,(x,z,r,h) in enumerate([(-53,28,12,13),(-10,30,16,19),(38,28,14,16),(-56,69,15,17),(-10,70,12,14),(39,68,16,20)]):
    # Ring flange, shell courses, shallow conical or domed cover, top inspection box.
    tube('concrete',(0,0,0),(0,1.1,0),r+1.29,n=18)
    tube('plate',(0,1,0),(0,h,0),r,r-.075,18)
    tube('steel',(0,h-.23,0),(0,h+.16,0),r+.38,r+.34,18)
    tube('corrugated',(0,h+.14,0),(0,h+2.87,0),r+.20,1.65 if i%2 else 3.2,18)
    for q in [.22,.47,.71]:
        tube('steel',(0,h*q,0),(0,h*q+.152,0),r+.045,r+.07,18)
    tube('graphite',(0,h+2.84,0),(0,h+3.46,0),1.31,1.24,10)
    for dx in [-.42,.42]:
        tube('steel',(dx,1.20,r+.29),(dx,h+.67,r+.29),.105,n=5)
    for dy in range(2,int(h)+1,2):tube('oxidised',(-.42,dy,r+.29),(.42,dy,r+.29),.064,n=5)
    tube('steel',(r*.70,h+.62,r*.51),(r*.91,h+1.1,r*.48),.19,n=6)
    finish('Cuve '+str(i),x,z,(r+1.29)*2,(r+1.29)*2,'round')
for i,(x,z,h) in enumerate([(-59,-51,38),(-38,-51,29),(-10,-51,26),(14,-51,39),(36,-51,32)]):
    tube('concrete',(0,0,0),(0,1.6,0),3.65,n=10)
    tube('plate',(0,.8,0),(0,h-.97,0),2.15,1.8,12)
    tube('steel',(0,h-1.11,0),(0,h,0),1.91,.56,12)
    for q in [.25,.52,.79]:
        tube('graphite',(0,h*q,0),(0,h*q+.29,0),2.94,2.94,12)
        for dx in [-2.4,2.4]:tube('steel',(dx,h*q+.23,.53),(dx,h*q+1.61,.53),.09,n=5)
    for dx in [-.3,.3]:tube('oxidised',(dx,1.1,2.22),(dx,h-.80,2.09),.087,n=5)
    finish('Colonne '+str(i),x,z,7.3,7.3,'round')
# Exposed pipeline on open trestles. Foundations are individual pads, not a solid beam.
for x in [-63,-45,-27,-9,9,27,45,63]:
    for z in [-2.1,2.1]:
        box('steel',x,z,0,.72,.72,12.12)
        box('concrete',x,z,0,1.60,1.64,.72)
    box('graphite',x,0,10.36,.63,5.1,.71)
    tube('steel',(x,-2.07,5.1),(x,2.07,10.31),.125,n=6)
for i,z in enumerate([-1.69,-.55,.65,1.71]):
    y=11.8+.42*(i%2)
    tube('oxidised' if i%2 else 'steel',(-64,y,z),(64,y,z),.31 if i%2 else .43,n=9)
    for x in [-49,-27,0,23,48]:
        tube('graphite',(x-.24,y,z),(x+.23,y,z),.46 if i%2 else .56,n=9)
finish('Galerie de tuyaux',0,-33,130,5.2,'trestle')
tube('concrete',(0,0,0),(0,1.5,0),3.55,n=10)
tube('steel',(0,1.1,0),(0,69,0),1.48,1.04,12)
tube('oxidised',(0,68.1,0),(0,70.0,0),1.31,.96,12)
for y in [9,20,45,63]:
    tube('graphite',(0,y,0),(0,y+.34,0),1.56,1.56,10)
finish('Torchère',90,10,7.1,7.1,'flare')
bpy.ops.wm.save_as_mainfile(filepath=str(out.with_suffix('.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_animations=False,export_extras=True)
