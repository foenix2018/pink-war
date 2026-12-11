"""Convergence / Administration clearance terminal and cabled credentials drawer."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M14 / poste des habilitations');a.bevel=False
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



# Counter mouldings are fused by material. Back connects into a service rack.
for x in [-.84,.85]:
    plate('steel',.07,.42,.76,.07,x,.01,.115)
    panel('dark',x,.55,.31,.93,.068,-.31,.27)
    panel('steel',x,.56,.27,.87,.049,.27,.319)
plate('dark',1.002,2.50,.97,.11,0,0,.138)
plate('steel',1.079,2.47,.94,.13,0,0,.038)
panel('steel',0,.76,1.59,.18,.05,-.36,-.23)
for x in [-.48,.24,.89]:
    panel('dark',x,1.0,.14,.12,.038,-.452,-.392)
# Monitor has separate rear shell, bezel, machined foot and visible backside connector.
plate('dark',1.112,.55,.32,.067,-.42,-.22,.046)
panel('steel',-.42,1.234,.13,.23,.028,-.273,-.181)
panel('dark',-.42,1.487,.89,.56,.048,-.31,-.081)
panel('steel',-.42,1.487,.87,.54,.045,-.081,-.062)
panel('dark',-.42,1.487,.77,.44,.032,-.062,-.045)
for x in [-.72,-.55,-.29,-.12]:
    a.box('steel',(x,1.50,-.315),(.072,.245,.031))
# Deck console and keys, reader cradle and a credential cartridge in an open drawer.
plate('dark',1.106,.71,.30,.042,-.42,.235,.039)
for v in [0,1,2]:
    for q in range(10):
        a.box('steel',(-.717+q*.067,1.136,.16+v*.061),(.052,.026,.043))
plate('steel',1.118,.45,.32,.054,.484,-.026,.065)
plate('dark',1.158,.40,.267,.047,.484,-.026,.023)
plate('red',1.179,.224,.139,.043,.481,-.003,.015)
plate('steel',1.189,.071,.061,.008,.441,-.003,.005)
a.box('lit',(.625,1.174,-.086),(.045,.018,.027))
# Right-side rack cabinet, including rack ears, intake grille and individual patch ports.
x=.91
panel('dark',x,.51,.55,.90,.079,-.53,.29)
panel('steel',x,.51,.48,.84,.065,.285,.32)
for y in [.384,.56,.734]:
    panel('dark',x,y,.387,.128,.021,.322,.357)
    for k in range(6):a.box('steel',(x-.145+k*.052,y,.368),(.032,.026,.023))
    a.box('lit',(x+.155,y,.371),(.020,.025,.025))
# Conduit between display and cabinet; conductors end at built-in sockets.
for i in range(2):
    o=i*.073
    hose('cable',[(-.53+o,1.353,-.307),(-.53+o,1.29,-.396),(-.50+o,1.12,-.429),
      (-.41+o,1.025,-.491),(.56+o,1.025,-.491),(.77+o,.911,-.554),(.77+o,.82,-.547)],.019,7)
    a.box('steel',(-.53+o,1.353,-.327),(.057,.066,.049))
    a.box('steel',(.77+o,.82,-.548),(.055,.058,.050))
for x in [-.11,.26,.56]:
    a.box('steel',(x,1.017,-.495),(.037,.045,.112))
pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'red':(.43,.17,.19),'cable':(.12,.14,.16),'lit':(.48,.78,.85)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m14/admin-badge.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_admin_badge.py')))
