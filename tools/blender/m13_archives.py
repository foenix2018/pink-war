"""Entrance cladding and service luminaires for Archives PINK, in metres."""
import json, pathlib, sys
import bpy, bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset, G
a=Asset('M13 / Archives PINK');a.bevel=False
def hull(k,rings):
    bm=a.bm(k)
    rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for low,high in zip(rings,rings[1:]):
        for i in range(len(low)):
            j=(i+1)%len(low)
            bm.faces.new([low[i],low[j],high[j],high[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def clip(x,y,w,h,c):
    l,r,b,t=x-w/2,x+w/2,y-h/2,y+h/2
    return [(l+c,b),(r-c,b),(r,b+c),(r,t-c),(r-c,t),(l+c,t),(l,t-c),(l,b+c)]
def panel(k,outline,back,front):
    hull(k,[[(x,y,z) for x,y in outline] for z in [back,front]])
def plate(k,x,y,w,h,c,back,front):
    panel(k,clip(x,y,w,h,c),back,front)
# Flush rainscreen modules: the wall, floor and arch are still the original physical envelope.
plate('wall-dark',0,3.54,4.76,6.82,.33,-.105,.18)
for u in [-1,1]:
    panel('wall-steel',[(u*x,y) for x,y in [(.29,.26),(1.93,.26),(2.09,.49),(2.09,5.87),(1.36,6.74),(.29,6.74)]],.16,.255)
    plate('wall-dark',u*1.17,4.53,1.08,1.76,.17,.25,.285)
    for i in range(7):
        a.box('wall-steel',(u*1.17,3.9+i*.201,.296),(.87,.071,.061))
    plate('wall-dark',u*1.15,1.61,.80,1.98,.12,.25,.277)
    plate('wall-steel',u*1.15,1.61,.71,1.87,.09,.275,.311)
    a.box('wall-dark',(u*1.36,1.48,.331),(.065,.30,.055))
    for j in [1.01,2.2]:
        a.box('wall-steel',(u*.82,j,.322),(.10,.09,.06))
for u in [-.16,.16]:
    a.box('wall-steel',(u,3.63,.32),(.10,6.46,.11))
a.box('wall-dark',(0,3.74,.35),(.265,.87,.15))
a.box('wall-lens',(0,3.75,.433),(.10,.61,.038))
# Top-mounted hood projects light down the installed panel, not across the path.
panel('wall-steel',clip(0,5.83,1.66,.44,.10),.178,.58)
a.box('wall-dark',(0,5.67,.497),(1.54,.20,.32))
a.box('wall-wash',(0,5.561,.515),(1.26,.028,.245))
# Suspended two-strip luminaires: housings, heat slots, mounts and restrained diffusers.
def body(k,Y,W,D,C):
    return [(x,Y,z) for x,z in clip(0,0,W,D,C)]
hull('lamp-dark',[body('',-.104,.59,3.19,.18),body('',.12,.73,3.35,.20),body('',.21,.57,3.19,.165)])
for x in [-.215,.215]:
    a.box('lamp-steel',(x,-.100,0),(.075,.070,2.83))
for x in [-.112,.112]:
    a.box('lamp-lens',(x,-.118,0),(.141,.026,2.62))
    for z in [-1.12,-.56,0,.56,1.12]:
        a.box('lamp-steel',(x,.144,z),(.15,.061,.095))
for z in [-1.12,1.12]:
    a.box('lamp-steel',(0,.8,z),(.282,.935,.094))
    a.box('lamp-dark',(0,1.25,z),(.462,.104,.294))
    a.box('lamp-dark',(0,.34,z),(.395,.115,.22))
    a.box('lamp-steel',(0,.211,z),(.455,.13,.282))
for z in [-1.53,1.53]:
    a.box('lamp-steel',(0,-.045,z),(.53,.19,.12))
palette={'dark':(.22,.26,.30),'steel':(.53,.59,.63),'lens':(.71,.81,.82),'wash':(.71,.81,.82)}
objects=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*palette[mat.split('-')[1]],1);me.materials.append(m)
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.60,(v if axis==2 else h)*.60)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/archives.pwm.gz',{o.data.materials[0].name:{'alpha':1} for o in objects},'m13_archives.py')))
