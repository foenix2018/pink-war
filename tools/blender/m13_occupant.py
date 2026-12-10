"""Anonymous clothed lab occupant, with tailored seams and asymmetrical resting pose."""
import json,math,pathlib,sys
import bpy,bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / silhouette en stase');a.bevel=False
def hull(mat,rings):
    bm=a.bm(mat)
    rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for low,high in zip(rings,rings[1:]):
        for i in range(len(low)):
            j=(i+1)%len(low)
            bm.faces.new([low[i],low[j],high[j],high[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def shape(w,d,y,c):
    x,z=w/2,d/2
    return [(u,y,v) for u,v in [(x-c,z),(-x+c,z),(-x,z-c),(-x,-z+c),(-x+c,-z),(x-c,-z),(x,-z+c),(x,z-c)]]
def stack(mat,edges):
    hull(mat,[shape(w,d,y,c) for y,w,d,c in edges])
def column(mat,x,z,edges):
    hull(mat,[[(u+x,y,v+z) for u,y,v in shape(w,d,y,c)] for y,w,d,c in edges])
def panel(mat,outline,z1,z2):
    hull(mat,[[(x,y,z) for x,y in outline] for z in [z1,z2]])
def tube(mat,points,r,n=8):
    from mathutils import Vector
    rings=[]
    for i,coords in enumerate(points):
        p=Vector(coords)
        v=Vector(points[min(i+1,len(points)-1)])-Vector(points[max(0,i-1)])
        v.normalize()
        u=v.cross(Vector((1,0,0)))
        if u.length<.05:u=v.cross(Vector((0,0,1)))
        u.normalize();w=v.cross(u)
        rings.append([tuple(p+r*(math.cos(k*math.tau/n)*u+math.sin(k*math.tau/n)*w)) for k in range(n)])
    hull(mat,rings)
def loft(mat,rings,n=12):
    bm=a.bm(mat)
    section=[[bm.verts.new(G(x+rx*math.cos(i*math.tau/n),y,z+rz*math.sin(i*math.tau/n))) for i in range(n)] for x,y,z,rx,rz in rings]
    for low,high in zip(section,section[1:]):
        for i in range(n):
            j=(i+1)%n;f=bm.faces.new([low[i],low[j],high[j],high[i]]);f.smooth=True
    bm.faces.new(section[0][::-1]);bm.faces.new(section[-1])
loft('suit',[(0,.79,0,.165,.099),(.008,.90,0,.181,.106),(.01,1.00,-.006,.173,.108),(.007,1.11,-.006,.168,.104),(-.012,1.24,0,.192,.117),(-.018,1.36,-.012,.219,.111),(-.021,1.43,-.022,.19,.102),(-.03,1.52,-.001,.105,.076)],16)
loft('seam',[(-.028,1.456,.001,.102,.076),(-.030,1.515,.011,.084,.071),(-.032,1.54,.014,.078,.068)],14)
loft('skin',[(-.03,1.48,.013,.064,.061),(-.038,1.55,.026,.067,.067),(-.045,1.586,.039,.068,.064),(-.049,1.618,.048,.083,.086),(-.056,1.674,.041,.104,.099),(-.062,1.742,.028,.106,.102),(-.066,1.806,.018,.091,.088),(-.063,1.844,.018,.048,.052)],16)
loft('hair',[(-.064,1.708,-.042,.091,.048),(-.066,1.761,-.015,.104,.078),(-.065,1.809,.013,.097,.083),(-.063,1.85,.012,.057,.058),(-.063,1.864,.011,.022,.029)],14)
loft('skin',[(-.054,1.645,.135,.021,.014),(-.053,1.663,.145,.024,.021),(-.057,1.685,.137,.018,.020),(-.059,1.718,.122,.012,.011)],8)
for i in [-1,1]:
    a.box('seam',(-.057+i*.046,1.718,.128),(.031,.009,.012))
    loft('skin',[(-.056+i*.100,1.650,.03,.013,.021),(-.056+i*.101,1.687,.03,.016,.026),(-.056+i*.096,1.719,.03,.013,.020)],8)
for s in [-1,1]:
    x=s*.104;f=.025 if s>0 else -.022
    loft('trousers',[(x,.18,f+.02,.057,.058),(x,.34,f+.014,.071,.074),(x,.47,f+.025,.076,.077),(x,.54,f+.02,.079,.077),(x,.67,f,.093,.092),(x,.83,0,.103,.097),(x,.95,0,.098,.092)],12)
    loft('boots',[(x+s*.018,0,f+.067,.075,.132),(x+s*.018,.034,f+.067,.075,.132),(x+s*.011,.080,f+.05,.070,.116),(x,.124,f+.016,.061,.077),(x,.192,f+.017,.062,.060)],10)
    z=.06 if s>0 else .015
    loft('suit',[(s*.234,.88 if s>0 else .84,z,.036,.039),(s*.261,.957 if s>0 else .92,z-.015,.049,.049),(s*.276,1.04,z-.025,.057,.056),(s*.268,1.12,-.008,.068,.063),(s*.250,1.24,-.008,.074,.071),(s*.219,1.37,-.012,.070,.065),(s*.185,1.44,-.023,.050,.052)],12)
    loft('seam',[(s*.231,.852 if s>0 else .81,z,.036,.039),(s*.235,.907 if s>0 else .869,z,.041,.043)],10)
    loft('skin',[(s*.215,.74 if s>0 else .701,z+.023,.022,.025),(s*.231,.786 if s>0 else .755,z+.016,.033,.031),(s*.232,.844 if s>0 else .804,z,.033,.034),(s*.232,.873 if s>0 else .833,z,.027,.031)],10)
tube('seam',[(.013,.89,.103),(.014,1.01,.108),(.002,1.173,.114),(-.012,1.354,.10),(-.029,1.476,.081)],.009,6)
a.box('seam',(.099,1.300,.101),(.082,.043,.027))
a.box('patch',(.096,1.299,.118),(.059,.025,.013))
a.box('patch',(-.125,1.127,.084),(.080,.064,.023))
pal={'suit':(.33,.40,.42),'trousers':(.23,.30,.33),'skin':(.55,.38,.30),'hair':(.12,.084,.057),'seam':(.16,.22,.24),'boots':(.05,.074,.078),'patch':(.47,.67,.64)}
objects=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
    uv=me.uv_layers.new()
    for poly in me.polygons:
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co;uv.data[li].uv=(u*.5+.5,h*.5)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/occupant.pwm.gz',{m:{'alpha':1} for m in pal},'m13_occupant.py')))
