"""Control reactor of M13, built within the existing machine volume."""
import json, math, pathlib, sys
import bpy,bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / noyau de contrôle');a.bevel=False
def ring(k,y,r,h,seg=32):
    a.lathe(k,(0,y,0),[(r-.19,-h/2),(r,-h*.35),(r,h*.35),(r-.14,h/2)],seg)
# Machined foundation with open maintenance recesses and a stiffening collar.
a.cyl('base',(0,.216,0),3.37,.422,seg=36,r2=3.30)
a.cyl('steel',(0,.52,0),3.22,.19,seg=36,r2=3.10)
a.cyl('base',(0,1.10,0),2.98,1.09,seg=28,r2=2.84)
ring('steel',1.55,3.019,.31)
a.cyl('body',(0,1.65,0),2.3,.51,seg=28,r2=1.86)
# Recessed central canister stays in place after shutdown.
a.lathe('body',(0,0,0),[(1.28,1.76),(1.24,2.4),(.93,2.75),(.8,3.5),(.74,16.9),(1.04,18.1),(1.21,18.53),(1.29,19.1)],28)
for y in [2.4,6.45,11.0,15.55,18.45]:
    ring('steel',y,1.46,.28,24)
for y in [4.1,8.7,13.2,17.1]:
    a.torus('body',(0,y,0),2.03,.22,seg=28,tseg=6)
    a.torus('pulse',(0,y+.045,0),1.81,.079,seg=28,tseg=6)
    for i in range(4):
        t=i*math.tau/4+math.pi/4
        a.bar('steel',(math.cos(t)*1.75,y,math.sin(t)*1.75),(math.cos(t)*2.65,y+.32,math.sin(t)*2.65),.11,seg=6)
for i in range(4):
    t=i*math.tau/4+math.pi/4
    def p(r,y,d=0): return (r*math.cos(t)-d*math.sin(t),y,r*math.sin(t)+d*math.cos(t))
    yaw=math.pi/2-t
    # Splayed anchors, external cooling return and inspection panels.
    a.box('steel',p(2.84,.61),(.81,.37,.71),yaw=yaw)
    for j in [-1,1]:
        a.cyl('base',p(2.93,.817,j*.24),.072,.10,seg=6)
    a.bar('steel',p(2.78,1.44),p(2.69,18.93),.17,seg=6)
    a.bar('body',p(2.65,1.54,.22),p(2.57,18.63,.22),.09,seg=6)
    for y in [3.15,6.85,10.55,14.25,17.99]:
        a.box('base',p(2.71,y),(.55,.35,.41),yaw=yaw)
        a.box('steel',p(2.74,y+.061),(.57,.120,.42),yaw=yaw)
    a.pipe('sleeve',[p(2.27,1.89,.36),p(2.68,2.14,.36),p(2.88,2.48,.36),p(2.91,3.1,.36),p(2.91,17.59,.36),p(2.83,18.22,.36),p(2.48,18.78,.36),p(2.31,18.98,.36)],.118,seg=8)
    for y in [2.82,5.02,9.0,13.0,17.40,18.25]:
        a.box('steel',p(2.83,y,.27),(.49,.12,.28),yaw=yaw)
    a.bar('pulse',p(.80,4.27),p(.80,6.22),.047,seg=6)
    a.bar('pulse',p(.80,6.70),p(.80,10.80),.047,seg=6)
    a.bar('pulse',p(.80,11.20),p(.80,15.32),.047,seg=6)
    a.bar('pulse',p(.80,15.80),p(.80,17.9),.047,seg=6)
    # Porcelain slots on the edge of the titanium terminal box.
    a.box('body',p(2.84,1.18),(.64,.55,.31),yaw=yaw)
    for y in [.99,1.11,1.23,1.35]: a.box('steel',p(3.018,y),(.44,.033,.062),yaw=yaw)
    a.box('status',p(2.995,1.45),(.28,.060,.062),yaw=yaw)
# Upper flange and cap, with closed service panels and backed ventilation.
a.cyl('body',(0,19.09,0),2.86,1.18,seg=36,r2=3.23)
ring('steel',19.74,3.24,.39)
a.cyl('base',(0,20.18,0),3.04,.61,seg=36,r2=2.37)
a.cyl('steel',(0,20.57,0),1.82,.31,seg=24,r2=1.66)
for i in range(12):
    t=i*math.tau/12
    a.cyl('base',(math.cos(t)*2.88,19.99,math.sin(t)*2.88),.096,.18,seg=6)
    a.box('steel',(math.cos(t)*2.44,20.10,math.sin(t)*2.44),(.31,.28,.69),yaw=math.pi/2-t)
pal={'base':(.22,.25,.29),'steel':(.54,.58,.59),'body':(.37,.45,.47),'sleeve':(.31,.28,.25),'pulse':(.85,.28,.48),'status':(.72,.55,.30)}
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
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/control-core.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m13_control_core.py')))
