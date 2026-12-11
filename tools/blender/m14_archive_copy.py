"""Convergence / Administration watch desk and Research passage control."""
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_archive_copy.py')))


# Convergence archive reader. The wall is at local z=-.35.
a=Asset('M14 / lecteur d’archives');a.bevel=False
plate('steel',.051,.91,.69,.07,z=0,t=.098)
panel('dark',0,.669,.736,1.153,.069,-.304,.256)
panel('steel',0,.795,.67,.91,.054,.251,.285)
panel('dark',0,.629,.556,.554,.044,.281,.306)
for j in range(6):
    a.box('steel',(0,.465+j*.064,.316),(.376,.021,.022))
panel('steel',0,1.421,.958,.536,.061,-.27,.220)
panel('dark',0,1.434,.861,.454,.047,.216,.269)
panel('steel',0,1.494,.73,.302,.027,.265,.279)
panel('dark',0,1.494,.659,.267,.018,.273,.292)
# Cartridge bay, eject grip and status strip.
panel('dark',-.045,1.297,.546,.103,.015,.266,.295)
panel('steel',-.088,1.291,.307,.067,.011,.296,.348)
panel('red',-.240,1.292,.088,.059,.009,.344,.355)
panel('lit',.280,1.29,.109,.030,.007,.271,.288)
for x in [-.366,.366]:
    a.cyl('steel',(x,.23,.269),.028,.051,8,axis='z')
    a.cyl('steel',(x,1.587,.236),.023,.053,8,axis='z')
for x,q in [(-.30,-1),(.30,1)]:
    hose('cable',[(x,1.389,-.259),(x+q*.17,1.266,-.303),(x+q*.23,1.09,-.321),
         (x+q*.23,.47,-.321),(x+q*.18,.28,-.318),(x,.235,-.291)],.023,8)
    panel('steel',x+q*.23,.72,.082,.054,.009,-.346,-.286)
    panel('steel',x+q*.23,1.022,.082,.054,.009,-.346,-.286)
save(a,'archive-copy')
