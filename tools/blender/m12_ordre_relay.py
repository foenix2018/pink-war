"""ORDRE signal station. Dimensions in game metres; export batched PWM."""
import bpy, bmesh, json, math, pathlib, sys
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset, G

root=pathlib.Path(__file__).resolve().parents[2]
a=Asset('ORDRE / relais blindé')
a.bevel=False
def p(x,y,z): return (87+x,12+y,-35+z)
def bevel_ring(w,d,c,h):
    return [p(x,h,z) for x,z in [(-w+c,-d),(w-c,-d),(w,-d+c),(w,d-c),(w-c,d),(-w+c,d),(-w,d-c),(-w,-d+c)]]
def shell(mat,rows,cap=False):
    bm=a.bm(mat)
    rs=[[bm.verts.new(G(*v)) for v in row] for row in rows]
    for A,B in zip(rs,rs[1:]):
        for j in range(len(A)):
            k=(j+1)%len(A)
            bm.faces.new([A[j],A[k],B[k],B[j]])
    if cap:
        bm.faces.new(rs[0][::-1]);bm.faces.new(rs[-1])

shell('frame',[bevel_ring(2.46,1.98,.22,.006),bevel_ring(2.46,1.98,.22,.16),bevel_ring(2.36,1.89,.23,.27)],True)
shell('skin',[bevel_ring(2.34,1.86,.24,.25),bevel_ring(2.34,1.86,.24,3.83),bevel_ring(2.15,1.68,.22,4.14)],True)
shell('frame',[bevel_ring(2.35,1.87,.24,3.78),bevel_ring(2.38,1.90,.24,3.93),bevel_ring(2.16,1.69,.22,4.18)],True)
for x in [-1.40,0,1.40]:
    a.box('dark',p(x,1.94,1.864),(1.2,2.77,.028))
    a.box('frame',p(x,1.94,1.895),(1.075,2.64,.050))
    a.box('skin',p(x,1.94,1.928),(.99,2.54,.034))
    a.box('dark',p(x,2.61,1.949),(.68,.24,.02))
    for j in range(3):
        a.box('signal',p(x-.20+j*.20,2.612,1.967),(.068,.043,.018))
    a.bar('metal',p(x+.31,1.35,1.958),p(x+.31,1.72,1.958),.044,seg=6)
    for v in [-1,1]:
        a.cyl('metal',p(x-.432,1.94+v*.93,1.958),.039,.02,seg=6,axis='z')
for side in [-1,1]:
    for v in [-.84,.85]:
        a.box('dark',p(side*2.347,2.33,v),(.031,1.56,1.24))
        for i in range(8):
            a.box('frame',p(side*2.373,1.66+i*.174,v),(.077,.086,1.13),tilt=('Y',side*.37))
    for y in [.65,2.87]:
        a.box('frame',p(side*1.206,y,-1.92),(.49,.24,.166))
    a.pipe('dark',[p(side*1.21,.65,-1.99),p(side*1.21,.65,-2.16),p(side*1.21,3.54,-2.16),p(side*1.21,3.54,-1.89)],.072,.11,8)
    a.bar('metal',p(side*.88,4.15,-.41),p(side*.55,5.61,-.41),.117,seg=8)
a.cyl('frame',p(0,4.26,-.38),1.01,.22,seg=16)
a.cyl('metal',p(0,4.96,-.38),.66,1.26,r2=.45,seg=12)
a.cyl('frame',p(0,5.55,-.38),.59,.18,seg=16)
axis=Vector((.21,.74,.641)).normalized()
u=axis.cross(Vector((0,0,1))).normalized();v=axis.cross(u)
center=Vector(p(0,5.65,-.04))
def dish_pt(radius,angle,h):
    return center+radius*(u*math.cos(angle)+v*math.sin(angle))+h*axis
def ring(radius,h): return [dish_pt(radius,math.tau*i/32,h) for i in range(32)]
shell('metal',[ring(r,h) for r,h in [(.14,-.095),(.57,-.050),(1.14,.11),(1.70,.36),(2.20,.69),(2.25,.78),(2.21,.85),(2.14,.79),(1.70,.47),(1.14,.225),(.57,.065),(.14,.02)]],True)
collector=center+axis*1.93
for i in range(3):
    th=.33+math.tau*i/3
    for r1,h1,r2,h2 in [(.39,-.14,1.09,.027),(1.09,.027,1.79,.325),(1.79,.325,2.18,.623)]:
        a.bar('frame',dish_pt(r1,th,h1),dish_pt(r2,th,h2),.052,seg=6)
    a.bar('frame',dish_pt(2.05,th,.733),collector,.056,seg=8)
a.bar('frame',collector-axis*.22,collector+axis*.22,.191,seg=12)
a.bar('signal',collector+axis*.215,collector+axis*.257,.14,seg=12)

pal={'skin':(.26,.32,.37),'frame':(.16,.22,.25),'dark':(.051,.068,.084),'metal':(.54,.62,.65),'signal':(.62,.19,.32)}
objs=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    mesh=bpy.data.meshes.new(mat);bm.to_mesh(mesh);bm.free()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);mesh.materials.append(m)
    obj=bpy.data.objects.new(a.name+' / '+mat,mesh);bpy.context.collection.objects.link(obj);objs.append(obj)
    uv=mesh.uv_layers.new();mesh.update()
    for poly in mesh.polygons:
        axis_i=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            x,y,z=mesh.vertices[mesh.loops[li].vertex_index].co
            uv.data[li].uv=((y if axis_i==0 else x)*.67,(y if axis_i==2 else z)*.67)
print(json.dumps(export_pwm(objs,root/'dist/assets/m12/ordre-relay.pwm.gz',{m:{'alpha':1} for m in pal},'m12_ordre_relay.py')))
