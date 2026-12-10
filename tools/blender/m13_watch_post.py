"""A reusable housing for the fictional, static control masts in ORDRE chapter 13."""
import json,math,pathlib,sys
import bpy,bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / vigie technique ORDRE');a.bevel=False
def hull(mat,rings):
    bm=a.bm(mat)
    rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for low,high in zip(rings,rings[1:]):
        for i in range(len(low)):
            j=(i+1)%len(low)
            bm.faces.new([low[i],low[j],high[j],high[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def shape(w,d,y,c):
    x,z=w/2,d/2
    return [(u,y,v) for u,v in [(x-c,z),(-x+c,z),(-x,z-c),(-x,-z+c),(-x+c,-z),(x-c,-z),(x,-z+c),(x,z-c)]]
def stack(mat,edges):
    hull(mat,[shape(w,d,y,c) for y,w,d,c in edges])
stack('concrete',[(0,1.56,1.59,.18),(.12,1.56,1.59,.18),(.29,1.27,1.22,.14)])
stack('steel',[(.28,1.18,1.18,.16),(.44,1.05,1.05,.14),(1.34,.83,.88,.13),(5.09,.69,.74,.12),(5.45,.61,.65,.11)])
stack('trim',[(5.35,.72,.69,.15),(5.58,1.40,1.41,.22),(5.82,1.52,1.48,.24)])
stack('steel',[(5.82,1.50,1.45,.22),(5.97,1.47,1.41,.17),(6.09,1.47,1.41,.17)])
stack('trim',[(6.38,1.43,1.41,.17),(6.55,1.53,1.52,.23),(6.63,1.39,1.39,.22)])
for s in [-1,1]:
    a.box('glass',(0,6.225,s*.596),(1.11,.34,.036))
    a.box('glass',(s*.596,6.225,0),(.036,.34,1.10))
    for q in [-1,1]:a.box('steel',(s*.60,6.22,q*.60),(.095,.39,.095))
    a.box('trim',(s*.37,.91,.435),(.065,1.03,.099))
    a.box('trim',(s*.325,3.98,.365),(.13,2.4,.079))
    a.box('steel',(s*.29,.70,.50),(.075,.35,.078))
    a.box('steel',(0,5.94,s*.66),(.91,.10,.10))
    a.cyl('steel',(s*.52,.31,.52),.054,.05,seg=6)
    a.cyl('steel',(s*.52,.31,-.52),.054,.05,seg=6)
    a.box('trim',(s*.30,6.22,s*.29),(.34,.32,.38))
    a.box('lens',(0,6.19,s*.555),(.26,.17,.047))
a.box('trim',(0,6.13,0),(.62,.27,.68))
a.box('steel',(0,.79,.506),(.56,1.08,.12))
a.box('trim',(.20,.83,.589),(.115,.19,.065))
for y in [2.67,3.02,3.37,3.72]:
    a.box('trim',(0,y,-.395),(.48,.042,.084))
a.cyl('trim',(0,6.66,-.28),.11,.08,seg=8)
a.cyl('lens',(0,6.73,-.28),.084,.092,seg=8)
pal={'concrete':(.35,.34,.32),'steel':(.38,.43,.45),'trim':(.22,.25,.27),'glass':(.25,.37,.44),'lens':(.61,.43,.25)}
objects=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.39,(v if axis==2 else h)*.39)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/watch-post.pwm.gz',{m:{'alpha':1} for m in pal},'m13_watch_post.py')))
