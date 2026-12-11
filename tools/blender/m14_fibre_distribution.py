"""Convergence / Optical distribution room: splice trays, parked jumpers and maintenance."""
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



pal={'dark':(.22,.25,.29),'steel':(.54,.58,.59),'red':(.43,.17,.19),'cable':(.12,.14,.16),'blue':(.23,.44,.54),'amber':(.64,.42,.24)}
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_fibre_distribution.py')))


compact='--compact' in sys.argv
a=Asset('M14 / distribution optique');a.bevel=False
def east(k,z,y,w,h,c,x1,x2):
    hull(k,[[(X,yy,zz) for zz,yy in clip(z,y,w,h,c)] for X in [x1,x2]])
# Open frames reveal patch blocks, vertical cable fingers and isolated splice trays.
for i,x in enumerate([-1.66,0,1.66]):
    plate('steel',.053,1.35,1.13,.098,x=x,t=.105)
    panel('dark',x,1.425,1.267,2.638,.088,-.544,-.324)
    for q in [-1,1]:
        panel('steel',x+q*.572,1.421,.159,2.64,.038,-.338,.459)
        for y in [.29,1.57,2.66]:
            a.cyl('steel',(x+q*.568,y,.468),.023,.022,8,axis='z')
    for j in range(5):
        y=1.003+j*.232
        panel('steel',x,y,.896,.201,.032,-.349,.318)
        panel('dark',x,y,.797,.139,.023,.313,.349)
        for k in range(4):
            xx=x-.272+k*.162
            panel('steel',xx,y,.092,.078,.013,.342,.385)
            if compact:a.box(['blue','amber','red'][i],(xx,y,.3935),(.058,.043,.025))
            else:panel(['blue','amber','red'][i],xx,y,.058,.043,.008,.381,.406)
        for q in [-1,1]:a.box('steel',(x+q*.439,y,.403),(.048,.080,.081))
    # Cassette drawer handles below the patch field.
    for j in range(3):
        y=.289+j*.203
        panel('dark',x,y,.943,.169,.041,-.342,.380)
        panel('steel',x,y,.305,.059,.011,.373,.423)
    panel('steel',x,2.628,.885,.222,.036,-.32,.414)
    panel('dark',x,2.628,.793,.172,.022,.407,.434)
    # Visible spare loops and jumpers. Anchored to a trough, never across the floor.
    for q in [-1,1]:
        xx=x+q*.35
        panel('dark',xx,2.25,.211,.326,.044,.232,.410)
        a.cyl('steel',(xx,2.25,.423),.059,.063,10,axis='z')
        for k in range(1 if compact else 2):
            segments=8 if compact else 10
            pts=[(xx+(.107+.026*k)*math.cos(t*math.tau/segments),2.25+(.107+.026*k)*math.sin(t*math.tau/segments),.452+.014*k) for t in range(segments+1)]
            hose(['blue','amber','red'][i],pts,.0105,4 if compact else 5)
    for j in (range(0,4,2) if compact else range(4)):
        y=1.004+j*.232
        sx=x-.272+j*.162
        end=x+(.449 if j%2==0 else -.447)
        d=1 if end>sx else -1
        hose(['blue','amber','red'][i],[(sx,y,.411),(sx,y-.021,.455),
             (sx+d*.068,y-.072,.481),(end-d*.063,y-.089,.479),(end,y-.037,.425)],.012,5)
    for q in [-1,1]:
        xx=x+q*.225
        a.cyl('steel',(xx,2.775,-.166),.055,.084,8)
        hose('cable',[(xx,2.814,-.166),(xx,2.97,-.150),(xx,3.126,-.09),(xx,3.267,.067)],.024,6)
# Suspended ladder tray with straps into the actual ceiling.
for z in [-.11,.26]:a.box('steel',(0,3.31,z),(5.16,.093,.069))
for j in range(13):a.box('dark',(-2.39+j*.40,3.286,.072),(.043,.047,.39))
for x in [-2.26,-.77,.77,2.26]:
    a.box('steel',(x,3.817,.258),(.058,1.142,.063))
for i,y in enumerate([3.364,3.406,3.447]):
    hose(['blue','amber','red'][i],[(-2.38,y,.072),(-.98,y,.102),(.79,y,.071),(2.62,y,.071),(2.84,y,.16),(2.95,y,.33)],.025,6)
# Side-wall sleeves and acoustic/technical panels, no collision with the aisle.
for q in [-1,1]:
 for z in [.26,1.61,2.96,4.31]:
    east('cable',z,1.936,1.24,3.70,.066,q*3.579,q*3.53)
    east('steel',z,3.49,1.16,.111,.025,q*3.531,q*3.483)
for x in [-2.82,-1.41,0,1.41,2.82]:
    panel('cable',x,1.92,1.30,3.70,.071,-.713,-.677)
    panel('steel',x,3.63,1.17,.102,.016,-.68,-.645)
# Service counter, coiled spare lead, drawers and labelled blanks, along the side.
plate('steel',.887,1.06,2.02,.087,x=2.92,z=2.45,t=.107)
east('dark',2.45,.435,1.91,.775,.074,2.445,3.404)
for z in [1.874,2.998]:
    east('steel',z,.57,.931,.493,.043,2.406,2.447)
    east('dark',z,.636,.417,.059,.01,2.391,2.421)
plate('dark',.957,.47,.71,.065,x=2.926,z=2.78,t=.069)
for k in range(2 if compact else 3):
    segments=10 if compact else 16
    r=.121+k*.034;pts=[(2.926+r*math.cos(j*math.tau/segments),1.01,2.78+r*math.sin(j*math.tau/segments)) for j in range(segments+1)]
    hose('blue',pts,.0135,4 if compact else 5)
plate('red',.958,.221,.38,.034,x=2.862,z=1.89,t=.052)
a.box('steel',(0,.018,1.39),(4.17,.012,.034))
save(a,'fibre-distribution'+('-compact' if compact else ''))
