"""One mechanically anchored cable tray feeds a pair of existing Archives PINK racks."""
import json, math, pathlib, sys
import bpy, bmesh
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset, G
compact='--compact' in sys.argv
a=Asset('M13 / desserte des baies');a.bevel=False
def tube(k,points,r,n=6):
    bm=a.bm(k);rings=[]
    if compact:n=5
    for i,p in enumerate(points):
        v=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(i-1,0)])
        v.normalize()
        u=v.cross(Vector((1,0,0))).normalized();w=v.cross(u)
        rings.append([bm.verts.new(G(*(Vector(p)+r*(math.cos(s*math.tau/n)*u+math.sin(s*math.tau/n)*w)))) for s in range(n)])
    for lo,hi in zip(rings,rings[1:]):
        for j in range(n):
            l=(j+1)%n;bm.faces.new([lo[j],lo[l],hi[l],hi[j]])
    if not compact:bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
# Tray profiles are seated directly beneath the original reinforced slab at Y+8.
for x in [-.24,.24]:
    a.box('metal',(x,7.15,-.66),(.07,.22,8.48))
    if not compact:a.box('metal',(x,7.235,-.66),(.13,.055,8.48))
for z in ([i*1.56-4.63 for i in range(6)] if compact else [i*.46-4.63 for i in range(18)]):
    a.box('metal',(0,7.064,z),(.54,.054,.091))
for z in ([-4.25,-.68,2.77] if compact else [-4.25,-1.69,.75,2.77]):
    for x in [-.29,.29]:
        a.box('mount',(x,7.59,z),(.074,.86,.077))
        a.box('mount',(x,7.976,z),(.23,.095,.193))
        if not compact:a.box('metal',(x,7.195,z),(.17,.145,.143))
    a.box('mount',(0,7.031,z),(.66,.079,.13))
for k,x,r in [('rubber',-.121,.040),('rubber',-.02,.046),('data',.102,.037)]:
    tube(k,[(x,7.128,-4.76),(x,7.128,3.54)],r)
# The rear glands and bent drops physically meet, and the mains never glow.
for z in [-4.25,2.75]:
    a.box('metal',(0,3.664,z-.51),(1.96,.088,.14))
    for x in [-.24,.24]:
        a.box('mount',(x,3.688,z-.24),(.088,.064,.60))
    for x in ([] if compact else [-.90,-.105,.105,.90]):
        a.box('mount',(x,3.629,z-.51),(.104,.095,.15))
    a.box('mount',(0,3.775,z),(.56,.175,.44))
    a.box('metal',(0,3.855,z),(.46,.064,.37))
    for k,x,r in [('rubber',-.143,.045),('rubber',-.015,.048),('data',.113,.036)]:
        pts=[(x,3.83,z),(x,4.73,z),(x,5.08,z-.031),(x,5.37,z-.14),(x,5.62,z-.322),(x,5.92,z-.44),(x,6.51,z-.48),(x,6.83,z-.44),(x,7.05,z-.30),(x,7.128,z-.05)]
        tube(k,[pts[i] for i in [0,1,3,5,8,9]] if compact else pts,r)
        if not compact or k=='data':a.cyl('metal',(x,3.90,z),r*1.67,.147,seg=6)
        if not compact:a.cyl('mount',(x,6.48,z-.48),r*1.46,.094,seg=6)
    a.box('mount',(0,7.075,z-.22),(.44,.102,.41))
    a.box('data',(0,3.85,z+.218),(.143,.039,.015))
materials={'metal':(.54,.59,.65),'mount':(.27,.31,.36),'rubber':(.13,.15,.18),'data':(.24,.36,.48)}
objs=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*materials[mat],1);me.materials.append(m)
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.60,(v if axis==2 else h)*.60)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objs.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objs,root/('dist/assets/m13/archive-wiring'+('-compact' if compact else '')+'.pwm.gz'),{k:{'alpha':1} for k in materials},'m13_archive_wiring.py')))
