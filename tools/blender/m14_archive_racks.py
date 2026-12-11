"""Convergence / archive server banks and ceiling cable trays."""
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



pal={'conduit':(.50,.37,.27),'dark':(.22,.25,.29),'steel':(.54,.58,.59),'ceramic':(.69,.73,.71), 'amber':(.84,.47,.23),'cable':(.12,.14,.16),'lit':(.48,.78,.85)}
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_archive_racks.py')))


# Twin removable server stacks face +Z. Matching local outlet strip along X.
a=Asset('M14 / baie d’archives');a.bevel=False
for q in [-1,1]:
    x=q*.966
    plate('dark',.10,1.83,2.77,.11,x,0,.18)
    plate('steel',3.015,1.81,2.66,.08,x,0,.145)
    for sx in [-1,1]:
        for z in [-1.17,1.17]:
            plate('steel',.045,.30,.34,.036,x+sx*.75,z,.083)
            panel('steel',x+sx*.785,1.55,.105,2.84,.023,z-.06,z+.06)
        panel('dark',x+sx*.846,1.555,.066,2.69,.019,-1.19,1.19)
    panel('dark',x,1.565,1.52,2.691,.058,-1.175,1.181)
    panel('steel',x,1.57,1.50,2.60,.064,1.17,1.235)
    for i in range(8):
        y=.525+i*.276
        panel('dark',x,y,1.344,.227,.028,1.233,1.306)
        panel('steel',x-.49,y,.128,.120,.021,1.30,1.348)
        panel('cable',x-.13,y, .47,.132,.020,1.306,1.327)
        for k in range(2):
            a.box('steel',(x-.13,y-.04+k*.04,1.332),(.388,.018,.024))
        for t in range(3):
            a.box('cable',(x+.19+t*.12,y,1.32),(.078,.073,.028))
        panel('lit' if i%3 else 'amber',x+.544,y,.063,.029,.007,1.306,1.338)
    # Backplane, split fans and gland channels.
    panel('steel',x,1.54,1.51,2.57,.055,-1.297,-1.178)
    for y in [.50,1.53,2.58]:
        panel('cable',x,y,.75,.66,.102,-1.318,-1.294)
        a.cyl('dark',(x,y,-1.341),.288,.055,12,axis='z')
        for k in range(-1,2):
            a.box('steel',(x,y+k*.08,-1.373),(.47-.035*abs(k),.035,.030))
    for sx in [-1,1]:
        hose('cable',[(x+sx*.53,.42,-1.29),(x+sx*.605,.68,-1.342),(x+sx*.60,1.68,-1.351),
                      (x+sx*.54,2.84,-1.34),(x+sx*.38,3.027,-1.21)],.025,6)
    panel('cable',x,2.788,1.11,.20,.027,1.23,1.315)
# Shared overhead socket, bolts and isolators. Bridge lands at z=0, y=3.30.
plate('dark',3.171,1.23,.86,.075,t=.181)
for x in [-.27,.27]:
    a.cyl('steel',(x,3.235,0),.154,.128,10)
    a.cyl('cable',(x,3.300,0),.101,.113,10)
save(a,'archive-rack')

a=Asset('M14 / chemins de câbles au plafond');a.bevel=False
# 20.52 m between bays. Upper fixings contact the real 8m ceiling.
for x in [-.27,.27]:
    pts=[(x,3.32,-10.26),(x,4.23,-10.26),(x,6.45,-10.20),(x,6.92,-9.98),
         (x,7.17,-9.52),(x,7.22,-8.99),(x,7.22,8.99),(x,7.17,9.52),
         (x,6.92,9.98),(x,6.45,10.20),(x,4.23,10.26),(x,3.32,10.26)]
    hose('cable',pts,.092,10)
    for z in [-10.26,10.26]:
        for y in [4.18,5.1,6.06]:a.cyl('steel',(x,y,z),.120,.121,8)
    for z in [-7.2,-2.4,2.4,7.2]:a.cyl('lit',(x,7.22,z),.098,.39,8,axis='z')
for z in [-9,-6,-3,0,3,6,9]:
    plate('steel',7.99,.84,.30,.036,z=z,t=.08)
    for x in [-.48,.48]:
        a.bar('steel',(x,7.12,z),(x*.757,7.97,z),.032,seg=6)
    plate('dark',7.147,1.04,.226,.03,z=z,t=.083)
# Open sided tray seen from both sides: edge channels and crossbars support the looms.
for x in [-.473,.473]:a.box('steel',(x,7.137,0),(.085,.108,18.19))
for z in range(-9,10):a.box('steel',(0,7.09,z),(.88,.057,.091))
save(a,'archive-rack-bridge')
