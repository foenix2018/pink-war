"""Surface-mounted paired sliding leaves, header and recessed rail kit."""
import json,pathlib,sys
import bpy,bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
compact='--compact' in sys.argv
a=Asset('Pink Wars / Porte du complexe PINK');a.bevel=False
def panel(k,x,y,w,h,c,z1,z2):
    l,r,b,t=x-w/2,x+w/2,y-h/2,y+h/2
    pts=[(l+c,b),(r-c,b),(r,b+c),(r,t-c),(r-c,t),(l+c,t),(l,t-c),(l,b+c)]
    bm=a.bm(k);ring=[[bm.verts.new(G(x,y,z)) for x,y in pts] for z in [z1,z2]]
    for i in range(len(pts)):
        j=(i+1)%len(pts);bm.faces.new([ring[0][i],ring[0][j],ring[1][j],ring[1][i]])
    bm.faces.new(ring[0][::-1]);bm.faces.new(ring[1])
# Two mirrored original-sized leaves, with the dimensions matching physical obstacles.
panel('leaf-shell',0,1.779,3.98,3.49,.18,-.135,.135)
for side in [-1,1]:
    def fit(mat,x,y,w,h,c,z1,z2):
        panel('leaf-'+mat,x,y,w,h,c,z1*side,z2*side)
    if not compact:
        fit('dark',0,1.78,3.82,3.34,.16,.126,.160)
        fit('shell',0,1.78,3.71,3.19,.15,.158,.185)
    for x in [-1.62,1.62]:
        fit('rail',x,1.78,.096,2.95,.021,.185,.210)
    fit('dark',0,1.78,2.38,1.14,.17,.184,.198)
    fit('insert',0,1.82,2.12,.84,.143,.197,.202)
    if not compact:
        fit('rail',0,1.434,2.04,.052,.018,.202,.215)
        fit('rail',0,2.217,2.04,.052,.018,.202,.215)
        for x in [-1.04,1.04]:
            fit('rail',x,1.825,.057,.77,.018,.202,.214)
    for x in ([1.31] if compact else [-1.31,1.31]):
        fit('dark',x,1.31,.11,.332,.024,.195,.228)
    fit('dark',0,.52,1.97,.16,.032,.183,.199)
    for x in ([] if compact else [-.84,-.58,-.32,-.06,.20,.46,.72]):
        fit('rail',x,.52,.153,.045,.012,.199,.221)
# Track 16.4 m, held against the return walls; no bulky frames across the walking floor.
a.box('frame-dark',(0,3.584,.245),(16.52,.213,.228))
a.box('frame-rail',(0,3.548,.17),(16.46,.050,.125))
for x in ([-7.88,-4.41,4.41,7.88] if compact else [-7.88,-6.12,-4.41,4.41,6.12,7.88]):
    panel('frame-rail',x,3.59,.36,.25,.041,.27,.39)
    if not compact:a.box('frame-dark',(x,3.462,.298),(.166,.103,.119))
panel('frame-dark',0,3.645,1.41,.28,.044,.036,.18)
panel('frame-rail',0,3.62,.99,.14,.026,.008,.035)
pal={'dark':(.22,.25,.30),'shell':(.52,.59,.65),'rail':(.60,.66,.69),'insert':(.24,.43,.48)}
objs=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.60,(v if axis==2 else h)*.60)
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat.split('-')[1]],1);me.materials.append(m)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objs.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objs,root/('dist/assets/m13/motor-doors'+('-compact' if compact else '')+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objs},'m13_gates.py')))
