"""Rebuild Creuset manipulator: blender -b -t 2 -P tools/m01-creuset-machine.py."""
import bpy, json, math, sys
from pathlib import Path
from mathutils import Vector
base=Path(__file__).resolve().parents[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
parts=[]
palette={'steel':(.34,.38,.42,1),'dark':(.06,.08,.09,1),'trim':(.62,.67,.67,1),'frame':(.19,.21,.23,1),'lowwhite':(.82,.91,.92,1),'rose':(.9,.06,.36,1)}
mats={}
for k,c in palette.items():
    m=bpy.data.materials.new(k);m.diffuse_color=c;mats[k]=m
def v(p): return Vector((p[0],-p[2],p[1]))
def mark(o,name,k,phase,b):
    o.name=name;o.data.materials.append(mats[k]);o["motion_group"]=phase;parts.append((o,k,phase))
    if b:
        bev=o.modifiers.new('Machined chamfer','BEVEL');bev.width=b;bev.segments=1
def box(name,k,p,size,phase=0,b=.045,along=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=v(p))
    o=bpy.context.object;o.scale=(size[0],size[2],size[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if along:o.rotation_mode='QUATERNION';o.rotation_quaternion=v(along).to_track_quat('Z','Y')
    mark(o,name,k,phase,b)
def cylinder(name,k,a,b,r,phase=0,n=12,ch=.025):
    a,b=v(a),v(b);d=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=d.length,location=(a+b)*.5)
    o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y')
    mark(o,name,k,phase,ch)
def spar(name,k,a,b,w,d,phase):
    box(name,k,[(x+y)*.5 for x,y in zip(a,b)],(w,math.dist(a,b),d),phase,.09,[y-x for x,y in zip(a,b)])
def pivot(name,x,y,r,phase):
    cylinder(name,'dark',(x,y,-.55),(x,y,.55),r,phase)
    for s in [-1,1]:
        cylinder(name+' plate','trim',(x,y,s*.53),(x,y,s*.68),r*.84,phase)
        cylinder(name+' hub','frame',(x,y,s*.67),(x,y,s*.73),r*.39,phase,n=8)
        for j in range(6):
            a=math.tau*j/6;X=x+math.cos(a)*r*.60;Y=y+math.sin(a)*r*.60
            cylinder(name+' bolt','dark',(X,Y,s*.67),(X,Y,s*.725),r*.087,phase,n=6,ch=0)
cylinder('Anchor block','frame',(0,.93,0),(0,1.22,0),1.02,0,16)
cylinder('Turntable','trim',(0,1.22,0),(0,1.56,0),.80,0,16)
cylinder('Damper','dark',(0,1.56,0),(0,1.84,0),.67,0,16)
box('Motion cradle','steel',(0,2.01,0),(1.15,.88,1.26),1,.12)
pivot('Shoulder',0,2.25,.62,1)
a=(0,2.27,0);b=(.79,4.14,0);c=(2.93,3.98,0);d=(3.53,3.08,0)
for k,(p,q) in enumerate([(a,b),(b,c),(c,d)]):
    phase=1 if k!=2 else 2
    spar('Spine','steel',p,q,[.72,.69,.38][k],[.80,.70,.50][k],phase)
    for s in [-1,1]:
        def shift(e,dy=0):return(e[0],e[1]+dy,e[2]+s*[.48,.41,.29][k])
        spar('Stamped side plate','frame',shift(p),shift(q),[.36,.40,.25][k],.12,phase)
        g=tuple((u+v)*.5 for u,v in zip(p,q))
        cylinder('Hydraulic collar','dark',shift(p,-.16),shift(g,-.16),.15,phase)
        cylinder('Hydraulic ram','trim',shift(g,-.16),shift(q,-.16),.102,phase)
        if k<2:spar('Status strip','lowwhite',shift(g,.02),shift(tuple((u+v)*.5 for u,v in zip(g,q)),.02),.054,.031,phase)
pivot('Elbow',b[0],b[1],.46,1)
pivot('Wrist',c[0],c[1],.45,2)
box('Endplate','dark',d,(.67,.43,.70),2,.08)
for s in [-1,1]:
    box('Force jaw','steel',(3.53,2.82,s*.33),(.33,.56,.14),2)
    box('Force jaw pad','dark',(3.53,2.62,s*.27),(.29,.12,.19),2)
box('Optical endpoint','rose',(3.53,2.83,0),(.19,.10,.19),2,.018)
bpy.ops.wm.save_as_mainfile(filepath=str(base/'assets'/'m01-creuset-machine.blend'))
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get();batches={}
for o,k,p in parts:
    g=batches.setdefault((k,p), [[],[]]); evaluated=o.evaluated_get(deps)
    mesh=evaluated.to_mesh();mesh.calc_loop_triangles()
    off=len(g[0])//3
    for vtx in mesh.vertices:
        w=o.matrix_world@vtx.co;g[0].extend(round(u,4) for u in (w.x,w.z,-w.y))
    for tri in mesh.loop_triangles:g[1].extend(off+i for i in tri.vertices)
    evaluated.to_mesh_clear()
data=[[k,p,*g] for (k,p),g in batches.items()]
(base/'dist'/'m01-creuset-art-data.js').write_text('// Generated from tools/m01-creuset-machine.py; do not hand-edit.\nexport const MACHINE='+json.dumps(data,separators=(',',':'))+';\n')
