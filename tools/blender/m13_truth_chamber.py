"""Twin recording channels and rear service hatch in the sealed Vérité bay."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / chambre de transfert');a.bevel=False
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

# Two archive channels share the original sealed 20 m bay. Nothing identifies human subjects.
def collar(k,x,y,z,r,tw):
    a.lathe(k,(x,y,z),[(r*.88,-tw*.5),(r,-tw*.35),(r,tw*.35),(r*.86,tw*.5)],24)
for x,k in [(-3.9,'pink'),(3.9,'blue')]:
    z=1.05
    a.cyl('dark',(x,1.42,z),2.77,.62,seg=24,r2=2.49)
    collar('metal',x,1.77,z,2.52,.23)
    a.cyl('dark',(x,2.03,z),2.18,.37,seg=20,r2=2.04)
    collar('metal',x,2.22,z,1.92,.17)
    collar(k,x,2.36,z,1.77,.09)
    a.cyl('dark',(x,13.43,z),2.48,.63,seg=20,r2=2.72)
    collar('metal',x,13.12,z,2.43,.30)
    collar(k,x,12.88,z,1.91,.11)
    for dz in [-1,1]:
        zz=z+dz*1.56
        a.box('metal',(x+(-1 if x<0 else 1)*1.48,7.36,zz),(.26,10.06,.25))
        for y in [2.91,6.1,9.3,12.21]:
            a.box('dark',(x+(-1 if x<0 else 1)*1.48,y,zz),(.52,.30,.39))
    # Three veins for each feed, each continuous into the mounts. Pulse history is not a silhouette.
    for strand in range(3):
        points=[]
        for i in range(37):
            t=i/36
            angle=t*(math.tau*(1.12 if x<0 else .86))+strand*math.tau/3
            r=.34+1.12*math.sin(math.pi*t)**.65
            points.append((x+r*math.cos(angle),2.30+10.72*t,z+r*math.sin(angle)))
        a.pipe(k,points,.052 if strand!=1 else .083,seg=6)
    for i in range(13):
        y=3.35+i*.696
        theta=i*1.82
        r=.82+.48*math.sin(i*1.64)
        xx=x+math.cos(theta)*r; zz=z+math.sin(theta)*r
        a.cyl(k,(xx,y,zz),.083,.22 if i%3 else .38,seg=6)
    # Backplane connection: plugs, U-shaped strain relief, and bands tied to the header.
    for off in [-.48,0,.48]:
        xx=x+off
        a.cyl('metal',(xx,13.84,z),.18,.23,seg=8)
        a.pipe('sleeve',[(xx,13.93,z),(xx,14.61,z),(xx,14.93,z-.16),(xx,15.11,z-.45),
           (xx,15.11,z-2.67),(xx,14.95,z-2.91),(xx,14.55,z-3.04)],.087,seg=8)
        a.box('metal',(xx,15.11,z-1.42),(.25,.25,.25))
        a.cyl('metal',(xx,14.58,z-3.04),.17,.23,seg=8)
    panel('dark',x,14.43,2.13,.53,.12,z-3.44,z-2.66)
    a.box('metal',(x,15.08,z-1.42),(3.16,.19,.33))
    a.box('metal',(x,15.73,z-1.42),(.29,1.4,.33))
    a.box('dark',(x,16.63,z-1.42),(1.2,.43,1.10))
    a.box('metal',(x,17.90,z-1.42),(.47,2.50,.43))
    a.box('dark',(x,19.12,z-1.42),(1.2,.37,1.10))
    a.pipe('sleeve',[(x,2.25,z-1.62),(x,2.08,z-2.36),(x,1.53,z-3.1),(x,1.31,z-3.5),(x,1.09,z-4.1),(x,1.09,z-4.6)],.22,seg=10)
    a.box('metal',(x,1.04,z-4.31),(1.37,.48,1.05))
    a.box('dark',(x,1.05,z+2.03),(2.64,.35,.60))
    for j in range(7):
        a.box('metal',(x+(j-3)*.255,1.23,z+2.03),(.147,.045,.36))
# Sealed rear service door and latches; no mission action or open portal.
panel('metal',0,2.54,2.82,3.54,.21,-9.41,-9.10)
panel('dark',0,2.54,2.55,3.28,.19,-9.55,-9.405)
for q in [-1,1]:
    panel('metal',q*.67,2.54,1.13,3.02,.16,-9.63,-9.57)
    panel('dark',q*.67,3.10,.72,.69,.08,-9.65,-9.632)
    a.box('metal',(q*.29,2.28,-9.67),(.12,.38,.08))
    for y in [1.32,3.65]:a.box('metal',(q*1.25,y,-9.67),(.14,.28,.10))
a.box('sleeve',(0,4.14,-9.44),(2.88,.27,.25))
a.box('blue',(0,4.18,-9.583),(.34,.051,.035))
pal={'dark':(.22,.25,.29),'metal':(.54,.58,.59),'sleeve':(.16,.18,.21),'pink':(.8,.26,.56),'blue':(.23,.71,.86)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/truth-chamber.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m13_truth_chamber.py')))
