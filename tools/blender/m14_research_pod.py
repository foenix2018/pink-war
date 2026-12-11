"""Convergence / sealed neural interface pod, modelled in metres."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M14 / interface neurale');a.bevel=False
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



# Insulated plinth, slab anchors, seal and removable service skirt.
for y,w,d,c,t,mat in [(0.08,2.77,2.69,.29,.16,'steel'),(.28,2.64,2.54,.28,.29,'slate'),
 (.468,2.52,2.39,.24,.13,'ivory'),(.548,2.32,2.19,.25,.07,'slate')]:
    plate(mat,y,w,d,c,t=t)
for x in [-1.10,1.10]:
    for z in [-1.12,1.12]:
        plate('slate',.171,.23,.22,.025,x,z,.025)
        plate('steel',.193,.095,.089,.021,x,z,.026)
# Frame follows the beveled glass; the opaque rear is a service spine.
ring=clip(0,0,2.18,2.07,.31)
def frame(i,j,y,h,r=.067,mat='steel'):
    x,z=ring[i]; X,Z=ring[j]
    hose(mat,[(x,y,z),(X,y+h,Z)],r,6)
for i,(x,z) in enumerate(ring):
    hose('slate',[(x,.56,z),(x,2.54,z),(x*.95,2.71,z*.95)],.067,6)
    plate('steel',.62,.157,.157,.033,x,z,.12)
for i in range(1,8):
    j=(i+1)%8
    for y in [.65,2.47]: frame(i,j,y,0,.065)
    # Closed, individually sealed panes. No opaque blue occupant or lamp inside.
    x,z=ring[i]; X,Z=ring[j]
    hull('glass', [[(x*.995,.66,z*.995),(X*.995,.66,Z*.995),(X*.995,2.466,Z*.995),(x*.995,2.466,z*.995)],
                   [(x*1.005,.66,z*1.005),(X*1.005,.66,Z*1.005),(X*1.005,2.466,Z*1.005),(x*1.005,2.466,z*1.005)]])
panel('slate',0,1.57,1.66,1.98,.11,-1.055,-.89)
for y in [1.01,1.20,1.39,1.58,1.77,1.96,2.15]:
    a.box('ivory',(0,y,-.883),(1.26,.06,.085))
# Stacked lid and removable electronics drawer with indicator.
for y,w,d,c,t,mat in [(2.55,2.37,2.23,.29,.13,'slate'),(2.69,2.46,2.30,.27,.15,'ivory'),
 (2.82,2.29,2.08,.24,.13,'steel'),(2.95,1.76,1.52,.23,.19,'slate')]:
    plate(mat,y,w,d,c,t=t)
panel('slate',.18,2.72,1.17,.23,.047,1.10,1.168)
panel('lit',.18,2.716,.89,.06,.026,1.168,1.178)
for x in [-.94,.98]: panel('copper',x,2.72,.13,.115,.016,1.085,1.150)
for x in [-.79,.79]:
    for z in [-.52,.52]: plate('steel',3.052,.22,.22,.049,x,z,.04)
# Empty anthropometric cradle and head sensor. No occupant identity implied.
hose('steel',[(0,.55,-.39),(0,.80,-.39),(0,1.36,-.62),(0,2.06,-.61)],.114,8)
hose('steel',[(-.64,.61,-.39),(.64,.61,-.39)],.072,8)
hull('slate', [[(x,y,z) for x,y in clip(0,1.46,1.08,1.34,.19)] for z in [-.66,-.48]])
# Inclined bolsters guide the shoulders; arm supports mounted to the cradle.
for x in [-.41,.41]:
    panel('ivory',x,1.57,.14,.86,.06,-.49,-.40)
    hose('steel',[(x,1.26,-.46),(x*1.34,1.18,-.34),(x*1.34,1.11,.16)],.054,7)
    plate('slate',1.14,.20,.63,.055,x*1.34,-.065,.105)
plate('ivory',.81,1.05,.86,.20,0,-.04,.17)
panel('steel',0,2.20,.64,.20,.059,-.54,-.27)
hose('steel',[(-.45,2.05,-.36),(-.39,2.24,-.30),(0,2.37,-.24),(.39,2.24,-.30),(.45,2.05,-.36)],.054,8)
for x in [-.40,.40]:
    panel('copper',x,2.064,.135,.16,.022,-.36,-.26)
    panel('lit',x,2.064,.065,.09,.014,-.26,-.25)
# Two service loops terminate in bolted flanges at both ends.
for x in [-1.09,1.09]:
    k=1 if x>0 else -1
    for y,z in [(.37,-.72),(2.65,-.69)]:
        plate('steel',y,.23,.27,.05,x,z,.13)
    hose('copper',[(x,.37,-.71),(x+k*.15,.45,-.75),(x+k*.22,.64,-.91),
     (x+k*.22,2.25,-.91),(x+k*.15,2.53,-.77),(x,2.65,-.69)],.071,8)
    for y in [.99,1.78,2.32]:
        a.box('steel',(x+k*.154,y,-.91),(.28,.071,.149))
    for z in [-.94,-.66,-.38,-.1,.18]:
        a.box('steel',(x+k*.254,.306,z),(.066,.077,.113))
# A door handle with a real break from the glass.
hose('steel',[(.72,1.19,1.04),(.72,1.23,1.142),(.72,1.58,1.142),(.72,1.62,1.04)],.037,7)
pal={'slate':(.25,.33,.36),'ivory':(.79,.80,.71),'steel':(.53,.61,.63),'copper':(.45,.30,.23),'lit':(.48,.78,.85),'glass':(.47,.68,.73)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m14/research-pod.pwm.gz',{o.data.materials[0].name:{'alpha':.16 if o.data.materials[0].name=='glass' else 1} for o in objects},'m14_research_pod.py')))
