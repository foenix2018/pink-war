"""BIO-LAB wall service bays: lighting, feed and return, original Blender asset."""
import json,math,pathlib,sys
import bpy,bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
a=Asset('M13 / baies de service du BIO-LAB');a.bevel=False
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
def plate(mat,x,y,w,h,z1,z2,c):
    a0=x-w/2;a1=x+w/2;b0=y-h/2;b1=y+h/2
    pts=[(a0+c,b0),(a1-c,b0),(a1,b0+c),(a1,b1-c),(a1-c,b1),(a0+c,b1),(a0,b1-c),(a0,b0+c)]
    hull(mat,[[(u,v,z) for u,v in pts] for z in [z1,z2]])
# Panelling masks neither the doorway nor the sill. The assembly clips into the wall.
for i in [-2,-1,0,1,2]:
    x=i*2.35
    plate('frame',x,2.88,2.33,4.65,.18,.291,.12)
    plate('enamel',x,3.52,2.20,3.12,.286,.336,.085)
    plate('skirt',x,1.08,2.19,1.37,.282,.35,.075)
    a.box('frame',(x,1.96,.355),(2.14,.067,.042))
    for k in [-1,1]:
        a.box('frame',(x+k*.96,4.89,.361),(.11,.14,.08))
        a.box('frame',(x+k*.96,.71,.372),(.082,.072,.077))
    if i%2==0:
        plate('frame',x,1.05,1.39,.54,.35,.416,.045)
        for j in range(5):a.box('metal',(x,.858+j*.089,.436),(1.24,.037,.080))
    else:
        plate('frame',x,2.88,.84,1.09,.336,.443,.052)
        plate('metal',x,2.88,.70,.94,.442,.477,.042)
        a.box('frame',(x+.209,2.80,.501),(.100,.26,.061))
        a.box('light',(x-.15,3.156,.488),(.17,.067,.031))
a.box('frame',(0,.437,.322),(11.64,.15,.28))
a.box('metal',(0,5.251,.408),(11.68,.22,.38))
a.box('frame',(0,5.252,.602),(11.54,.122,.043))
for x in [-4.6,-2.3,0,2.3,4.6]:
    a.box('enamel',(x,5.245,.624),(1.83,.061,.033))
    a.box('metal',(x,5.62,.49),(.10,.62,.44))
for x in [-4.40,0,4.40]:
    plate('frame',x,4.73,1.79,.25,.337,.501,.073)
    plate('light',x,4.73,1.60,.101,.50,.524,.033)
# Both overhead lines really reach the existing high gallery collector.
for i in [-1,1]:
    x=i*.28
    tube('metal' if i>0 else 'pipe',[(x,5.25,.48),(x,6.20,.49),(x,6.46,.57),(x,6.62,.77),
          (x,6.62,1.10),(x,6.62,2.58),(x,6.62,4.13),(x,6.62,5.72+i*.26)],.083 if i>0 else .070,8)
    a.cyl('frame',(x,5.51,.49),.116,.13,seg=10)
    a.box('frame',(x,6.65,2.56),(.27,.20,.29))
a.box('metal',(0,7.77,2.56),(.15,2.48,.21))
a.box('frame',(0,8.94,2.56),(.54,.18,.47))
pal={'frame':(.22,.25,.27),'metal':(.44,.49,.50),'enamel':(.62,.67,.67),'skirt':(.30,.34,.36),'light':(.54,.72,.74),'pipe':(.49,.24,.14)}
objects=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.39,(v if axis==2 else h)*.39)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
root=pathlib.Path(__file__).resolve().parents[2]
print(json.dumps(export_pwm(objects,root/'dist/assets/m13/bio-service.pwm.gz',{m:{'alpha':1} for m in pal},'m13_bio_service.py')))
