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
 print(json.dumps(export_pwm(objects,root/('dist/assets/m14/'+name+'.pwm.gz'),{o.data.materials[0].name:{'alpha':1} for o in objects},'m14_wall_displays.py')))


# Full-size industrial wall display. Origin is centered on the finished wall surface.
a=Asset('M14 / écran mural industriel');a.bevel=False
for x in [-.93,.93]:
    panel('steel',x,0,.24,1.31,.04,.003,.088)
    for y in [-.55,.55]:
        panel('dark',x,y,.089,.092,.019,.088,.108)
panel('dark',0,0,3.04,1.51,.121,.052,.203)
panel('steel',0,0,3.01,1.47,.112,.187,.229)
panel('dark',0,.028,2.882,1.318,.074,.226,.255)
panel('dark',0,.031,2.763,1.236,.058,.254,.258)
panel('lit',1.18,-.682,.14,.026,.008,.231,.249)
for i in range(10):
    panel('dark',-1.10+i*.092,-.682,.063,.029,.008,.231,.240)
for x in [-1.40,1.40]:
    for y in [-.635,.638]:
        panel('steel',x,y,.054,.056,.012,.230,.257)
        panel('dark',x,y,.023,.024,.004,.257,.259)
# Loom exits supplied points beneath the cabinet and remains in clips on its run to the wall socket.
for q,x in enumerate([-.98,-.884]):
    panel('steel',x,-.741,.081,.099,.014,.115,.190)
    hose('cable',[(x,-.744,.15),(x,-.829,.127),(x+.013,-.899,.058),(x+.023,-.973,.038),
      (x+.023,-1.23,.038),(x+.023,-1.47,.038)],.023,8)
    for y in [-1.035,-1.28]:
        panel('steel',x+.023,y,.067,.053,.011,.002,.065)
panel('steel',-.909,-1.48,.29,.21,.03,.002,.075)
panel('dark',-.909,-1.48,.247,.165,.025,.075,.09)
panel('lit',-.837,-1.519,.027,.02,.005,.09,.095)
save(a,'wall-display')
