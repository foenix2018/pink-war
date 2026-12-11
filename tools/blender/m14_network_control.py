"""Convergence / Three compact mounted network isolators."""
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



pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'red':(.43,.17,.19),'cable':(.12,.14,.16),'lit':(.48,.78,.85)}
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_network_control.py')))


# The wall's face is 0.28 m behind the B station origin.
a=Asset('M14 / isolateur réseau');a.bevel=False
panel('steel',0,1.20,.634,.63,.064,-.288,-.207)
panel('dark',0,1.21,.602,.563,.052,-.212,.127)
panel('steel',0,1.225,.558,.513,.046,.118,.165)
panel('dark',0,1.225,.493,.425,.033,.162,.188)
# Recessed monitor bezel and an independent physical cutout handle.
panel('steel',0,1.323,.450,.215,.022,.184,.202)
panel('dark',0,1.323,.421,.189,.014,.195,.211)
panel('dark',-.078,1.115,.227,.098,.021,.185,.217)
panel('red',-.078,1.115,.170,.061,.017,.216,.263)
panel('steel',.132,1.115,.092,.073,.012,.185,.214)
panel('lit',.132,1.115,.062,.025,.008,.214,.221)
for x in [-.276,.276]:
    for y in [1.035,1.432]:
        a.cyl('steel',(x,y,.173),.018,.027,8,axis='z')
for x,q in [(-.185,-1),(.185,1)]:
    a.cyl('steel',(x,.975,.06),.039,.061,8)
    hose('cable',[(x,.948,.06),(x,.908,.05),(x+q*.032,.903,.012),
                   (x+q*.04,.908,-.092),(x+q*.04,.912,-.191),(x+q*.04,.918,-.289)],.019,8)
    panel('steel',x+q*.04,.918,.072,.054,.013,-.289,-.247)
save(a,'network-control')
