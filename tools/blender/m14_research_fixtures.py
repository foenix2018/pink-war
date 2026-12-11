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



pal={'fabric':(.28,.37,.38),'dark':(.22,.25,.29),'steel':(.54,.58,.59),'red':(.43,.17,.19),'cable':(.12,.14,.16),'lit':(.48,.78,.85)}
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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_research_fixtures.py')))


# Console: mounting flange on the concrete face, with conduit to the existing wall raceway.
a=Asset('M14 / lecture neurale');a.bevel=False
panel('steel',0,1.34,.88,.72,.08,-.348,-.24)
panel('dark',0,1.34,.79,.64,.084,-.24,.05)
panel('steel',0,1.34,.73,.60,.067,.05,.101)
panel('dark',0,1.423,.64,.34,.038,.102,.127)
panel('lit',0,1.131,.35,.035,.01,.111,.139)
panel('red',.259,1.208,.12,.10,.018,.104,.137)
for x in [-.20,-.086,.027,.141]:
    panel('steel',x,1.209,.067,.062,.015,.107,.135)
for x in [-.375,.375]:
    for y in [1.046,1.634]:panel('steel',x,y,.056,.055,.013,-.238,-.213)
for x in [-.155,.155]:
    panel('steel',x,.995,.078,.099,.016,-.289,-.197)
    hose('cable',[(x,1.03,-.247),(x,.91,-.247),(x,.82,-.30),(x,.68,-.316),(x,.44,-.316),(x,.44,-.343)],.026,7)
    for y in [.70,.53]:panel('steel',x,y,.079,.049,.015,-.346,-.286)
save(a,'research-scan')

# An industrial armless task chair, facing negative Z in local coordinates.
a=Asset('M14 / siège opérateur');a.bevel=False
for i in range(5):
    q=i*math.tau/5
    x,z=math.sin(q)*.252,math.cos(q)*.252
    hose('steel',[(0,.097,0),(x*.73,.10,z*.73),(x,.065,z)],.025,7)
    a.cyl('dark',(x,.034,z),.043,.068,8)
a.cyl('steel',(0,.158,0),.059,.198,10)
a.cyl('dark',(0,.307,0),.041,.194,10)
plate('dark',.431,.49,.48,.077,0,-.013,.071)
plate('fabric',.477,.48,.465,.079,0,-.016,.053)
plate('fabric',.51,.445,.419,.068,0,-.021,.020)
for x in [-.115,.115]:
    hose('steel',[(x,.405,.10),(x,.44,.227),(x,.70,.242),(x,.78,.225)],.023,8)
panel('dark',0,.739,.43,.305,.076,.194,.247)
panel('fabric',0,.737,.417,.289,.069,.154,.197)
a.bar('steel',(.03,.414,-.01),(.26,.401,-.037),.013,seg=6)
panel('dark',.271,.404,.074,.036,.011,-.078,-.013)
save(a,'desk-chair')
