"""Convergence / Administration watch desk and Research passage control."""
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_admin_dispatch.py')))


# Watch desk / within the pre-existing fixed furniture collision footprint.
for q in [-1,1]:
    plate('steel',.051,.34,.82,.055,q*.62,.018,.10)
    panel('dark',q*.62,.54,.27,.87,.052,-.36,.349)
    panel('steel',q*.62,.54,.23,.79,.048,.347,.372)
plate('dark',.991,1.73,.97,.072,0,0,.137)
plate('steel',1.066,1.70,.96,.08,0,0,.036)
panel('steel',0,.553,1.12,.17,.041,-.342,-.30)
# Wall-side arm, monitor shell and bezel. Display is separately rendered by the game.
plate('dark',1.098,.38,.28,.044,.27,-.23,.035)
panel('steel',.27,1.20,.12,.19,.035,-.262,-.171)
panel('dark',.27,1.442,1.02,.52,.06,-.31,-.098)
panel('steel',.27,1.442,1.0,.496,.05,-.10,-.079)
panel('dark',.27,1.442,.91,.429,.026,-.08,-.064)
for i in range(7):
    a.box('steel',(-.045+i*.105,1.435,-.316),(.061,.192,.023))
plate('dark',1.104,.60,.24,.046,.28,.191,.043)
for i in range(8):
    for j in range(3):a.box('steel',(.033+i*.069,1.133,.128+j*.060),(.049,.021,.041))
# Communications module and dispatch paperwork.
plate('dark',1.121,.44,.38,.047,-.52,-.217,.061)
panel('steel',-.52,1.159,.35,.091,.028,-.116,-.074)
for x in [-.663,-.614,-.565,-.516,-.467]:a.box('dark',(x,1.160,-.062),(.026,.043,.027))
a.box('lit',(-.394,1.16,-.054),(.029,.020,.013))
plate('red',1.115,.35,.26,.039,-.52,.246,.046)
plate('steel',1.146,.276,.20,.021,-.51,.240,.016)
# Power unit integrated on the inner rear and two individually retained looms.
panel('dark',.48,.67,.59,.56,.066,-.41,-.09)
for i in range(4):a.box('steel',(.48,.493+i*.102,-.075),(.42,.041,.035))
for x in [-.62,.21,.33]:
    y=1.143 if x<0 else 1.359
    hose('cable',[(x,y,-.317),(x,y-.025,-.386),(x+.023,1.113,-.432),
     (x+.023,1.031,-.451),(x+.023,.947,-.452),(.43+(x+.2)*.10,.887,-.427),(.43+(x+.2)*.10,.836,-.418)],.016,6)
    a.box('steel',(x,y,-.338),(.05,.048,.048))
for x in [-.23,.09,.38]:a.box('steel',(x,.99,-.454),(.044,.045,.089))
save(a,'admin-dispatch')

# Compact control cabinet for the existing Research passage objective.
a=Asset('M14 / commande du passage Recherche');a.bevel=False
plate('steel',.056,.684,.656,.077,0,0,.102)
panel('dark',0,.588,.54,1.054,.077,-.273,.252)
for x in [-.245,.245]:panel('steel',x,.60,.096,.93,.025,-.288,.265)
panel('steel',0,1.248,.707,.416,.078,-.296,.217)
panel('dark',0,1.257,.61,.326,.059,.212,.244)
panel('steel',-.081,1.302,.394,.214,.029,.242,.265)
panel('dark',-.081,1.302,.364,.194,.022,.263,.274)
panel('red',.197,1.245,.137,.237,.024,.242,.287)
a.bar('steel',(.197,1.222,.283),(.197,1.288,.303),.023,seg=6)
a.cyl('dark',(.197,1.293,.303),.052,.061,8)
panel('lit',-.10,1.135,.24,.038,.014,.243,.258)
panel('steel',0,.623,.39,.348,.056,.25,.275)
for i in range(4):a.box('dark',(0,.52+i*.066,.282),(.32,.021,.029))
for x in [-.19,.19]:
    hose('cable',[(x,1.182,-.22),(x,1.09,-.298),(x*.95,.97,-.319),(x*.95,.36,-.319),(x,.23,-.279)],.022,6)
    for y in [.35,.96]:a.box('steel',(x*.95,y,-.313),(.074,.042,.063))
save(a,'admin-passage')
