"""Convergence / dedicated research workstations."""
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



pal={'conduit':(.50,.37,.27),'dark':(.22,.25,.29),'steel':(.54,.58,.59),'ceramic':(.69,.73,.71), 'amber':(.84,.47,.23),'cable':(.12,.14,.16),'lit':(.48,.78,.85)}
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_lab_benches.py')))


# Local +Z faces the existing door; stay inside the original desk footprint.
def bench(a, height):
    for x in [-.405,.405]:
        for z in [-.66,.66]:
            plate('dark',.023,.137,.16,.028,x,z,.046)
            a.box('steel',(x,height*.51,z),(.075,height*.92,.082))
        a.box('dark',(x,height*.32,0),(.049,.073,1.35))
    plate('dark',height-.025,.943,1.582,.044,t=.065)
    plate('ceramic',height+.017,.963,1.61,.045,t=.035)
    plate('dark',height-.154,.53,.42,.045,z=-.43,t=.19)
    panel('steel',0,height-.15,.486,.137,.016,-.224,-.195)
    for x in [-.13,-.055,.02,.095]:panel('dark',x,height-.16,.045,.018,.006,-.195,-.189)

a=Asset('M14 / banc d’analyse optique');a.bevel=False
bench(a,.82)
plate('dark',.864,.79,.71,.036,z=-.155,t=.054)
for x in [-.247,.247]:
    a.box('steel',(x,.909,-.16),(.055,.032,.64))
for z in [-.36,-.10,.17]:
    plate('steel',.94,.595,.132,.029,z=z,t=.056)
    a.box('dark',(0,1.053,z),(.148,.173,.086))
for z,r,d,mat in [(-.39,.141,.174,'dark'),(-.25,.126,.14,'steel'),(-.157,.107,.095,'dark'),(-.02,.108,.16,'steel'),(.095,.13,.07,'dark'),(.142,.12,.028,'steel'),(.158,.088,.012,'lit')]:
    a.cyl(mat,(0,1.208,z),r,d,16,axis='z')
# A receiving cell on the slide and an adjustable task light, attached to desktop.
panel('ceramic',0,1.173,.226,.194,.028,.245,.313)
panel('dark',0,1.173,.151,.118,.016,.313,.331)
panel('amber',0,1.173,.082,.046,.006,.331,.337)
hose('steel',[(.38,.84,-.64),(.38,1.31,-.64),(.38,1.43,-.44),(.38,1.43,-.20)],.025,8)
plate('dark',1.431,.14,.24,.036,.38,-.146,.074)
plate('lit',1.392,.103,.155,.018,.38,-.146,.009)
plate('dark',.857,.189,.20,.028,.30,.55,.031)
for i in range(3):plate('steel',.877,.026,.067,.006,.241+i*.056,.55,.009)
hose('cable',[(-.18,1.14,-.4),(-.32,1.12,-.47),(-.39,.91,-.57),(-.40,.81,-.65),(-.4,.62,-.69),(-.22,.62,-.64)],.021,8)
save(a,'bench-optics')

a=Asset('M14 / banc de préparation');a.bevel=False
bench(a,.99)
for y in [.21,.43,.65]:
    plate('dark',y,.75,.891,.034,z=-.28,t=.18)
    panel('steel',0,y,.708,.15,.02,.159,.178)
    panel('cable',0,y+.024,.29,.051,.01,.178,.208)
    panel('ceramic',.227,y+.017,.09,.04,.008,.179,.185)
# Sealed preparation station with sloped loading face and a recessed sample window.
hull('dark',[[(-.321,1.033,-.655),(.321,1.033,-.655),(.321,1.033,-.086),(-.321,1.033,-.086)],
             [[-.318,1.50,-.651],[.318,1.50,-.651],[.278,1.333,-.16],[-.278,1.333,-.16]]])
panel('steel',0,1.206,.594,.285,.031,-.129,-.056)
panel('cable',0,1.228,.406,.139,.016,-.056,-.047)
panel('lit',-.025,1.234,.137,.058,.007,-.047,-.040)
panel('amber',.106,1.234,.069,.043,.007,-.047,-.040)
for x in [-.18,.18]:panel('dark',x,1.135,.119,.039,.008,-.055,-.033)
plate('steel',1.04,.71,.40,.033,z=.43,t=.052)
for i in range(4):
    x=-.245+i*.166
    plate('ceramic',1.089,.143,.27,.021,x,.45,.048)
    plate('amber' if i in (0,3) else 'dark',1.119,.09,.072,.013,x,.484,.011)
    plate('dark',1.118,.064,.03,.004,x,.364,.010)
hose('cable',[(.27,1.27,-.67),(.376,1.16,-.71),(.393,1.021,-.746),(.393,.845,-.746),(.30,.838,-.651)],.023,8)
save(a,'bench-samples')
