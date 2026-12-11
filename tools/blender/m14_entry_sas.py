"""Convergence / entry scanner on the existing access deck."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M14 / portique de contrôle');a.bevel=False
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


# Open scanner at a pedestrian entrance. Posts and soffit use the same local datum as the collision file.
for q in [-1,1]:
    x=q*3.23
    plate('concrete',.164,1.57,1.76,.18,x,t=.31)
    plate('steel',.321,1.33,1.50,.14,x,t=.11)
    hull('dark',[[(xx,yy,zz) for xx,zz in clip(x,0,w,d,c)] for yy,w,d,c in [(.365,1.17,1.27,.14),(.56,1.23,1.34,.14),(3.86,.97,1.07,.12),(4.36,1.19,1.14,.11)]])
    panel('steel',x,2.38,.88,3.83,.11,.520,.673)
    panel('dark',x,2.44,.72,3.30,.09,.664,.693)
    panel('steel',x,2.29,.57,1.66,.08,.690,.731)
    for i in range(6):
        a.box('dark',(x,1.58+i*.154,.742),(.42,.062,.032))
    panel('hazard',x,.977,.58,.26,.061,.686,.739)
    for i in range(3):a.box('dark',(x+(i-1)*.153,.988,.746),(.056,.178,.018),tilt=('Y',.47))
    panel('dark',x,3.71,.56,.46,.066,.687,.751)
    panel('signal',x,3.71,.384,.112,.035,.751,.77)
    for sx in [-1,1]:
        for z in [-.64,.64]:a.cyl('steel',(x+sx*.55,.397,z),.07,.093,6)
    for y in [1.01,2.31,3.77]:
        xx=x-q*.533
        a.box('steel',(xx,y,-.235),(.25,.178,.46))
        a.box('dark',(xx-q*.126,y,-.235),(.095,.135,.303))
        a.box('signal',(xx-q*.177,y,-.235),(.028,.073,.185))
    hose('dark',[(x,.51,-.47),(x+q*.17,.73,-.52),(x+q*.24,1.02,-.56),(x+q*.24,3.48,-.56),
                (x+q*.18,3.88,-.54),(x,4.35,-.49)],.068,8)
    for y in [1.08,1.86,3.39]:a.box('steel',(x+q*.24,y,-.541),(.27,.083,.15))
    # Diagonal braces welded into the upper header.
    a.bar('steel',(x,3.49,-.41),(x-q*.78,4.38,-.41),.091,seg=6,square=True)
# Header frame and clear underside: no doors or fictitious collision across the lane.
plate('dark',4.623,7.63,1.56,.19,t=.53)
plate('steel',4.948,7.47,1.47,.15,t=.122)
panel('steel',0,4.616,6.99,.53,.105,.74,.819)
panel('dark',0,4.617,3.31,.39,.076,.807,.871)
for x in [-2.20,2.20]:
    panel('dark',x,4.623,.88,.352,.062,.801,.85)
    panel('signal',x,4.626,.652,.087,.025,.849,.859)
    for dz in [-.33,.33]:
        a.box('steel',(x,4.31,dz),(.77,.176,.26))
        a.box('signal',(x,4.210,dz),(.56,.036,.13))
for x in [-2.95,-1.62,1.62,2.95]:
    a.box('dark',(x,4.98,0),(.09,.084,1.17))
pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'concrete':(.35,.39,.39),'hazard':(.68,.47,.21),'signal':(.64,.27,.39)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m14/entry-sas.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_entry_sas.py')))
