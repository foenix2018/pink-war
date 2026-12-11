"""Convergence / Final room furnishings for the Convergence Tour."""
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



pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'tan':(.63,.51,.36),'paper':(.87,.86,.78),'slate':(.35,.42,.46)}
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_final_rooms.py')))



def new(name):
 global a
 a=Asset(name);a.bevel=False
def east(k,z,y,w,h,c,x1,x2):
 hull(k,[[(X,yy,zz) for zz,yy in clip(z,y,w,h,c)] for X in [x1,x2]])
def cabinet(x,z,w,d,h,n=3):
 panel('slate',x,h*.5,w,h,.066,z-d/2,z+d/2)
 plate('steel',h,w+.04,d+.035,.056,x=x,z=z,t=.07)
 for j in range(n):
    v=h*(j+.5)/n
    panel('steel',x,v,w*.86,h/n*.76,.027,z+d/2-.012,z+d/2+.021)
    panel('dark',x,v,w*.29,.039,.010,z+d/2+.019,z+d/2+.043)
    panel('paper',x-w*.29,v,w*.15,.038,.007,z+d/2+.018,z+d/2+.024)
def case(x,y,z,w=.63,d=.42):
 plate('dark',y+.106,w,d,.065,x=x,z=z,t=.211)
 plate('slate',y+.235,w+.020,d+.020,.050,x=x,z=z,t=.054)
 for q in [-1,1]:a.box('steel',(x+q*w*.270,y+.207,z+d*.50),(.066,.079,.045))
 panel('paper',x,y+.136,w*.252,.065,.016,z+d*.47,z+d*.524)
def desk(x,z,w=1.64):
 plate('steel',.856,w,.923,.109,x=x,z=z,t=.096)
 for q in [-1,1]:
    panel('slate',x+q*(w/2-.16),.424,.169,.824,.044,z-.392,z+.389)
    plate('dark',.062,.240,.79,.047,x=x+q*(w/2-.16),z=z,t=.09)
 for q in [-1,1]:a.box('dark',(x+q*w*.31,.784,z-.306),(.043,.144,.082))
def chair(x,z):
 plate('slate',.472,.56,.52,.085,x=x,z=z,t=.087)
 for q in [-1,1]:
    for k in [-1,1]:a.box('steel',(x+q*.206,.225,z+k*.182),(.042,.45,.042))
    a.box('steel',(x+q*.198,.688,z+.205),(.050,.43,.053))
 panel('slate',x,.899,.54,.339,.062,z+.177,z+.263)
def ledger(x,y,z,w=.42,d=.34):
 plate('dark',y+.016,w+.023,d+.026,.028,x=x,z=z,t=.031)
 for q in [-1,1]:
    plate('paper',y+.040,w*.495,d,.018,x=x+q*w*.251,z=z,t=.021)
    for k in range(4):a.box('slate',(x+q*w*.251,y+.051,z-.095+.047*k),(w*.304,.003,.008))
def handLamp(x,z):
 plate('dark',.934,.212,.231,.030,x=x,z=z,t=.056)
 hose('steel',[(x,.966,z),(x,1.116,z),(x,1.369,z-.032),(x+.16,1.461,z+.016)],.023,7)
 panel('dark',x+.232,1.453,.319,.14,.033,z-.026,z+.233)
 plate('paper',1.386,.243,.172,.022,x=x+.235,z=z+.106,t=.012)
def nameplate(x,y,z,w=.68):
 panel('slate',x,y,w,.136,.020,z-.025,z)
 for k in range(4):a.box('paper',(x-w*.28+k*w*.18,y+.012,z+.006),(w*.118,.028,.015))

# Consultation: seated reading and a low index cabinet; documents laid flat.
new('M14 / consultation des archives')
for x in [-1.17,1.17]:
 desk(x,0,1.86)
 chair(x,1.095)
 handLamp(x-.58,-.20)
 ledger(x+.107,.906,.131)
 panel('slate',x+.529,1.016,.37,.11,.027,-.305,-.108)
 a.box('steel',(x+.529,.952,-.218),(.21,.081,.088))
for x in [-1.64,0,1.64]:
 cabinet(x,-1.03,1.40,.56,1.30,5)
 nameplate(x,1.473,-1.01,1.003)
panel('slate',0,2.067,4.76,.942,.084,-1.643,-1.603)
for x in [-1.14,0,1.14]:
 panel('dark',x,2.073,.966,.759,.057,-1.614,-1.580)
 for k in range(4):a.box('paper',(x-.14,1.885+k*.125,-1.573),(.441,.014,.025))
save(a,'final-index')

# Record administration: an intake counter with request trays, ledger and filing behind it.
new('M14 / bureau des registres')
desk(0,.35,3.02)
panel('slate',0,.753,2.88,.117,.037,.758,.81)
chair(.55,-.84)
ledger(.15,.906,.46,.55,.41)
for y in [.94,1.045,1.15]:
 plate('dark',y,.52,.375,.047,x=-.97,z=.428,t=.044)
 for q in [-1,1]:a.box('steel',(-.97+q*.22,y+.07,.428),(.040,.108,.352))
plate('steel',.963,.445,.311,.048,x=.969,z=.159,t=.106)
plate('paper',1.026,.321,.184,.023,x=.969,z=.198,t=.018)
for x in [-1.27,0,1.27]:
 cabinet(x,-1.415,1.177,.709,1.515,5)
 nameplate(x,1.727,-1.079)
save(a,'final-register')

# Entrance room: inspection worktop, tray and return lockers.
new('M14 / accueil du sas')
desk(0,.0,2.13)
chair(.36,-.96)
plate('slate',.925,.66,.54,.047,x=-.535,z=.035,t=.071)
for x in [-.79,-.29]:a.box('steel',(x,.970,.04),(.05,.088,.45))
ledger(.497,.905,-.072)
for x in [-.88,.0,.88]:
 cabinet(x,-1.436,.810,.649,1.51,3)
 nameplate(x,1.72,-1.107,.549)
save(a,'final-screening')

# Shelter: first-aid cot, wheeled store and lit worksurface (no new pickup).
new('M14 / abri de premiers secours')
for x in [-.958,-.326]:
 for z in [-.829,.808]:
    a.box('steel',(x,.357,z),(.101,.714,.109))
    a.cyl('dark',(x,.062,z),.052,.089,8,axis='x')
plate('steel',.70,.924,2.05,.11,x=-.642,t=.150)
plate('slate',.827,.842,1.923,.106,x=-.642,t=.178)
plate('paper',.946,.68,.39,.066,x=-.642,z=-.637,t=.132)
for x in [-1.12,-.17]:
 hose('steel',[(x,.769,-.747),(x,1.014,-.744),(x,1.017,.665),(x,.762,.682)],.031,7)
cabinet(.807,-.66,1.04,.66,1.18,3)
case(.831,1.234,-.635,.73,.468)
a.box('paper',(.838,1.443,-.635),(.146,.028,.059))
a.box('paper',(.838,1.444,-.635),(.053,.028,.145))
save(a,'final-aid')

# Heliport service annex: restrained ground equipment, not another radio room.
new('M14 / matériel de l’héliport')
for x in [-1.07,.3,1.55]:
 cabinet(x,-.516,1.077,.643,.90,2)
 case(x,.95,-.504,.80,.473)
# Stowed wheeled trolley, with frame, latch and chocks on its deck.
plate('steel',.236,1.104,.811,.084,x=.248,z=1.19,t=.115)
for x in [-.17,.668]:
 for z in [.92,1.452]:a.cyl('dark',(x,.119,z),.105,.075,10,axis='x')
hose('steel',[(-.30,.241,1.41),(-.302,.479,1.498),(-.323,.976,1.54),(.773,.976,1.54),(.797,.479,1.498),(.790,.244,1.42)],.039,8)
case(.25,.312,1.17,.752,.566)
save(a,'final-evac')
