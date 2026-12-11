"""Convergence / AEGIS communications room: radio desk, patch racks and logistics."""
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_transfer_radio.py')))


a=Asset('M14 / transmissions AEGIS');a.bevel=False
def east(k,z,y,w,h,c,x1,x2):
    hull(k,[[(X,yy,zz) for zz,yy in clip(z,y,w,h,c)] for X in [x1,x2]])
# Operator console on the north side, with a proper seating recess.
plate('steel',.856,2.38,.88,.095,t=.102)
for x in [-.98,.98]:
    panel('dark',x,.414,.33,.79,.05,-.431,.342)
    panel('steel',x,.449,.27,.39,.033,.340,.372)
    for i in range(3):a.box('cable',(x,.363+i*.078,.378),(.16,.034,.024))
plate('dark',.938,.67,.241,.035,z=.223,t=.039)
for j in range(3):
    for i in range(10):a.box('steel',(-.269+i*.055,.960,.145+j*.049),(.039,.012,.034))
# Headset on its rest, with an integral boom and a coiled lead to the radio.
hose('dark',[(.62,1.067,.21),(.64,1.18,.21),(.71,1.217,.21),(.78,1.18,.21),(.80,1.067,.21)],.025,8)
for x in [.623,.797]:a.cyl('steel',(x,1.078,.21),.045,.037,10,axis='x')
hose('cable',[(.800,1.054,.211),(.856,1.012,.21),(.89,1.0,.319),(.874,.963,.348),(.815,.928,.313)],.014,8)
plate('dark',.933,.203,.232,.045,x=.70,z=.208,t=.045)
panel('steel',0,1.091,.161,.335,.031,-.283,-.142)
panel('dark',0,1.405,1.128,.515,.066,-.268,-.107)
panel('steel',0,1.405,1.061,.451,.05,-.116,-.086)
panel('dark',0,1.405,1.018,.417,.031,-.092,-.069)
# Wall status display and functional rail, separate from the operator monitor.
panel('steel',0,2.335,2.21,.835,.082,-.646,-.520)
panel('dark',0,2.335,2.111,.734,.063,-.526,-.486)
panel('steel',0,2.335,1.976,.638,.046,-.493,-.466)
panel('dark',0,2.335,1.942,.604,.036,-.474,-.449)
panel('lit',.876,1.935,.099,.038,.007,-.500,-.478)
for q in [-1,1]:
    panel('cable',q*1.451,2.30,.52,1.48,.052,-.638,-.554)
    for j in range(4):a.box('steel',(q*1.451,1.86+j*.24,-.547),(.35,.051,.035))
# Seat oriented to the desk, with casters, separate back and armrests.
plate('steel',.075,.62,.575,.112,z=1.09,t=.074)
a.cyl('steel',(0,.286,1.09),.073,.407,10)
for x,z in [(-.23,.90),(.23,.90),(-.23,1.28),(.23,1.28)]:
    a.cyl('dark',(x,.056,z),.048,.095,8,axis='x')
plate('dark',.499,.61,.536,.10,z=1.09,t=.125)
panel('steel',0,.652,.16,.34,.026,1.302,1.410)
panel('dark',0,.871,.561,.53,.069,1.302,1.459)
for x in [-.287,.287]:
    panel('steel',x,.594,.051,.15,.014,.963,1.229)
    plate('dark',.681,.085,.276,.022,x=x,z=1.091,t=.050)
# RF and network patch racks; real bodies and fronts face the aisle.
for i,Z in enumerate([1.62,3.12]):
    east('dark',Z,1.20,1.05,2.34,.067,-2.846,-1.873)
    for q in [-1,1]:east('steel',Z+q*.478,1.18,.106,2.27,.022,-1.897,-1.813)
    for j,y in enumerate([.294,.579,.864,1.149,1.434,1.719,2.004]):
        east('steel',Z,y,.81,.213,.027,-1.9,-1.815)
        east('cable',Z-.092,y,.510,.135,.021,-1.822,-1.784)
        for k in range(4):
            a.box('dark',(-1.782,y,Z-.258+k*.104),(.029,.049,.043))
        east('lit',Z+.249,y,.113,.025,.008,-1.815,-1.781)
    for q in [-1,1]:
        x=-2.199+q*.168
        hose('cable',[(x,2.347,Z),(x,2.515,Z),(x,2.75,Z-.03),(x,3.047,Z-.141)],.027,8)
        a.cyl('steel',(x,2.38,Z),.048,.085,8)
# Patch bend and an identifiable antenna feed-through in the north wall.
a.box('steel',(-2.218,3.10,1.48),(.34,.103,3.96))
a.box('steel',(-1.11,3.10,-.44),(2.245,.103,.33))
for z in [.02,1.23,2.46,3.38]:
    a.box('dark',(-2.22,3.733,z),(.069,1.305,.080))
for x in [-1.76,-.77,-.22]:
    a.box('dark',(x,3.733,-.442),(.078,1.305,.071))
panel('steel',.011,3.10,.408,.35,.052,-.665,-.523)
panel('red',.011,3.102,.241,.191,.036,-.537,-.488)
# Low logistics cabinet, loaded equipment cases and a dedicated grounded foot.
for x in [.61,2.00]:
    panel('dark',x,.451,.48,.801,.045,4.872,5.571)
    panel('steel',x,.175,.44,.177,.039,4.845,4.895)
plate('steel',.862,2.01,.71,.090,x=1.30,z=5.20,t=.109)
for x in [.868,1.717]:
    panel('dark',x,1.12,.73,.407,.071,4.947,5.525)
    panel('steel',x,1.26,.714,.107,.041,4.931,5.550)
    panel('red',x,1.121,.118,.089,.015,4.930,4.949)
# Industrial wall finish, backing rails and restrained lane markings.
for q in [-1,1]:
    for x in [-2.24,-.71,.82,2.35,3.77]:
        z=-.652 if q<0 else 5.704
        panel('cable',x,1.865,1.37,3.50,.06,z,z+.034)
        panel('steel',x,3.299,1.27,.11,.015,z-.021,z+.049)
for z in [.10,1.60,3.10,4.60]:
    a.box('cable',(-2.864,1.865,z),(.037,3.50,1.45))
    a.box('steel',(-2.829,3.299,z),(.053,.102,1.37))
a.box('steel',(.12,.018,1.62),(2.65,.014,.032))
a.box('steel',(.96,.018,4.56),(2.26,.014,.032))
save(a,'transfer-radio')
